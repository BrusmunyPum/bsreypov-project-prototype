// npm run speed-test
// 1. makes the database "bms_speed" with a year of data (about 550,000 receipts, 1.6 million stock rows), in PostgreSQL on Docker
// 2. times the queries that the tills and the back office will run, and shows which ones read a whole big table
// 3. lists foreign keys that have no index
// 4. sells at full speed from many tills at once, with reports running at the same time, and compares with the expected peak
//
// It deletes and recreates ONLY the database "bms_speed".
// Smaller / bigger:  set SPEED_DAYS=30   (default 365)      Other container:  set PG_CONTAINER=my-postgres
// The expected peak is an ASSUMPTION (set PEAK_TPS): 15 tills, one receipt every 8 seconds each = 2 receipts per second.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";

const CONTAINER = process.env.PG_CONTAINER || "local-postgres";
const DB = "bms_speed";
const DAYS = Number(process.env.SPEED_DAYS || 365),
  PER_DAY = 300;
const PEAK_TPS = Number(process.env.PEAK_TPS || 2);
const here = (f) => new URL(f, import.meta.url);

function sh(cmd, input) {
  const r = spawnSync("docker", ["exec", "-i", CONTAINER, "sh", "-c", cmd], {
    input,
    encoding: "utf8",
    maxBuffer: 256e6,
  });
  if (r.status !== 0) {
    console.error(r.stderr || r.error?.message || "docker failed");
    process.exit(1);
  }
  return r.stdout;
}
const psql = (db, sql, flags = "-q -At") =>
  sh(
    `psql -U "$POSTGRES_USER" -d ${db} -v ON_ERROR_STOP=1 -P pager=off ${flags}`,
    sql,
  );
const run = (cmd) =>
  new Promise((res) => {
    const p = spawn("docker", ["exec", CONTAINER, "sh", "-c", cmd]);
    let o = "";
    p.stdout.on("data", (d) => (o += d));
    p.stderr.on("data", (d) => (o += d));
    p.on("close", () => res(o));
  });

// ---------------------------------------------------------------------------
console.log(`\n1. Making ${DB} (${DAYS} days)`);
psql("postgres", `drop database if exists ${DB} with (force);`);
psql(
  "postgres",
  `create database ${DB}; alter database ${DB} set timezone = 'Asia/Phnom_Penh';`,
);
psql(
  DB,
  fs.readFileSync(here("schema.sql"), "utf8"),
  "-q --single-transaction",
);
psql(DB, fs.readFileSync(here("data-quality.sql"), "utf8"), "-q");
let t0 = Date.now();
psql(
  DB,
  fs.readFileSync(here("speed-seed.sql"), "utf8"),
  `-q -v days=${DAYS} -v per_day=${PER_DAY}`,
);
const size = psql(
  DB,
  `select pg_size_pretty(pg_database_size('${DB}'))`,
).trim();
const big = psql(
  DB,
  `select relname || ' ' || to_char(reltuples, 'FM999,999,999') from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and reltuples > 100000 order by reltuples desc`,
)
  .trim()
  .split("\n");
const sizes = psql(
  DB,
  `select relname || ' ' || pg_size_pretty(pg_total_relation_size(oid)) from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' order by pg_total_relation_size(oid) desc limit 5`,
)
  .trim()
  .split("\n");
console.log(`  largest (with indexes): ${sizes.join(", ")}`);
console.log(
  `  loaded in ${((Date.now() - t0) / 1000).toFixed(0)} s, database size ${size}`,
);
console.log(`  biggest tables: ${big.join(", ")}`);
const dq = psql(
  DB,
  `select count(*) from bms_data_quality() where severity = 'error' and bad_rows > 0`,
).trim();
console.log(`  data-quality errors in this data: ${dq}`);

// ---------------------------------------------------------------------------
console.log("\n2. Query times (second run, data in memory)");
const rc = Math.floor(DAYS * 5 * PER_DAY * 0.8); // a receipt in the middle of the year
const sample = psql(
  DB,
  `select receipt_no || '|' || shift_id || '|' || id from sale where id = ${rc}`,
)
  .trim()
  .split("|");
const iso = (n) => psql(DB, `select (current_date - ${n})::text`).trim();
const [FROM, TO, DAY] = [iso(30), iso(1), iso(5)]; // the last 30 days, and one day
const QUERIES = [
  // [name, sql, limit ms]
  [
    "Till: find an item by barcode",
    `select i.*, b.pack_id from item_barcode b join item i on i.id = b.item_id where b.company_id = 1 and b.code = '8850000001500' and b.is_active and i.is_active`,
    5,
  ],
  [
    "Till: the price list of one site (3000 items)",
    `select * from v_branch_item where branch_id = 1 and is_on`,
    150,
  ],
  [
    "Till: open a receipt by number (reprint)",
    `select s.*, l.* from sale s join sale_line l on l.sale_id = s.id where s.receipt_no = '${sample[0]}'`,
    5,
  ],
  [
    "Till: receipts of one shift",
    `select * from sale where shift_id = ${sample[1]} order by sold_at`,
    20,
  ],
  [
    "Close shift: cash that should be in the drawer",
    `select * from v_shift_cash where shift_id = ${sample[1]}`,
    50,
  ],
  [
    "Manager: cash in the safe",
    `select * from v_safe_balance where branch_id = 1`,
    1000,
  ],
  [
    "Stock: balance of one item at one site",
    `select * from stock_balance where branch_id = 1 and item_id = 1500`,
    5,
  ],
  [
    "Stock: last 50 movements of one item at one site",
    `select * from stock_movement where branch_id = 1 and item_id = 1500 order by moved_at desc limit 50`,
    20,
  ],
  [
    "Stock: items below the minimum, one site",
    `select b.item_id, b.on_hand, v.min_stock from stock_balance b join v_branch_item v on v.branch_id = b.branch_id and v.item_id = b.item_id where b.branch_id = 1 and b.on_hand < v.min_stock`,
    300,
  ],
  [
    "Stock: available to promise, one item",
    `select * from v_stock_available where branch_id = 6 and item_id = 10`,
    20,
  ],
  [
    "Inbox: pending approvals of one site",
    `select * from approval_request where branch_id = 1 and status = 'pending' order by requested_at`,
    10,
  ],
  [
    "Audit: everything about one receipt",
    `select * from audit_log where subject_type = 'sale' and subject_id = ${sample[2]}`,
    10,
  ],
  [
    "Audit: last 100 actions of one site",
    `select * from audit_log where branch_id = 1 order by at desc limit 100`,
    20,
  ],
  [
    "Wholesale: what one customer owes",
    `select sum(balance_usd) from v_invoice_balance where customer_id = 150`,
    100,
  ],
  [
    "Wholesale: all customers over the credit limit",
    `select b.customer_id, sum(b.balance_usd) from v_invoice_balance b join customer c on c.id = b.customer_id group by 1, c.credit_limit_usd having sum(b.balance_usd) > c.credit_limit_usd`,
    1500,
  ],
  [
    "Report: sales per day, one site, one month",
    `select business_date, count(*), sum(total_usd) from sale where branch_id = 1 and business_date between '${FROM}' and '${TO}' and status = 'completed' group by 1 order by 1`,
    300,
  ],
  [
    "Report: sales per site, one month",
    `select branch_id, sum(total_usd) from sale where business_date between '${FROM}' and '${TO}' group by 1`,
    800,
  ],
  [
    "Report: top 20 items of the month",
    `select l.item_id, sum(l.qty) q from sale_line l join sale s on s.id = l.sale_id where s.business_date between '${FROM}' and '${TO}' group by 1 order by q desc limit 20`,
    2000,
  ],
  [
    "Report: profit per item, one month, one site",
    `select l.item_id, sum(l.qty * (l.unit_price - l.unit_cost)) from sale_line l join sale s on s.id = l.sale_id where s.branch_id = 1 and s.business_date between '${FROM}' and '${TO}' group by 1`,
    2000,
  ],
  [
    "Report: payments per method, one day, all sites",
    `select method, currency, sum(amount_usd) from payment p join sale s on s.id = p.sale_id where s.business_date = '${DAY}' group by 1, 2`,
    500,
  ],
  [
    "Weekly check: all data-quality checks",
    `select * from bms_data_quality() where bad_rows > 0`,
    60000,
  ],
];
const slow = [];
for (const [name, sql, limit] of QUERIES) {
  const explain = (q) =>
    JSON.parse(psql(DB, `explain (analyze, buffers, format json) ${q}`))[0];
  explain(sql);
  const e = explain(sql);
  const scans = new Set();
  (function walk(p) {
    if (p["Node Type"] === "Seq Scan" && p["Actual Rows"] !== undefined) {
      const big =
        p["Plan Rows"] > 100000 ||
        p["Actual Rows"] * (p["Actual Loops"] || 1) > 100000;
      scans.add(p["Relation Name"] + (big ? " (BIG)" : ""));
    }
    (p.Plans || []).forEach(walk);
  })(e.Plan);
  const ms = e["Execution Time"],
    ok = ms <= limit;
  if (!ok) slow.push(name);
  console.log(
    `  ${ok ? "ok  " : "SLOW"} ${ms.toFixed(1).padStart(8)} ms  (limit ${limit})  ${name}${scans.size ? "   reads whole table: " + [...scans].join(", ") : ""}`,
  );
}

// ---------------------------------------------------------------------------
console.log(
  "\n3. Foreign keys without an index (matters on big tables: a join or a delete reads the whole table)",
);
const noIndex = psql(
  DB,
  `
select c.conrelid::regclass || '.' || a.attname || '  (' || to_char(r.reltuples, 'FM999,999,999') || ' rows)'
from pg_constraint c
join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
join pg_class r on r.oid = c.conrelid
where c.contype = 'f' and array_length(c.conkey, 1) = 1
  and not exists (select 1 from pg_index i where i.indrelid = c.conrelid and i.indkey[0] = c.conkey[1] and i.indisvalid)
  and r.reltuples > 10000
order by r.reltuples desc`,
)
  .trim()
  .split("\n")
  .filter(Boolean);
console.log(
  noIndex.length
    ? noIndex.map((l) => "  " + l).join("\n")
    : "  none on tables over 10,000 rows",
);

// ---------------------------------------------------------------------------
console.log(
  `\n4. Load: connections selling at full speed, 4 people running reports at the same time (expected peak = ${PEAK_TPS} receipts/s)`,
);
// One receipt = what the API does: a number, the receipt, 3 lines, the payment, 3 stock rows (in item order, see README rule 1).
const sale = `
\\set b random(1,5)
\\set t random(1,3)
\\set till (:b - 1) * 3 + :t
\\set i1 random(1,1000)
\\set i2 random(1001,2000)
\\set i3 random(2001,3000)
begin;
select next_number('L-' || :b, '2027-01-01') as n \\gset
insert into sale (branch_id, receipt_no, channel, shift_id, till_id, cashier_id, business_date, fx_rate, list_usd, total_usd) values (:b, 'L-' || :b || '-' || :n, 'till', 900000 + :till, :till, :till + 1, current_date, 4100, 4.5, 4.5) returning id as sid \\gset
insert into sale_line (sale_id, no, item_id, item_name, unit, qty, list_price, unit_price) values (:sid, 1, :i1, 'x', 'pcs', 1, 1.5, 1.5) returning id as l1 \\gset
insert into sale_line (sale_id, no, item_id, item_name, unit, qty, list_price, unit_price) values (:sid, 2, :i2, 'x', 'pcs', 1, 1.5, 1.5) returning id as l2 \\gset
insert into sale_line (sale_id, no, item_id, item_name, unit, qty, list_price, unit_price) values (:sid, 3, :i3, 'x', 'pcs', 1, 1.5, 1.5) returning id as l3 \\gset
insert into payment (sale_id, direction, method, currency, amount, fx_rate, amount_usd, shift_id, received_by) values (:sid, 'in', 'cash', 'USD', 4.5, 4100, 4.5, 900000 + :till, :till + 1);
insert into stock_movement (branch_id, item_id, type, qty, created_by, sale_line_id) values (:b, :i1, 'sale', -1, :till + 1, :l1);
insert into stock_movement (branch_id, item_id, type, qty, created_by, sale_line_id) values (:b, :i2, 'sale', -1, :till + 1, :l2);
insert into stock_movement (branch_id, item_id, type, qty, created_by, sale_line_id) values (:b, :i3, 'sale', -1, :till + 1, :l3);
commit;`;
const report = `
\\set b random(1,5)
select business_date, count(*), sum(total_usd) from sale where branch_id = :b and business_date between '${FROM}' and '${TO}' group by 1;
select l.item_id, sum(l.qty) q from sale_line l join sale s on s.id = l.sale_id where s.business_date = '${DAY}' and s.branch_id = :b group by 1 order by q desc limit 20;
select * from v_safe_balance where branch_id = :b;`;
sh(`cat > /tmp/bms_sale.sql`, sale);
sh(`cat > /tmp/bms_report.sql`, report);

const pg = (file, clients, secs) =>
  `pgbench -U "$POSTGRES_USER" -n -f /tmp/${file} -c ${clients} -j ${Math.min(clients, 4)} -T ${secs} ${DB}`;
const num = (o, re) => {
  const m = o.match(re);
  return m ? Number(m[1]) : NaN;
};
console.log(
  "  connections   receipts/s   x peak   avg ms   failed   (reports running: 4 people)",
);
const rows = [];
// This PostgreSQL allows 100 connections. The API shares a small pool, so 90 is more than it will ever hold.
for (const clients of [15, 30, 60, 90]) {
  const [sOut, rOut] = await Promise.all([
    run(pg("bms_sale.sql", clients, 20)),
    run(pg("bms_report.sql", 4, 20)),
  ]);
  const tps = num(sOut, /tps = ([\d.]+)/),
    lat = num(sOut, /latency average = ([\d.]+)/),
    failed = num(sOut, /number of failed transactions: (\d+)/) || 0;
  const rtps = num(rOut, /tps = ([\d.]+)/);
  rows.push({ clients, tps, lat, failed });
  console.log(
    `  ${String(clients).padStart(11)}   ${tps.toFixed(0).padStart(10)}   ${(tps / PEAK_TPS).toFixed(0).padStart(5)}x   ${lat.toFixed(1).padStart(6)}   ${String(failed).padStart(6)}   (reports ${rtps.toFixed(1)}/s)`,
  );
}

const bad = psql(
  DB,
  `select count(*) from stock_balance b where on_hand <> (select sum(qty) from stock_movement m where m.branch_id = b.branch_id and m.item_id = b.item_id)`,
).trim();
const dq2 = psql(
  DB,
  `select count(*) from bms_data_quality() where severity = 'error' and bad_rows > 0`,
).trim();
console.log(
  `\n  after the load: stock numbers that differ from their history = ${bad}, data-quality errors = ${dq2}`,
);
const last = rows.at(-1);
const slowLoad = rows.some((r) => r.tps < PEAK_TPS * 10 || r.failed > 0);
console.log(
  `\n${slow.length} slow queries${slow.length ? ": " + slow.join("; ") : ""}`,
);
console.log(`${noIndex.length} foreign keys without index on big tables`);
console.log(
  `Load: ${rows.map((r) => `${r.clients} connections ${r.tps.toFixed(0)}/s`).join(", ")}; ${slowLoad ? "BELOW 10x peak or failures" : "at least 10x the expected peak, no failures"}\n`,
);
sh("rm -f /tmp/bms_sale.sql /tmp/bms_report.sql");
process.exit(slow.length || slowLoad || bad !== "0" || dq2 !== "0" ? 1 : 0);
