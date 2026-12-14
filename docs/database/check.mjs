// npm run check
//   1. makes the database "bms_design" again from schema.sql (in PostgreSQL on Docker)
//   2. loads data-quality.sql and runs the business flows and rights in flow-check.sql
//   3. draws diagram.html from the database, so the picture always matches the schema
//
// It deletes and recreates ONLY the database "bms_design". Never keep real data there.
// Other container name:  set PG_CONTAINER=my-postgres
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import ELK from 'elkjs/lib/elk.bundled.js';

const CONTAINER = process.env.PG_CONTAINER || 'local-postgres';
const DB = 'bms_design';
const here = f => new URL(f, import.meta.url);

function psql(db, sql, flags = '-q') {
  // POSTGRES_USER is read inside the container, so no user name or password is written here.
  const r = spawnSync('docker', ['exec', '-i', CONTAINER, 'sh', '-c', `psql -U "$POSTGRES_USER" -d ${db} -v ON_ERROR_STOP=1 -P pager=off ${flags}`], { input: sql, encoding: 'utf8', maxBuffer: 64e6 });
  if (r.status !== 0) { console.error(r.stderr || r.error?.message || 'docker failed'); process.exit(1); }
  return r.stdout;
}

const schema = fs.readFileSync(here('schema.sql'), 'utf8');
psql('postgres', `drop database if exists ${DB} with (force);`);
psql('postgres', `create database ${DB};`);
psql('postgres', `alter database ${DB} set timezone = 'Asia/Phnom_Penh';`);
psql(DB, schema, '-q --single-transaction');
psql(DB, fs.readFileSync(here('data-quality.sql'), 'utf8'), '-q');

const rows = psql(DB, fs.readFileSync(here('flow-check.sql'), 'utf8'), '-q -At').trim().split('\n');
const [passed, failed] = rows.pop().split('|').map(Number);
let flow = '';
for (const r of rows.filter(Boolean)) {
  const [f, ok, what, detail] = r.split('|');
  if (f !== flow) console.log(`\n${flow = f}`);
  console.log(`  ${ok === 'ok' ? 'ok  ' : 'FAIL'} ${what}${detail ? `   (${detail})` : ''}`);
}
console.log(`\n${passed} passed, ${failed} failed\n`);

// ---------------------------------------------------------------------------
// The diagram
// ---------------------------------------------------------------------------
const AREAS = {
  '03-setup': ['Set up', 'The company, its sites, roles and rules'],
  '01-account': ['People and sign-in', 'Who can sign in, where, and on which till'],
  '04-catalog': ['Products', 'What is sold, for how much, and what a dish is made of'],
  '05-purchase': ['Buying', 'Order, receive, check the bill, pay the supplier'],
  '06-stock': ['Stock', 'Every piece that comes in or goes out, at every site'],
  '07-sale': ['Till', 'Shifts, receipts, payments and cash'],
  '08-restaurant': ['Restaurant', 'Tables, kitchen and split bills'],
  '09-wholesale': ['Wholesale', 'Customers who pay later'],
  '10-delivery': ['Delivery', 'Riders and cash on delivery'],
  '11-control': ['Approvals and audit', 'Who asked, who approved, what happened'],
  '12-people': ['Staff', 'Shifts, roster and salary'],
  '00-system': ['System', 'Files, document numbers, double-tap protection'],
};
// Almost every table points to these, so a line for each would hide the picture. They are written on the card instead.
const ON_CARD = new Set(['company', 'branch', 'person', 'item', 'file', 'approval_request']);
const DRAW_ANYWAY = { '12-people': ['person'] };

const areaOf = {};
let area = '';
for (const line of schema.split('\n')) {
  const a = line.match(/^-- @area (\S+)/); if (a) area = a[1];
  const t = line.match(/^create table (\w+)/); if (t) areaOf[t[1]] = area;
}

const catalog = JSON.parse(psql(DB, `
select json_agg(t order by t.name) from (
  select c.relname as name, obj_description(c.oid) as note,
    (select json_agg(json_build_object('name', a.attname, 'type', format_type(a.atttypid, a.atttypmod), 'need', a.attnotnull, 'note', col_description(c.oid, a.attnum)) order by a.attnum)
       from pg_attribute a where a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped) as cols,
    (select json_agg(a.attname) from pg_constraint k join pg_attribute a on a.attrelid = c.oid and a.attnum = any(k.conkey) where k.conrelid = c.oid and k.contype = 'p') as pk,
    (select json_agg(json_build_object('col', a.attname, 'to', r.relname,
        'one', exists (select 1 from pg_index i where i.indrelid = c.oid and i.indisunique and i.indpred is null and i.indnkeyatts = 1 and i.indkey[0] = a.attnum)) order by a.attnum)
       from pg_constraint k join pg_attribute a on a.attrelid = c.oid and a.attnum = k.conkey[1] join pg_class r on r.oid = k.confrelid
      where k.conrelid = c.oid and k.contype = 'f') as fks,
    (select json_agg(regexp_replace(pg_get_indexdef(i.indexrelid), '^CREATE UNIQUE INDEX .* USING btree ', 'only one per '))
       from pg_index i where i.indrelid = c.oid and i.indisunique and not i.indisprimary) as uniques,
    (select json_agg(pg_get_constraintdef(k.oid)) from pg_constraint k where k.conrelid = c.oid and k.contype = 'c') as checks
  from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r') t`, '-q -At'));

const tables = Object.fromEntries(catalog.map(t => [t.name, { ...t, area: areaOf[t.name], pk: t.pk || [], fks: t.fks || [], uniques: t.uniques || [], checks: t.checks || [] }]));
const missing = Object.values(tables).filter(t => !AREAS[t.area]);
if (missing.length) { console.error('No @area for:', missing.map(t => t.name)); process.exit(1); }

const shortType = t => /timestamp/.test(t) ? 'time' : /numeric|int|double/.test(t) ? 'number' : /bool/.test(t) ? 'yes/no' : /json/.test(t) ? 'json' : /^time/.test(t) ? 'clock' : t === 'bytea' ? 'secret' : t === 'inet' ? 'text' : t === 'uuid' ? 'uuid' : t;
for (const t of Object.values(tables)) for (const c of t.cols) { c.short = shortType(c.type); c.fk = t.fks.find(f => f.col === c.name)?.to; c.pk = t.pk.includes(c.name); }

const FIRST = ['no', 'code', 'receipt_no', 'sku', 'name', 'full_name', 'type', 'kind', 'status', 'mode', 'decision', 'qty', 'on_hand', 'total_usd', 'amount_usd', 'price', 'unit_price', 'counted_qty', 'approved_qty', 'received_qty'];
function cardRows(t, full, drawn) {
  if (full) return t.cols;
  const isLink = c => c.fk && drawn.has(c.fk);
  const pick = new Set(t.cols.filter(isLink));
  for (const n of FIRST) { const c = t.cols.find(x => x.name === n); if (c && pick.size < 8) pick.add(c); }
  for (const c of t.cols) if (pick.size < 5 && c.name !== 'id' && !c.fk) pick.add(c);
  return t.cols.filter(c => pick.has(c));
}

const elk = new ELK();
async function layout(areaId, full) {
  const own = Object.values(tables).filter(t => t.area === areaId);
  const ownNames = new Set(own.map(t => t.name));
  const extra = new Set(DRAW_ANYWAY[areaId] || []);
  const edges = own.flatMap(t => t.fks
    .filter(f => f.to !== 'company' && (ownNames.has(f.to) || extra.has(f.to) || !ON_CARD.has(f.to)))
    .filter(f => !(f.to === 'person' && f.col !== 'person_id' && !(areaId === '01-account')))
    .map(f => ({ from: t.name, to: f.to, col: f.col, one: f.one, maybe: !t.cols.find(c => c.name === f.col).need })));
  const guests = [...new Set(edges.map(e => e.to))].filter(n => !ownNames.has(n));
  const cards = [...own.map(t => t.name), ...guests].map(name => {
    const t = tables[name], guest = !ownNames.has(name);
    const linked = new Set(edges.filter(e => e.from === name).map(e => e.to));
    const rows = guest ? [] : cardRows(t, full, linked).map(c => ({ n: c.name, t: c.short, k: c.pk ? 'pk' : c.fk ? 'fk' : '' }));
    const more = guest || full ? 0 : t.cols.length - rows.length;
    const also = guest ? [] : [...new Set(t.fks.map(f => f.to))].filter(x => !linked.has(x));
    const alsoLines = []; for (const a of also) { const last = alsoLines.at(-1); if (last && (last + ', ' + a).length <= 30) alsoLines[alsoLines.length - 1] += ', ' + a; else alsoLines.push(a); }
    const w = Math.max(150, name.length * 8.4 + 34, ...rows.map(r => r.n.length * 7.3 + r.t.length * 6.6 + 54), ...alsoLines.map(a => a.length * 6.4 + 62));
    const h = guest ? 46 : 34 + rows.length * 20 + (more ? 20 : 0) + (alsoLines.length ? alsoLines.length * 17 + 8 : 0) + 8;
    return { name, guest, rows, more, also: alsoLines, w: Math.round(w), h };
  });
  const g = await elk.layout({
    id: 'root',
    layoutOptions: {
      'elk.algorithm': 'layered', 'elk.direction': 'RIGHT', 'elk.edgeRouting': 'ORTHOGONAL', 'elk.aspectRatio': '1.5',
      'elk.spacing.nodeNode': '26', 'elk.layered.spacing.nodeNodeBetweenLayers': '74', 'elk.spacing.edgeNode': '20', 'elk.spacing.edgeEdge': '12',
      'elk.spacing.componentComponent': '34', 'elk.padding': '[top=20,left=20,bottom=20,right=20]', 'elk.layered.nodePlacement.strategy': 'NETWORK_SIMPLEX',
    },
    children: cards.map(c => ({ id: c.name, width: c.w, height: c.h })),
    edges: edges.map((e, i) => ({ id: 'e' + i, sources: [e.to], targets: [e.from] })),
  });
  for (const c of cards) { const n = g.children.find(x => x.id === c.name); c.x = Math.round(n.x); c.y = Math.round(n.y); }
  edges.forEach((e, i) => {
    const s = g.edges[i].sections[0];
    e.d = 'M' + [s.startPoint, ...(s.bendPoints || []), s.endPoint].map(p => `${Math.round(p.x)} ${Math.round(p.y)}`).join('L');
  });
  return { w: Math.ceil(g.width), h: Math.ceil(g.height), cards, edges };
}

const data = { areas: [], tables, checks: passed };
for (const [id, [title, note]] of Object.entries(AREAS)) {
  data.areas.push({ id, title, note, count: Object.values(tables).filter(t => t.area === id).length, brief: await layout(id, false), full: await layout(id, true) });
}
const html = fs.readFileSync(here('diagram.template.html'), 'utf8').replace('"__DATA__"', () => JSON.stringify(data).replace(/</g, '\\u003c'));
fs.writeFileSync(here('diagram.html'), html);
console.log(`diagram.html: ${Object.keys(tables).length} tables, ${Object.values(tables).reduce((n, t) => n + t.fks.length, 0)} relations\n`);
process.exit(failed ? 1 : 0);
