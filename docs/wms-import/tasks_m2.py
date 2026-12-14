# M2 tasks: products, stock ledger, purchasing, supplier bills, stock requests, transfers, counts, warehouse.
from common import T, L, A, W, Q

RULES_STOCK = "docs/business-flows.md (Stock) · review-and-recommendations.md A7-A12"
RULES_BUY = "docs/business-flows.md (Purchasing and supplier bills) · review-and-recommendations.md A6"

# ───────────────────────── T-012 · Products ─────────────────────────
ACT = "T-012"
T("G01", ACT, 3, "Catalog | Product | Product, unit, pack, barcode, price tables", "API", "Feature", "High", A, 5, ["E01"],
  goal="Products, their units and packs, barcodes and prices per business exist in the database.",
  where={"API": "api/src/app/model/04-catalog/", "Rules": "docs/database/README.md (catalogue) · business-flows.md (Product layers)"},
  flow=["Entities: product, unit, pack (qty per pack), barcode, business_price.", "Migration + seed with the demo products (water sku 8850001 etc.)."],
  done=["Migration up/down works", "Seed has the demo products with mart and restaurant prices"])

T("G02", ACT, 3, "Catalog | Product | Product API: search, barcode lookup, create, edit, archive", "API", "Feature", "High", A, 6, ["G01", "B03"],
  goal="Products can be found fast at the till and managed by the owner.",
  where={"API": "api/src/app/resources/04-catalog/01-product/", "Endpoint": "GET /api/catalog/product?q&page · GET /api/catalog/product/barcode/:code · POST · PUT /:id · PUT /:id/archive",
         "Copy": "prototype/demo/admin/products/products.html · create-product.html"},
  flow=["Search by name, sku or barcode; paged.", "Barcode lookup returns the pack and its quantity.", "Archive instead of delete."],
  rules=["product.manage for changes; reading needs sale.sell or stock.view"],
  done=["Barcode lookup under 100 ms with 5,000 products", "Archived products cannot be sold"],
  tests=["Unit tests: search, barcode of a pack, archive"])

T("G03", ACT, 4, "Catalog | Price | Price per business; override needs price.override", "API", "Feature", "High", A, 5, ["G02"],
  goal="The same item has different prices at the mart and the restaurant (Coca-Cola $0.60 / $1.00).",
  where={"API": "api/src/app/resources/04-catalog/02-business-catalog/", "Endpoint": "GET/PUT /api/catalog/business/:businessId/price",
         "Copy": "prototype/demo/ops/catalog/catalog.html"},
  flow=["Price per business; branch price within ±10% (owner-only to change), as in the prototype."],
  rules=["price.override for any branch price change"],
  done=["Mart and restaurant prices differ for the same product", "A branch price outside ±10% is refused"])

T("G04", ACT, 4, "Catalog | Product | Hide cost without cost.view (API)", "API", "Feature", "High", A, 1, ["G02"],
  goal="Cost never reaches people without cost.view.",
  where={"API": "api/src/app/shared/access/ (response field filter)", "Rules": "docs/technical-build-plan.md §4 (cost removed from responses)"},
  flow=["Interceptor removes cost fields unless the person has cost.view."],
  done=["Cashier's product response has no cost field"])

T("G05", ACT, 4, "Catalog | Product | Hide cost without cost.view (screen)", "Web", "Feature", "High", W, 1, ["G04"],
  goal="Screens do not show empty cost columns to people who cannot see cost.",
  where={"Web": "web/src/app/resources/04-catalog/01-product/"},
  flow=["Hide cost columns and fields when can('cost.view') is false."],
  done=["Cashier sees no cost column anywhere in the catalog"])

T("G06", ACT, 4, "Catalog | Product | Product list screen", "Web", "Feature", "High", W, 6, ["G02", "W07"],
  goal="Owner and managers find products quickly.",
  where={"Web": "web/src/app/resources/04-catalog/01-product/", "Page": "/catalog/product", "Copy": "prototype/demo/admin/products/products.html"},
  flow=["Search, category filter, barcode scan into the search box, pager."],
  done=["Same columns and filters as the demo"])

T("G07", ACT, 4, "Catalog | Product | Create / edit product screen with units and packs", "Web", "Feature", "High", W, 8, ["G02"],
  goal="Owner adds products with packs, so a box of 24 can be sold as 1 or 24.",
  where={"Web": "web/src/app/resources/04-catalog/01-product/", "Page": "/catalog/product/new · /catalog/product/:id", "Copy": "prototype/demo/admin/products/create-product.html"},
  flow=["Form: name kh/en, category, unit, packs (qty, barcode), prices per business."],
  done=["A box of 24 sells as 1 or 24 at the till (checked with the barcode lookup)"])

T("G08", ACT, 4, "Catalog | Assortment | Items per branch: max stock, buy direct (API)", "API", "Feature", "Normal", L, 4, ["G02"],
  goal="Each branch turns items on or off and sets max stock and buy-direct (A12).",
  where={"API": "api/src/app/resources/04-catalog/03-assortment/", "Endpoint": "GET/PUT /api/catalog/assortment/:branchId", "Rules": RULES_STOCK + " (A12)"},
  flow=["Per branch item: active, sold out, max_stock, buy_direct."],
  done=["Branch sees only its active items", "max_stock is used by stock requests (R02)"])

T("G09", ACT, 4, "Catalog | Assortment | Items per branch (screen)", "Web", "Feature", "Normal", W, 4, ["G08"],
  goal="Owner edits a branch's item list on one page.",
  where={"Web": "web/src/app/resources/04-catalog/03-assortment/", "Page": "/catalog/assortment", "Copy": "prototype/demo/admin/products/assortment.html"},
  flow=["Branch picker, item table with toggles and max stock input."],
  done=["Same look as the demo assortment page"])

T("G10", ACT, 4, "Test | Products | Price, barcode and cost-visibility tests", "Test", "Task", "High", L, 3, ["G03", "G04"],
  goal="Prove prices and cost hiding before the till uses them.",
  where={"API tests": "api/test/04-catalog/product.e2e-spec.ts"},
  flow=["Mart vs restaurant price; pack barcode; cashier vs owner response fields."],
  done=["Tests in CI"])

# ───────────────────────── T-013 · Stock ledger ─────────────────────────
ACT = "T-013"
T("H01", ACT, 3, "Stock | Ledger | stock_movement table, append-only, movement types", "API", "Feature", "High", A, 5, ["A02"],
  goal="Every stock change is a row that is never edited.",
  where={"API": "api/src/app/model/06-stock/stock-movement.entity.ts", "Rules": "docs/technical-build-plan.md §3 (stock derived from movements)"},
  flow=["Columns: branch, item, qty (+/-), unit cost, type, source document, by, at.", "Types: opening, receipt, sale, transfer out/in, adjustment, waste, count."],
  done=["The app user cannot UPDATE or DELETE movements"])

T("H02", ACT, 3, "Stock | Ledger | Ledger service: the only code that changes stock", "API", "Feature", "High", L, 8, ["H01"],
  goal="One service writes all stock changes, inside the caller's transaction.",
  where={"API": "api/src/app/shared/stock-ledger/ (stock-ledger.service.ts)", "Rules": RULES_STOCK},
  flow=["post(movements[], manager) writes rows and updates the balance in the same transaction.", "Lint rule: no other code writes stock tables."],
  done=["Every stock document uses the service", "A failed document leaves no movement"],
  tests=["Unit tests for each movement type"])

T("H03", ACT, 4, "Stock | Ledger | Weighted average cost per branch on each receipt", "API", "Feature", "High", L, 6, ["H02"],
  goal="Cost per branch follows the weighted average, as agreed (D16, A7).",
  where={"API": "api/src/app/shared/stock-ledger/", "Rules": "review-and-recommendations.md A7"},
  flow=["On receipt: new avg = (old qty × old avg + received qty × price) / new qty.", "Negative on-hand: keep the last average."],
  done=["Unit tests match the A7 examples"])

T("H04", ACT, 4, "Stock | Ledger | On-hand balance per branch", "API", "Feature", "High", A, 5, ["H02"],
  goal="On-hand per branch and item is always the sum of its movements.",
  where={"API": "api/src/app/shared/stock-ledger/ (stock_balance)"},
  flow=["Balance table kept by the ledger service.", "Nightly check compares balance with the sum of movements."],
  done=["Check job finds no difference on the demo data"])

T("H05", ACT, 4, "Stock | On-hand | On-hand API", "API", "Feature", "High", A, 4, ["H04", "G04"],
  goal="Managers see what is in stock at their branch.",
  where={"API": "api/src/app/resources/06-stock/01-on-hand/", "Endpoint": "GET /api/stock/on-hand?branch&q&low", "Copy": "prototype/demo/manager/stock/stock.html"},
  flow=["List with search and a low-stock filter (below max_stock).", "Cost only with cost.view."],
  done=["Manager sees only their branch", "Low-stock filter matches the demo"])

T("H06", ACT, 4, "Stock | On-hand | On-hand screen (port stock.html)", "Web", "Feature", "High", Q, 6, ["H05", "W07"],
  goal="Same stock page as the prototype.",
  where={"Web": "web/src/app/resources/06-stock/01-on-hand/", "Page": "/stock/on-hand", "Copy": "prototype/demo/manager/stock/stock.html"},
  flow=["Table, search, low-stock filter, link to history."],
  done=["Same layout as the demo"])

T("H07", ACT, 5, "Stock | History | Stock history API", "API", "Feature", "Normal", A, 3, ["H04"],
  goal="Every movement can be traced to its document and person.",
  where={"API": "api/src/app/resources/06-stock/02-history/", "Endpoint": "GET /api/stock/history?branch&item&from&to", "Copy": "prototype/demo/manager/stock-history/stock-history.html"},
  flow=["Paged movements with document link, person and time."],
  done=["Every movement links to its document"])

T("H08", ACT, 5, "Stock | History | Stock history screen", "Web", "Feature", "Normal", W, 5, ["H07"],
  goal="Managers read the history of an item.",
  where={"Web": "web/src/app/resources/06-stock/02-history/", "Page": "/stock/history", "Copy": "prototype/demo/manager/stock-history/stock-history.html"},
  flow=["Filters by item and date; click a row to open its document."],
  done=["Same columns as the demo"])

# ───────────────────────── T-014 · Suppliers and purchase orders ─────────────────────────
ACT = "T-014"
T("J01", ACT, 4, "Purchase | Supplier | Supplier API", "API", "Feature", "High", L, 4, ["E01"],
  goal="Managers keep a list of suppliers.",
  where={"API": "api/src/app/resources/05-purchase/01-supplier/", "Endpoint": "GET/POST /api/purchase/supplier · PUT /api/purchase/supplier/:id", "Copy": "prototype/demo/manager/suppliers/create-supplier.html"},
  flow=["Fields as the prototype form; po.create permission."],
  done=["Same fields as manager/suppliers"])

T("J02", ACT, 4, "Purchase | Supplier | Supplier screens", "Web", "Feature", "High", Q, 5, ["J01"],
  goal="List, add and edit suppliers.",
  where={"Web": "web/src/app/resources/05-purchase/01-supplier/", "Page": "/purchase/supplier", "Copy": "prototype/demo/manager/suppliers/suppliers.html · create-supplier.html · edit-supplier.html"},
  flow=["List, create, edit."],
  done=["Same look as the demo"])

T("J03", ACT, 4, "Purchase | Order | PO tables with agreed unit price (A6)", "API", "Feature", "High", A, 4, ["G02", "J01"],
  goal="Every PO line keeps the agreed unit price.",
  where={"API": "api/src/app/model/05-purchase/", "Rules": RULES_BUY},
  flow=["purchase_order, po_line (item, pack, qty, agreed_unit_price)."],
  done=["Price saved per line"])

T("J04", ACT, 4, "Purchase | Order | PO API: create, edit draft, send, cancel", "API", "Feature", "High", A, 6, ["J03"],
  goal="Managers order from suppliers; big orders wait for the owner.",
  where={"API": "api/src/app/resources/05-purchase/02-order/", "Endpoint": "GET/POST /api/purchase/order · PUT /:id · POST /:id/send · POST /:id/cancel", "Rules": RULES_BUY},
  flow=["Draft → sent (or waiting for owner when over $200) → received / cancelled.", "Agreed price visible only with cost.view or po.create."],
  rules=["Over $200 needs owner approval and never expires", "A sent PO cannot be edited"],
  done=["PO over $200 waits for the owner", "Sent PO cannot be edited"])

T("J05", ACT, 5, "Purchase | Order | PO list and create screen", "Web", "Feature", "High", W, 8, ["J04"],
  goal="Managers create and follow purchase orders.",
  where={"Web": "web/src/app/resources/05-purchase/02-order/", "Page": "/purchase/order", "Copy": "prototype/demo/manager/purchase/purchase-orders.html · create-order.html · view-order.html"},
  flow=["List with status tabs; create with item search and packs; view page."],
  done=["Same look as the demo"])

T("J06", ACT, 5, "Purchase | Order | PO as PDF in Khmer (jsreport)", "API", "Feature", "Normal", L, 5, ["J04"],
  goal="A PO can be sent to the supplier as a PDF with correct Khmer letters.",
  where={"Files": "report/05-purchase/order/ (template.html, style.css, sample.json)", "Rules": "docs/project-structure-plan.md §8 (jsreport)"},
  flow=["Template with the company logo and Khmer font; endpoint returns the PDF."],
  done=["Khmer letters correct in the PDF"])

# ───────────────────────── T-015 · Receiving ─────────────────────────
ACT = "T-015"
T("K01", ACT, 5, "Purchase | Receive | Goods receipt API with partial receipt", "API", "Feature", "High", A, 8, ["J04", "H03"],
  goal="Goods received write stock and new cost in one go; partial deliveries are allowed.",
  where={"API": "api/src/app/resources/05-purchase/03-receive/", "Endpoint": "POST /api/purchase/receive (po_id, lines)", "Rules": RULES_BUY + " · business-flows.md (Receive from a supplier)"},
  flow=["Receipt lines vs PO lines; quantity differences flagged.", "Ledger receipt movement + new average cost in the same transaction."],
  rules=["The person receiving cannot be the one who created the PO"],
  done=["Receipt writes stock and new cost in one transaction", "Creator of the PO is refused"])

T("K02", ACT, 5, "Purchase | Receive | Receive screen (port create-stock-in)", "Web", "Feature", "High", W, 8, ["K01"],
  goal="The receiver counts what arrived against the order.",
  where={"Web": "web/src/app/resources/05-purchase/03-receive/", "Page": "/purchase/receive/:poId", "Copy": "prototype/demo/manager/stock/create-stock-in.html"},
  flow=["Ordered vs received per line; difference highlighted."],
  done=["Shows ordered vs received like the demo"])

T("K03", ACT, 5, "Test | Receive | Partial receipt and cost tests", "Test", "Task", "High", L, 4, ["K01"],
  goal="Prove partial receipts and the average cost.",
  where={"API tests": "api/test/05-purchase/receive.e2e-spec.ts"},
  flow=["Two partial receipts make one full order; cost after each receipt."],
  done=["Tests in CI"])

# ───────────────────────── T-016 · Supplier bills ─────────────────────────
ACT = "T-016"
T("M01", ACT, 4, "Shared | File | Upload and download with permission check", "API", "Feature", "High", L, 6, ["B04"],
  goal="Bill photos and other files are stored safely and only shown to allowed people.",
  where={"API": "api/src/app/shared/file/", "Endpoint": "POST /api/file · GET /api/file/:id", "Rules": "docs/project-structure-plan.md §7"},
  flow=["One file table; other tables keep file_id.", "Size and type checks; permission check on download."],
  done=["/api/file/:id refuses without permission", "Too large or wrong type refused"])

T("M02", ACT, 5, "Purchase | Bill | Supplier bill with photo", "API", "Feature", "High", A, 5, ["M01", "K01"],
  goal="Anyone with bill.create records a supplier bill with its photo.",
  where={"API": "api/src/app/resources/05-purchase/04-bill/", "Endpoint": "POST /api/purchase/bill · GET /api/purchase/bill/:id", "Copy": "prototype/demo/admin/bills/create-bill.html"},
  flow=["Bill linked to PO and receipts; photo via the file service."],
  done=["Bill links to PO and receipt"])

T("M03", ACT, 6, "Purchase | Bill | Match bill to PO and receipt: quantity and price flags (A6)", "API", "Feature", "High", A, 8, ["M02"],
  goal="Bills that match are accepted; any difference is flagged for the owner.",
  where={"API": "api/src/app/resources/05-purchase/04-bill/ (bill-match.service.ts)", "Rules": RULES_BUY},
  flow=["Quantity: billed vs received. Price: bill vs PO agreed price.", "Match → accepted; else flagged with the reason per line."],
  done=["Different price → flag shown", "Matching bill accepted automatically"],
  tests=["Unit tests: match, price higher, quantity higher, missing receipt"])

T("M04", ACT, 6, "Purchase | Bill | Owner approves and marks paid (bill.pay)", "API", "Feature", "High", A, 5, ["M03"],
  goal="Only the owner pays bills, with PIN.",
  where={"API": "api/src/app/resources/05-purchase/04-bill/", "Endpoint": "POST /api/purchase/bill/:id/approve · POST /:id/pay"},
  flow=["Flagged bill needs owner approval first; paying needs bill.pay and PIN."],
  rules=["bill.pay is owner-only", "A flagged bill cannot be paid before approval"],
  done=["Only owner can pay; audit written"])

T("M05", ACT, 6, "Purchase | Bill | Bill list and detail screen with flags", "Web", "Feature", "High", W, 10, ["M03"],
  goal="Owner sees which bills need attention and why.",
  where={"Web": "web/src/app/resources/05-purchase/04-bill/", "Page": "/purchase/bill", "Copy": "prototype/demo/admin/bills/bills.html · view-bill.html · create-bill.html"},
  flow=["List with flag filter; detail with per-line reasons; approve and pay buttons by permission."],
  done=["Same look as the demo"])

# ───────────────────────── T-017 · Stock requests ─────────────────────────
ACT = "T-017"
T("R01", ACT, 4, "Stock | Request | Request tables and statuses", "API", "Feature", "High", L, 4, ["H02", "A03"],
  goal="Requests follow requested → approved → picking → in transit → received (A9).",
  where={"API": "api/src/app/model/06-stock/ (stock_request, stock_request_line)", "Rules": RULES_STOCK + " (A9)"},
  flow=["Tables and status enum from contract/enums."],
  done=["Statuses match A9"])

T("R02", ACT, 4, "Stock | Request | Branch creates a request", "API", "Feature", "High", L, 5, ["R01", "G08"],
  goal="A branch asks the warehouse for stock with a suggested quantity.",
  where={"API": "api/src/app/resources/06-stock/06-request/", "Endpoint": "GET /api/stock/request/suggest?branch · POST /api/stock/request", "Copy": "prototype/demo/manager/stock-request/create-request.html", "Rules": RULES_STOCK + " (A9, A12)"},
  flow=["Suggested = max − on hand − already coming, rounded up to the pack.", "Buy-direct items are not listed."],
  rules=["stock.request permission"],
  done=["Suggestion matches the prototype for the demo branch"])

T("R03", ACT, 5, "Stock | Request | Warehouse approves, changes quantity or rejects (A9)", "API", "Feature", "High", L, 6, ["R02"],
  goal="The warehouse manager decides each line.",
  where={"API": "api/src/app/resources/06-stock/07-warehouse/", "Endpoint": "POST /api/stock/warehouse/request/:id/decide", "Rules": RULES_STOCK + " (A9, A10, A11)"},
  flow=["Approve, reduce or reject each line; reason required when reduced.", "Available = on hand − already approved; never exceed it (A10), checked in a transaction."],
  rules=["stock.request.approve (warehouse manager only, company-wide)"],
  done=["Reason required when quantity changes", "Two approvals at once cannot oversell"])

T("R04", ACT, 5, "Stock | Request | Pick, pack and send (A10)", "API", "Feature", "High", L, 8, ["R03"],
  goal="The warehouse picks, packs and sends with the driver's name.",
  where={"API": "api/src/app/resources/06-stock/07-warehouse/", "Endpoint": "POST /api/stock/warehouse/request/:id/pick · POST /:id/send"},
  flow=["Pick list oldest first.", "Send creates a transfer (S02) and moves stock to in transit."],
  done=["Send creates a transfer", "Warehouse stock and in-transit correct after send"])

T("R05", ACT, 6, "Stock | Request | Branch receives and records short items (A11)", "API", "Feature", "High", L, 6, ["R04", "S02"],
  goal="The branch confirms what arrived; shortages go to variance.",
  where={"API": "api/src/app/resources/06-stock/06-request/", "Endpoint": "POST /api/stock/request/:id/receive"},
  flow=["Received qty per line; short lines need a reason and become transfer variance."],
  done=["Short items go to variance", "Stock correct at both ends"])

T("R06", ACT, 6, "Stock | Request | Live update stock.request.changed", "API", "Feature", "Normal", L, 3, ["R03", "W10"],
  goal="Branch and warehouse screens update without refresh.",
  where={"API": "api/src/app/realtime/ (event stock.request.changed)", "Rules": "docs/project-structure-plan.md §6"},
  flow=["Emit the request id on every status change to the branch and the warehouse."],
  done=["Branch screen updates without refresh"])

T("R07", ACT, 5, "Stock | Request | Branch request screens: list, create, receive", "Web", "Feature", "High", Q, 10, ["R02", "W07"],
  goal="Managers ask for stock and receive it.",
  where={"Web": "web/src/app/resources/06-stock/06-request/", "Page": "/stock/request", "Copy": "prototype/demo/manager/stock-request/requests.html · create-request.html · view-request.html"},
  flow=["List with status tabs; create with suggestions; receive with short-item reasons."],
  done=["Same look as the demo"])

T("R08", ACT, 6, "Test | Request | Full flow: request → approve → send → receive", "Test", "Task", "High", L, 6, ["R05"],
  goal="Prove the whole warehouse flow with correct stock and cost.",
  where={"API tests": "api/test/06-stock/request-flow.e2e-spec.ts"},
  flow=["Request, reduce one line, send, receive with one short line.", "Check stock, in transit and cost at both ends."],
  done=["Stock and cost correct at both ends", "Walk-through on staging noted in the task chat"])

# ───────────────────────── T-018 · Transfers ─────────────────────────
ACT = "T-018"
T("S01", ACT, 5, "Stock | Transfer | Transfer tables with sender cost", "API", "Feature", "High", A, 4, ["H02"],
  goal="A transfer carries the sender's average cost (A7).",
  where={"API": "api/src/app/model/06-stock/ (transfer, transfer_line)", "Rules": RULES_STOCK + " (A7, A8)"},
  flow=["Line: item, qty sent, qty received, sender_unit_cost, variance reason."],
  done=["Cost travels with the stock"])

T("S02", ACT, 5, "Stock | Transfer | Send and receive with variance reason (A7-A8)", "API", "Feature", "High", A, 8, ["S01"],
  goal="Sites send stock to each other; differences need a reason.",
  where={"API": "api/src/app/resources/06-stock/05-transfer/", "Endpoint": "POST /api/stock/transfer · POST /:id/send · POST /:id/receive", "Rules": RULES_STOCK + " (A8, A10)"},
  flow=["sent → in transit → received or received with difference.", "Never send more than available (A10)."],
  done=["Difference needs a reason per line", "Sending more than available is refused"])

T("S03", ACT, 6, "Stock | Transfer | Variance above limit needs approval", "API", "Feature", "High", A, 5, ["S02", "E11"],
  goal="The sender confirms the variance; over $20 goes to the owner.",
  where={"API": "api/src/app/resources/06-stock/05-transfer/", "Endpoint": "POST /api/stock/transfer/:id/confirm-variance"},
  flow=["Sender confirms; over the role limit ($20 default) → owner.", "Confirmed shortage booked as lost in transit."],
  done=["Uses the role limit from staff settings", "Shortage booked as lost in transit"])

T("S04", ACT, 6, "Stock | Transfer | Transfer screens (port stock-transfer)", "Web", "Feature", "High", Q, 10, ["S02"],
  goal="Managers send, receive and confirm transfers.",
  where={"Web": "web/src/app/resources/06-stock/05-transfer/", "Page": "/stock/transfer", "Copy": "prototype/demo/manager/stock-transfer/transfers.html · create-transfer.html · view-transfer.html"},
  flow=["List, create, receive with reasons, confirm variance."],
  done=["Same look as the demo"])

T("S05", ACT, 6, "Test | Transfer | Cost and variance tests", "Test", "Task", "High", L, 5, ["S02", "S03"],
  goal="Prove transfer cost and variance rules.",
  where={"API tests": "api/test/06-stock/transfer.e2e-spec.ts"},
  flow=["A7 and A8 examples: cost at send, short receive, confirm under and over $20."],
  done=["Matches the A7-A8 examples", "Tests in CI"])

# ───────────────────────── T-019 · Count, adjustment, waste ─────────────────────────
ACT = "T-019"
T("U01", ACT, 5, "Stock | Count | Count API: start, enter, empty = not counted, finish", "API", "Feature", "Normal", L, 8, ["H04"],
  goal="Stock counts record differences; an empty line means not counted, not zero (A5).",
  where={"API": "api/src/app/resources/06-stock/04-count/", "Endpoint": "POST /api/stock/count · PUT /:id/lines · POST /:id/finish", "Copy": "prototype/demo/manager/stock-count/create-count.html", "Rules": "review-and-recommendations.md A5"},
  flow=["Start freezes the expected quantities; enter counted quantities; finish posts count movements.", "Differences need confirmation."],
  rules=["Empty stays empty (not counted): no stock change"],
  done=["Not counted stays empty, not zero", "Finish posts movements through the ledger"])

T("U02", ACT, 5, "Stock | Count | Count screen for tablet", "Web", "Feature", "Normal", W, 8, ["U01"],
  goal="Staff count on a tablet with a barcode scanner.",
  where={"Web": "web/src/app/resources/06-stock/04-count/", "Page": "/stock/count", "Copy": "prototype/demo/manager/stock-count/stock-count.html · create-count.html · view-count.html"},
  flow=["Scan or search an item, enter the count, see the difference."],
  done=["Works on tablet with barcode scan"])

T("U03", ACT, 6, "Stock | Adjustment | Adjustment API; above role limit needs approval", "API", "Feature", "Normal", A, 5, ["H04", "E11"],
  goal="Damage and corrections need a reason; big ones go to the owner.",
  where={"API": "api/src/app/resources/06-stock/03-adjustment/", "Endpoint": "POST /api/stock/adjustment", "Copy": "prototype/demo/manager/stock/create-adjustment.html"},
  flow=["Reason required; over the person's adjust limit → owner approval.", "Posts through the ledger."],
  done=["Reason required; audit written", "Over the limit waits for the owner"])

T("U04", ACT, 6, "Stock | Adjustment | Adjustment screen", "Web", "Feature", "Normal", W, 5, ["U03"],
  goal="Managers record an adjustment like in the prototype.",
  where={"Web": "web/src/app/resources/06-stock/03-adjustment/", "Page": "/stock/adjustment/new", "Copy": "prototype/demo/manager/stock/create-adjustment.html"},
  flow=["Item, quantity +/-, reason list."],
  done=["Same look as create-adjustment"])

T("U05", ACT, 6, "Stock | Waste | Waste API", "API", "Feature", "Normal", L, 3, ["H04"],
  goal="Waste lowers stock and shows in shrinkage.",
  where={"API": "api/src/app/resources/08-restaurant/03-waste/", "Endpoint": "POST /api/restaurant/waste", "Copy": "prototype/demo/manager/waste/create-waste.html"},
  flow=["Item, quantity, reason; posts a waste movement."],
  done=["Waste lowers stock", "Shows in the shrinkage report data"])

T("U06", ACT, 6, "Stock | Waste | Waste screen", "Web", "Feature", "Normal", W, 3, ["U05"],
  goal="Kitchen and managers record waste.",
  where={"Web": "web/src/app/resources/08-restaurant/03-waste/", "Page": "/restaurant/waste", "Copy": "prototype/demo/manager/waste/waste.html · create-waste.html"},
  flow=["List and create."],
  done=["Same look as the demo"])

# ───────────────────────── T-020 · Warehouse screens ─────────────────────────
ACT = "T-020"
T("Y01", ACT, 5, "Warehouse | Inbox | Incoming requests screen", "Web", "Feature", "Normal", Q, 8, ["R03"],
  goal="The warehouse manager approves, reduces or rejects requests on one screen.",
  where={"Web": "web/src/app/resources/06-stock/07-warehouse/", "Page": "/stock/warehouse", "Copy": "prototype/demo/manager/warehouse/requests.html · request.html"},
  flow=["List of open requests; decide each line with reason."],
  done=["Approve / reduce / reject from one screen"])

T("Y02", ACT, 6, "Warehouse | Pick | Pick list screen and print", "Web", "Feature", "Normal", Q, 8, ["R04"],
  goal="Warehouse staff pick from a printed list.",
  where={"Web": "web/src/app/resources/06-stock/07-warehouse/", "Page": "/stock/warehouse/:id/pick"},
  flow=["Pick list oldest first, printable; tick lines as picked."],
  done=["Printed list grouped by shelf"])

T("Y03", ACT, 6, "Warehouse | Send | Send screen", "Web", "Feature", "Normal", Q, 6, ["R04"],
  goal="The warehouse sends packed goods with the driver's name.",
  where={"Web": "web/src/app/resources/06-stock/07-warehouse/", "Page": "/stock/warehouse/:id/send"},
  flow=["Packed vs approved per line; driver name; send."],
  done=["Shows packed vs approved"])
