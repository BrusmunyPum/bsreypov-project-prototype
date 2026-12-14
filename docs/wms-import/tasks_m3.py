# M3 · POS, shifts, approvals, receipts, cash, KHQR/PayWay, wholesale invoices, discounts.
# Screens built earlier on sample data (tasks_m3_screens.py) are connected to the real API here.
from common import T, L, A, W, Q

TILL = "docs/business-flows.md (Till and shifts)"
APPR = "docs/business-flows.md (Approvals: defaults table and 'rules that always apply')"
CONNECT = "Replace the sample data in <feature>.api.ts with the real endpoints; the screen itself must not change."

# ───────────────────────── T-028 · Idempotency ─────────────────────────
ACT = "T-028"
T("CO01", ACT, 5, "Core | Idempotency | Idempotency-Key on sale, payment, confirm and receive", "API", "Feature", "High", A, 4, ["A09"],
  goal="A double click or a retry never sells, pays or receives twice.",
  where={"API": "api/src/app/shared/idempotency/ (idempotency.interceptor.ts, idempotency_key table)",
         "Rules": "docs/technical-build-plan.md §3 and §10 (repeated key returns the first result)"},
  flow=["@Idempotent() on create endpoints reads the Idempotency-Key header (sent by the web API client, W04).",
        "First call stores key + response; a repeat returns the stored response; a repeat while the first is running waits or returns 409."],
  done=["Two identical sale requests create one sale", "Keys expire after 24 hours"])

T("CO02", ACT, 7, "Test | Idempotency | Double submit on sale, payment and receive", "Test", "Task", "High", L, 2, ["CO01", "PS03", "K01"],
  goal="Prove that retries never create duplicates.",
  where={"API tests": "api/test/core/idempotency.e2e-spec.ts"},
  flow=["Send each endpoint twice in parallel with the same key."],
  done=["One record per key for sale, payment and receive", "Tests in CI"])

# ───────────────────────── T-021 · POS backend ─────────────────────────
ACT = "T-021"
T("PS01", ACT, 5, "POS | Sale | Sale, sale line, payment and payment attempt tables", "API", "Feature", "High", A, 5, ["G01", "E01"],
  goal="Sales are stored with the exchange rate and cost of the moment.",
  where={"API": "api/src/app/model/07-sale/", "Rules": "docs/technical-build-plan.md §3 (sales; rate stored per sale; deducted flag)"},
  flow=["sale (branch, till, shift, cashier, status, rate), sale_line (item, pack, qty, price, discount, cost, deducted), payment, payment_attempt."],
  done=["Migration up/down works", "Rate and cost saved per sale and line"])

T("PS02", ACT, 5, "POS | Sale | Cart API: add, change, remove lines; server prices and totals", "API", "Feature", "High", A, 8, ["PS01", "G03", "CO01"],
  goal="The server decides every price, discount and total; the till only shows them.",
  where={"API": "api/src/app/resources/07-sale/02-terminal/", "Endpoint": "POST /api/sale/cart · PUT /api/sale/cart/:id/line · DELETE /api/sale/cart/:id/line/:lineId",
         "Copy": "prototype/demo/cashier/terminal/pos-terminal.html", "Rules": TILL + " · technical-build-plan.md §4 (client never sends totals)"},
  flow=["Cart belongs to an open shift and till.", "Prices from the business catalogue (G03) and active discounts (DS02).", "Return totals in USD and KHR using contract/money.ts."],
  rules=["sale.sell permission and an open shift", "The request never carries prices or totals"],
  done=["Totals match the prototype for the demo cart", "A request with a price field is ignored"],
  tests=["Unit tests: pack price, rounding, removed line"])

T("PS03", ACT, 6, "POS | Sale | Complete sale: payment, stock cut, receipt number in one transaction", "API", "Feature", "Highest", L, 8, ["PS02", "H02", "RC01"],
  goal="Finishing a sale takes the payment, lowers stock and numbers the receipt together, or does nothing.",
  where={"API": "api/src/app/resources/07-sale/02-terminal/ (sale-complete.service.ts)", "Endpoint": "POST /api/sale/cart/:id/complete",
         "Rules": TILL + " · review-and-recommendations.md A2 (deducted flag)"},
  flow=["One transaction: payments, ledger sale movements for lines not yet deducted, mark lines deducted, receipt number, audit.",
        "Cash change computed on the server.", "Idempotent (CO01)."],
  rules=["Lines already deducted (restaurant rounds) are never cut again"],
  done=["Demo sale: 2 waters $1.00, paid $5 → change $4.00, stock 192 → 190", "A failure leaves no payment, no movement and no number"],
  tests=["Unit tests: cash USD, mixed USD/KHR, already-deducted lines, failure rollback"])

T("PS04", ACT, 6, "POS | Sale | Hold and resume a sale", "API", "Feature", "Normal", L, 3, ["PS02"],
  goal="The cashier parks a sale and serves the next customer.",
  where={"API": "api/src/app/resources/07-sale/02-terminal/", "Endpoint": "POST /api/sale/cart/:id/hold · POST /api/sale/cart/:id/resume"},
  flow=["Held carts stay with the shift; thrown-away held sales are logged as an exception (SH08)."],
  done=["Hold and resume work; held carts listed per shift"])

T("PS05", ACT, 6, "POS | Sale | Selling at zero stock: mart needs manager PIN, restaurant is flagged", "API", "Feature", "High", A, 3, ["PS02", "AP02"],
  goal="Apply the agreed rule when an item has no stock left (A10).",
  where={"API": "api/src/app/resources/07-sale/02-terminal/", "Rules": TILL + " · review-and-recommendations.md A10"},
  flow=["Mart: adding below zero raises an approval request (manager PIN).", "Restaurant: allowed and flagged on the line."],
  done=["Mart below zero waits for a manager PIN", "Restaurant below zero is flagged"])

T("PS06", ACT, 7, "POS | Terminal | Connect till screen, cart and payment to the real API", "Web", "Feature", "High", W, 6, ["N03", "PS03", "PS04"],
  goal="The till screens built on sample data now sell for real.",
  where={"Web": "web/src/app/resources/07-sale/02-terminal/ (terminal.api.ts)", "Rules": CONNECT},
  flow=["Swap sample data for the cart, hold and complete endpoints.", "Show server errors (no shift, zero stock, discount limit) in Khmer."],
  done=["Full demo sale on staging with a receipt number", "No price or total is calculated in the browser"])

T("PS07", ACT, 7, "Test | POS | Sale end to end: scan, discount, pay, stock, receipt", "Test", "Task", "High", L, 5, ["PS06"],
  goal="Prove a full till sale on staging.",
  where={"API tests": "api/test/07-sale/sale.e2e-spec.ts", "Demo users": "prototype/demo-accounts.md (cashier, manager)"},
  flow=["Open shift, scan items, discount within and over limit, pay mixed USD/KHR, check stock and receipt."],
  done=["Tests in CI", "Walk-through on staging noted in the task chat"])

T("PS08", ACT, 7, "POS | Display | Live cart event for the customer display", "API", "Feature", "Normal", L, 2, ["PS02", "W10"],
  goal="The customer display follows the cart without polling.",
  where={"API": "api/src/app/realtime/ (event sale.cart.changed)", "Rules": "docs/project-structure-plan.md §6"},
  flow=["Emit the cart id to that till's channel on every change."],
  done=["Event reaches only the till's display"])

T("PS09", ACT, 7, "POS | Display | Customer display screen", "Web", "Feature", "Normal", Q, 5, ["PS08", "W03"],
  goal="Customers see items, total and change on a second screen.",
  where={"Web": "web/src/app/resources/07-sale/04-customer-display/", "Page": "/sale/display/:tillId", "Copy": "prototype/demo/cashier/display/customer-display.html"},
  flow=["Listen to sale.cart.changed, reload the cart, show totals in USD and KHR."],
  done=["Same look as the prototype display", "Updates within a second of a change"])

# ───────────────────────── T-022 · Shifts and cash ─────────────────────────
ACT = "T-022"
T("SH01", ACT, 5, "Shift | Open | Shift tables and open-shift API with manager PIN", "API", "Feature", "High", A, 6, ["E01", "AP02"],
  goal="A shift opens with a counted float confirmed by a manager.",
  where={"API": "api/src/app/resources/07-sale/01-shift/", "Endpoint": "POST /api/sale/shift/open · GET /api/sale/shift/current", "Rules": TILL},
  flow=["shift, cash_count tables.", "Open: float counted in USD and KHR; manager PIN (no self-approval); a manager on a till opens a standard float."],
  done=["Shift opens only with a manager PIN", "One open shift per till"])

T("SH02", ACT, 6, "Shift | Close | Close-shift API: blind count and difference rules", "API", "Feature", "High", A, 6, ["SH01", "PS03"],
  goal="Closing is never blocked; differences go to the right person.",
  where={"API": "api/src/app/resources/07-sale/01-shift/", "Endpoint": "POST /api/sale/shift/:id/close · GET /api/sale/shift/:id/z-report", "Rules": TILL},
  flow=["Blind count; under $1 accepted; larger → manager review; over $10 → owner.", "Z report data; open till requests expire at close (AP02)."],
  rules=["The expected amount is never returned before the count is saved"],
  done=["Difference rules match the prototype", "Z report totals match the shift's sales"])

T("SH03", ACT, 7, "Shift | Review | Countersign and reopen API; blocked while drops are unconfirmed", "API", "Feature", "Normal", A, 5, ["SH02", "SH04"],
  goal="Managers countersign closed shifts.",
  where={"API": "api/src/app/resources/11-control/02-shift-review/", "Endpoint": "GET /api/control/shift · POST /api/control/shift/:id/countersign · POST /:id/reopen", "Copy": "prototype/demo/manager/shifts/shifts.html"},
  flow=["List with filters; countersign; reopen a recent shift.", "Owner is read-only."],
  rules=["Countersign blocked while drawer drops are unconfirmed"],
  done=["Countersign and reopen work as in the prototype"])

T("SH04", ACT, 7, "Cash | Drawer | Drops to the safe and paid-outs API", "API", "Feature", "Normal", A, 5, ["SH01", "AP02"],
  goal="Cash leaving the drawer is recorded and confirmed.",
  where={"API": "api/src/app/resources/11-control/03-cash/", "Endpoint": "GET/POST /api/control/cash · POST /api/control/cash/:id/confirm", "Copy": "prototype/demo/manager/cash/cash.html · create-movement.html", "Rules": APPR + " (paid-out over $50)"},
  flow=["Drop to safe (confirmed by a second person); paid-out over $50 needs approval."],
  done=["Drops and paid-outs show in the shift's expected cash"])

T("SH05", ACT, 7, "Cash | Drawer | Cash movement screens", "Web", "Feature", "Normal", Q, 6, ["SH04", "W07"],
  goal="Managers record drops and paid-outs.",
  where={"Web": "web/src/app/resources/11-control/03-cash/", "Page": "/control/cash", "Copy": "prototype/demo/manager/cash/cash.html · create-movement.html"},
  flow=["List and create; confirm button for the second person."],
  done=["Same look as the prototype"])

T("SH06", ACT, 7, "Shift | Open/Close | Connect open and close screens to the real API", "Web", "Feature", "High", Q, 4, ["N05", "SH02"],
  goal="Open and close shift screens work for real.",
  where={"Web": "web/src/app/resources/07-sale/01-shift/ (shift.api.ts)", "Rules": CONNECT},
  flow=["Swap sample data; show the Z report from the API."],
  done=["Open, sell and close a shift on staging"])

T("SH07", ACT, 7, "Shift | Review | Connect shift list and detail to the real API", "Web", "Feature", "Normal", W, 2, ["N09", "SH03"],
  goal="Managers countersign real shifts.",
  where={"Web": "web/src/app/resources/11-control/02-shift-review/", "Rules": CONNECT},
  flow=["Swap sample data; countersign and reopen call the API."],
  done=["Countersign works on staging"])

T("SH08", ACT, 8, "Control | Exceptions | Risky events list API", "API", "Feature", "Normal", L, 4, ["SH02", "AP02"],
  goal="Managers see wrong PINs, voids, returns, thrown-away held sales and reprints in one place.",
  where={"API": "api/src/app/resources/11-control/04-exception/", "Endpoint": "GET /api/control/exception?branch&from&to&type", "Copy": "prototype/demo/manager/exceptions/exceptions.html", "Rules": TILL + " (step 6)"},
  flow=["Read from the audit log and approval tables; paged and filtered."],
  done=["Same event types as the prototype"])

T("SH09", ACT, 8, "Control | Exceptions | Exceptions screen", "Web", "Feature", "Normal", Q, 5, ["SH08", "W07"],
  goal="Managers review risky events.",
  where={"Web": "web/src/app/resources/11-control/04-exception/", "Page": "/control/exception", "Copy": "prototype/demo/manager/exceptions/exceptions.html"},
  flow=["List with type and date filters."],
  done=["Same look as the prototype"])

# ───────────────────────── T-023 · Approvals ─────────────────────────
ACT = "T-023"
T("AP01", ACT, 5, "Approvals | Rules | Approval rules and limits set by the owner", "API", "Feature", "High", L, 6, ["B07", "E11"],
  goal="The owner sets every approval limit once; all modules read it.",
  where={"API": "api/src/app/shared/approval/ (approval_rule table, rules service)", "Endpoint": "GET/PUT /api/setup/company/approval-rules", "Rules": APPR},
  flow=["Seed the defaults table from business-flows.md.", "Owner edits limits; changes audited."],
  done=["Defaults match the business-flows table", "Owner can change a limit"])

T("AP02", ACT, 5, "Approvals | Engine | Request, PIN check, no self-approval, branch check, expiry", "API", "Feature", "Highest", L, 8, ["AP01", "B04", "E03"],
  goal="One engine handles every approval the same way.",
  where={"API": "api/src/app/shared/approval/ (approval.service.ts)", "Rules": APPR},
  flow=["request(action, amount, branch, requester) → auto-apply within limit or create a request.",
        "decide(requestId, approver, PIN, reason): PIN checked, approver not the requester/seller/counter, same branch.",
        "Nothing changes before approval; rejection changes nothing; till requests expire at shift close.", "Every decision audited."],
  rules=["No self-approval", "Reject needs PIN and reason", "Decisions cannot be edited"],
  done=["All rules have unit tests", "Discount over 10% at the demo till goes to the manager"])

T("AP03", ACT, 7, "Approvals | Inbox | Inbox API: waiting, decided, by branch", "API", "Feature", "High", L, 5, ["AP02"],
  goal="Approvers see what waits for them.",
  where={"API": "api/src/app/resources/11-control/01-inbox/", "Endpoint": "GET /api/control/inbox · GET /api/control/inbox/:id · POST /api/control/inbox/:id/decide", "Copy": "prototype/demo/manager/approvals/inbox.html"},
  flow=["Lists filtered to what this person may approve; realtime control.inbox.changed."],
  done=["Each approver sees only their requests", "Live update when a new request arrives"])

T("AP04", ACT, 7, "Approvals | Rules | Approval rules settings screen", "Web", "Feature", "Normal", W, 6, ["AP01", "W07"],
  goal="The owner edits limits on one page.",
  where={"Web": "web/src/app/resources/03-setup/06-company-setting/", "Page": "/setup/company/approval-rules", "Copy": "prototype/demo/admin/settings/settings.html (ច្បាប់អនុម័ត)"},
  flow=["Table of actions with limit and approver role."],
  done=["Same layout as the prototype settings tab"])

T("AP05", ACT, 7, "Approvals | Inbox | Connect inbox screen to the real API", "Web", "Feature", "High", Q, 3, ["N07", "AP03"],
  goal="Managers approve real requests.",
  where={"Web": "web/src/app/resources/11-control/01-inbox/", "Rules": CONNECT},
  flow=["Swap sample data; PIN box posts to decide."],
  done=["Approve and reject work on staging"])

T("AP06", ACT, 8, "Approvals | Remote | Send to manager's phone; sale held until decided", "API", "Feature", "Normal", L, 5, ["AP03", "TG01"],
  goal="When no approver is on duty, the till asks a manager by Telegram.",
  where={"API": "api/src/app/shared/approval/ · shared/telegram/", "Rules": APPR + " (Remote approval)"},
  flow=["Till sends the request remotely; the sale is held.", "Manager approves from the link with PIN."],
  done=["Remote approval works end to end on staging"])

T("AP07", ACT, 8, "Approvals | Review | Manager-on-till actions review API", "API", "Feature", "Normal", A, 3, ["AP02"],
  goal="The owner reviews actions a manager applied on the till within their own limit.",
  where={"API": "api/src/app/resources/11-control/01-inbox/", "Endpoint": "GET /api/control/review · POST /api/control/review/:id/mark", "Copy": "prototype/demo/manager/reviews/reviews.html"},
  flow=["List flagged manager_on_till actions by branch and day; mark Reviewed or Ask why."],
  done=["Owner marks actions as in the prototype"])

T("AP08", ACT, 8, "Approvals | Review | Manager-on-till review screen", "Web", "Feature", "Normal", W, 4, ["AP07"],
  goal="Owner reviews flagged actions.",
  where={"Web": "web/src/app/resources/11-control/01-inbox/", "Page": "/control/review", "Copy": "prototype/demo/manager/reviews/reviews.html"},
  flow=["Grouped by branch and day; Reviewed / Ask why."],
  done=["Same look as the prototype"])

T("AP09", ACT, 7, "Test | Approvals | Limits, self-approval, branch and expiry", "Test", "Task", "High", L, 5, ["AP02", "AP03"],
  goal="Prove the approval rules.",
  where={"API tests": "api/test/11-control/approval.e2e-spec.ts"},
  flow=["Each row of the defaults table; self-approval; other branch; expiry at shift close; reject without reason."],
  done=["Tests in CI"])

# ───────────────────────── T-024 · Receipts ─────────────────────────
ACT = "T-024"
T("RC01", ACT, 5, "Receipt | Number | Receipt numbering per branch and till, VAT-ready fields", "API", "Feature", "High", A, 4, ["PS01"],
  goal="Every receipt has a unique, gap-free number.",
  where={"API": "api/src/app/resources/07-sale/03-receipt/ (numbering.service.ts)"},
  flow=["Format BRANCH-TILL-YYMMDD-#### from a counter row locked in the sale transaction.", "VAT number and VAT amount fields stored (zero until the client registers)."],
  done=["No duplicate or missing numbers under parallel sales"])

T("RC02", ACT, 6, "Receipt | List | Receipt list, view and reprint API (reprint logged)", "API", "Feature", "Normal", A, 3, ["PS03"],
  goal="Cashiers find and reprint receipts in their shift.",
  where={"API": "api/src/app/resources/07-sale/03-receipt/", "Endpoint": "GET /api/sale/receipt?shift&q&method · GET /:id · POST /:id/reprint", "Copy": "prototype/demo/cashier/receipts/receipts.html"},
  flow=["Reprints are counted and logged as an exception."],
  done=["Search and method filter as in the prototype"])

T("RC03", ACT, 7, "Receipt | Return | Void and return requests through approvals", "API", "Feature", "High", A, 6, ["RC02", "AP02"],
  goal="Voids and returns are requested at the till and approved by a manager.",
  where={"API": "api/src/app/resources/07-sale/03-receipt/", "Endpoint": "POST /api/sale/receipt/:id/void · POST /:id/return", "Rules": APPR + " (void/refund over $20 → owner)"},
  flow=["Request via the approval engine; on approval: reverse payment, return stock through the ledger, audit."],
  done=["Return puts stock back and refunds after approval", "Over $20 goes to the owner"])

T("RC04", ACT, 7, "Receipt | List | Connect receipts screen to the real API", "Web", "Feature", "Normal", Q, 3, ["N06", "RC03"],
  goal="Receipt list, reprint and return requests work for real.",
  where={"Web": "web/src/app/resources/07-sale/03-receipt/", "Rules": CONNECT},
  flow=["Swap sample data."],
  done=["Reprint and return request work on staging"])

T("RC05", ACT, 7, "Receipt | Print | Receipt print layout in Khmer (browser print)", "Web", "Feature", "High", W, 5, ["PS06"],
  goal="Receipts print correctly on the till printer, including Khmer text.",
  where={"Web": "web/src/app/resources/07-sale/03-receipt/receipt-print.component.ts", "Copy": "prototype/demo/cashier/receipts/receipts.html (print area)",
         "Rules": "docs/project-structure-plan.md §8 (cheap printers may need Khmer as an image)"},
  flow=["80 mm and 58 mm layouts; logo, items, totals USD/KHR, change, receipt number, VAT fields.", "Test on the client's printer model."],
  done=["Prints correctly on the client's printer", "Sample printout photo attached to the task"])

# ───────────────────────── T-025 · Cash USD/KHR ─────────────────────────
ACT = "T-025"
T("CA01", ACT, 6, "Cash | Rate | Exchange rate set by the owner, stored with each sale", "API", "Feature", "High", A, 3, ["PS01"],
  goal="Riel amounts use the owner's rate of the day, kept with every sale.",
  where={"API": "api/src/app/resources/03-setup/06-company-setting/", "Endpoint": "GET/PUT /api/setup/company/exchange-rate", "Rules": "docs/technical-build-plan.md §11 (exchange rate)"},
  flow=["Rate history with who changed it; sale stores the rate used."],
  done=["Changing the rate does not change old sales"])

T("CA02", ACT, 6, "Cash | Rate | Exchange rate setting screen", "Web", "Feature", "Normal", W, 3, ["CA01"],
  goal="The owner sets the rate.",
  where={"Web": "web/src/app/resources/03-setup/06-company-setting/", "Page": "/setup/company/exchange-rate", "Copy": "prototype/demo/admin/settings/settings.html"},
  flow=["Current rate, history list, edit."],
  done=["Owner changes the rate on staging"])

# ───────────────────────── T-026 · KHQR / PayWay ─────────────────────────
ACT = "T-026"
T("KH01", ACT, 7, "Payment | Provider | Payment interface with cash implementation", "API", "Feature", "High", L, 4, ["PS03"],
  goal="Payment methods plug in behind one interface.",
  where={"API": "api/src/app/resources/14-webhook/ · shared/payment/ (payment-provider.interface.ts, cash.provider.ts)", "Rules": "docs/technical-build-plan.md §11"},
  flow=["Interface: start, status, confirm, refund. Cash implements it now."],
  done=["Sale completion uses the interface"])

T("KH02", ACT, 7, "Payment | KHQR | KHQR in sandbox: create QR, verified callback", "API", "Feature", "High", L, 8, ["KH01", "CO01"],
  goal="Customers pay by KHQR; the sale completes only on a verified callback.",
  where={"API": "api/src/app/shared/payment/khqr.provider.ts · resources/14-webhook/", "Endpoint": "POST /api/webhook/khqr", "Rules": "docs/technical-build-plan.md §10 (payment callbacks verified)"},
  flow=["Create QR with amount and reference; callback signature verified; idempotent; timeout → cancelled."],
  rules=["Never trust the till for payment status"],
  done=["Sandbox payment completes a sale on staging", "A forged callback is refused"])

T("KH03", ACT, 8, "Payment | KHQR | Live payment status to the till", "API", "Feature", "Normal", L, 3, ["KH02", "W10"],
  goal="The till knows the moment the customer has paid.",
  where={"API": "api/src/app/realtime/ (event sale.payment.changed)"},
  flow=["Emit to the waiting till when the callback is confirmed."],
  done=["Till updates within 2 seconds of the callback"])

T("KH04", ACT, 8, "Payment | KHQR | KHQR in the payment dialog", "Web", "Feature", "High", W, 5, ["KH03", "PS06"],
  goal="The cashier shows the QR and sees when it is paid.",
  where={"Web": "web/src/app/resources/07-sale/02-terminal/ (payment-dialog.component.ts)"},
  flow=["Enable the KHQR button; show QR; wait for sale.payment.changed; cancel option."],
  done=["Sandbox KHQR sale completes on staging"])

T("KH05", ACT, 9, "Payment | KHQR | Live merchant keys (needs the client's merchant account)", "DevOps", "Task", "High", L, 3, ["KH04"],
  goal="Switch from sandbox to the client's real account.",
  where={"Files": "production secrets · payment provider portal", "Rules": "docs/technical-build-plan.md §11 (merchant paperwork is slow, start early)"},
  flow=["Get the client's merchant credentials; store as secrets; one real $0.01 test with the client."],
  done=["One live test payment confirmed with the client"],
  notin=["Waiting on the client: if the account is not ready, move this task to M7 and tell the client in writing"])

# ───────────────────────── T-027 · Wholesale invoices ─────────────────────────
ACT = "T-027"
INV = "docs/business-flows.md (Wholesale invoices and customer credit)"
T("IV01", ACT, 6, "Wholesale | Customer | Customer tables and API: credit limit, company-wide balance", "API", "Feature", "Normal", A, 5, ["E01"],
  goal="Wholesale customers with a credit limit and one balance across all sites.",
  where={"API": "api/src/app/resources/09-wholesale/01-customer/", "Endpoint": "GET/POST /api/wholesale/customer · PUT /:id", "Copy": "prototype/demo/manager/customers/*.html", "Rules": INV},
  flow=["Customer fields as the prototype; balance computed from invoices and payments company-wide."],
  rules=["Credit limits visible only with customer.manage"],
  done=["Balance matches invoices minus payments"])

T("IV02", ACT, 7, "Wholesale | Invoice | Invoice API: create, confirm within limit, over limit to owner", "API", "Feature", "Normal", A, 8, ["IV01", "AP02", "H02"],
  goal="Confirming an invoice takes stock from that site; over the credit limit it waits for the owner.",
  where={"API": "api/src/app/resources/09-wholesale/02-invoice/", "Endpoint": "POST /api/wholesale/invoice · POST /:id/confirm", "Rules": INV},
  flow=["Draft → confirmed (stock movement from the site) or waiting for owner (over limit, reason required)."],
  done=["Within limit: confirmed and stock lowered", "Over limit: waits for owner approval"])

T("IV03", ACT, 8, "Wholesale | Invoice | Payments; owner cancels invoices and voids payments", "API", "Feature", "Normal", A, 6, ["IV02"],
  goal="Partial payments are recorded; only the owner can cancel or void, with a reason.",
  where={"API": "api/src/app/resources/09-wholesale/02-invoice/", "Endpoint": "POST /api/wholesale/invoice/:id/payment · POST /:id/cancel · POST /payment/:id/void", "Rules": INV},
  flow=["Payments reduce the balance; cancel returns stock; every owner action audited."],
  done=["Partial payments work", "Cancel and void are owner-only"])

T("IV04", ACT, 8, "Wholesale | Payment | Cashier takes a payment for one customer (no debt list)", "API", "Feature", "Normal", A, 3, ["IV03"],
  goal="Fix from the prototype review: a cashier records a payment without seeing every customer's debt.",
  where={"API": "api/src/app/resources/09-wholesale/02-invoice/", "Endpoint": "GET /api/wholesale/customer/lookup?phone|name · POST /api/wholesale/invoice/:id/payment"},
  flow=["Lookup returns one customer and their open invoices only, no credit limit."],
  done=["Cashier sees one customer's open invoices only"])

T("IV05", ACT, 7, "Wholesale | Customer | Customer screens", "Web", "Feature", "Normal", Q, 6, ["IV01", "W07"],
  goal="Managers keep wholesale customers.",
  where={"Web": "web/src/app/resources/09-wholesale/01-customer/", "Page": "/wholesale/customer", "Copy": "prototype/demo/manager/customers/customers.html · create-customer.html · view-customer.html"},
  flow=["List, create, view with balance and invoices."],
  done=["Same look as the prototype"])

T("IV06", ACT, 8, "Wholesale | Invoice | Invoice screens and payment entry", "Web", "Feature", "Normal", W, 8, ["IV03"],
  goal="Managers create, confirm and collect invoices.",
  where={"Web": "web/src/app/resources/09-wholesale/02-invoice/", "Page": "/wholesale/invoice", "Copy": "prototype/demo/manager/invoices/invoices.html · create-invoice.html · view-invoice.html"},
  flow=["List with status tabs; create; view with payments; cashier payment view uses the lookup (IV04)."],
  done=["Same look as the prototype", "Cashier payment view shows no credit limit"])

T("IV07", ACT, 8, "Wholesale | Invoice | Invoice PDF in Khmer", "API", "Feature", "Normal", L, 4, ["IV02", "J06"],
  goal="Invoices print and send as PDF with correct Khmer.",
  where={"Files": "report/09-wholesale/invoice/ (template.html, style.css, sample.json)"},
  flow=["Reuse the PO template layout."],
  done=["Khmer letters correct in the PDF"])

T("IV08", ACT, 8, "Test | Wholesale | Credit limit, stock and payment tests", "Test", "Task", "Normal", L, 4, ["IV03"],
  goal="Prove invoice and credit rules.",
  where={"API tests": "api/test/09-wholesale/invoice.e2e-spec.ts"},
  flow=["Within/over limit, partial payment, cancel, cashier lookup fields."],
  done=["Tests in CI"])

# ───────────────────────── Discounts, markdowns, labels (gap) ─────────────────────────
ACT = "G-DISC"
DISC = "docs/business-flows.md (Markdowns and discounts) · Approvals (markdown over 30%)"
T("DS01", ACT, 7, "Catalog | Discount | Item discounts and promotions API", "API", "Feature", "Normal", A, 5, ["G03", "AP02"],
  goal="Owners and managers run price promotions per item and period.",
  where={"API": "api/src/app/resources/04-catalog/06-discount/", "Endpoint": "GET/POST /api/catalog/discount · PUT /:id · POST /:id/end", "Copy": "prototype/demo/manager/discounts/*.html · admin/discounts/discounts.html", "Rules": DISC},
  flow=["Discount per item or category, % or amount, dates, branches.", "Markdown over 30% goes to the owner."],
  done=["Over 30% waits for the owner", "Active discounts listed per branch"])

T("DS02", ACT, 8, "Catalog | Discount | Till applies active discounts on the server", "API", "Feature", "Normal", A, 3, ["DS01", "PS02"],
  goal="Promotions reach the till price automatically.",
  where={"API": "api/src/app/resources/07-sale/02-terminal/ (pricing)"},
  flow=["Cart price = catalogue price − active discount for that branch and time."],
  done=["Discounted item shows the promotion price at the till"])

T("DS03", ACT, 8, "Catalog | Discount | Discount screens (manager and owner)", "Web", "Feature", "Normal", W, 6, ["DS01"],
  goal="Create and follow promotions.",
  where={"Web": "web/src/app/resources/04-catalog/06-discount/", "Page": "/catalog/discount", "Copy": "prototype/demo/manager/discounts/discounts.html · create-discount.html · view-discount.html · admin/discounts/discounts.html"},
  flow=["List, create, view, end."],
  done=["Same look as the prototype"])

T("DS04", ACT, 8, "Stock | Label | Shelf and price labels print screen", "Web", "Feature", "Low", Q, 4, ["G06"],
  goal="Managers print price labels, including promotion prices.",
  where={"Web": "web/src/app/resources/06-stock/08-label/", "Page": "/stock/label", "Copy": "prototype/demo/manager/stock/print-labels.html"},
  flow=["Pick items, choose label size, print with barcode and price."],
  done=["Labels print with readable barcode and Khmer name"])
