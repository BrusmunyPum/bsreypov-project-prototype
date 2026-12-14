# Demo login accounts — ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម (BMS)

These are the accounts for the static demo (`demo/`). They are fake demo data, not real people or real passwords.

The system is sold to **one business** (one Owner, many branches). There is no System Admin or subscription: the customer receives the full source code, and Rv-Tech Consultant & Solution provides monthly or yearly maintenance.

**Every demo account uses the password `111111` and the PIN `111111`.** For real customers, each staff member must have a different PIN: till sign-in finds the person by PIN alone, so with shared PINs it always signs in the first person found.

- **Run the demo:** in `demo/` run `python -m http.server 8765`, then open http://localhost:8765
- **Sign in (normal BMS flow):** type a **username, email or phone number** plus the **password**. After login, BMS reads the person's role (**តួនាទី និងសិទ្ធិ**: permissions + sites) and opens that role's home page. If the role can't open its home page at this site, it falls back to the first page it can open:
  1. **Owner (`ម្ចាស់ក្រុមហ៊ុន`)** → Owner dashboard (`admin/dashboard/dashboard.html`)
  2. **Manager (`អ្នកគ្រប់គ្រង`)** → Manager dashboard (`manager/dashboard/dashboard.html`)
  3. **Cashier (`អ្នកគិតលុយ`)** → POS system (`cashier/terminal/pos-terminal.html`)
  4. **Sales (`អ្នកលក់`)** → wholesale invoices (`manager/invoices/invoices.html`). Sales is the only role that does wholesale.
  5. **Kitchen (`ផ្ទះបាយ`)** → Kitchen dashboard (`cashier/display/kitchen.html`)
  6. **Warehouse manager / warehouse staff** → stock center screens (stock requests to approve, pick and send)
  7. **Area manager (`អ្នកគ្រប់គ្រងតំបន់`)** → *template / later*: the role and the `area.manager` account stay in the data, but are not in the login quick-pick. This client doesn't use it yet.
  8. **Purchaser (`អ្នកបញ្ជាទិញ`)** → purchase orders (`manager/purchase/purchase-orders.html`)
  9. **Finance (`ហិរញ្ញវត្ថុ`)** → supplier bills (`admin/bills/bills.html`)
  10. **Rider (`អ្នកដឹកជញ្ជូន`)** → «ភារកិច្ចថ្មី» (`ops/delivery/tasks.html`), then «ការដឹករបស់ខ្ញុំ» and «ប្រាក់ត្រូវប្រគល់». Delivery is on at BR-01 only; at other sites the rider would land on the apps launcher with a message that nothing is open.
  11. **Consultative OBM / OCM / OSM orders (`ការកម្មង់ OBM/OCM`):** unlocked on Mart and Clinic sites (`ops/online/online-orders.html`) for Owner, Manager, Cashier, and Sales — with 3rd-party carriers (`VET`, `J&T`, `Capitol`, `Taxi`), deposits, `$0` gifts, A5 3-ply Sales Invoice, Delivery Note, and Box Sticker printouts.

**Seeded roles (v9, v13):** owner, branch manager, stock center manager, stock center staff, cashier, kitchen, sales (wholesale), purchaser, finance, rider (all four active), and area manager (**template / later**: role and the `area.manager` account MGR-06 stay in the data, but it is not in the login quick-pick; this client doesn't use it yet). The owner creates other roles (waiter, bar staff…) under **តួនាទី និងសិទ្ធិ** when they are needed. Their screens are still in the code (`ROLE_REGISTRY`). Owner-only permissions (`bill.pay`, `payment.void`, `invoice.cancel`, …) are never given to purchaser, finance or sales.

**Wholesale invoices (v13, feature `invoices`): Sales only.** Sales (`invoice.create`, `invoice.confirm`, `customer.manage`, `payment.receive`, `stock.view`) works at the sites chosen for that person on the staff page (scope "some"); the picker only offers sites where `invoices` is on. Branch and warehouse managers no longer have wholesale: no menu, no tiles, no dashboard cards, and the URLs are refused (migration v13 removes the permissions from saved data). The owner reaches wholesale through **របាយការណ៍ → លក់ដុំ** and the inbox tab **លក់ដុំ**.
- **Flow:** draft → confirm. Confirming takes the stock from the invoice's site. The customer's credit balance is counted company-wide.
- **Over the credit limit:** Sales sends it to the owner (**រង់ចាំម្ចាស់អនុម័ត**, inbox «លក់ដុំ»). No stock moves until the owner approves.
- **Payments:** Sales or Finance record part or full payments.
- **Owner only, with a reason, in the audit log:** cancel a confirmed invoice (Sales sends «ស្នើលុបចោល», which lands in the inbox «លក់ដុំ»), and void a payment.
- **Send with delivery:** from the invoice, «ផ្ញើជាមួយការដឹក» adds the delivery fee as a service line. COD = the invoice total (or $0 when not collected).

Ticking owner-only permissions on another role has no effect (`OWNER_ONLY_PERMS`). Defaults: **on for mart branches**, **off for restaurant branches**, **off for the central warehouse**. The owner changes it per site under **ប្រភេទអាជីវកម្ម និងទីតាំង** → the site's card → **មុខងារ** → **វិក្កយបត្រលក់ដុំ និងបំណុលអតិថិជន**.

**Delivery (feature `delivery`, on at BR-01):** orders come from the POS (**ដឹកជូនភ្ញៀវ**), table orders and wholesale invoices, with address, phone and fee. The fee is a `service` line, so sale total = COD expected = cash settled. A courier company's charge is a cost, entered when assigning.
- **Statuses:** new → assigned → out → delivered, or failed → retry / returned.
- **Assign:** the site manager assigns riders (`delivery.assign`). Sales does not.
- **Riders:** see and act on their own deliveries only.
- **Returned:** goods go back to stock as «ទំនិញត្រឡប់». A cooked dish becomes waste, with a reason.
- **COD settlement:** the site manager or Finance settle it, never the rider. It is a blind count (the expected amount shows only after saving).
  - Under $1: auto-accepted.
  - Up to $10: inbox «ត្រូវពិនិត្យ».
  - Over $10: the owner.
  - The settler can't review their own difference.
- **Prepaid (KHQR) delivery:** COD = $0.

**Purchasing:**
- **Purchaser:** creates a PO with an agreed unit price. A PO over $200 goes to the owner (inbox «ការទិញ»). The purchaser never approves their own PO and never receives goods.
- **Receiving:** storekeeper, warehouse staff or manager; **never the PO creator, the owner included**. A short or over quantity is flagged on the PO.
- **Bill:** Finance enters it. It is auto-accepted when it matches the PO and the goods received; a mismatch goes to the owner (inbox «ការទិញ»).
- **Payment:** Finance records payments alone up to **$500** (**ការទូទាត់អ្នកផ្គត់ផ្គង់ដោយហិរញ្ញវត្ថុ** in the approval limits). Above that, it goes to the owner in the inbox «ការទិញ». Voiding a payment is owner only.

**Strict approval system:** the owner edits every limit in **ច្បាប់ និងការកំណត់ → ច្បាប់អនុម័ត**. The defaults:

| Action | Who asks | Who approves | Goes to the owner when |
|---|---|---|---|
| Discount at the till | Cashier | Manager (PIN) | Over 30% |
| Void a paid sale / exchange return | Cashier | Manager | Void over $100 · Return over $50 (No-Cash-Refund policy: exchange/damage only) |
| Cancel a dish sent to the kitchen or bar | Cashier | Manager (cooked → waste) | Over $25 |
| Sell at 0 stock | Cashier | Mart/Clinic: manager PIN · Restaurant: allowed and flagged | — |
| Shift cash difference | Cashier | Review by the manager after the shift closes (never the cashier). Under $1 auto-accepted | Over $10 |
| Paid-out from the drawer | Manager | Manager | Over $100 |
| Stock adjustment / waste | Manager | Manager | Over $100 per entry |
| Stock count or daily close difference | Manager | Manager confirms | Over $100, or any item not counted |
| Transfer variance | Receiving site | Sending site manager (never the receiver) | Over $100 |
| Purchase order | Purchaser (or manager) | Owner | Over $1,000 (never expires, "waiting N days") |
| Receive goods (GRR) | Storekeeper / warehouse staff / manager, never the PO creator (owner included) | — | Quantity differs from PO or QC rejects damaged units (flagged) |
| Supplier bill | Finance enters | Auto-accepted when it matches the PO and goods received | Any mismatch |
| Pay a supplier | Finance | Finance alone | Over $1,000 |
| Operational Cash-Out (`05_Cash_Out`) | Finance / Manager / Purchaser | Owner (CEO PIN) | Always (only approved vouchers reduce Net Cash) |
| 4-Step Staff Leave (`AL/R/SL/ML/UL…`) | Staff / Manager | Manager → HR → CEO | Final step (`hr_ok → approved`) |
| Wholesale over the credit limit · cancel a confirmed invoice | Sales | Owner | Always |
| COD cash difference | Site manager or Finance settles (blind count) | Review (never the settler). Under $1 auto-accepted | Over $10 |
| Void a payment · change a selling price · staff, roles, settings | — | Owner only | Always |
| Expiry markdown | Manager | Owner | Over 30% |

Rules that always apply:
- No self-approval: the requester, the person who made the sale, count or receipt, and the drawer owner are never in the approver list.
- Approvers are checked against the request's branch.
- Every approval needs the approver's PIN. Every rejection needs a PIN and a reason.
- Nothing changes before approval, and a rejection changes nothing.
- Approvals can't be edited or deleted, and each one is in the audit log.
- Till requests (discount, void, refund, dish cancel) expire at shift close. Other requests never expire.
- Closing a shift is never blocked.

**Manager on the till** (`vanna` on a register): actions within the manager's limits happen at once with no self-approval popup, flagged `manager_on_till`. They appear in the owner's inbox **សំណើ និងការពិនិត្យ** → «ត្រូវពិនិត្យ» (Reviewed / Ask why, grouped by branch and day, "Reviewed" for a whole day). The manager can't mark their own items reviewed. Anything over the manager's limit still waits for the owner. **Owner never uses the POS:** the till pages (POS, open/close shift, shift receipts) are blocked for `chantha` with a Khmer message, and no POS tile appears in the sidebar «បើកកម្មវិធី» row, the apps home or the header. The owner sees every sale, shift and cash movement in the overview, the reports and the branch tools; shift pages are read-only for the owner (no countersign, no reopen). On the tables screen the owner can follow tables but payment is taken by a cashier. Owner decisions elsewhere need no approval and are recorded as `by_owner` in the audit log. **Remote approval:** with no approver on duty the popup offers **ផ្ញើទៅទូរស័ព្ទអ្នកគ្រប់គ្រង**. The sale goes on hold as «រង់ចាំអនុម័ត», the cashier serves the next customer, and taps the held sale once it is approved. Every approver page shows the red **សំណើរង់ចាំ** count in the header. **Area manager (template / later):** not an active role for this client and not in the login quick-pick. The seeded account `area.manager` / `111111` (MGR-06, BR-01 + BR-02) can still be signed in by typing it, and the owner can give the role «អ្នកគ្រប់គ្រងតំបន់» to any staff member later from the staff page. They can switch between those branches, approve in both and review manager-on-till items, but never their own.

**One main parent company (`SHOP-01`):** the system has one main parent company, **SP GROUP BUSINESS**, which owns all sub-brands (`FENNA`, `SP CLINIC`, `LUMIGLOW`, `NUTRA GLOW`, `THURA`, `VETRA`, `H4 SHOP`, `H4 RESTAURANT`) and businesses inside it (Retail & OBM/OCM, SP Clinic & Prevention, H4 Restaurant & Café, Central Warehouse). The old second company "សុគន្ធា" (SHOP-02) and its data were removed (migration v5 clears stored copies). The code still supports many companies.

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

## Main Company: SP GROUP BUSINESS (one parent company, 4 businesses, 6 operational branches · 1 central warehouse)

| Business | Type | Branches |
|---|---|---|
| SP GROUP BUSINESS · ផលិតផលសុខភាព និងសម្រស់ | Retail & OBM/OCM (`mart`) | BR-01 ហាង SP GROUP BUSINESS កណ្តាល C42–C43 (POS-01..03) · BR-02 ហាង SP GROUP BUSINESS ទួលគោក (POS-04..05) · BR-03 H4 Shop សែនសុខ (POS-06) |
| គ្លីនិក SP Clinic និង SP Prevention | Clinic (`clinic`) | BR-07 គ្លីនិក SP Clinic (`SP-VS`) · BR-08 មណ្ឌលការពារសុខភាព SP Prevention (`SP-PVT`) |
| H4 ម្ហូបអាហារ និងកាហ្វេ | Restaurant (`restaurant`) | BR-04 ភោជនីយដ្ឋាន H4 បឹងកេងកង (2 tills, tables, kitchen screen) |
| ឃ្លាំងកណ្តាល SP GROUP BUSINESS | Central stock center (`warehouse`) | BR-06 ឃ្លាំងកណ្តាល ចោមចៅ (no till) · receives GRR lots/expiry, unpacks boxes, sends stock to branches |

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

All four are active roles and are in the login quick-pick.

| Role | Name | Username | Email | Phone | Password | PIN | Scope |
|---|---|---|---|---|---|---|---|
| Sales (`sales`) | លឹម ស្រីមុំ | `sales` | sales@digitechkh.com | 012 710 225 | `111111` | `111111` | ម៉ាត សាខាកណ្តាល ភ្នំពេញ + ម៉ាត សាខាទួលគោក |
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
| Sales (`sales`) | `sales` | `manager/invoices/invoices.html` | Sidebar: វិក្កយបត្រលក់ដុំ · អតិថិជន · ស្តុក (read-only) · របាយការណ៍លក់របស់ខ្ញុំ. Create → confirm within the credit limit; over the limit → "send to owner" → `chantha` approves in the inbox «លក់ដុំ»; «ផ្ញើជាមួយការដឹក» on a confirmed invoice; «ស្នើលុបចោល» instead of cancelling; never voids a payment |
| Purchaser (`purchaser`) | `purchaser` | `manager/purchase/purchase-orders.html` | Sidebar: អ្នកផ្គត់ផ្គង់ · ការបញ្ជាទិញ · តម្លៃទិញ. Create a PO with an agreed price (over $200 → owner); cannot receive goods or pay |
| Finance (`finance`) | `finance` | `admin/bills/bills.html` | Sidebar: វិក្កយបត្រអ្នកផ្គត់ផ្គង់ · ការទូទាត់ · ទូទាត់ COD · របាយការណ៍ចំណេញ. Enter a supplier bill (auto-accepted when it matches the PO), pay up to $500 (over → owner), settle COD; also records payments on wholesale invoices and can **request a salary payout** (`chantha` approves in **សំណើ និងការពិនិត្យ → ប្រាក់ខែ**); cannot void payments or change prices, staff, roles or settings |
| Rider (`rider`) | `vibol` · `samnang` | `ops/delivery/tasks.html` | Sidebar: ភារកិច្ចថ្មី · ការដឹករបស់ខ្ញុំ · ប្រាក់ត្រូវប្រគល់. Sees only deliveries assigned to them: «ចេញដឹក» → «ដឹកដល់» or «ដឹកមិនដល់»; hands COD to the manager or Finance (never settles their own) |
| Delivery (cashier, manager) | `makara` (sidebar **ដឹកជូនភ្ញៀវ**) → `vanna` (**ចាត់អ្នកដឹក និងប្រាក់ COD**) | `ops/delivery/new-delivery.html` | Cashier creates a delivery with a fee → `vanna` assigns a rider → rider delivers or fails → `vanna` retries or returns it to stock → `vanna` or `finance` settle the cash (blind count) |

### Phase 4 scenarios to try

1. **Open table at the nightly close:** `resto.cashier1` opens a table and sends dishes → `resto.manager` does the daily close while the table is still open → no false shortage (the ingredients left stock at send).
2. **Split bill:** on a table, choose "split bill" → by items or equally by N → pay each part at the till → the table closes when every part is paid.
3. **Not counted:** in the daily close, leave one line empty → saved as "not counted" (stock not changed), shown in the variance report and in the owner's Telegram message.
4. **Bill above the PO** (sign in as `purchaser`, site BR-06): the purchaser creates a PO with an agreed price → `wh.store` receives it → `finance` records the bill at a higher price → flagged → `chantha` approves → it can be paid.
5. **Short transfer:** `vanna` sends 10 to BR-02 → `sophal` receives 8 (reason required) → `vanna` confirms → 2 booked as lost in transit.
6. **Coca-Cola request:** `vanna` requests Coca-Cola → `wh.manager` reduces the line, picks and sends → `vanna` receives → stock and in-transit are correct at every step.

## Quick picks for a client meeting

| Role / Destination | Sign in as | Lands on |
|---|---|---|
| 1. Owner (`ម្ចាស់ក្រុមហ៊ុន`) | `chantha` / `111111` | Owner Dashboard (`admin/dashboard/dashboard.html`) |
| 2. Manager (`អ្នកគ្រប់គ្រង`) | `vanna` / `111111` | Manager Dashboard (`manager/dashboard/dashboard.html`) |
| 3. Cashier (`អ្នកគិតលុយ`) | `makara` / `111111` | POS System (`cashier/terminal/pos-terminal.html`) |
| 5. Kitchen (`ផ្ទះបាយ`) | `resto.kitchen` / `111111` | Kitchen Dashboard (`cashier/display/kitchen.html`) |
| 6. Central stock center | `wh.manager` / `111111` | Manager Dashboard (stock center cards: requests, picking, in transit) |

If the owner or a staff member changes a password or PIN inside the demo, the new value is used. To get back to the values above, click "ទិន្នន័យថ្មី" (reset data) on the guide page.
