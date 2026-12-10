# Demo login accounts — ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម (BMS)

These are the accounts for the static demo (`demo/`). They are fake demo data, not real people or real passwords.

The system is sold to **one business** (one Owner, many branches). There is no System Admin or subscription: the customer receives the full source code, and Rv-Tech Consultant & Solution provides monthly or yearly maintenance.

**Every demo account uses the password `111111` and the PIN `111111`.** For real customers, each staff member must have a different PIN: till sign-in finds the person by PIN alone, so with shared PINs it always signs in the first person found.

- **Run the demo:** in `demo/` run `python -m http.server 8765`, then open http://localhost:8765
- **Sign in (normal BMS flow):** type a **username, email or phone number** plus the **password**. After login, BMS checks the user's role (`ROLE_REGISTRY`) and redirects straight to that role's dashboard (POS is one module inside BMS):
  1. **Owner (`ម្ចាស់អាជីវកម្ម`)** → Owner dashboard (`admin/dashboard/dashboard.html`)
  2. **Manager (`អ្នកគ្រប់គ្រង`)** → Manager dashboard (`manager/dashboard/dashboard.html`)
  3. **Cashier (`អ្នកគិតលុយ`)** → POS system (`cashier/terminal/pos-terminal.html`)
  4. **Sales (`អ្នកលក់`)** → invoices (`manager/invoices/invoices.html`)
  5. **Kitchen (`ផ្ទះបាយ`)** → Kitchen dashboard (`cashier/display/kitchen.html`)
  6. **Warehouse manager / warehouse staff** → stock center screens (stock requests to approve, pick and send)
  7. **Area manager (`អ្នកគ្រប់គ្រងតំបន់`)** → *template / later*: the role and the `area.manager` account stay in the data, but are not in the login quick-pick. This client doesn't use it yet.
  8. **Purchaser (`អ្នកបញ្ជាទិញ`)** → purchase orders (`manager/purchase/purchase-orders.html`)
  9. **Finance (`ហិរញ្ញវត្ថុ`)** → supplier bills (`admin/bills/bills.html`)
  10. **Rider (`អ្នកដឹកជញ្ជូន`)** → new tasks (`ops/delivery/tasks.html`), then «ការដឹករបស់ខ្ញុំ» and «ប្រាក់ត្រូវប្រគល់ (COD)». Delivery is on at BR-01 only; at other sites the rider would land on the apps launcher with a message that nothing is open.

**Seeded roles (v9):** owner, branch manager, stock center manager, stock center staff, cashier, kitchen, sales, purchaser, finance, rider, and area manager (**template / later**: role and the `area.manager` account MGR-06 stay in the data, but it is not in the login quick-pick; this client doesn't use it yet). The owner creates other roles (waiter, bar staff…) under **តួនាទី និងសិទ្ធិ** when they are needed. Their screens are still in the code (`ROLE_REGISTRY`). Owner-only permissions (`bill.pay`, `payment.void`, `invoice.cancel`, …) are never given to purchaser, finance or sales.

**Wholesale invoices (v3, feature `invoices`):** the **manager of a site where `invoices` is on** creates and confirms invoices, adds customers and records payments, for their own site only (`invoice.create`, `invoice.confirm`, `customer.manage`, `payment.receive`). Both the branch manager and the stock center manager roles have these permissions. A confirmed invoice takes the stock from **that site**, even when the owner approves it while viewing another branch. A manager sees only their own site's invoices. The customer's credit balance is counted company-wide. Three actions are **owner only**. Each needs a reason, and each writes an entry to the audit log (`pos_admin_log`):
- approving an invoice that goes over the customer's credit limit (the manager sends it to the owner: **រង់ចាំម្ចាស់អនុម័ត**, which shows on the owner dashboard);
- cancelling a confirmed invoice;
- voiding a payment.

Ticking these permissions on another role has no effect (`OWNER_ONLY_PERMS`). Defaults: **on for mart branches**, **off for restaurant branches**, and **optional (off by default) for the central warehouse**. The owner changes it per site under **ប្រភេទអាជីវកម្ម និងទីតាំង** → the site's card → **មុខងារ** → **វិក្កយបត្រលក់ដុំ និងបំណុលអតិថិជន**. Migration v7 turns marts back on in data saved under the old default, and gives the stock center manager the invoice permissions.

**Strict approval system:** the owner edits every limit in **ច្បាប់ និងការកំណត់ → ច្បាប់អនុម័ត**. The defaults:

| Action | Who asks | Who approves | Goes to the owner when |
|---|---|---|---|
| Discount at the till | Cashier | Manager (PIN) | Over 10% |
| Void a paid sale / refund | Cashier | Manager | Over $20 |
| Cancel a dish sent to the kitchen or bar | Cashier | Manager (cooked → waste) | Over $20 |
| Sell at 0 stock | Cashier | Mart: manager PIN · Restaurant: allowed and flagged | — |
| Shift cash difference | Cashier | Review by the manager after the shift closes (never the cashier). Under $1 auto-accepted | Over $10 |
| Paid-out from the drawer | Manager | Manager | Over $50 |
| Stock adjustment / waste | Manager | Manager | Over $20 per entry |
| Stock count or daily close difference | Manager | Manager confirms | Over $20, or any item not counted |
| Transfer variance | Receiving site | Sending site manager (never the receiver) | Over $20 |
| Purchase order | Manager | Owner | Over $200 (never expires, "waiting N days") |
| Receive goods | Not the PO creator | — | Quantity differs from the PO |
| Supplier bill | — | Auto-accepted when it matches the PO and goods received | Any mismatch |
| Pay a supplier · change a selling price · staff, roles, settings | — | Owner only | Always |
| Expiry markdown | Manager | Owner | Over 30% |

Rules that always apply:
- No self-approval: the requester, the person who made the sale, count or receipt, and the drawer owner are never in the approver list.
- Approvers are checked against the request's branch.
- Every approval needs the approver's PIN. Every rejection needs a PIN and a reason.
- Nothing changes before approval, and a rejection changes nothing.
- Approvals can't be edited or deleted, and each one is in the audit log.
- Till requests (discount, void, refund, dish cancel) expire at shift close. Other requests never expire.
- Closing a shift is never blocked.

**Manager on the till** (`vanna` on a register): actions within the manager's limits happen at once with no self-approval popup, flagged `manager_on_till`. They appear in the owner's list **ធ្វើដោយអ្នកគ្រប់គ្រងនៅបញ្ជរ** (Reviewed / Ask why, grouped by branch and day, "Reviewed" for a whole day). The manager can't mark their own items reviewed. Anything over the manager's limit still waits for the owner. **Owner never uses the POS:** the till pages (POS, open/close shift, shift receipts) are blocked for `chantha` with a Khmer message, and no POS tile appears in the sidebar «បើកកម្មវិធី» row, the apps home or the header. The owner sees every sale, shift and cash movement in the overview, the reports and the branch tools; shift pages are read-only for the owner (no countersign, no reopen). On the tables screen the owner can follow tables but payment is taken by a cashier. Owner decisions elsewhere need no approval and are recorded as `by_owner` in the audit log. **Remote approval:** with no approver on duty the popup offers **ផ្ញើទៅទូរស័ព្ទអ្នកគ្រប់គ្រង**. The sale goes on hold as «រង់ចាំអនុម័ត», the cashier serves the next customer, and taps the held sale once it is approved. Every approver page shows the red **សំណើរង់ចាំ** count in the header. **Area manager (template / later):** not an active role for this client and not in the login quick-pick. The seeded account `area.manager` / `111111` (MGR-06, BR-01 + BR-02) can still be signed in by typing it, and the owner can give the role «អ្នកគ្រប់គ្រងតំបន់» to any staff member later from the staff page. They can switch between those branches, approve in both and review manager-on-till items, but never their own.

**One company only (v3):** the demo has one company, SP Group. The restaurant is a business inside it, not a second company. The old second company "សុគន្ធា" (SHOP-02) and its data were removed (migration v5 clears stored copies). The code still supports many companies.

> **Built now:** Mart, Restaurant & Café, Central stock center (warehouse).
> **Delivery and COD:** the owner can switch `delivery` on or off per site in Locations (on at BR-01 in the demo, off elsewhere). **Later:** the online shop. The code is kept, but `online` is off for every branch, so its menus, tiles, dashboard cards and pages are hidden. Its switch in Locations is disabled and labelled "later".
- **Optional POS till / PIN mode:** By default the login page opens in normal BMS web mode (no till lock; every role can sign in). To test fast 6-digit PIN login on a POS register, open "ព័ត៌មានសម្រាប់គំរូសាកល្បង" on the login page and pick a till (e.g., `POS-01`).

## Rules to know before you sign in

| Rule | What it means in the demo |
|---|---|
| Normal BMS web login (default) | Any role (Owner, Manager, Cashier, Kitchen, Warehouse) can sign in directly with username/email/phone + password and go straight to their role dashboard. |
| Optional POS till mode | If you bind the browser to a till in the demo panel, PIN login is enabled for staff of that shop/branch and open-drawer locks are enforced on that till. |
| Multi-app switcher | Multi-module roles (Owner, Manager, Cashier, Sales) keep an optional **កម្មវិធី (Apps)** button in the header (`apps/home/home.html`). Dedicated roles (Kitchen, stock center staff) stay focused in their own dashboard. |
| Wrong password 5 times | The form locks for 60 seconds. |

## Company: SP Group (one company, 3 businesses, 4 branches · 1 warehouse)

| Business | Type | Branches |
|---|---|---|
| SP Group ម៉ាត | Mini-mart | BR-01 ម៉ាត សាខាកណ្តាល ភ្នំពេញ (POS-01 to POS-03) · BR-02 ម៉ាត សាខាទួលគោក (POS-04, POS-05) · BR-03 ម៉ាត សាខាសែនសុខ (POS-06) |
| ភោជនីយដ្ឋាន និងកាហ្វេ SP Group | Restaurant | BR-04 ភោជនីយដ្ឋាន បឹងកេងកង (2 tills, tables, kitchen screen) |
| ឃ្លាំងកណ្តាល SP Group | Central stock center | BR-06 ឃ្លាំងកណ្តាល ចោមចៅ (no till) · sends stock to branches on request |

The online shop business (BR-05) is *later*: it was removed from the demo data (a stored copy is removed by migration v3).

The company keeps one item list. Each business has its own catalog and prices (for example, Coca-Cola can is $0.60 in the mart and $1.00 in the restaurant), and each branch can turn items on/off, mark them sold out, or move the price by up to ±10%.

### Owner

| Name | Username | Email | Phone | Password | PIN | Branch |
|---|---|---|---|---|---|---|
| ហេង ចាន់ថា | `chantha` | chantha@digitechkh.com | 012 999 000 | `111111` | `111111` | All branches |

### Managers

| Name | Username | Email | Phone | Password | PIN | Branch |
|---|---|---|---|---|---|---|
| សុខ វណ្ណា | `vanna` | vanna@digitechkh.com | 077 222 333 | `111111` | `111111` | ម៉ាត សាខាកណ្តាល ភ្នំពេញ |
| ម៉ៅ ស្រីនាង | `sreynang` | sreynang@digitechkh.com | 089 444 555 | `111111` | `111111` | ម៉ាត សាខាកណ្តាល ភ្នំពេញ |
| នួន សុខលី | `sokly` | sokly@digitechkh.com | 011 606 275 | `111111` | `111111` | ម៉ាត សាខាកណ្តាល ភ្នំពេញ |
| ហ៊ុន សុផល | `sophal` | sophal@digitechkh.com | 012 470 118 | `111111` | `111111` | ម៉ាត សាខាទួលគោក |
| កែវ ចិន្តា | `chenda` | chenda@digitechkh.com | 017 845 209 | `111111` | `111111` | ម៉ាត សាខាសែនសុខ |

### Cashiers

| Name | Username | Email | Phone | Password | PIN | Branch |
|---|---|---|---|---|---|---|
| ចន្ទ មករា | `makara` | makara@digitechkh.com | 012 345 678 | `111111` | `111111` | ម៉ាត សាខាកណ្តាល ភ្នំពេញ |
| សុខ ដារ៉ា | `dara` | dara@digitechkh.com | 098 765 432 | `111111` | `111111` | ម៉ាត សាខាកណ្តាល ភ្នំពេញ |
| លី សុភា | `sophea` | sophea@digitechkh.com | 015 888 999 | `111111` | `111111` | ម៉ាត សាខាកណ្តាល ភ្នំពេញ |
| ពេជ្រ សុវណ្ណារី | `sovannary` | sovannary@digitechkh.com | 016 727 340 | `111111` | `111111` | ម៉ាត សាខាកណ្តាល ភ្នំពេញ |
| គឹម វិសាល | `visal` | visal@digitechkh.com | 070 515 662 | `111111` | `111111` | ម៉ាត សាខាកណ្តាល ភ្នំពេញ |
| ឈឹម រតនា | `ratana` | ratana@digitechkh.com | 096 330 184 | `111111` | `111111` | ម៉ាត សាខាកណ្តាល ភ្នំពេញ |
| ស៊ាង ស្រីល័ក្ខ | `sreyleak` | sreyleak@digitechkh.com | 093 210 447 | `111111` | `111111` | ម៉ាត សាខាទួលគោក |
| ម៉ី ច័ន្ទរ៉ា | `chanra` | chanra@digitechkh.com | 097 556 120 | `111111` | `111111` | ម៉ាត សាខាទួលគោក |
| ឡុង សុខា | `sokha` | sokha@digitechkh.com | 010 338 905 | `111111` | `111111` | ម៉ាត សាខាទួលគោក |
| ទូច បញ្ញា | `panha` | panha@digitechkh.com | 086 702 331 | `111111` | `111111` | ម៉ាត សាខាទួលគោក |
| ផល ស្រីនិច | `sreynich` | sreynich@digitechkh.com | 088 913 274 | `111111` | `111111` | ម៉ាត សាខាសែនសុខ |
| រស់ វិចិត្រ | `vichet` | vichet@digitechkh.com | 069 420 583 | `111111` | `111111` | ម៉ាត សាខាសែនសុខ |

### Restaurant (BR-04)

| Role | Name | Username | Email | Phone | Password | PIN |
|---|---|---|---|---|---|---|
| Manager | ទេព សុជាតា | `resto.manager` | resto.manager@digitechkh.com | 012 515 707 | `111111` | `111111` |
| Cashier | យឹម សុខណា | `resto.cashier1` | resto.cashier1@digitechkh.com | 093 515 716 | `111111` | `111111` |
| Cashier | ខៀវ ពិសី | `resto.cashier2` | resto.cashier2@digitechkh.com | 093 515 717 | `111111` | `111111` |
| Kitchen | មាស វុទ្ធី | `resto.kitchen` | resto.kitchen@digitechkh.com | 016 515 702 | `111111` | `111111` |

### Central stock center (BR-06)

| Role (roleId) | Name | Username | Email | Phone | Password | PIN |
|---|---|---|---|---|---|---|
| Warehouse manager (`warehouse_manager`) | ជា វិរៈ | `wh.manager` | wh.manager@digitechkh.com | 012 535 909 | `111111` | `111111` |
| Warehouse staff (`warehouse_staff`) | ប៊ុន សារ៉េត | `wh.store` | wh.store@digitechkh.com | 017 535 901 | `111111` | `111111` |

The warehouse manager approves stock requests (`stock.request.approve`): approve, reduce or reject each line, then pick and send. Warehouse staff pick, count and send, but cannot approve.

### Later: online shop accounts

`online.manager` and `online.rider` were removed together with the online business. They come back when the online shop is built.

### Sales, purchaser, finance and rider (v9)

All four are in the login quick-pick. Wholesale invoices can also still be done by the manager of the site.

| Role | Name | Username | Email | Phone | Password | PIN | Scope |
|---|---|---|---|---|---|---|---|
| Sales (`sales`) | លឹម ស្រីមុំ | `sales` | sales@digitechkh.com | 012 710 225 | `111111` | `111111` | ម៉ាត សាខាកណ្តាល ភ្នំពេញ |
| Purchaser (`purchaser`) | គង់ ប៊ុនធឿន | `purchaser` | purchaser@digitechkh.com | 017 620 334 | `111111` | `111111` | all sites |
| Finance (`finance`) | សុខ សុវណ្ណា | `finance` | finance@digitechkh.com | 011 830 445 | `111111` | `111111` | all sites |
| Rider (`rider`) | ស៊ុន វិបុល | `vibol` | vibol@digitechkh.com | 012 640 118 | `111111` | `111111` | ម៉ាត សាខាកណ្តាល ភ្នំពេញ |
| Rider (`rider`) | កែវ សំណាង | `samnang` | samnang@digitechkh.com | 096 771 205 | `111111` | `111111` | ម៉ាត សាខាកណ្តាល ភ្នំពេញ |

### Area manager (template / later)

Kept in the data as a template. Not in the login quick-pick. The owner can give the role «អ្នកគ្រប់គ្រងតំបន់» to any staff member later from the staff page (**បុគ្គលិក និងតួនាទី**) and pick their branches.

| Role | Name | Username | Email | Phone | Password | PIN | Scope |
|---|---|---|---|---|---|---|---|
| Area manager | សុខ សុវណ្ណ | `area.manager` | area.manager@digitechkh.com | 012 810 442 | `111111` | `111111` | ម៉ាត សាខាកណ្តាល ភ្នំពេញ + ម៉ាត សាខាទួលគោក |

## Test every role

One account per role. All use password `111111` and PIN `111111`.

| Role (roleId) | Sign in as | Lands on | Try this |
|---|---|---|---|
| Owner (`owner`) | `chantha` | `admin/dashboard/dashboard.html` | Branch compare grouped by business + company total; Locations → branch features (online locked "later"; delivery can be switched on per site); Products → max stock and buy direct per branch; approve a bill priced above its PO; Reports → stock by place |
| Branch manager (`branch_manager`) | `vanna` (mart) · `resto.manager` (restaurant) | `manager/dashboard/dashboard.html` | **Stock requests** → new request (suggested = max − on hand, rounded up to the pack; buy-direct items are not listed) → receive when it arrives; receive a short transfer (reason required); confirm a variance on a transfer you sent |
| Warehouse manager (`warehouse_manager`) | `wh.manager` | `manager/dashboard/dashboard.html` | Requests to approve, to pick and in transit; approve / reduce / reject per line; print the picking list (oldest first); send with the driver's name; push stock without a request |
| Warehouse staff (`warehouse_staff`) | `wh.store` | stock center screens | Pick and send approved requests; cannot approve |
| Cashier (`cashier`) | `makara` (mart) · `resto.cashier1` (restaurant) | `cashier/terminal/pos-terminal.html` | Mart till shows no dishes; restaurant: open a table, send to kitchen, **split the bill** (by items or equally by N), pay each part |
| Kitchen (`kitchen`) | `resto.kitchen` | `cashier/display/kitchen.html` | Tickets, waste, daily close (leave a line empty → "not counted") |
| Area manager (`area_manager`) — *template / later* | `area.manager` (type it; not in the quick-pick) | `admin/dashboard/dashboard.html` («សាខារបស់ខ្ញុំទាំងអស់») | Only BR-01 + BR-02; approve in both, never their own; reviews other managers' till work |
| Sales (`sales`) | `sales` | `manager/invoices/invoices.html` | Create invoices and customers, take payments; cannot cancel an invoice or void a payment (owner only) |
| Purchaser (`purchaser`) | `purchaser` | `manager/purchase/purchase-orders.html` | Create a PO with an agreed price; sees stock only |
| Finance (`finance`) | `finance` | `admin/bills/bills.html` | Record a supplier bill, confirm invoices, take payments, see cost reports and the audit log; **view payroll and request a salary payout** (sidebar «ប្រាក់ខែបុគ្គលិក» → «ស្នើបើកប្រាក់ខែទាំងអស់»; `chantha` approves it in **សំណើ និងការពិនិត្យ → ប្រាក់ខែ**); cannot pay a bill or pay salaries (owner only) |
| Rider (`rider`) | `vibol` · `samnang` | `ops/delivery/tasks.html` | Take a new delivery task, mark it delivered or failed, see the COD cash to hand back. Two riders: the first to take a task owns it |
| Delivery task (cashier, sales, manager) | `makara` · `sales` · `vanna` (sidebar **ដឹកជូនភ្ញៀវ**) | `ops/delivery/new-delivery.html` | Create a delivery order for a customer; it shows to the riders at once; watch who took it under «ការងារដឹកថ្ងៃនេះ». Then `vanna` or `finance` take the cash on the delivery board («ទទួលប្រាក់»)
| Wholesale invoice (site manager) | `vanna` or `sophal` (marts, sidebar **លក់ដុំ និងបំណុល** → **វិក្កយបត្រលក់ដុំ**) · `wh.manager` after `chantha` turns on invoices for the central warehouse | `manager/invoices/invoices.html` | Create → confirm within the credit limit; over the limit → "send to owner" → `chantha` approves (reason, audit log); only `chantha` can cancel a confirmed invoice or void a payment |

### Phase 4 scenarios to try

1. **Open table at the nightly close:** `resto.cashier1` opens a table and sends dishes → `resto.manager` does the daily close while the table is still open → no false shortage (the ingredients left stock at send).
2. **Split bill:** on a table, choose "split bill" → by items or equally by N → pay each part at the till → the table closes when every part is paid.
3. **Not counted:** in the daily close, leave one line empty → saved as "not counted" (stock not changed), shown in the variance report and in the owner's Telegram message.
4. **Bill above the PO** (sign in as `purchaser`): the purchaser creates a PO with an agreed price → `vanna` receives it → `finance` records the bill at a higher price → flagged → `chantha` approves → it can be paid.
5. **Short transfer:** `vanna` sends 10 to BR-02 → `sophal` receives 8 (reason required) → `vanna` confirms → 2 booked as lost in transit.
6. **Coca-Cola request:** `vanna` requests Coca-Cola → `wh.manager` reduces the line, picks and sends → `vanna` receives → stock and in-transit are correct at every step.

## Quick picks for a client meeting

| Role / Destination | Sign in as | Lands on |
|---|---|---|
| 1. Owner (`ម្ចាស់អាជីវកម្ម`) | `chantha` / `111111` | Owner Dashboard (`admin/dashboard/dashboard.html`) |
| 2. Manager (`អ្នកគ្រប់គ្រង`) | `vanna` / `111111` | Manager Dashboard (`manager/dashboard/dashboard.html`) |
| 3. Cashier (`អ្នកគិតលុយ`) | `makara` / `111111` | POS System (`cashier/terminal/pos-terminal.html`) |
| 5. Kitchen (`ផ្ទះបាយ`) | `resto.kitchen` / `111111` | Kitchen Dashboard (`cashier/display/kitchen.html`) |
| 6. Central stock center | `wh.manager` / `111111` | Manager Dashboard (stock center cards: requests, picking, in transit) |

If the owner or a staff member changes a password or PIN inside the demo, the new value is used. To get back to the values above, click "ទិន្នន័យថ្មី" (reset data) on the guide page.
