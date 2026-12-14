# M4 · Restaurant and kitchen · M5 · Delivery, owner, reports, Telegram, backups · M6 · Testing version.
from common import T, L, A, W, Q

REST = "docs/business-flows.md (Restaurant) · review-and-recommendations.md A2-A5"

# ───────────────────────── T-029 · Tables ─────────────────────────
ACT = "T-029"
T("TB01", ACT, 6, "Restaurant | Table | Tables, floor areas and open/close/move API", "API", "Feature", "High", A, 5, ["E09", "PS01"],
  goal="Restaurant staff open, move and close tables.",
  where={"API": "api/src/app/resources/08-restaurant/01-table/", "Endpoint": "GET /api/restaurant/table?branch · POST /:id/open · POST /:id/move · POST /:id/close", "Copy": "prototype/demo/cashier/tables/tables.html", "Rules": REST},
  flow=["Table and area tables; an open table holds one order.", "Feature guard: tables must be on for the branch (B05)."],
  done=["Open, move and close work", "Branch without tables gets errors.feature.off"])

T("TB02", ACT, 7, "Restaurant | Table | Floor map screen", "Web", "Feature", "High", W, 8, ["TB01", "W03"],
  goal="Staff see every table's state at a glance.",
  where={"Web": "web/src/app/resources/08-restaurant/01-table/", "Page": "/restaurant/table", "Copy": "prototype/demo/cashier/tables/tables.html"},
  flow=["Areas as tabs; table cards with state, time open and total; tap to open the order."],
  done=["Same look as the prototype on tablet and till"])

# ───────────────────────── T-030 · Orders in rounds ─────────────────────────
ACT = "T-030"
T("OR01", ACT, 7, "Restaurant | Order | Order lines, notes and send-to-kitchen rounds API", "API", "Feature", "High", A, 6, ["TB01", "PS02"],
  goal="Waiters add dishes with notes and send them to the kitchen in rounds.",
  where={"API": "api/src/app/resources/08-restaurant/01-table/", "Endpoint": "POST /api/restaurant/table/:id/line · POST /api/restaurant/table/:id/round", "Rules": REST + " · project-structure-plan.md §6 (example flow)"},
  flow=["Lines with notes; send round = one transaction: save round, cut stock (RE03), create kitchen tickets, audit.", "Idempotent (CO01)."],
  done=["Sending a round creates tickets and cuts stock once", "Repeating the send does nothing"])

T("OR02", ACT, 7, "Restaurant | Order | Table order screen", "Web", "Feature", "High", W, 8, ["OR01", "TB02"],
  goal="Waiters take orders at the table.",
  where={"Web": "web/src/app/resources/08-restaurant/01-table/ (table-order.component.ts)", "Page": "/restaurant/table/:id", "Copy": "prototype/demo/cashier/tables/table-order.html"},
  flow=["Menu grid, notes per line, send round, rounds history, go to pay."],
  done=["Same look as the prototype", "Sent lines are locked from editing"])

# ───────────────────────── T-032 · Recipes and stock cut ─────────────────────────
ACT = "T-032"
T("RE01", ACT, 6, "Restaurant | Recipe | Recipe tables and API", "API", "Feature", "High", L, 5, ["G02"],
  goal="Each dish lists the ingredients it uses.",
  where={"API": "api/src/app/resources/04-catalog/04-recipe/", "Endpoint": "GET/PUT /api/catalog/recipe/:productId", "Copy": "prototype/demo/admin/products/edit-recipe.html"},
  flow=["recipe, recipe_line (ingredient, qty, unit)."],
  done=["Demo dishes have their recipes after seed"])

T("RE02", ACT, 7, "Restaurant | Recipe | Recipe editor screen", "Web", "Feature", "Normal", Q, 6, ["RE01", "W07"],
  goal="Owner edits dish recipes.",
  where={"Web": "web/src/app/resources/04-catalog/04-recipe/", "Page": "/catalog/recipe/:productId", "Copy": "prototype/demo/admin/products/edit-recipe.html"},
  flow=["Ingredient search, quantity and unit per line, cost per dish (cost.view only)."],
  done=["Same look as the prototype"])

T("RE03", ACT, 7, "Restaurant | Recipe | Stock cut at send to kitchen; lines marked deducted (A2)", "API", "Feature", "Highest", L, 6, ["RE01", "H02"],
  goal="Ingredients leave stock when the round is sent, never twice.",
  where={"API": "api/src/app/shared/stock-ledger/ (recipe explode) · resources/08-restaurant/", "Rules": "review-and-recommendations.md A2"},
  flow=["Explode recipes into ingredient movements in the send-round transaction; mark lines deducted.", "Payment skips deducted lines (PS03)."],
  done=["Send then pay cuts stock once", "Open table at night close shows no false shortage"])

# ───────────────────────── T-031 · Kitchen ─────────────────────────
ACT = "T-031"
T("KI01", ACT, 7, "Kitchen | Ticket | Kitchen and bar ticket API: list by station, mark ready", "API", "Feature", "High", A, 5, ["OR01"],
  goal="Kitchen and bar see their tickets in order.",
  where={"API": "api/src/app/resources/08-restaurant/02-kitchen/", "Endpoint": "GET /api/restaurant/kitchen?station · POST /api/restaurant/kitchen/ticket/:id/ready", "Copy": "prototype/demo/ops/kitchen/kitchen.html"},
  flow=["Tickets per station (kitchen, bar) oldest first; ready per line or per ticket."],
  done=["Ready status reaches the table screen"])

T("KI02", ACT, 8, "Kitchen | Live | restaurant.kitchen.changed and table.changed events", "API", "Feature", "High", L, 3, ["KI01", "W10"],
  goal="Kitchen and table screens update without refresh.",
  where={"API": "api/src/app/realtime/", "Rules": "docs/project-structure-plan.md §6 (which screens are live)"},
  flow=["Emit on round sent, dish ready, dish cancelled, bill paid; ids only."],
  done=["Events reach only that branch's kitchen and table screens"])

T("KI03", ACT, 8, "Kitchen | Screen | Kitchen and bar screen (one screen for both demo pages)", "Web", "Feature", "High", Q, 8, ["KI02", "W03"],
  goal="Cooks see new tickets instantly and mark them ready.",
  where={"Web": "web/src/app/resources/08-restaurant/02-kitchen/", "Page": "/restaurant/kitchen?station=", "Copy": "prototype/demo/ops/kitchen/kitchen.html · cashier/display/kitchen.html"},
  flow=["Ticket columns by time; tap to mark ready; sound on new ticket."],
  done=["New ticket appears within 2 seconds", "Works on a kitchen tablet"])

# ───────────────────────── T-033 · Cancel after send ─────────────────────────
ACT = "T-033"
T("CS01", ACT, 8, "Restaurant | Cancel | Cancel a sent dish: approval, return or waste (A3)", "API", "Feature", "High", A, 5, ["OR01", "AP02", "U05"],
  goal="A sent dish can be cancelled only with a manager's approval.",
  where={"API": "api/src/app/resources/08-restaurant/01-table/", "Endpoint": "POST /api/restaurant/table/:id/line/:lineId/cancel", "Rules": "review-and-recommendations.md A3 · business-flows.md (Approvals: over $20 → owner)"},
  flow=["Request through approvals; not cooked → ingredients back to stock; cooked → waste."],
  done=["Not cooked returns stock; cooked records waste"])

T("CS02", ACT, 8, "Restaurant | Cancel | Cancel dish in the table order screen", "Web", "Feature", "Normal", W, 3, ["CS01", "OR02"],
  goal="Waiters request a cancel from the order.",
  where={"Web": "web/src/app/resources/08-restaurant/01-table/", "Copy": "prototype/demo/cashier/tables/table-order.html (cancel)"},
  flow=["Cancel button on sent lines; cooked yes/no; reason; manager PIN."],
  done=["Cancel request reaches the manager"])

# ───────────────────────── T-034 · Split bill ─────────────────────────
ACT = "T-034"
T("SB01", ACT, 8, "Restaurant | Bill | Split bill by items or equally; table lock after first part (A4)", "API", "Feature", "High", A, 6, ["OR01", "PS03"],
  goal="A table pays in parts; each part is a sale at the till.",
  where={"API": "api/src/app/resources/08-restaurant/01-table/", "Endpoint": "POST /api/restaurant/table/:id/split · POST /api/restaurant/table/:id/part/:partId/pay", "Rules": "review-and-recommendations.md A4"},
  flow=["Split by items or by N; parts become carts; table closes when all parts are paid.", "After the first part is paid: no new dishes, no cancels."],
  done=["Parts add up to the table total", "Table locked after the first payment"])

T("SB02", ACT, 8, "Restaurant | Bill | Split bill screen", "Web", "Feature", "Normal", W, 6, ["SB01"],
  goal="Cashiers split a table's bill.",
  where={"Web": "web/src/app/resources/08-restaurant/01-table/ (split-bill.component.ts)", "Copy": "prototype/demo/cashier/tables/table-order.html (split)"},
  flow=["Choose items per part or equal N; pay each part with the payment dialog."],
  done=["Same flow as the prototype"])

T("SB03", ACT, 9, "Test | Restaurant | Split bill and lock tests", "Test", "Task", "Normal", L, 3, ["SB01"],
  goal="Prove split totals and the lock.",
  where={"API tests": "api/test/08-restaurant/split.e2e-spec.ts"},
  flow=["Split by items and by 3; pay parts; try adding a dish after the first part."],
  done=["Tests in CI"])

# ───────────────────────── T-035 · Daily close ─────────────────────────
ACT = "T-035"
T("DC01", ACT, 8, "Restaurant | Close | Daily stock close by place; not counted ≠ zero (A5)", "API", "Feature", "High", A, 6, ["RE03", "U01"],
  goal="At night, ingredients are counted by place; empty lines stay 'not counted'.",
  where={"API": "api/src/app/resources/08-restaurant/04-daily-close/", "Endpoint": "POST /api/restaurant/daily-close · PUT /:id/lines · POST /:id/finish", "Copy": "prototype/demo/manager/daily-close/create-close.html", "Rules": "review-and-recommendations.md A5"},
  flow=["Places: kitchen, bar, dry store.", "Open tables excluded from expected stock.", "Differences over $20 or any not-counted item go to the owner."],
  done=["Not counted stays empty and is reported", "Open table causes no false shortage"])

T("DC02", ACT, 8, "Restaurant | Close | Daily close screens", "Web", "Feature", "High", Q, 6, ["DC01"],
  goal="Managers do the night count on a tablet.",
  where={"Web": "web/src/app/resources/08-restaurant/04-daily-close/", "Page": "/restaurant/daily-close", "Copy": "prototype/demo/manager/daily-close/daily-close.html · create-close.html"},
  flow=["Place tabs, count entry, differences, finish."],
  done=["Same look as the prototype"])

T("DC03", ACT, 9, "Test | Restaurant | Table to kitchen to bill to daily close end to end", "Test", "Task", "High", L, 5, ["DC01", "SB01", "KI01"],
  goal="Prove the whole restaurant day on staging.",
  where={"API tests": "api/test/08-restaurant/restaurant-day.e2e-spec.ts", "Demo users": "prototype/demo-accounts.md (cashier, kitchen, manager)"},
  flow=["Open table, two rounds, one cancel (cooked), split bill, daily close with one item not counted."],
  done=["Stock, waste and variance correct", "Walk-through on staging noted in the task chat"])

# ───────────────────────── T-036 · Printing ─────────────────────────
ACT = "T-036"
T("PR01", ACT, 8, "Print | Agent | Branch print agent: receipt and kitchen jobs (ESC/POS)", "API", "Feature", "High", L, 8, ["KI01", "RC05"],
  goal="Receipts and kitchen tickets print on the branch printers.",
  where={"Files": "print-agent/ (small local service) · api/src/app/shared/print/ (job queue)", "Rules": "docs/technical-build-plan.md §11 (local print agent per branch)"},
  flow=["Server queues jobs per printer; agent polls or listens, prints ESC/POS, confirms.", "Khmer printed as an image when the printer cannot print it as text."],
  done=["Receipt and kitchen ticket print on the client's printers"])

T("PR02", ACT, 8, "Print | Layout | Kitchen ticket and invoice print layouts", "Web", "Feature", "Normal", Q, 4, ["RC05"],
  goal="Agreed layouts for every printout (gap from the review).",
  where={"Web": "web/src/app/shared/print/ (kitchen-ticket, invoice templates)", "Copy": "prototype/demo/ops/kitchen/kitchen.html · manager/invoices/view-invoice.html"},
  flow=["Kitchen ticket: table, round, time, dishes, notes, large text.", "Show sample printouts to the client for approval."],
  done=["Client approved the receipt, kitchen ticket and invoice samples"])

T("PR03", ACT, 9, "Print | Test | Khmer printing on the client's real printers", "Test", "Task", "High", L, 3, ["PR01"],
  goal="No surprises with Khmer text on cheap printers.",
  where={"Files": "client's receipt and kitchen printers"},
  flow=["Print every layout; photograph the results."],
  done=["Photos attached; all text readable"])

# ───────────────────────── T-037 · Delivery ─────────────────────────
ACT = "T-037"
DEL = "docs/business-flows.md (Delivery to the customer)"
T("DV01", ACT, 8, "Delivery | Task | Delivery tasks: create, rider takes (locked), delivered or not", "API", "Feature", "Normal", A, 8, ["PS03", "E09"],
  goal="Shops send goods with riders; the first rider to accept gets the job.",
  where={"API": "api/src/app/resources/10-delivery/", "Endpoint": "POST /api/delivery · POST /api/delivery/:id/take · POST /:id/delivered · POST /:id/failed", "Copy": "prototype/demo/ops/delivery/*.html", "Rules": DEL},
  flow=["Take is locked (two riders cannot take the same task).", "Delivered → becomes a sale and cuts stock; failed → reason, goods return."],
  rules=["Rider sees only own-site tasks", "Delivery feature must be on for the branch; it stays off unless the client confirmed it in C02"],
  done=["Two riders taking at once: one wins", "Delivered creates the sale"])

T("DV02", ACT, 9, "Delivery | COD | Cash on delivery handover and reconcile", "API", "Feature", "Normal", A, 4, ["DV01"],
  goal="Riders hand back COD cash; managers confirm receipt.",
  where={"API": "api/src/app/resources/10-delivery/", "Endpoint": "GET /api/delivery/cod · POST /api/delivery/cod/:riderId/settle", "Copy": "prototype/demo/ops/delivery/settle-cod.html", "Rules": DEL + " (step 4)"},
  flow=["Owed per rider; settle with cod.settle; audit."],
  done=["Rider's owed amount goes to zero after settle"])

T("DV03", ACT, 9, "Delivery | Live | delivery.task.changed event", "API", "Feature", "Normal", A, 2, ["DV01", "W10"],
  goal="Riders' lists update when a task is created or taken.",
  where={"API": "api/src/app/realtime/"},
  flow=["Emit to the site's riders on create and take."],
  done=["A taken task disappears from other riders' lists"])

T("DV04", ACT, 9, "Delivery | Rider | Rider screens: new tasks, my deliveries, my cash", "Web", "Feature", "Normal", Q, 8, ["DV03"],
  goal="Riders work from their phone.",
  where={"Web": "web/src/app/resources/10-delivery/03-rider/", "Page": "/delivery/rider", "Copy": "prototype/demo/ops/delivery/tasks.html · my-deliveries.html · my-cash.html"},
  flow=["Phone layout; take, delivered, failed with reason; cash owed."],
  done=["Same look as the prototype on a phone"])

T("DV05", ACT, 9, "Delivery | Board | New delivery, dispatcher board and COD settle screens", "Web", "Feature", "Normal", W, 8, ["DV02"],
  goal="Cashiers create deliveries; managers watch riders and settle cash.",
  where={"Web": "web/src/app/resources/10-delivery/ (01-new, 02-board, 04-cod)", "Page": "/delivery", "Copy": "prototype/demo/ops/delivery/new-delivery.html · delivery.html · settle-cod.html"},
  flow=["Create form; board per rider with goods and cash owed; settle."],
  done=["Same look as the prototype"])

# ───────────────────────── T-038 · Owner and manager overview ─────────────────────────
ACT = "T-038"
T("OW01", ACT, 9, "Home | Owner | Owner overview API: company and branch figures", "API", "Feature", "High", A, 6, ["PS03", "H04"],
  goal="The owner sees the whole company on one page.",
  where={"API": "api/src/app/resources/02-home/01-company/", "Endpoint": "GET /api/home/company?from&to", "Copy": "prototype/demo/admin/dashboard/dashboard.html", "Rules": "docs/business-flows.md (Owner overview)"},
  flow=["Sales, gross profit (cost.view), cash differences, waiting approvals, low stock, per branch."],
  done=["Figures match the sales and stock data on staging"])

T("OW02", ACT, 9, "Home | Owner | Owner overview screen", "Web", "Feature", "High", W, 8, ["OW01"],
  goal="Owner dashboard like the prototype.",
  where={"Web": "web/src/app/resources/02-home/01-company/", "Page": "/home/company", "Copy": "prototype/demo/admin/dashboard/dashboard.html"},
  flow=["KPI tiles, branch table, charts, links to inbox and reports."],
  done=["Same look as the prototype"])

T("OW03", ACT, 9, "Home | Manager | Manager overview API", "API", "Feature", "Normal", A, 4, ["OW01"],
  goal="Managers see their branch's day.",
  where={"API": "api/src/app/resources/02-home/02-branch/", "Endpoint": "GET /api/home/branch/:id", "Copy": "prototype/demo/manager/dashboard/dashboard.html"},
  flow=["Today's sales, open shifts, requests, low stock for the branch."],
  done=["Manager sees only their branch"])

T("OW04", ACT, 9, "Home | Manager | Manager overview screen", "Web", "Feature", "Normal", Q, 6, ["OW03"],
  goal="Manager dashboard like the prototype.",
  where={"Web": "web/src/app/resources/02-home/02-branch/", "Page": "/home/branch", "Copy": "prototype/demo/manager/dashboard/dashboard.html"},
  flow=["Tiles and lists as the prototype."],
  done=["Same look as the prototype"])

# ───────────────────────── T-039 · Reports and Excel export ─────────────────────────
ACT = "T-039"
T("RP01", ACT, 9, "Report | Sales | Sales report API", "API", "Feature", "High", A, 5, ["PS03"],
  goal="Sales by day, item, category, cashier and payment method.",
  where={"API": "api/src/app/resources/13-report/01-sales/", "Endpoint": "GET /api/report/sales?branch&from&to&group", "Copy": "prototype/demo/manager/reports/sales-report.html"},
  flow=["PostgreSQL queries; paged; branch scope."],
  done=["Totals match the receipts on staging"])

T("RP02", ACT, 9, "Report | Owner | Profit, stock value, shrinkage and daily variance APIs", "API", "Feature", "High", L, 8, ["PS03", "H04", "DC01"],
  goal="The owner's money reports.",
  where={"API": "api/src/app/resources/13-report/ (02-profit, 03-stock-value, 05-shrinkage, 06-daily-variance)", "Copy": "prototype/demo/admin/reports/profit-report.html · stock-value.html · shrinkage.html · daily-variance.html"},
  flow=["All need cost.view; numbers from sales lines cost and stock movements."],
  rules=["No cost figure without cost.view"],
  done=["Each report matches a hand check on the demo data"])

T("RP03", ACT, 9, "Report | Stock | Stock by place API", "API", "Feature", "Normal", A, 3, ["H04"],
  goal="Where stock sits across the company.",
  where={"API": "api/src/app/resources/13-report/04-stock-place/", "Copy": "prototype/demo/manager/reports/stock-places.html"},
  flow=["On hand per item per site and place."],
  done=["Matches on-hand data"])

T("RP04", ACT, 10, "Report | Screens | Sales and stock-by-place report screens", "Web", "Feature", "High", W, 8, ["RP01", "RP03"],
  goal="Managers and owner read sales and stock reports.",
  where={"Web": "web/src/app/resources/13-report/ (01-sales, 04-stock-place)", "Copy": "prototype/demo/manager/reports/sales-report.html · stock-places.html"},
  flow=["Filters, tables, charts as the prototype."],
  done=["Same look as the prototype"])

T("RP05", ACT, 10, "Report | Screens | Profit, stock value, shrinkage and variance screens", "Web", "Feature", "High", Q, 8, ["RP02"],
  goal="Owner reads money reports.",
  where={"Web": "web/src/app/resources/13-report/ (02, 03, 05, 06)", "Copy": "prototype/demo/admin/reports/*.html"},
  flow=["Filters, tables, charts as the prototype."],
  done=["Same look as the prototype"])

T("RP06", ACT, 10, "Report | Export | Excel export for lists and reports (jsreport)", "API", "Feature", "High", L, 6, ["RP01", "RP02"],
  goal="Data can be exported any time, as promised in the agreement.",
  where={"API": "api/src/app/shared/report/ (excel export)", "Files": "report/ templates", "Rules": "Service Agreement (export anytime) · project-structure-plan.md §8"},
  flow=["Export endpoint for every report and the main lists (products, stock, sales, customers, invoices); Khmer headers."],
  rules=["Exports respect the same permissions as the screen (no cost without cost.view)"],
  done=["Every report and main list exports to .xlsx", "Cashier export has no cost column"])

T("RP07", ACT, 10, "Report | Export | Export buttons on reports and lists", "Web", "Feature", "Normal", W, 3, ["RP06"],
  goal="One click to Excel.",
  where={"Web": "web/src/app/shared/ui/ (export button) · report and list pages"},
  flow=["Export button calls the export endpoint with the current filters."],
  done=["Export works from every report and main list"])

# ───────────────────────── T-040 · Telegram ─────────────────────────
ACT = "T-040"
T("TG01", ACT, 8, "Telegram | Bot | Bot setup, staff account link, initData check", "API", "Feature", "Normal", L, 5, ["A09"],
  goal="Staff link their Telegram account to receive alerts safely.",
  where={"API": "api/src/app/shared/telegram/", "Rules": "docs/technical-build-plan.md §10-§11 (verify initData; no secrets in messages)"},
  flow=["Bot token as a secret; link flow from the profile; verify Telegram data."],
  done=["A staff member links and receives a test alert"])

T("TG02", ACT, 9, "Telegram | Owner | Owner daily summary including items not counted", "API", "Feature", "Normal", L, 4, ["TG01", "DC01", "OW01"],
  goal="The owner gets the day's summary on Telegram every night.",
  where={"API": "api/src/app/shared/telegram/ (daily-summary job)", "Copy": "prototype/demo/admin/telegram/telegram.html", "Rules": "docs/business-flows.md (Reports and Telegram)"},
  flow=["Nightly job: sales per branch, cash differences, approvals waiting, items not counted."],
  done=["Owner receives the summary at the set time"])

T("TG03", ACT, 9, "Telegram | Alerts | Alerts respect cost and branch permissions", "API", "Feature", "High", L, 3, ["TG01"],
  goal="No Telegram message shows what the person may not see.",
  where={"API": "api/src/app/shared/telegram/"},
  flow=["Filter alert content by the receiver's permissions."],
  done=["A cashier's alert never contains cost or another branch"])

T("TG04", ACT, 9, "Telegram | Settings | Telegram settings screen", "Web", "Feature", "Normal", Q, 4, ["TG01"],
  goal="Owner chooses which alerts go where.",
  where={"Web": "web/src/app/resources/03-setup/08-telegram/", "Page": "/setup/telegram", "Copy": "prototype/demo/admin/telegram/telegram.html"},
  flow=["Daily summary time, alert types, linked people."],
  done=["Same look as the prototype"])

# ───────────────────────── T-041 · Payroll (only if confirmed) ─────────────────────────
ACT = "T-041"
T("PY01", ACT, 10, "People | Payroll | Salary payout requests API (start only if C02 keeps payroll)", "API", "Feature", "Low", A, 6, ["AP02", "C02"],
  goal="Finance requests salary payouts; the owner approves with PIN.",
  where={"API": "api/src/app/resources/12-people/02-payroll/", "Copy": "prototype/demo/admin/reports/payroll.html", "Rules": "docs/business-flows.md (People: payroll)"},
  flow=["Payout request per person and month; owner approves and pays with PIN."],
  done=["Owner pays a request with PIN; audit written"],
  notin=["If the client removed payroll in C02, close this task as not needed"])

T("PY02", ACT, 10, "People | Payroll | Payroll screen (start only if C02 keeps payroll)", "Web", "Feature", "Low", Q, 5, ["PY01"],
  goal="Payroll screen like the prototype.",
  where={"Web": "web/src/app/resources/12-people/02-payroll/", "Copy": "prototype/demo/admin/reports/payroll.html"},
  flow=["List, request, approve and pay."],
  done=["Same look as the prototype"],
  notin=["If the client removed payroll in C02, close this task as not needed"])

# ───────────────────────── T-042 / T-043 · Backups and monitoring ─────────────────────────
ACT = "T-042"
T("BK01", ACT, 8, "DevOps | Backup | Daily automatic dump and off-server copy", "DevOps", "Feature", "Highest", L, 4, ["V02"],
  goal="Data is backed up every day, also outside the server (agreement 8.2).",
  where={"Files": "deploy/backup/ (scripts, schedule)", "Rules": "docs/technical-build-plan.md §6 · Service Agreement 8.2"},
  flow=["Nightly pg_dump; copy off-server; keep 30 days."],
  done=["Backup files appear every night in both places"])

T("BK02", ACT, 9, "DevOps | Backup | Timed restore test", "DevOps", "Task", "High", L, 3, ["BK01"],
  goal="A backup that cannot be restored is not a backup.",
  where={"Files": "staging copy · docs/database/backup-test.mjs"},
  flow=["Restore last night's dump into a fresh database; time it; check row counts."],
  done=["Restore time and result written in the task"])

T("BK03", ACT, 9, "DevOps | Backup | Backup status API for the owner", "API", "Feature", "Normal", A, 2, ["BK01"],
  goal="The owner can see that backups run (gap from the review).",
  where={"API": "api/src/app/resources/03-setup/06-company-setting/ (backup-status)"},
  flow=["Last backup time, size, off-server copy OK."],
  done=["Endpoint shows the last backup"])

T("BK04", ACT, 9, "DevOps | Backup | Backup status on the owner settings page", "Web", "Feature", "Normal", Q, 3, ["BK03"],
  goal="Owner sees backup health.",
  where={"Web": "web/src/app/resources/03-setup/06-company-setting/"},
  flow=["Card with last backup and a warning if older than 26 hours."],
  done=["Warning shows when a backup is missed"])

ACT = "T-043"
T("MO01", ACT, 9, "DevOps | Monitor | Uptime, error tracking and failed-backup alerts", "DevOps", "Feature", "High", L, 5, ["BK01", "TG01"],
  goal="The team knows about problems before the client does.",
  where={"Files": "monitoring service config · api error tracking", "Rules": "docs/technical-build-plan.md §6 (monitoring)"},
  flow=["Uptime check, error tracking in api and web, alert to the team Telegram when a backup fails."],
  done=["Test alert reaches the team"])

# ───────────────────────── Operations (gap) ─────────────────────────
ACT = "G-OPS"
T("OF01", ACT, 9, "Client | Offline | Internet-down procedure: paper fallback and re-entry", "Client", "Task", "High", L, 3, ["PS07"],
  goal="Staff know exactly what to do when the internet is down (version 1 has no offline selling).",
  where={"Files": "docs/ (internet-down procedure, Khmer) · printable sales form", "Rules": "docs/technical-build-plan.md §13 (offline not in version 1)"},
  flow=["Write the steps: paper sales form, cash in a separate envelope, re-enter when back online.", "Agree it with the client and include it in training."],
  done=["Client approved the procedure", "Paper form printed for each till"])

T("RS01", ACT, 9, "People | Roster | Staff roster API", "API", "Feature", "Low", A, 3, ["E11"],
  goal="Managers plan who works which shift.",
  where={"API": "api/src/app/resources/12-people/01-roster/", "Copy": "prototype/demo/manager/roster/roster.html"},
  flow=["Weekly schedule per branch and person."],
  done=["Roster saved and read back per week"])

T("RS02", ACT, 10, "People | Roster | Roster screen", "Web", "Feature", "Low", Q, 5, ["RS01"],
  goal="Weekly roster like the prototype.",
  where={"Web": "web/src/app/resources/12-people/01-roster/", "Copy": "prototype/demo/manager/roster/roster.html"},
  flow=["Week grid; drag or tap to assign."],
  done=["Same look as the prototype"])

# ───────────────────────── M6 · Testing version ─────────────────────────
ACT = "T-044"
T("QA01", ACT, 9, "QA | UAT | Write UAT test cases from the workbook", "Test", "Task", "High", Q, 6, [],
  goal="The client tests with clear steps and expected results.",
  where={"Files": "Google Sheet → UAT tab (40 starter cases)"},
  flow=["One case per flow: steps, demo user, expected result; Khmer and English."],
  done=["Every M1-M5 flow has at least one case"])

T("QA02", ACT, 10, "QA | Regression | Regression pass: owner, manager and warehouse flows", "Test", "Task", "High", Q, 8, ["QA01", "RP05"],
  goal="Run the UAT cases before the client does.",
  where={"Files": "staging · Google Sheet → UAT and Bugs tabs"},
  flow=["Run each case; log failures in the Bugs tab and as WMS bug tasks."],
  done=["All cases run; failures logged"])

T("QA03", ACT, 10, "QA | Regression | Regression pass: till, restaurant and delivery flows", "Test", "Task", "High", W, 8, ["QA01", "DC03"],
  goal="Same as QA02 for the till side.",
  where={"Files": "staging · Google Sheet → UAT and Bugs tabs"},
  flow=["Run each case; log failures."],
  done=["All cases run; failures logged"])

ACT = "T-045"
T("SD01", ACT, 9, "QA | Data | Staging test data and bulk generator", "API", "Feature", "Normal", A, 4, ["A04", "PS03"],
  goal="Staging looks like a busy shop for testing and performance checks.",
  where={"API": "api/src/database/seed/bulk/", "Rules": "docs/technical-build-plan.md §9 (bulk generator)"},
  flow=["Generate thousands of sales and movements across branches."],
  done=["Staging has 3 months of realistic data"])

ACT = "T-046"
T("UG01", ACT, 10, "QA | Guide | Khmer UAT guide: owner and manager", "Test", "Task", "Normal", Q, 6, ["QA01"],
  goal="The client's managers can test on their own.",
  where={"Files": "docs/uat-guide-owner-manager.md (Khmer, with screenshots)"},
  flow=["How to sign in, test each flow, report a problem."],
  done=["Guide reviewed by Brusmuny"])

T("UG02", ACT, 10, "QA | Guide | Khmer UAT guide: cashier, kitchen and warehouse", "Test", "Task", "Normal", W, 5, ["QA01"],
  goal="Same for staff roles.",
  where={"Files": "docs/uat-guide-staff.md (Khmer, with screenshots)"},
  flow=["Short guides per role with screenshots."],
  done=["Guide reviewed by Brusmuny"])

ACT = "T-047"
T("SE01", ACT, 10, "Security | Pass 1 | Security checklist SEC-01 to SEC-10", "Test", "Task", "Highest", L, 8, ["B11", "KH02"],
  goal="The testing version meets the security basics before the client sees it.",
  where={"Files": "Google Sheet → Checklists (SEC-01 to SEC-16)", "Rules": "docs/technical-build-plan.md §10"},
  flow=["Go through SEC-01 to SEC-10; fix or create bug tasks."],
  done=["Checklist rows filled with evidence"])

T("SE02", ACT, 10, "Security | Roles | Role-boundary spot test (cashier vs cost, branch A vs B)", "Test", "Task", "High", A, 4, ["B11"],
  goal="Spot-check the worst leaks by hand.",
  where={"Demo users": "prototype/demo-accounts.md"},
  flow=["Cashier tries cost and other branches through the API directly; export files checked."],
  done=["No leak found, or bug tasks created"])

ACT = "T-048"
T("HO01", ACT, 10, "Client | Handover | Testing version handover and invoice payment 2", "Client", "Task", "Highest", L, 3, ["QA02", "QA03", "SE01"],
  goal="Hand the testing version to the client and start UAT.",
  where={"Files": "release note · UAT guides · Service Agreement (payment 2)"},
  flow=["Tag the release; demo to the client; hand over the guides and test accounts; send invoice for payment 2."],
  done=["Client confirmed receipt of the testing version", "Invoice for payment 2 sent"])
