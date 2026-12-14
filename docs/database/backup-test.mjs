// npm run backup-test
// Proves that a backup can be restored, and that the restored database is the same as the original.
//   1. makes a database with the schema and the data of all test flows (kept, not rolled back)
//   2. backs it up with pg_dump
//   3. deletes the original and restores it from the file (as after a disk failure)
//   4. compares every table (row count + checksum of every row), the rules, the rights and the data-quality checks
//   5. cuts the backup file in half and checks that the restore FAILS loudly (a broken backup must never look fine)
// It creates and deletes ONLY the database bms_backup_src, and one file in the container's /tmp.
// More data:  set BACKUP_ROWS=1000000
// Other container name:  set PG_CONTAINER=my-postgres
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const CONTAINER = process.env.PG_CONTAINER || 'local-postgres';
const SRC = 'bms_backup_src', DST = 'bms_backup_unused', FILE = '/tmp/bms_backup_test.dump';
const here = f => new URL(f, import.meta.url);

function sh(cmd, input, fail = true) {
  const r = spawnSync('docker', ['exec', '-i', CONTAINER, 'sh', '-c', cmd], { input, encoding: 'utf8', maxBuffer: 256e6 });
  if (fail && r.status !== 0) { console.error(r.stderr || r.error?.message || 'docker failed'); process.exit(1); }
  return r;
}
const psql = (db, sql, flags = '-q -At') => sh(`psql -U "$POSTGRES_USER" -d ${db} -v ON_ERROR_STOP=1 -P pager=off ${flags}`, sql).stdout;
const timed = fn => { const t = Date.now(); const v = fn(); return [v, (Date.now() - t) / 1000]; };

let failed = 0;
const check = (what, ok, detail = '') => { console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${what}${ok || !detail ? '' : `   (${detail})`}`); if (!ok) failed++; };

const drop = () => { for (const d of [SRC, DST]) psql('postgres', `drop database if exists ${d} with (force);`); sh(`rm -f ${FILE} ${FILE}.half`); };
drop();

// 1. The original, with data
console.log('\n1. Making the original database with test data');
psql('postgres', `create database ${SRC}; alter database ${SRC} set timezone = 'Asia/Phnom_Penh';`);
psql(SRC, fs.readFileSync(here('schema.sql'), 'utf8'), '-q --single-transaction');
psql(SRC, fs.readFileSync(here('data-quality.sql'), 'utf8'), '-q');
// The flows run in one transaction that ends with "rollback". Here the same data is kept.
// Section 16 plants wrong data on purpose, to prove the checks find it. That part is cut out here.
let flows = fs.readFileSync(here('flow-check.sql'), 'utf8');
flows = flows.slice(0, flows.indexOf('-- 16 Data quality')) + flows.slice(flows.indexOf("select flow, case when ok"));
flows = flows.replace(/\nrollback;\s*$/, '\ncommit;\n');
if (!flows.includes('\ncommit;')) { console.error('flow-check.sql must end with rollback;'); process.exit(1); }
psql(SRC, flows, '-q -At -o /dev/null');

// BACKUP_ROWS=1000000 adds that many extra audit rows, to see how time and size grow.
const extra = Number(process.env.BACKUP_ROWS || 0);
if (extra) psql(SRC, `insert into audit_log (person_id, action, subject_type) select 1, 'scale-test ' || g, 'x' from generate_series(1, ${extra}) g`);
const tables = psql(SRC, `select relname from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and relkind = 'r' order by 1`).trim().split('\n');
const fingerprint = db => psql(db, tables.map(t => `select '${t}', count(*), coalesce(md5(string_agg(x::text, '|' order by x::text)), '-') from ${t} x`).join(' union all ') + ' order by 1').trim().split('\n');
const before = fingerprint(SRC);
const rowsBefore = before.reduce((n, l) => n + Number(l.split('|')[1]), 0);
console.log(`  ${tables.length} tables, ${rowsBefore} rows`);

// 2. Backup
console.log('\n2. Backup (pg_dump, compressed)');
const [, tDump] = timed(() => sh(`pg_dump -U "$POSTGRES_USER" -d ${SRC} -Fc --create -f ${FILE}`));
const size = Number(sh(`wc -c < ${FILE}`).stdout.trim());
check('backup file made', size > 10000, `${size} bytes`);
console.log(`  ${(size / 1024).toFixed(0)} KB in ${tDump.toFixed(1)} s`);

// 3. Restore
console.log('\n3. The original is lost. Restore it from the backup file');
const sourceTimezone = psql('postgres', `select coalesce((select split_part(c, '=', 2) from pg_db_role_setting s, unnest(setconfig) c where setdatabase = (select oid from pg_database where datname = '${SRC}') and c like 'TimeZone=%'), 'none')`).trim();
const sourceSequences = psql(SRC, `select md5(string_agg(sequencename || coalesce(last_value::text, '-'), ',' order by sequencename)) from pg_sequences where schemaname = 'public'`).trim();
const sourceRights = psql(SRC, `select md5(string_agg(relname || coalesce(relacl::text, ''), ',' order by relname)) from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r','v')`).trim();
const sourceCounts = Object.fromEntries([['triggers', `select count(*) from pg_trigger where not tgisinternal`], ['constraints', `select count(*) from pg_constraint where connamespace = 'public'::regnamespace`], ['indexes', `select count(*) from pg_indexes where schemaname = 'public'`], ['comments', `select count(*) from pg_description d join pg_class c on c.oid = d.objoid where c.relnamespace = 'public'::regnamespace`]].map(([k, q]) => [k, [q, psql(SRC, q).trim()]]));
psql('postgres', `drop database ${SRC} with (force);`);
const [r, tRestore] = timed(() => sh(`pg_restore -U "$POSTGRES_USER" -d postgres --create --exit-on-error ${FILE}`, undefined, false));
check('restore finished without errors', r.status === 0, (r.stderr || '').slice(0, 300));
console.log(`  restored in ${tRestore.toFixed(1)} s`);

// 4. Compare
console.log('\n4. Is the restored database the same?');
const after = fingerprint(SRC);
const diff = before.filter((l, i) => l !== after[i]).map(l => l.split('|')[0]);
check(`all ${tables.length} tables have the same rows (count and checksum of every row)`, diff.length === 0 && before.length === after.length, diff.slice(0, 5).join(', '));
const count = (db, q) => psql(db, q).trim();
for (const [k, [q, was]] of Object.entries(sourceCounts)) check(`same ${k}`, count(SRC, q) === was, `${was} vs ${count(SRC, q)}`);
check('same rights (who may do what)', count(SRC, `select md5(string_agg(relname || coalesce(relacl::text, ''), ',' order by relname)) from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r','v')`) === sourceRights);
check('same identity counters', count(SRC, `select md5(string_agg(sequencename || coalesce(last_value::text, '-'), ',' order by sequencename)) from pg_sequences where schemaname = 'public'`) === sourceSequences);
const tzAfter = psql('postgres', `select coalesce((select split_part(c, '=', 2) from pg_db_role_setting s, unnest(setconfig) c where setdatabase = (select oid from pg_database where datname = '${SRC}') and c like 'TimeZone=%'), 'none')`).trim();
check(`database timezone is kept (${sourceTimezone})`, tzAfter === sourceTimezone, `now ${tzAfter}`);

const dq = count(SRC, `select count(*) from bms_data_quality() where severity = 'error' and bad_rows > 0`);
check('data-quality checks find no error in the restored data', dq === '0', `${dq} checks failed`);
const stock = count(SRC, `select count(*) from stock_balance b where on_hand <> (select sum(qty) from stock_movement m where m.branch_id = b.branch_id and m.item_id = b.item_id)`);
check('every stock number equals the sum of its history', stock === '0');

// The rules must work in the restored database, not only exist.
const refuses = (sql, reason) => { const r = sh(`psql -U "$POSTGRES_USER" -d ${SRC} -v ON_ERROR_STOP=1 -c "${sql}"`, undefined, false); return r.status !== 0 && (r.stderr || '').includes(reason); };
check('restored database still refuses editing the audit log', refuses(`update audit_log set action = 'x'`, 'history.locked'));
check('restored database still refuses changing stock by hand', refuses('update stock_balance set on_hand = 9999', 'stock.locked'));

// 5. A broken backup must fail loudly
console.log('\n5. A broken backup file');
sh(`head -c ${Math.floor(size / 2)} ${FILE} > ${FILE}.half`);
psql('postgres', `drop database if exists ${SRC} with (force);`);
const broken = sh(`pg_restore -U "$POSTGRES_USER" -d postgres --create --exit-on-error ${FILE}.half`, undefined, false);
check('a half backup file is refused with an error', broken.status !== 0, 'it was accepted');

drop();
console.log(`\nbackup ${tDump.toFixed(1)} s · restore ${tRestore.toFixed(1)} s · ${(size / 1024).toFixed(0)} KB · ${rowsBefore} rows`);
console.log(failed ? `\n${failed} FAILED\n` : '\nBackup and restore work\n');
process.exit(failed ? 1 : 0);
