# Business flows

Each flow below names the pages and the roles involved. To try a flow, sign in with the accounts in [../demo-accounts.md](../demo-accounts.md). The in-app guide (`demo/guide/flows/flows.html`) shows the same flows in Khmer.

## Till and shifts (mart and restaurant)

1. **Open shift** (`cashier/shift/open-shift.html`): the cashier counts the opening float.
   - A manager approves the float with a PIN.
   - A manager on a till opens a standard float with no self-approval.
2. **Sell** (`cashier/terminal/pos-terminal.html`): scan or tap items, then take payment (cash in USD or KHR, or KHQR).
   - Bill discounts over the cashier's limit need approval.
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
| Discount at the till | Cashier | Manager (PIN) | Over 10% |
| Void a paid sale / refund | Cashier | Manager | Over $20 |
| Cancel a dish sent to kitchen/bar | Cashier | Manager (cooked → waste) | Over $20 |
| Shift cash difference | Close shift | Manager review (under $1 auto) | Over $10 |
| Paid-out from the drawer | Manager | Manager | Over $50 |
| Stock adjustment / waste | Manager | Manager | Over $20 per entry |
| Count or daily close difference | Manager | Manager confirms | Over $20, or any item not counted |
| Transfer variance | Receiving site | Sending site's manager | Over $20 |
| Purchase order | Manager | Owner | Over $200 (never expires; shows "waiting N days") |
| Receive goods | Not the PO creator | – | Quantity differs from the PO |
| Supplier bill | – | Auto when it matches PO and receipt | Any mismatch |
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
  - invoices over the credit limit;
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
3. Branch settings (`admin/products/assortment.html`): turn an item on or off, sold out, max stock, buy-direct, and price within ±10%. Changing the price is owner-only.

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

1. **Purchase order** (`manager/purchase/`): over $200 it waits for the owner and never expires.
2. **Receive** the goods (see above). If the quantity differs from the PO, it is flagged.
3. **Supplier bill** (`admin/bills/`): recorded by anyone with `bill.create`.
   - A bill that matches the PO and the receipt is accepted automatically.
   - A price above the PO, or any other mismatch, is flagged for the owner.
4. **Pay** the bill: owner only (`bill.pay`), with PIN.

## Wholesale invoices and customer credit (sites with `invoices` on)

1. The site manager adds customers (`manager/customers/`) and creates an invoice (`manager/invoices/create-invoice.html`).
2. **Confirm:** within the customer's credit limit, the manager confirms it and stock leaves **that site**. Over the limit, it is sent to the owner («រង់ចាំម្ចាស់អនុម័ត»), who approves with a reason.
3. **Payments:** they are recorded against the invoice. The credit balance is counted company-wide.
4. **Owner only:** cancel a confirmed invoice, void a payment, approve over credit. Each needs a reason and is audited.

## Delivery to the customer (sites with `delivery` on)

1. **Create the task:** a cashier, a salesperson or a manager opens **ដឹកជូនភ្ញៀវ** (`delivery.create`) and enters the customer, address, goods and how it is paid (cash on delivery, or already paid by KHQR with a reference). The order is accepted at once and marked ready (`status: ready`, no rider). At a site with a kitchen it waits for the kitchen first.
2. **A rider takes it:** every rider of the site sees it in **ការងារថ្មី** and presses **ទទួលការងារ** (`delivery.deliver`). The first rider wins; the others no longer see it. The creator sees who took it in «ការងារដឹកថ្ងៃនេះ».
3. **Deliver:** in **ការដឹករបស់ខ្ញុំ** the rider presses **ដឹកដល់** (the order becomes a sale and stock is deducted) or **ដឹកមិនដល់** (a reason is required; the goods return to the shop and the owner gets a Telegram message).
4. **Hand back the cash:** for cash-on-delivery orders the rider owes the money until a manager or finance person (`cod.settle`) presses **ទទួលប្រាក់** on the delivery board. The rider sees what is owed in **ប្រាក់ត្រូវប្រគល់ (COD)**. A difference is flagged to the owner.
5. **Dispatcher view:** `delivery.assign` (manager, salesperson) opens the delivery board with every rider, what each carries and the cash each owes.

**Real system:** the server must lock the task when a rider takes it (two riders cannot take the same task), and a rider must only see tasks of their own site.

## Markdowns and discounts

- **Item discounts** (`manager/discounts/`, owner: `admin/discounts/`): price promotions per item. The owner approves markdowns over 30% from the inbox.
- **Near-expiry markdown** (marts, `markdown` feature).

## People

- **Staff** (`admin/staff/`, owner only):
  - add, edit, change role, assign branches;
  - reset password or PIN, suspend.
  - Each person needs their own PIN.
- **Roles** (`admin/roles/`): edit permissions, scope and limits. Owner-only permissions cannot be given away.
- **Roster** (`manager/roster/`): shift schedule per branch.
- **Payroll** (`admin/reports/payroll.html`): the owner is not on payroll.

## Reports and Telegram

- **Owner reports** (របាយការណ៍ hub): profit, sales, stock value, shrinkage, stock by place, daily variance, payroll.
- **Manager:** sales report and stock by place for their own site.
- **Telegram** (`admin/telegram/`): the owner's daily summary message. It includes items not counted at the daily close.
