# BMS database design

**Status:** accepted 2026-12-11 (updated 2026-12-14 for demo `v18`). 100 tables, 96 tests, tested on PostgreSQL 18 in Docker. Internal: do not send to the client.

| File | What it is |
|---|---|
| [diagram.html](diagram.html) | **Start here.** The relation diagram. Open it in a browser and click around. |
| [schema.sql](schema.sql) | The real design: every table, rule and index |
| [database-reference.md](database-reference.md) | Every table written out: columns, data types, validation, relationships, indexes, triggers. Built from `schema.sql` by `python build-reference.py`; do not edit by hand |
| [flow-check.sql](flow-check.sql) | 96 tests: business flows, database rights, and the data-quality checks |
| [backup-test.mjs](backup-test.mjs) | `npm run backup-test`: backs up, deletes the original, restores, and compares every row |
| [speed-test.mjs](speed-test.mjs), [speed-seed.sql](speed-seed.sql) | `npm run speed-test`: a year of data, query times, and load at many times the peak |
| [data-quality.sql](data-quality.sql) | `bms_data_quality()`: checks that numbers add up. Run it after every import and every week |

To see the tables in pgAdmin: open database `bms_design`.

To test again after a change (it makes `bms_design` new, and draws the diagram again):

```powershell
cd D:\project\docs\database
npm install
npm run check
```

> Never keep real data in `bms_design`. The test deletes it every time. It does not touch your other databases.

---

## 1. Decisions

**Accepted by the project lead on 2026-12-11:**

| # | Decision | Reason |
|---|---|---|
| 1 | **One database = one company.** Site tables have `branch_id` only. A second client gets a second database. | Simpler, and it replaces the older plan of `company_id` on every table |
| 2 | **Stock is counted per site**, not per place inside a site. | The demo has no screen for moving goods from kitchen to bar |
| 3 | **Delivery stock goes down when the rider takes the goods.** If delivery fails, they come back. | The goods have left the shop. The demo does it later, so do not copy that. |
| 4 | **A dish already made does not return to stock** when its receipt is voided. | The food is gone |
| 5 | **Goods use the PO price** until the owner confirms the cost. | Profit is close to right from the first day |

**Still open, ask the client:**

| Question | If the answer changes |
|---|---|
| Is payroll in the project? | If not, remove 4 tables: `staff_pay` and the three that start with `payroll_`. Nothing else changes. |
| Is any business registered for VAT? | The VAT rate is one number in `company`. Receipts may need a different layout. |

---

## 2. Problems found in the demo

The demo is the specification, so the team would copy these. Both `schema.sql` and the prototype (`demo/`, migration `v18`) now align on items **#1–#5** below; item **#6** (`person.pin_hmac`) remains a backend-only cryptographic rule because browser `localStorage` cannot hold a server-only HMAC secret.

| # | Problem | Where | What the real system does | Status in `demo/` (`v18`) |
|---|---|---|---|---|
| 1 | The receipt number has no year. `RCP-01-1211-0001` is the same in 2026 and 2027. | `data.js` `receiptPrefix` / `nextReceiptNumber` | Add the 2-digit year: `RCP-RR-YYMMDD-NNNN` (e.g. `RCP-01-261214-0001`) | **Fixed (`v18`)** — 16-char `RCP-RR-YYMMDD-NNNN` generated; legacy 14-char seeded receipts still resolve |
| 2 | Voiding a restaurant receipt puts the coffee and milk **back into stock**, even if the drink was made. | `data.js` `askVoidRecipeOutcome` / `recordApprovalStock` | `sale_return_line.outcome = already_made` | **Fixed (`v18`)** — voiding a recipe sale asks `already_made` vs `unmade` and skips restocking prepared ingredients |
| 3 | 100 cans received, then two bills of 60 each. **Both pass**, so the supplier is paid for 120. | `ops-data.js` `opsBilledQtyForPo` / `opsBillFlags` | `v_po_line_progress` adds up all bills of the PO | **Fixed (`v18`)** — cumulative billed qty checked across all active bills of the PO |
| 4 | Cash from riders and from wholesale customers is **not in any drawer or safe**. It can disappear and no report shows it. | `manager-data.js` `safeBalance` & `cash.html` | `v_safe_balance` counts it | **Fixed (`v18`)** — `safeBalance` and `cash.html` include settled COD handovers and direct wholesale cash (`OR-...`) |
| 5 | The $1 delivery fee is collected from the customer but is **not in the sale**. | `ops-data.js` `opsCompleteOnline` | The fee is a line of the sale (`item.kind = 'service'`) | **Fixed (`v18`)** — delivery fee (`DELIVERY_SKU`, e.g. `$1` / order fee) appended as a service line on completed online sales |
| 6 | A PIN stored with a normal password hash cannot be searched, but the till finds people by PIN alone. | `data.js` `verifyPinLogin` | `person.pin_hmac` can be searched, and two people cannot have the same PIN | **Backend-only** — enforced by the server API + `person.pin_hmac` unique index |

---

## 3. How it works

**Stock** is the center. Nobody edits a stock number. Every change is one row in `stock_movement`, with the document that caused it, and the database adds it up into `stock_balance`.

| What happens | Table | Stock |
|---|---|---|
| Goods arrive from a supplier | `goods_receipt` | + |
| A receipt is paid | `sale` | − |
| A rider takes a delivery | `delivery_order` | − (comes back if it fails) |
| A dish is sent to the kitchen | `order_round` | − ingredients |
| A wholesale invoice is confirmed | `sales_invoice` | − |
| The warehouse sends, the site receives | `stock_transfer` | − then + |
| Staff count and find a difference | `stock_count` | + or − |
| Something is broken or wasted | `stock_adjustment` | − |

**Customer money** is in one table, `payment`: the till, wholesale and refunds.

**Approvals** are in one table, `approval_request`, so every kind of approval follows the same rules.

---

## 4. Which rules are protected, and where

A rule in the **database** holds even if the API has a bug. A rule in the **API** must be written and tested by the team.

| Rule | Database | API |
|---|:-:|:-:|
| You cannot approve your own work | ✓ | |
| A rejection needs a reason, and a decision never changes | ✓ | |
| Nobody can edit or delete the audit log or stock history | ✓ | |
| The same document never moves stock twice | ✓ | |
| A dish or a delivery is not cut from stock again at payment | ✓ | |
| A dish already made does not go back to stock | ✓ | |
| A transfer never sends more than there is | ✓ | |
| One open shift per till, one open bill per table | ✓ | |
| The same bank transfer or supplier bill is not recorded twice | ✓ | |
| Nobody is paid twice for the same month | ✓ | |
| Permission, site and feature check on every request | | ✓ |
| PIN check before a decision | | ✓ |
| Approval limits ($20, $50, $200...) and what goes to the owner | | ✓ |
| Cost and profit are hidden without `cost.view` | | ✓ |
| The receiver is not the person who made the PO | | ✓ |
| A customer is not over the credit limit | | ✓ |
| You cannot return more than was sold, or pay more than is owed | | ✓ |
| A flagged supplier bill cannot be paid | | ✓ |

---

## 5. Rules for the developers

1. **Save stock rows in item order** (`ORDER BY item_id`). With 20 busy tills and only 5 different items, the wrong order made 18% of sales fail. The correct order: 0%.
2. **One action = one transaction.** The sale, payment and stock rows are saved together or not at all.
3. **Only `shared/stock-ledger` writes `stock_movement`.**
4. **Taking a delivery job** is one statement: `UPDATE ... WHERE id = ? AND status = 'ready' AND rider_id IS NULL`. If 0 rows change, another rider was first.
5. TypeORM returns `bigint` and `numeric` as **text**. Use one shared converter, and never `parseFloat` for money.
6. `business_date` uses Cambodia time (`Asia/Phnom_Penh`). PostgreSQL in Docker starts in UTC, so set the time zone on the database (`check.mjs` shows how) and let the API choose the date.
7. In production, the API signs in with a database user that **does not own the tables**. An owner can switch the protections off.

---

## 6. What was tested, and what was not

**Tested:**

- 96 tests pass, from opening stock to salary, the database rights, and the data-quality checks.
- Database rights: the API user (`bms_app`) cannot change `stock_balance`, edit the history or audit log, empty a table or change the structure. The report user (`bms_readonly`) cannot read passwords or PINs. Removing the rights on purpose makes 5 tests fail.
- Data quality: 24 checks on numbers that must add up (stock vs history, receipt vs lines, payment vs rate, voids, shifts, bills, approvals, files). They are quiet on the test data and they find wrong data planted on purpose.
- The tests can fail: 5 rules were removed on purpose, and each time the tests found it.
- 20 people sent 30 cans at the same moment with 100 in stock. Exactly 3 were accepted.
- 20 tills at the same time on this computer: more than 300 receipts per second.

**Not tested:**

- Failover and replication, and a backup of a real server. Only the restore from a file is tested (section 7).
- Real client volume. The test assumes 300 receipts per day per site, 5 sites, 3 lines per receipt. If the client is much bigger, run `SPEED_DAYS=... npm run speed-test` again.
- CPU and memory of the real server. The test ran on one developer computer in Docker.
- Encryption, patching, monitoring and alerts. The database roles have no login yet: the installer creates the login with a password.
- Photos: only logo, person, item, supplier bill scan and (optional) delivery proof have a file link. The demo has no other photo field.
- The API rules in section 4. They do not exist yet.
- The TypeORM entities.
- Real client data from Excel.
- The design comes from the docs and the shared scripts of the demo. I did not read all 103 pages line by line.

**Left out on purpose:** online shop, member points, quotations, offline selling, accounting.

---

## 7. Backup and restore

`npm run backup-test` does a disaster on a copy: it makes a database with the test data, backs it up with `pg_dump`, **deletes the original**, restores it from the file, then compares. Result: **every row of all 100 tables is the same** (count and checksum), and so are the triggers, constraints, indexes, comments, rights, identity counters and the timezone. The restored database still refuses editing the audit log and changing stock by hand. A backup file cut in half is refused with an error, so a broken backup never looks fine.

| Size | Backup | Restore |
|---|---|---|
| 176 rows | 0.5 s | 6 s (mostly rebuilding the 100 tables) |
| 1,000,176 rows | 1.5 s | 9.5 s |

This was one computer with test data, so treat it as a guide: a real shop after a year will be bigger. Run the test again with real data size before go-live.

**What the test found. Write these in the restore procedure:**

1. **Back up and restore with `--create`.** Without it the database timezone (`Asia/Phnom_Penh`) is lost, and every time and every "today" is wrong by hours. This was found by the first run of the test.
2. **Roles are not in the database backup.** `bms_app` and `bms_readonly` live in the server. Also save them with `pg_dumpall --roles-only`, or the restore on a new server has no rights and the API cannot connect.
3. **After importing rows with fixed ids (Excel import), set the counters:** `select setval(pg_get_serial_sequence('item','id'), (select max(id) from item));` for every table. Otherwise the next new row tries id 1 and fails. The test data has this problem on purpose, because it uses fixed ids.
4. **Files (photos, scans) are not in the database.** The backup must copy the file folder too, at the same time. A restored database that points to missing photos is not a full restore.

**RPO and RTO: the client must decide. A proposal:**

| | What it means | Proposal for one shop | How |
|---|---|---|---|
| RPO | How much work can be lost | Up to 24 hours is not acceptable for a till. Aim for **15 minutes** or less | `pg_dump` every night **plus** WAL archiving (point-in-time recovery), or a replica |
| RTO | How long until the system works again | **2 hours** | A written restore procedure and a spare server. The restore itself takes minutes, finding the file and the people takes the rest |

A nightly `pg_dump` alone means **losing up to one day of sales** if the disk dies at 5 p.m. That is the minimum, not a good answer. Keep copies in two places (the same computer is not a backup), and **test a restore every month**, because a backup that was never restored is not proven.

---

## 8. Speed and load

`npm run speed-test` builds a year of data (5 selling sites, 3 tills each, 300 receipts per day per site): **547,500 receipts, 1.6 million lines and stock rows, 550,000 payments, 550,000 audit rows, 1.2 GB**. Then it times 21 queries with `EXPLAIN ANALYZE` and sells at full speed from many connections while 4 people run reports. **The volume and the "expected peak" (2 receipts per second) are my assumptions. The client has not given a number. Ask them.**

**Queries on a year of data (all inside their limit):**

| What | Time |
|---|---|
| Till: find by barcode, open a receipt, balance of one item, receipts of a shift | 0.1 to 0.4 ms |
| Till: the whole price list of a site (3000 items) | 5 ms |
| Last 50 stock movements of one item; audit of one receipt | under 1 ms |
| Safe balance; what one wholesale customer owes | 1.6 ms; 0.4 ms |
| Customers over their credit limit (all) | 25 ms |
| Sales per day for a month; per site for a month | 7 ms; 19 ms |
| Top 20 items of the month; profit per item for a month | 240 ms; 165 ms |
| **Weekly data check** (all 24 checks, reads everything) | **30 s** (run it at night; it grows with data, about 2.5 minutes after 5 years) |

**Load (sell a full receipt: number, receipt, 3 lines, payment, 3 stock rows, with reports running):**

| Connections | Receipts per second | Times the expected peak | Failed |
|---|---|---|---|
| 15 | 217 | 109 | 0 |
| 30 | 226 | 113 | 0 |
| 60 | 205 | 102 | 0 |
| 90 | 191 | 95 | 0 |

So the database sells about 100 times the expected peak with nothing failing, and after the load every stock number still equals its history. More connections do **not** make it faster, only slower for each person.

**What the test found, and what was done:**

1. **Slow customer balance (123 ms on one year).** `v_invoice_balance` added up all 550,000 payments before it picked the customer. It is now a lookup per invoice (0.4 ms). `v_bill_balance` had the same shape and got the same fix. This runs on every wholesale invoice (credit limit), so it matters.
2. **8 missing indexes added** for queries people will run: sales by cashier, by customer; payments by cashier; audit by person; stock movements by item across sites and by receipt line; stock by item; refund payments.
3. **19 foreign keys have no index on purpose.** They are "who" columns (`created_by`, `voided_by`, `session_id`) and links to documents that are never deleted. An index on each would slow every receipt for a query nobody runs. If a screen needs one later, add it then.
4. **Connection limit.** PostgreSQL in Docker allows 100 connections. The first run with 100 and 200 connections failed with "too many clients". **The API must use a connection pool** (about 20 connections), and the 200 users share it. Never one connection per user or per till.
5. **Disk growth: about 1.2 GB per year** at this volume. `stock_movement` is the largest (530 MB with indexes), then `sale_line`. Plan the disk for 5 years (about 6 GB), plus the audit log, which will grow more when the real API writes before and after values.
6. **The test caught my own mistake**: the data-quality check "date in the future" found 30,000 sales that my seed had put after today. I fixed the seed.

