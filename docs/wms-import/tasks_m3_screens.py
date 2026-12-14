# M3 screens pulled forward to weeks 4-6 (decided 13 Dec 2026) so the frontend
# developers are busy while the backend finishes M1-M2. Screen-only tasks: they
# run on sample data in their *.api.ts file until the M3 API tasks exist; the
# backend owner agrees the data shape in the task chat before the API is written.
from common import T, W, Q

SAMPLE = ("Until the M3 API exists, <feature>.api.ts returns sample data shaped like the planned DTO "
          "(agree the fields with Panhavorn in this task's chat). Switching to the real API must not change the screen.")
TILL_RULES = "docs/business-flows.md (Till and shifts) · ui_rule.md (keyboard shortcuts)"

# ───────────────────────── T-021 · POS ─────────────────────────
ACT = "T-021"
T("N01", ACT, 4, "POS | Terminal | Till screen: product grid, search and barcode box", "Web", "Feature", "High", W, 8, ["W03", "W07", "I04"],
  goal="The cashier finds items by tapping, searching or scanning, on the same till screen as the prototype.",
  where={"Web": "web/src/app/resources/07-sale/02-terminal/ (terminal.component.ts, product-grid.component.ts, terminal.api.ts)",
         "Page": "/sale/terminal", "Copy": "prototype/demo/cashier/terminal/pos-terminal.html (layout, categories, top bar)",
         "Rules": TILL_RULES},
  flow=["Till layout (W03): top bar with branch, till, cashier, clock.", "Category tabs + product grid; search box; barcode scanner input always focused.",
        "A pack barcode adds the pack (e.g. box of 24).", SAMPLE],
  done=["Tap, search and scan add the right item on sample data", "Layout matches the prototype at 1366x768 and on a tablet",
        "Keyboard shortcuts as ui_rule.md"],
  notin=["Prices and totals from the server (T-021 API tasks, later)", "Cart and payment (N02, N03)"])

T("N02", ACT, 6, "POS | Terminal | Cart: quantity, remove, hold, bill discount request", "Web", "Feature", "High", W, 8, ["N01"],
  goal="The cashier builds the sale: change quantity, remove lines, hold a sale, ask for a discount.",
  where={"Web": "web/src/app/resources/07-sale/02-terminal/ (cart.component.ts)", "Copy": "prototype/demo/cashier/terminal/pos-terminal.html (cart, held sales menu, discount)",
         "Rules": TILL_RULES + " · business-flows.md (Approvals: discount over the cashier's limit needs a manager PIN)"},
  flow=["Cart lines with − / + and remove; totals shown from the sample response (the server will compute them).",
        "Hold and resume a sale (held-sales menu).",
        "Bill discount: within the cashier's limit applies; over it opens the approval request (manager PIN box).", SAMPLE],
  rules=["The screen never calculates the final total itself: it shows what the API returns"],
  done=["Quantity, remove, hold and resume work on sample data", "Discount over the limit opens the manager PIN request"],
  notin=["Payment (N03)", "The approval rules engine (T-023, backend)"])

# ───────────────────────── T-022 · Shifts ─────────────────────────
ACT = "T-022"
T("N04", ACT, 4, "Shift | Open | Open shift: count the float in USD and KHR, manager PIN", "Web", "Feature", "High", Q, 6, ["W03", "W07", "I04"],
  goal="The cashier counts the opening float; a manager confirms with a PIN.",
  where={"Web": "web/src/app/resources/07-sale/01-shift/ (open-shift.component.ts, shift.api.ts)", "Page": "/sale/shift/open",
         "Copy": "prototype/demo/cashier/shift/open-shift.html (steps, note counter, mismatch note)", "Rules": TILL_RULES},
  flow=["Steps as in the prototype: count notes USD and KHR → summary → manager PIN.",
        "Mismatch with the standard float shows the note.", "A manager on a till opens a standard float with no self-approval.", SAMPLE],
  done=["Counting in USD and KHR gives the same totals as the prototype", "Manager PIN step works with the shared PIN box"],
  notin=["Saving the shift on the server (T-022 API, later)"])

T("N05", ACT, 4, "Shift | Close | Close shift: blind cash count and difference reason", "Web", "Feature", "High", Q, 6, ["N04"],
  goal="The cashier closes the shift without seeing the expected cash.",
  where={"Web": "web/src/app/resources/07-sale/01-shift/ (close-shift.component.ts)", "Page": "/sale/shift/close",
         "Copy": "prototype/demo/cashier/shift/close-shift.html (4 steps, variance banner, Z report)", "Rules": TILL_RULES},
  flow=["Step 1 shift summary; step 2 blind count; step 3 difference and reason; step 4 recap and confirm; Z report.",
        "Under $1 accepted; larger goes to manager review, over $10 to the owner (shown as a message).", SAMPLE],
  rules=["Closing is never blocked", "The expected amount is never shown before the count"],
  done=["The 4 steps and the Z report match the prototype", "Expected cash is not visible before counting"])

T("N09", ACT, 5, "Shift | Review | Manager shift list and shift detail", "Web", "Feature", "Normal", W, 5, ["W07", "I04"],
  goal="The manager sees closed shifts and countersigns them.",
  where={"Web": "web/src/app/resources/11-control/02-shift-review/", "Page": "/control/shift",
         "Copy": "prototype/demo/manager/shifts/shifts.html · view-shift.html", "Rules": TILL_RULES + " (Manager review)"},
  flow=["List with status tabs, till, cashier and date filters; detail page with counts and difference.",
        "Countersign and reopen buttons shown by permission (shift.review).", SAMPLE],
  done=["Same filters, tabs and detail as the prototype on sample data"])

# ───────────────────────── T-024 · Receipts ─────────────────────────
ACT = "T-024"
T("N06", ACT, 5, "Receipt | List | Receipts in the shift: search, reprint, request void or return", "Web", "Feature", "Normal", Q, 5, ["W07", "I04"],
  goal="The cashier finds a receipt, reprints it, or asks for a void or return.",
  where={"Web": "web/src/app/resources/07-sale/03-receipt/", "Page": "/sale/receipt",
         "Copy": "prototype/demo/cashier/receipts/receipts.html (method tabs, return modal, reasons)",
         "Rules": "docs/business-flows.md (Till and shifts, step 3) · Approvals (void/refund)"},
  flow=["List with payment-method tabs and search; pager.", "Return modal: lines, method, reason; sends a request (approval later).", SAMPLE],
  done=["Search, tabs, reprint preview and the return modal work on sample data"],
  notin=["Receipt numbering and printing on the printer (T-024 API, T-036)"])

# ───────────────────────── T-025 · Cash USD/KHR ─────────────────────────
ACT = "T-025"
T("N03", ACT, 6, "POS | Payment | Payment dialog: cash USD/KHR, change, KHQR placeholder", "Web", "Feature", "High", W, 6, ["N02", "I04"],
  goal="The cashier takes cash in dollars, riel or both and sees the change.",
  where={"Web": "web/src/app/resources/07-sale/02-terminal/ (payment-dialog.component.ts)",
         "Copy": "prototype/demo/cashier/terminal/pos-terminal.html (payment dialog)",
         "Rules": TILL_RULES + " · contract/money.ts (rounding)"},
  flow=["Quick amounts, mixed USD + KHR, change in USD and KHR using contract/money.ts.",
        "KHQR button shown but disabled with 'later' until T-026.", SAMPLE],
  done=["Demo sale: 2 waters $1.00, paid $5 → change $4.00 (same as the prototype)", "Mixed USD + KHR payment gives the right change"])

# ───────────────────────── T-023 · Approvals ─────────────────────────
ACT = "T-023"
T("N07", ACT, 6, "Approvals | Inbox | Approval inbox and request detail with PIN", "Web", "Feature", "High", Q, 6, ["W07"],
  goal="Managers see requests waiting for them and approve or reject with a PIN.",
  where={"Web": "web/src/app/resources/11-control/01-inbox/", "Page": "/control/inbox",
         "Copy": "prototype/demo/manager/approvals/inbox.html · approvals.html · view-request.html",
         "Rules": "docs/business-flows.md (Approvals: rules that always apply)"},
  flow=["Tabs and sub-tabs as the prototype; branch and date filters.", "Detail: request, amounts, who asked; approve or reject with PIN (reject needs a reason).", SAMPLE],
  rules=["The requester never sees approve buttons on their own request (the server also refuses)"],
  done=["Tabs, filters and detail match the prototype on sample data", "Reject without a reason is blocked"])
