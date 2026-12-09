# Demo login accounts — ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម (BMS)

These are the accounts for the static demo (`demo/`). They are fake demo data, not real people or real passwords.

The system is sold to **one business** (one Owner, many branches). There is no System Admin or subscription: the customer receives the full source code, and DIGITECHKH provides monthly or yearly maintenance.

**Every demo account uses the password `111111` and the PIN `111111`.** For real customers, each staff member must have a different PIN: till sign-in finds the person by PIN alone, so with shared PINs it always signs in the first person found.

- **Run the demo:** in `demo/` run `python -m http.server 8765`, then open http://localhost:8765
- **Sign in (normal BMS flow):** type a **username, email or phone number** plus the **password**. After login, BMS checks the user's role (`ROLE_REGISTRY`) and redirects straight to that role's dashboard (POS is one module inside BMS):
  1. **Owner (`ម្ចាស់អាជីវកម្ម`)** → Owner dashboard (`admin/dashboard/dashboard.html`)
  2. **Manager (`អ្នកគ្រប់គ្រង`)** → Manager dashboard (`manager/dashboard/dashboard.html`)
  3. **Cashier (`អ្នកគិតលុយ`)** → POS system (`cashier/terminal/pos-terminal.html`)
  4. **Sales (`អ្នកលក់`)** → Sales dashboard (`manager/invoices/invoices.html` + Customers, Stock view, Sales Report; online orders and delivery are *later*)
  5. **Purchaser (`អ្នកបញ្ជាទិញ`)** → Purchasing dashboard (`manager/purchase/purchase-orders.html` + Suppliers, Stock Receive)
  6. **Finance (`ហិរញ្ញវត្ថុ`)** → Finance & Payments dashboard (`admin/bills/bills.html` + Sales Invoices / Void Payments, Cash Safe, Cost Confirmation, Financial Reports, Audit)
  7. **Kitchen (`ផ្ទះបាយ`)** → Kitchen dashboard (`cashier/display/kitchen.html`)
  8. **Warehouse manager / warehouse staff** → stock center screens (stock requests to approve, pick and send)
  9. **Delivery (`អ្នកដឹកជញ្ជូន`)** → *later*: online shop, delivery and COD are switched off in this version (see below)
  10. **More roles** (e.g., `waiter`, `storekeeper`) automatically follow the same `ROLE_REGISTRY` flow.

> **Built now:** Mart, Restaurant & Café, Central stock center (warehouse).
> **Later:** Online shop, delivery and cash on delivery (COD). Their code is kept, but `online` and `delivery` are off for every branch, so their menus, tiles, dashboard cards and pages are hidden. The switches in Locations are disabled and labelled "later".
- **Optional POS till / PIN mode:** By default the login page opens in normal BMS web mode (no till lock; every role can sign in). To test fast 6-digit PIN login on a POS register, open "ព័ត៌មានសម្រាប់គំរូសាកល្បង" on the login page and pick a till (e.g., `POS-01`).

## Rules to know before you sign in

| Rule | What it means in the demo |
|---|---|
| Normal BMS web login (default) | Any role (Owner, Manager, Cashier, Kitchen, Warehouse) can sign in directly with username/email/phone + password and go straight to their role dashboard. |
| Optional POS till mode | If you bind the browser to a till in the demo panel, PIN login is enabled for staff of that shop/branch and open-drawer locks are enforced on that till. |
| Multi-app switcher | Multi-module roles (Owner, Manager, Cashier, Sales) keep an optional **កម្មវិធី (Apps)** button in the header (`apps/home/home.html`). Dedicated roles (Kitchen, Delivery) stay focused in their own dashboard. |
| Wrong password 5 times | The form locks for 60 seconds. |

## Shop 1: DIGITECHKH (one company, 3 businesses, 5 branches)

| Business | Type | Branches |
|---|---|---|
| DIGITECHKH ម៉ាត | Mini-mart | BR-01 សាខាកណ្តាល ភ្នំពេញ (POS-01 to POS-03) · BR-02 សាខាទួលគោក (POS-04, POS-05) · BR-03 សាខាសែនសុខ (POS-06) |
| ភោជនីយដ្ឋាន និងកាហ្វេ DIGITECHKH | Restaurant | BR-04 ភោជនីយដ្ឋាន បឹងកេងកង (2 tills, tables, kitchen screen) |
| ឃ្លាំងកណ្តាល DIGITECHKH | Central stock center | BR-06 ឃ្លាំងកណ្តាល ចោមចៅ (no till) · sends stock to branches on request |

The online shop business (BR-05) is *later*: it was removed from the demo data (a stored copy is removed by migration v3).

The company keeps one item list. Each business has its own catalog and prices (for example, Coca-Cola can is $0.60 in the mart and $1.00 in the restaurant), and each branch can turn items on/off, mark them sold out, or move the price by up to ±10%.

### Owner

| Name | Username | Email | Phone | Password | PIN | Branch |
|---|---|---|---|---|---|---|
| ហេង ចាន់ថា | `chantha` | chantha@digitechkh.com | 012 999 000 | `111111` | `111111` | All branches |

### Managers

| Name | Username | Email | Phone | Password | PIN | Branch |
|---|---|---|---|---|---|---|
| សុខ វណ្ណា | `vanna` | vanna@digitechkh.com | 077 222 333 | `111111` | `111111` | សាខាកណ្តាល ភ្នំពេញ |
| ម៉ៅ ស្រីនាង | `sreynang` | sreynang@digitechkh.com | 089 444 555 | `111111` | `111111` | សាខាកណ្តាល ភ្នំពេញ |
| នួន សុខលី | `sokly` | sokly@digitechkh.com | 011 606 275 | `111111` | `111111` | សាខាកណ្តាល ភ្នំពេញ |
| ហ៊ុន សុផល | `sophal` | sophal@digitechkh.com | 012 470 118 | `111111` | `111111` | សាខាទួលគោក |
| កែវ ចិន្តា | `chenda` | chenda@digitechkh.com | 017 845 209 | `111111` | `111111` | សាខាសែនសុខ |

### Cashiers

| Name | Username | Email | Phone | Password | PIN | Branch |
|---|---|---|---|---|---|---|
| ចន្ទ មករា | `makara` | makara@digitechkh.com | 012 345 678 | `111111` | `111111` | សាខាកណ្តាល ភ្នំពេញ |
| សុខ ដារ៉ា | `dara` | dara@digitechkh.com | 098 765 432 | `111111` | `111111` | សាខាកណ្តាល ភ្នំពេញ |
| លី សុភា | `sophea` | sophea@digitechkh.com | 015 888 999 | `111111` | `111111` | សាខាកណ្តាល ភ្នំពេញ |
| ពេជ្រ សុវណ្ណារី | `sovannary` | sovannary@digitechkh.com | 016 727 340 | `111111` | `111111` | សាខាកណ្តាល ភ្នំពេញ |
| គឹម វិសាល | `visal` | visal@digitechkh.com | 070 515 662 | `111111` | `111111` | សាខាកណ្តាល ភ្នំពេញ |
| ឈឹម រតនា | `ratana` | ratana@digitechkh.com | 096 330 184 | `111111` | `111111` | សាខាកណ្តាល ភ្នំពេញ |
| ស៊ាង ស្រីល័ក្ខ | `sreyleak` | sreyleak@digitechkh.com | 093 210 447 | `111111` | `111111` | សាខាទួលគោក |
| ម៉ី ច័ន្ទរ៉ា | `chanra` | chanra@digitechkh.com | 097 556 120 | `111111` | `111111` | សាខាទួលគោក |
| ឡុង សុខា | `sokha` | sokha@digitechkh.com | 010 338 905 | `111111` | `111111` | សាខាទួលគោក |
| ទូច បញ្ញា | `panha` | panha@digitechkh.com | 086 702 331 | `111111` | `111111` | សាខាទួលគោក |
| ផល ស្រីនិច | `sreynich` | sreynich@digitechkh.com | 088 913 274 | `111111` | `111111` | សាខាសែនសុខ |
| រស់ វិចិត្រ | `vichet` | vichet@digitechkh.com | 069 420 583 | `111111` | `111111` | សាខាសែនសុខ |

### Area manager (several branches)

| Name | Username | Email | Phone | Password | PIN | Branches |
|---|---|---|---|---|---|---|
| លី សុវត្ថិ | `area.manager` | area.manager@digitechkh.com | 012 545 010 | `111111` | `111111` | BR-01 សាខាកណ្តាល + BR-04 ភោជនីយដ្ឋាន (switch branch in the header) |

### Restaurant (BR-04)

| Role | Name | Username | Email | Phone | Password | PIN |
|---|---|---|---|---|---|---|
| Manager | ទេព សុជាតា | `resto.manager` | resto.manager@digitechkh.com | 012 515 707 | `111111` | `111111` |
| Cashier | យឹម សុខណា | `resto.cashier1` | resto.cashier1@digitechkh.com | 093 515 716 | `111111` | `111111` |
| Cashier | ខៀវ ពិសី | `resto.cashier2` | resto.cashier2@digitechkh.com | 093 515 717 | `111111` | `111111` |
| Kitchen | មាស វុទ្ធី | `resto.kitchen` | resto.kitchen@digitechkh.com | 016 515 702 | `111111` | `111111` |
| Waiter | សួង ដាលីន | `resto.waiter` | resto.waiter@digitechkh.com | 070 515 701 | `111111` | `111111` |

### Central stock center (BR-06)

| Role (roleId) | Name | Username | Email | Phone | Password | PIN |
|---|---|---|---|---|---|---|
| Warehouse manager (`warehouse_manager`) | ជា វិរៈ | `wh.manager` | wh.manager@digitechkh.com | 012 535 909 | `111111` | `111111` |
| Warehouse staff (`warehouse_staff`) | ប៊ុន សារ៉េត | `wh.store` | wh.store@digitechkh.com | 017 535 901 | `111111` | `111111` |

The warehouse manager approves stock requests (`stock.request.approve`): approve, reduce or reject each line, then pick and send. Warehouse staff pick, count and send, but cannot approve.

### Later: online shop accounts

`online.manager` and `online.rider` were removed together with the online business. They come back when the online shop is built.

### Sales, Purchasing & Finance

| Role | Name | Username | Email | Phone | Password | PIN | Scope |
|---|---|---|---|---|---|---|---|
| Sales | លឹម ស្រីមុំ | `sales` | sales@digitechkh.com | 012 710 225 | `111111` | `111111` | សាខាកណ្តាល ភ្នំពេញ |
| Purchaser | គង់ ប៊ុនធឿន | `purchaser` | purchaser@digitechkh.com | 017 620 334 | `111111` | `111111` | All branches |
| Finance | សុខ សុវណ្ណា | `finance` | finance@digitechkh.com | 011 830 445 | `111111` | `111111` | All branches |

### Delivery (*later*)

These accounts are kept in the data and still sign in, but delivery and COD are switched off, so there is no delivery page to open yet.

| Name | Username | Email | Phone | Password | PIN | Branch |
|---|---|---|---|---|---|---|
| ស៊ុន វិបុល | `vibol` | vibol@digitechkh.com | 012 640 118 | `111111` | `111111` | សាខាកណ្តាល ភ្នំពេញ |
| កែវ សំណាង | `samnang` | samnang@digitechkh.com | 096 771 205 | `111111` | `111111` | សាខាកណ្តាល ភ្នំពេញ |

## Shop 2: ភោជនីយដ្ឋាន និងកាហ្វេ សុគន្ធា (restaurant and café, 1 branch)

Branch សាខាបឹងកេងកង ភ្នំពេញ · tills POS-01 to POS-03 · tables, kitchen screen, recipes, daily stock close

| Role | Name | Username | Email | Phone | Password | PIN |
|---|---|---|---|---|---|---|
| Owner | លឹម សុគន្ធា | `sokunthea` | sokunthea@gmail.com | 012 888 111 | `111111` | `111111` |
| Manager | ចាន់ សុភ័ក្ត្រ | `sopheak.coffee` | sopheak.coffee@gmail.com | 092 635 018 | `111111` | `111111` |
| Cashier / waiter | អ៊ុំ ស្រីពេជ្រ | `sreypich.coffee` | sreypich.coffee@gmail.com | 096 184 552 | `111111` | `111111` |
| Cashier | សេង ពិសិដ្ឋ | `piseth.coffee` | piseth.coffee@gmail.com | 070 291 846 | `111111` | `111111` |
| Cashier | ណុប ម៉ានិត | `manith.coffee` | manith.coffee@gmail.com | 081 557 903 | `111111` | `111111` |
| Kitchen | សោម ភារម្យ | `kitchen.coffee` | kitchen.coffee@gmail.com | 016 512 889 | `111111` | `111111` |
| Delivery (*later*) | ប៉ែន ពិសាល | `delivery.coffee` | delivery.coffee@gmail.com | 097 823 441 | `111111` | `111111` |

All Shop 2 roles can sign in directly from the default BMS login screen.

## Test every role

One account per role. All use password `111111` and PIN `111111`.

| Role (roleId) | Sign in as | Lands on | Try this |
|---|---|---|---|
| Owner (`owner`) | `chantha` (or `sokunthea` for Shop 2) | `admin/dashboard/dashboard.html` | Branch compare grouped by business + company total; Locations → branch features (online/delivery locked "later"); Products → max stock and buy direct per branch; approve a bill priced above its PO; Reports → stock by place |
| Area manager (`area_manager`) | `area.manager` | `manager/dashboard/dashboard.html` | Sees only BR-01 and BR-04; branch switcher in the header; the dashboard changes with the branch type |
| Branch manager (`branch_manager`) | `vanna` (mart) · `resto.manager` (restaurant) | `manager/dashboard/dashboard.html` | **Stock requests** → new request (suggested = max − on hand, rounded up to the pack; buy-direct items are not listed) → receive when it arrives; receive a short transfer (reason required); confirm a variance on a transfer you sent |
| Warehouse manager (`warehouse_manager`) | `wh.manager` | `manager/dashboard/dashboard.html` | Requests to approve, to pick and in transit; approve / reduce / reject per line; print the picking list (oldest first); send with the driver's name; push stock without a request |
| Warehouse staff (`warehouse_staff`) | `wh.store` | stock center screens | Pick and send approved requests; cannot approve |
| Cashier (`cashier`) | `makara` (mart) · `resto.cashier1` (restaurant) | `cashier/terminal/pos-terminal.html` | Mart till shows no dishes; restaurant: open a table, send to kitchen, **split the bill** (by items or equally by N), pay each part |
| Waiter (`waiter`) | `resto.waiter` | `cashier/tables/tables.html` | Open table, add dishes, send to kitchen (stock leaves at send); cancelling a sent dish needs a manager PIN |
| Kitchen (`kitchen`) | `resto.kitchen` (or `kitchen.coffee`) | `cashier/display/kitchen.html` | Tickets, waste, daily close (leave a line empty → "not counted") |
| Purchaser (`purchaser`) | `purchaser` | `manager/purchase/purchase-orders.html` | Agreed unit price on each PO line; cannot receive own PO when separation is on |
| Sales (`sales`) | `sales` | `manager/invoices/invoices.html` | Invoices and customers (online orders are *later*) |
| Finance (`finance`) | `finance` | `admin/bills/bills.html` | Record a bill from a PO: quantity and price are compared with the PO; a bill above the PO waits for approval (by the owner, or by finance staff who did not record it) |
| Rider (`rider`) — *later* | `vibol` · `samnang` · `delivery.coffee` | home page | Delivery is off, so there is nothing to deliver yet |

### Phase 4 scenarios to try

1. **Open table at the nightly close:** `resto.cashier1` opens a table and sends dishes → `resto.manager` does the daily close while the table is still open → no false shortage (the ingredients left stock at send).
2. **Split bill:** on a table, choose "split bill" → by items or equally by N → pay each part at the till → the table closes when every part is paid.
3. **Not counted:** in the daily close, leave one line empty → saved as "not counted" (stock not changed), shown in the variance report and in the owner's Telegram message.
4. **Bill above the PO:** `purchaser` creates a PO with an agreed price → `vanna` receives it → `finance` records the bill at a higher price → flagged → `chantha` approves → it can be paid.
5. **Short transfer:** `vanna` sends 10 to BR-02 → `sophal` receives 8 (reason required) → `vanna` confirms → 2 booked as lost in transit.
6. **Coca-Cola request:** `vanna` requests Coca-Cola → `wh.manager` reduces the line, picks and sends → `vanna` receives → stock and in-transit are correct at every step.

## Quick picks for a client meeting

| Role / Destination | Sign in as | Lands on |
|---|---|---|
| 1. Owner (`ម្ចាស់អាជីវកម្ម`) | `chantha` / `111111` (or `sokunthea` / `111111`) | Owner Dashboard (`admin/dashboard/dashboard.html`) |
| 2. Manager (`អ្នកគ្រប់គ្រង`) | `vanna` / `111111` (or `sopheak.coffee` / `111111`) | Manager Dashboard (`manager/dashboard/dashboard.html`) |
| 3. Cashier (`អ្នកគិតលុយ`) | `makara` / `111111` (or `sreypich.coffee` / `111111`) | POS System (`cashier/terminal/pos-terminal.html`) |
| 4. Sales (`អ្នកលក់`) | `sales` / `111111` | Sales Dashboard (`manager/invoices/invoices.html`) |
| 5. Purchaser (`អ្នកបញ្ជាទិញ`) | `purchaser` / `111111` | Purchasing Dashboard (`manager/purchase/purchase-orders.html`) |
| 6. Finance (`ហិរញ្ញវត្ថុ`) | `finance` / `111111` | Finance Dashboard (`admin/bills/bills.html`) |
| 7. Kitchen (`ផ្ទះបាយ`) | `resto.kitchen` / `111111` (or `kitchen.coffee` / `111111`) | Kitchen Dashboard (`cashier/display/kitchen.html`) |
| 8. Central stock center | `wh.manager` / `111111` | Manager Dashboard (stock center cards: requests, picking, in transit) |
| — Delivery (*later*) | `vibol` / `111111` | Delivery is switched off in this version |

If the owner or a staff member changes a password or PIN inside the demo, the new value is used. To get back to the values above, click "ទិន្នន័យថ្មី" (reset data) on the guide page.
