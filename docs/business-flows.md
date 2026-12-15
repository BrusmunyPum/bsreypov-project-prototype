# Business flows

Each flow below names the pages and the roles involved. To try a flow, sign in with the accounts in [../demo-accounts.md](../demo-accounts.md). The in-app guide (`demo/guide/flows/flows.html`) shows the same flows in Khmer.

## Till and shifts (mart and restaurant)

1. **Open shift** (`cashier/shift/open-shift.html`): the cashier counts the opening float.
   - A manager approves the float with a PIN.
   - A manager on a till opens a standard float with no self-approval.
2. **Sell** (`cashier/terminal/pos-terminal.html`): scan or tap items, then take payment (cash in USD or KHR, or KHQR).
   - The till sells for cash or KHQR only, to walk-in customers. There is no customer picker: credit and tax invoices go through [wholesale invoices](#wholesale-invoices-and-customer-credit-sales-only-sites-with-invoices-on) (Sales).
   - Free gifts: only gift products priced $0 (`isGiftSku`) are free. The cashier cannot make a normal item free.
   - The till never changes prices: there is no bill (invoice) discount. Discounted prices come only from [item discounts](#markdowns-and-discounts) the owner approved, and the till applies them automatically.
   - Selling at 0 stock: at a mart it needs a manager PIN; at a restaurant it is allowed and flagged.
3. **Receipts in the shift** (`cashier/receipts/`): reprint. Void and refund are requested here and go through [approvals](#approvals).
4. **Close shift** (`cashier/shift/close-shift.html`): blind cash count (the expected amount is not shown).
   - Closing is never blocked.
   - A difference under $1 is accepted automatically. Larger differences are reviewed by the manager, and over $10 by the owner.
5. **Manager review** (`manager/shifts/`): the manager countersigns closed shifts and can reopen a recent one.
   - Countersigning is blocked while drawer drops to the safe are unconfirmed (`manager/cash/`).
   - Owner: read-only.
6. **Exceptions** (`manager/exceptions/`) lists risky events: wrong approver PINs, void and return requests, held sales thrown away, reprints and similar.

The owner never uses the till (see [roles-and-access.md](roles-and-access.md#owner)).

## Approvals

The owner sets every limit in **ច្បាប់ និងការកំណត់ → ច្បាប់អនុម័ត**. Defaults:

| Action | Asked by | Approved by | Goes to the owner when |
|---|---|---|---|
| Item discount (date or sticker) | Manager | Owner | Always (default 0%: every request; the owner can raise it) |
| Void a paid sale / refund | Cashier | Manager | Over $20 |
| Cancel a dish sent to kitchen/bar | Cashier | Manager (cooked → waste) | Over $20 |
| Shift cash difference | Close shift | Manager review (under $1 auto) | Over $10 |
| Paid-out from the drawer | Manager | Manager | Over $50 |
| Stock adjustment / waste | Manager | Manager | Over $20 per entry |
| Count or daily close difference | Manager | Manager confirms | Over $20, or any item not counted |
| Transfer variance | Receiving site | Sending site's manager | Over $20 |
| Purchase order | Purchaser (or manager) | Owner | Over $200 (never expires; shows "waiting N days") |
| Receive goods | Storekeeper / warehouse staff / manager, never the PO creator (owner included) | – | Quantity differs from the PO (flagged) |
| Supplier bill | Finance enters | Auto when it matches PO and receipt | Any mismatch |
| Pay a supplier | Finance | Finance alone | Over $500 · void = owner only |
| Wholesale over credit · cancel a confirmed invoice | Sales | Owner | Always |
| COD cash difference | Manager or Finance settles (blind count) | Review, never the settler; under $1 auto | Over $10 |
| Expiry markdown | Manager | Owner | Over 30% |
| Pay salaries (`admin/reports/payroll.html`) | Finance requests; the owner can also pay directly | Owner (PIN) | Always |
| Pay supplier · change selling price · staff, roles, settings | – | Owner only | Always |

**Rules that always apply:**
- No self-approval: the requester, the seller, the counter, the receiver and the drawer owner never appear as approvers.
- Approvers are checked against the request's branch.
- Every approval needs the approver's PIN. A rejection needs a PIN and a reason.
- Nothing changes before approval, and a rejection changes nothing.
- Decisions can't be edited and are all in the audit log (`admin/audit/`).
- Till requests expire at shift close. Others never expire.

**Remote approval:** if no approver is on duty, the till offers «ផ្ញើទៅទូរស័ព្ទអ្នកគ្រប់គ្រង». The sale is held as «រង់ចាំអនុម័ត», the cashier serves the next customer, and comes back to the sale once it is approved.

**Manager on the till:** actions within the manager's own limit apply at once and are flagged `manager_on_till`. The owner reviews them later: Reviewed / Ask why, grouped by branch and day.

### The inbox (`manager/approvals/inbox.html`)

One page for everything waiting, across the person's scope.

- **ត្រូវអនុម័ត** (to approve), with sub-tabs by type:
  - till requests;
  - warehouse stock requests;
  - transfer variances;
  - items not counted;
  - purchase orders over the limit;
  - supplier bills that don't match;
  - markdowns;
  - **លក់ដុំ**: invoices over the credit limit and Sales' cancel requests;
  - **ការទិញ**: POs over $200, bills that don't match, supplier payments over $500;
  - **ត្រូវពិនិត្យ** also holds COD cash differences from the delivery board;
  - salary payout requests (ប្រាក់ខែ): finance sends «ស្នើបើកប្រាក់ខែ» from the payroll page; the owner approves with a PIN («អនុម័ត និងបើក») and every salary in the request is recorded as paid. A rejection needs a reason and pays nothing. The requester can withdraw it before it is decided. If the owner pays the same staff directly first, the request drops out of the inbox.
- **ត្រូវពិនិត្យ** (to review; owner only): managers' till actions, with «ពិនិត្យទាំងអស់ថ្ងៃនេះ» to mark a whole day reviewed.
- **Sorting and filters:**
  - Items are sorted by amount (biggest first), then oldest first. A wait chip turns grey → amber → rose as the wait grows.
  - Filters for branch, type and date are kept in the URL.
- Opening an item from another branch switches into that branch and shows a "working in" banner.

The red **សំណើរង់ចាំ** count in the header and the sidebar badges come from the same functions (`inboxBadgeCount`, `branchInboxBadgeCount`).

## Owner overview (`admin/dashboard/dashboard.html`)

- **Scope:** ទាំងអស់ → business → branch. The owner always lands on ទាំងអស់.
- **KPIs:** sales, gross profit, receipts and average sale today, with the change since yesterday.
- **Business cards:** one per business, listing its branches with sales, profit and waiting count. The warehouse card shows stock value, open requests and transfers in transit instead of sales.
- **Chart:** 14 days of revenue and profit. Click a day for detail.
- **«ត្រូវការការយកចិត្តទុកដាក់»:** the top items waiting, approved in place with a popup.
- **Stock overview:** low stock by branch, transfers in transit, warehouse requests. Plus a branch comparison.

Numbers are added up from every branch in scope (see [architecture.md](architecture.md#scope-and-branches)). While loading, the page shows its progress and the chart shows a placeholder.

## Restaurant

1. **Tables** (`cashier/tables/`): open a table and add dishes. Sending a round sends it to the kitchen and bar screens. Ingredients leave stock when the round is sent.
2. **Kitchen / bar screen** (`ops/kitchen/kitchen.html`, `cashier/display/kitchen.html`): tickets in order, mark ready.
3. **Pay:** the whole table, or **split the bill** by items or equally by N, each part paid at the till. The table closes when every part is paid.
4. **Cancel a sent dish:** needs approval; a cooked dish becomes waste.
5. **Waste** (`manager/waste/`): dish and ingredient waste with a reason.
6. **Daily close** (`manager/daily-close/`), at night: count ingredients by place (kitchen, bar, dry store).
   - Tables still open do not cause false shortages.
   - A line left empty is saved as **not counted**: stock is not changed, and the item appears in the variance report, the owner's inbox and the Telegram summary.

## Stock

**Product layers:**
1. Company items (`admin/products/`).
2. Each business's catalog and prices (`ops/catalog/`). Example: Coca-Cola is $0.60 at the mart and $1.00 at the restaurant.
3. Branch settings (`admin/products/assortment.html`): turn an item on or off, sold out, max stock, buy-direct, and a branch price. **Branch prices are owner-only** (`price.override` is in `OWNER_ONLY_PERMS`). A manager who wants a lower price at their branch requests a discount instead.

**Flows:**
- **Stock request to the warehouse** (`manager/stock-request/`): the suggested quantity is max − on hand, rounded up to the pack; buy-direct items are not listed.
  1. The warehouse manager approves, reduces or rejects each line (`manager/warehouse/requests.html`).
  2. The warehouse picks (picking list printed oldest first) and sends with the driver's name.
  3. The branch receives the goods. Stock and in-transit are correct at every step.
- **Transfer between sites** (`manager/stock-transfer/`): send, then receive.
  - Short delivery: the receiver must give a reason. The sending manager confirms the variance (over $20 → owner).
  - The difference is booked as lost in transit.
- **Receive from a supplier** (`manager/stock/create-stock-in.html`): the person receiving cannot be the one who created the purchase order. The owner confirms cost at `admin/stock/stock-in.html`.
- **Adjustment / damage** (`manager/stock/create-adjustment.html`) needs a reason. Over the limit → owner.
- **Stock count** (`manager/stock-count/`), at marts and the warehouse: differences need confirmation.
- **History** (`manager/stock-history/`): every movement, with who did it and when.
- **Labels** (`manager/stock/print-labels.html`).

## Purchasing and supplier bills

1. **Purchase order** (`manager/purchase/`): the purchaser sets an agreed unit price (compare in **តម្លៃទិញ**, `manager/purchase/prices.html`). Over $200 it waits for the owner (inbox «ការទិញ») and never expires. Nobody approves their own PO.
2. **Receive** the goods (see above): never the PO creator, the owner included. If the quantity differs from the PO, the receipt is flagged on the PO.
3. **Supplier bill** (`admin/bills/`): Finance enters it (`bill.create`).
   - A bill that matches the PO and the receipt is accepted automatically.
   - A price above the PO, or any other mismatch, is flagged for the owner.
4. **Pay** the bill: Finance records payments alone up to $500 (`supplier.pay`, rule `supplierPayUSD`), never for a bill they entered and approved themselves. Over $500 the payment waits for the owner (inbox «ការទិញ», PIN) and is recorded only on approval. The owner pays without a limit (`bill.pay`). All payments are listed in **ការទូទាត់** (`admin/bills/payments.html`). Voiding a payment is owner only, with a reason.

## Wholesale invoices and customer credit (Sales only, sites with `invoices` on)

1. Sales adds customers (`manager/customers/`) and creates an invoice (`manager/invoices/create-invoice.html`) at one of their chosen sites. Managers have no wholesale.
   - **Price tier per customer:** OWS 75% (default), distributor 70% or retail 100%. The **owner** sets it on the customer page (PIN, audited). Sales can't change it on the invoice.
2. **Confirm:** Sales confirms it and stock leaves **that site**, unless the owner must approve first («រង់ចាំម្ចាស់អនុម័ត», inbox «លក់ដុំ»). The invoice and the inbox list every reason:
   - over the customer's credit limit;
   - a line priced below the customer's tier price;
   - a normal item marked as a gift ($0 gift products stay free);
   - an extra discount ($) on the invoice.
   No stock moves until the owner approves.
3. **Payments:** Sales or Finance record part or full payments. The credit balance is counted company-wide.
4. **Send with delivery:** «ផ្ញើជាមួយការដឹក» adds the fee as a service line; COD = the invoice total (or $0 when not collected). The COD settlement is recorded as an invoice payment.
5. **Owner only:** approve over credit, cancel a confirmed invoice (Sales sends «ស្នើលុបចោល» with a reason → inbox «លក់ដុំ»), void a payment. Each needs a reason and is audited.
6. Sales sees their own figures in **របាយការណ៍លក់របស់ខ្ញុំ** (`manager/invoices/my-report.html`).

## Delivery to the customer (sites with `delivery` on)

1. **Create:** a cashier or manager opens **ដឹកជូនភ្ញៀវ** (`delivery.create`) with customer, address, phone, goods, **fee** and payment (cash on delivery, or prepaid by KHQR → COD $0). Table orders and wholesale invoices can be sent too. The fee is a `service` line, so sale total = COD expected = cash settled.
2. **Assign:** the site manager (`delivery.assign`) picks a rider in «រង់ចាំចាត់អ្នកដឹក» on the delivery board. A courier company's charge is entered as a cost. Sales does not assign.
3. **Rider:** sees only their own deliveries in **ភារកិច្ចថ្មី**, presses **ចេញដឹក** (goods leave stock, movement «ចេញដឹកជញ្ជូន»), then **ដឹកដល់** (the sale is recorded) or **ដឹកមិនដល់** (reason).
4. **Failed:** the manager either retries (same or another rider, no second stock movement) or returns it: goods go back to stock («ទំនិញត្រឡប់»); a cooked dish is recorded as waste with the reason. COD = $0.
5. **Settle COD:** the site manager or Finance (`cod.settle`), never the rider, counts the cash blind (the expected amount shows only after saving). Difference under $1 → auto; up to $10 → «ត្រូវពិនិត្យ»; over $10 → owner. The settler can't review their own difference.

Statuses: new → assigned → out → delivered | failed → retry | failed → returned.

**Real system:** the server must check the rider on every action (only the assigned rider), and a rider must only see tasks of their own site.

## Markdowns and discounts

Discount and price policy (decided 2026-12-14): **only the owner can lower a price.**

| Who | Create a discount | Needs approval |
|---|---|---|
| Cashier | No. There is no bill discount at the till | – |
| Manager | Requests only, with a required reason | Owner, every time |
| Owner | Yes, directly, at any branch | No (logged in the audit log) |
| Sales (wholesale) | No. Lower price, gift on a normal item or extra discount waits for the owner | Owner, every time |

- **Item discounts** (`manager/discounts/`, owner: `admin/discounts/`): price promotions per item, by date (all units) or by sticker (single units, near-expiry or damaged).
- **Per branch:** a discount applies only at the branch it was created for; other branches keep the normal price. The owner's discounts page lists every branch with a branch filter, and asks which branch when creating.
- **Owner approval:** a manager's request stays **pending** and the till sells at the normal price until the owner approves with a PIN. Rejecting needs a reason, which the manager sees. The owner sees the price before and after, % off, period, reason and a warning when the price is below cost.
- **Urgent:** pending sticker requests (near-expiry) are marked «បន្ទាន់», listed first and shown red in the owner's notifications, so stock does not expire while waiting.
- **Setting:** ច្បាប់អនុម័ត → «អ្នកគ្រប់គ្រងបញ្ចុះតម្លៃទំនិញដោយមិនចាំបាច់អនុម័ត» (`markdownPct`), default **0%**. The owner can raise it later (e.g. 10%) without code changes.
- **Old sales:** receipts and reports still show the bill discount (`discountPercent`) on sales made before this change.
- **Wholesale** (Sales role) uses `wholesalePrice` per product, not discounts, and is not affected.
- **Real system:** the server rejects new sales with `discountPercent` and recomputes item prices from active, approved discounts only.

## People

- **Staff** (`admin/staff/`, owner only):
  - add, edit, change role, assign branches;
  - reset password or PIN, suspend.
  - Each person needs their own PIN.
- **Roles** (`admin/roles/`): edit permissions, scope and limits. Owner-only permissions cannot be given away.
- **Roster** (`manager/roster/`): shift schedule per branch. The staff menu **កត់ត្រាការឈប់សម្រាក** records leave with SP Group's codes:
  - **Codes:** AL annual · R half annual · SL sick · ML maternity · PL paternity · CL compassionate · V vacation · H holiday · UL unpaid.
  - **Where it's stored:** one company-wide leave list (`pos_staff_leave`). Two leaves for the same person can't overlap.
  - **Shifts:** full-day leave takes the person off their shifts and offers a cover; a half day (R) keeps the shift.
  - **On the staff card:** this week's leave shows as a chip, with UL in red.
- **Payroll** (`admin/reports/payroll.html`): the owner is not on payroll. The monthly sheet follows the client's salary sheet:
  - **Base pay:** the monthly basic salary. One day's pay = basic ÷ 26.
  - **Days paid:** 26 minus absences and unpaid leave.
  - **Deductions:**
    - absence (till staff only; a day with leave is never an absence);
    - **unpaid leave (UL)** = days × one day's pay;
    - **advances** (ប្រាក់បុរេប្រទាន, `pos_payroll_advances`), recorded by finance or the owner from the row menu and kept in the audit log;
    - **tax/NSSF**, a fixed monthly amount set per person in their pay settings.
  - **Paid leave** (AL, SL, …) costs nothing.
  - **Attendance bonus:** lost with any absence, any unpaid leave, or more than 3 late arrivals.
  - **Row menu:** finance and the owner can also record leave from there, for staff who aren't on a till roster (finance, purchaser, sales, warehouse).

## Consultative OBM / OCM orders & 3rd-party couriers (`ops/online/`, `ops/delivery/`)

1. **Create order** (`ops/online/create-order.html`): select Channel (`OCM`, `OBM`, `OSM`, `Facebook`, `TikTok`, `Telegram`, `Phone`), Brand, Advisor, Customer, and Carrier (`VET`, `J&T`, `Capitol`, `Taxi`, `Own Rider`, `Other`), toggle `$0` Free Gift lines or Free Delivery, and record `Paid`, `Deposit (កក់មុន)`, `COD`, or `100% Gift`.
2. **Print & pack** (`ops/online/view-order.html`): 1-click **A5 3-ply Sales Invoice**, **9-brand Delivery Note**, and **Box Delivery Sticker** (`ប្រយ័ត្ន បែក & សើម`).
3. **Dispatch & line-level completion** (`ops/delivery/delivery.html`):
   - External couriers (`VET / J&T / Capitol / Taxi`) capture a `Tracking No.` (`បុងដឹក`) and settle via bank/courier transfer rather than internal rider COD.
   - Completing a delivery records **`Complete`**, **`Partial`**, or **`Refused`** per line; unaccepted units automatically restock via `delivery_return`.

## SP GROUP BUSINESS HR, 1–31 Roster, Multi-Company Payroll & RHB Letter

- **Monthly 1–31 Roster** (`manager/roster/roster.html`): available on all sites (including Warehouse/HQ). Covers every active employee across days `1..31` with SP GROUP BUSINESS's 12 codes (`W, OFF, OT, AL, R, SL, ML, PL, CL, UL, V, H`), Handover Person, Daily Manpower totals, 18-day Annual Leave quota, 4-step Leave Request approval (`Employee → Manager → HR → CEO`), A4 Landscape Roster print, and 4-signature Leave Request Form print.
- **Multi-Company Payroll** (`admin/reports/payroll.html`):
  - Entity tabs for **`SP GROUP BUSINESS` (`SP-HQ`, main company)**, **`SP Clinic` (`SP-VS`)**, and **`SP Prevention` (`SP-PVT`)**, plus Payout Channel filters (`RHB Bank`, `ABA Bank`, `Cash`).
  - Computes daily rate via **`÷26` or `÷22`**, **`$1.25 × actualWorkingDays`** lunch allowance, **`50%` Maternity Leave (`ML`)** with `$0` lunch, join-date proration, separate `Allowance` and `Good Performance`, and subtracts all deductions.
  - Supports per-company **Payroll Request for Approval** with CEO `Approve / Hold (ពន្យារ) / Reject`, 4-signature Monthly Payroll Summary Sheet, bank CSV export, and formal English **RHB Bank Debit Authorization Letter**.

## CEO & OBM Executive Report, Cash-Out & Marketing Plan (`admin/reports/obm-report.html`)

- **OBM Executive Report (`07_CEO_Report` & `00_Guide`):** Daily / Weekly / Monthly KPIs (`Sales Total`, `Cash In`, `Approved Cash Out`, `Net Cash`, `Outstanding AR`, `Marketing Spend`, `Near-Expiry / Low Stock`, `Stock Value`), brand breakdown, interactive Daily/Weekly/Monthly closing checklists, and printable CEO report.
- **Cash-Out Expenses (`05_Cash_Out`):** Submit operational expenses across 8 categories (`Marketing, Delivery, Rent, Salary, Utilities, Stock Purchase, Admin, Other`); only CEO PIN-approved vouchers reduce `Net Cash`.
- **Marketing Plan (`06_Marketing_Plan`):** Tracks campaign budgets by brand and channel (`Facebook, TikTok, Telegram, Referral, Event, Offline`) against approved Marketing Cash-Out spend.

## Reports and Telegram

- **Owner reports** (របាយការណ៍ hub): OBM Executive Report, profit, sales, wholesale, stock value, shrinkage, stock by place, daily variance, payroll.
- **Manager:** sales report and stock by place for their own site.
- **Telegram** (`admin/telegram/`): the owner's daily summary message. It includes items not counted at the daily close.
