# BMS / SPG System — What I Know About This Project

> Written by Claude on 2026-12-10 from reading the repository at `D:\project` (branch `main`, last commit `37b7cdc`).
> **Sources I read in full:** `AGENTS.md`, `CLAUDE.md`, `demo-accounts.md`, `ui_rule.md`, `firstopinion.txt`, `url.txt`, `review-and-recommendations.md`, everything in `docs/`, `demo/manager/README.md`, `.claude/launch.json`, the file list of the whole repo.
> **Sources I only spot-checked in code:** `demo/shared/scripts/data.js` (roles, feature presets, storage keys, migrations, owner-blocked paths), and the `<title>` / header of a few pages.
> **Not read line by line:** the ~100 HTML pages, `portal.js`, `ui-components.js`, `ops-data.js`, `manager-data.js`, `admin-data.js`, `settings-page.js`, the CSS. Statements about those come from the docs, not from me reading the code.

---

## 1. One-paragraph summary

This is **BMS (ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម — "Business Management System")**, branded for the demo company **SP Group**. It is a **clickable, Khmer-only prototype** (static HTML + Tailwind CDN + `localStorage` as the "database") of a business system for **one company that owns several kinds of business**: mini-marts, a restaurant/café and a central warehouse. POS (the till) is *one module inside it*. The prototype exists to **plan and sign off the flows with the client before the real backend is built** — every rule a server must enforce (permissions, limits, approvals, audit) is simulated in the browser.

It is sold to **one business** (one owner, many branches). There is no "system admin" and no subscription: the customer receives the source code and **Rv-Tech Consultant & Solution** provides monthly/yearly maintenance.

---

## 2. Why it exists (the client's problem)

From `firstopinion.txt` (the original brief) and `review-and-recommendations.md`:

**Main requirements**
1. Full control of stock and invoices (sales and purchases).
2. Payment recording and tracking (ABA PayWay or normal bank KHQR).
3. POS flexible per client company, with **automatic stock movement** on every sale.
4. Delivery.
5. Reports.
6. Telegram bot + Telegram mini app.
7. Claude's recommendations — **no accounting/finance** in scope.

**Client's pain points**
- Sales and purchases happen but **stock isn't tracked**.
- Many places/warehouses and many business types → hard to manage and control.
- **200+ users** and many roles.
- The system is big, so it's complex to build.

**Client wants**
- **Restaurant:** manager enters stock; at close of day staff enter what they actually have; system calculates the difference **automatically every day**. One dish sold = its ingredients are auto-deducted via recipe.
- **Mart/retail:** normal stock tracking, *not* as strict as the restaurant.
- Web app only (no native mobile app) + Telegram mini app. Must work **online**, so security matters.

**Order flows the client described** (and which the review refined)
- Restaurant: order (shop/online) → cashier → confirm + pay → kitchen → done → delivery → done/refund.
- Mart: order (shop/online) → cashier → confirm + pay → customer or delivery → done/refund.
- Retail/online: online order → cashier/sales → confirm + pay → delivery → done/refund.

**The open question the client asked:** *when to use POS and when a plain invoice?* Answer recorded in the review: both are the same thing underneath (an order that moves stock and records payment). **Customer pays at the moment of sale → POS. Pays later / in parts / needs a named invoice → sales invoice.**

Reference repos listed in `url.txt`: the earlier POS prototype (`thawinner/pos-digitechkh`, branch `pos-v2`) and an earlier BMS prototype (`BrusmunyPum/bms_protoype_v1`). This repo merges the good parts of both. The git history shows the lineage: "first commit" → BMS login → Sales/Purchaser/Finance roles → removed System Admin → Phase 1 (one role/permission system) → Phase 2 (company, businesses, product layers) → Phase 3 (branch types, features) → v3 cleanup → wholesale invoices → strict approvals → owner overview + inbox → docs → salary payout requests / delivery → dark-mode fixes.

---

## 3. The demo company

**SP Group** — one company (`SHOP-01`), 3 businesses, 4 branches + 1 central warehouse:

| Business | Type | Sites |
|---|---|---|
| SP Group ម៉ាត | Mini-mart | **BR-01** សាខាកណ្តាល ភ្នំពេញ (POS-01…03) · **BR-02** សាខាទួលគោក (POS-04, 05) · **BR-03** សាខាសែនសុខ (POS-06) |
| ភោជនីយដ្ឋាន និងកាហ្វេ SP Group | Restaurant & café | **BR-04** ភោជនីយដ្ឋាន បឹងកេងកង (2 tills, tables, kitchen + bar screens) |
| ឃ្លាំងកណ្តាល SP Group | Central warehouse | **BR-06** ឃ្លាំងកណ្តាល ចោមចៅ (no till; supplies the branches) |

- BR-05 (online shop) was **removed** from demo data and is "later".
- A second demo company "សុគន្ធា" (SHOP-02) was removed (migration v5), but the code still supports multiple companies.
- **Product layering:** company item list → each business has its own catalog & prices (Coca-Cola can: $0.60 in mart, $1.00 in restaurant) → each branch can switch an item on/off, mark sold-out, set max stock, flag "buy direct", or move the price by up to ±10% (price change is owner-only).
- Demo history is generated by a **seeded random generator per branch** (`DEMO_SCOPES` scales volume: BR-01 ×1, BR-02 ×0.6, BR-03 ×0.4, BR-04 ×0.8, BR-06 ×1), so every browser sees the same numbers.

---

## 4. Scope status

| Area | Status |
|---|---|
| Mart, restaurant & café, central warehouse | **Built now** |
| Till, shifts, approvals, owner review, tables, kitchen, daily close | Built |
| Stock: requests, transfers, counts, adjustments, history, labels | Built |
| Purchasing, supplier bills (3-way check) | Built |
| Wholesale invoices + customer credit | Built |
| Reports, payroll view + salary payout requests, Telegram summary | Built |
| Owner company overview + approval/review inbox | Built |
| **Delivery + COD** | Built; owner switches `delivery` on per site; **on at BR-01 only** in the demo |
| **Online shop (Telegram Mini App)** | **Later**: code kept, `online` feature is forced off everywhere (`LATER_FEATURES = ['online']`), menus/tiles/pages hidden, switch locked |
| Area-manager role | **Template / later**: in data (`area.manager`, MGR-06), not in login quick-pick |
| Real backend, real payments (KHQR/PayWay), real Telegram bot, offline till, printing | **Not built** — this is the prototype |

---

## 5. Tech stack and repo layout

### Stack (hard rule from `ui_rule.md`)
Static HTML + **Tailwind CDN** (same `tailwind.config` copied in every page) + Kantumruy Pro font + Font Awesome 6.4 + iconify + ECharts (only on pages with a chart). **No build step, no framework, no new libraries.** Needs internet for the CDNs.

### Run it
```powershell
cd D:\project\demo
python -m http.server 8765
```
Open http://localhost:8765. (`.claude/launch.json` defines a `demo` server doing the same.)

### Layout
```
D:\project
├── AGENTS.md / CLAUDE.md         instructions for AI assistants (CLAUDE.md just imports AGENTS.md)
├── demo-accounts.md              every demo login + role test scripts (password & PIN = 111111)
├── ui_rule.md                    UI rules (must read before touching demo/ pages)
├── review-and-recommendations.md Claude's earlier project review (dated 2026-12-08)
├── firstopinion.txt, url.txt     original client brief + links to the two earlier prototypes
├── docs/                         README, architecture, roles-and-access, business-flows, running-and-testing
└── demo/
    ├── index.html                login
    ├── admin/                    OWNER pages (company-wide, cost & profit)
    ├── manager/                  branch + warehouse work (owner can open these per branch)
    ├── cashier/                  till: terminal, shift open/close, receipts, tables, displays
    ├── ops/                      catalog, kitchen, online (later), delivery
    ├── apps/home/                apps launcher
    ├── guide/flows/              in-app guide + "reset data" button
    ├── telegram/                 Telegram mini app mock-ups (order, staff)
    └── shared/ scripts/ styles/ assets/
```
~229 tracked files; roughly 100 HTML pages. Shared scripts (lines): `data.js` 6,280 · `portal.js` 2,716 · `ui-components.js` 2,399 · `manager-data.js` 2,219 · `admin-data.js` 1,315 · `ops-data.js` 1,237 · `settings-page.js` 1,071 · `staff-actions.js` 412 · `charts.js` 134.

### Page anatomy (every page is standalone)
1. `<head>`: Tailwind CDN + shared config, font, FA, iconify, `custom.css`, `portal.css`.
2. `<body id="managerPortal|adminPortal|posPortal" data-role-root="../.." data-active="<nav id>">`.
3. `#sidebarHost` + `#headerHost` (`data-title`, `data-subtitle`) — **drawn by `portal.js`**, never hand-written.
4. `<main>` rendered by a page `render()` from shared data helpers.
5. Scripts in order: `ui-components.js` → `data.js` → `manager-data.js` → (`ops-data.js`) → (`admin-data.js`, owner pages only) → `portal.js` → page script.

### Shared scripts
| File | Role |
|---|---|
| `data.js` | The core: storage keys, session, **page guard on every load**, company/businesses/branches/features, people/roles/permissions/page access, items & catalog layers, sales, shifts, approvals engine, audit, view scope, inbox items, schema migrations |
| `manager-data.js` | Branch history & calculations: shift summaries, variance, cash, stock levels, sidebar badges |
| `ops-data.js` | Tables, kitchen tickets, waste, daily close, recipes, wholesale invoices & credit, supplier bills, POs, transfers, warehouse requests, online/delivery |
| `admin-data.js` | Cost & profit — **loaded only on owner pages**, so cashiers/managers never receive cost data |
| `portal.js` | Sidebar, header, owner scope card/picker, owner hubs + tab bar, branch work section, notifications, badges, apps button, dark mode |
| `ui-components.js` | Toasts, dialogs (confirm/reason/option/form/PIN), `data-bms-select` dropdown, date pickers, pager, cash counter, `partyPicker` |
| `charts.js` | ECharts styling (`posChart`, `chartAreaSeries`) |
| `settings-page.js` | Shared settings page (manager daily settings; owner rules/limits/approval rules) |
| `staff-actions.js` | Owner actions on staff (rename, change role, reset password/PIN, suspend) |

### Data storage
- `localStorage` JSON via helpers `lsGet` / `lsSet` (a failed write shows a Khmer toast once).
- **Global keys** (`GLOBAL_KEYS`): session, devices, staff, PINs, passwords, shop profile, schema version, recent branches…
- **Branch keys** (`BRANCH_KEYS`): shifts, sales, held sales, approvals, cash movements, events, roster, stock moves/counts/costs, POs, markdowns… `storeKey(key, branchId, shopId)` builds the real key; `posReadAt/posWriteAt` read/write another branch (used by the owner inbox).
- **Company keys:** other `pos_*` keys; `SHOP-01` uses plain keys, other companies `key@SHOP-NN`.
- **Audit log:** `pos_admin_log`, append-only.
- **Reset:** «ទិន្នន័យថ្មី» on the guide page.

### Schema migrations
`SCHEMA_MIGRATIONS[n]` runs once, in order; last success saved in `pos_schema_version`; a throwing migration stops the runner and re-runs next load. v1 role ids → v2 three product layers → v3 role set/online removed → v4 unused roles removed → v5 SHOP-02 removed → v6 role fixes → v7 wholesale invoices per site → v8 strict approvals/owner gets all perms → v9 purchaser/finance/rider return → v10 delivery switchable per site → v11 `delivery.create`, `cod.settle`, second rider → **v12** salary payout (`payroll.view` + `payroll.request` for finance, `payroll.pay` owner only).
> ⚠️ `docs/architecture.md` still says "current version is **11**"; the code in `data.js` has a **v12** migration. The doc is one version behind.

### Scope and cross-branch numbers
- `ACTIVE_BRANCH_ID` = branch the page works on. Owner/area manager also have a **view scope** `{level: all|business|branch}` (`setViewScope`, `scopeBranchIds`, `openWorkItemInBranch`).
- Because each branch's demo data is generated in its own context, the owner overview and reports **load `admin/branches/branch-summary.html?summaryBranch=BR-xx` in hidden iframes** and merge results (hence «កំពុងគណនា 3/5 សាខា»). A real backend replaces this with server-side queries.

---

## 6. Access model

```
permission  →  role (permissions + scope + limits + home page)  →  person (roleId, branchIds)
```
Three checks, all in `data.js`; pages never branch on role names:
1. `featureOn(feature, branchId)` — is the feature on at that site?
2. `canFor(person, perm, {branchId})` — role has the permission **and** person is assigned to that branch.
3. `canOpenPathFor(person, path, branchId)` — combines `PAGE_PERMS` (any one listed permission), `PAGE_FEATURES`, and owner blocks.

The same checks drive menus, tiles, buttons **and** a **page guard** on every load (not signed in → login; no access → home page + Khmer toast), so typing a hidden URL also fails.

### Permission groups
Till · tables & kitchen · online/delivery (`delivery.create/assign/deliver`, `cod.settle`) · invoices & payments · stock & purchasing (`stock.*`, `po.create`, `cost.view`) · products & prices · management (`dashboard.*`, `report.sales`, `roster.manage`, `staff.manage`, `role.manage`, `settings.manage`, `payroll.view/request/pay`, `audit.view`, `telegram.manage`).

- **Owner-only** (`OWNER_ONLY_PERMS`, ticking them on another role does nothing): `invoice.overCredit`, `invoice.cancel`, `payment.void`, `bill.pay`, `payroll.pay`, `product.manage`, `price.override`, `staff.manage`, `role.manage`, `settings.manage`.
- **Company-wide:** `stock.request.approve` (the warehouse serves every branch).

### Seeded roles
| Role id | Khmer name | Scope | Lands on |
|---|---|---|---|
| `owner` | ម្ចាស់ក្រុមហ៊ុន | all | `admin/dashboard/` |
| `branch_manager` | អ្នកគ្រប់គ្រងសាខា | own site | `manager/dashboard/` |
| `warehouse_manager` | អ្នកគ្រប់គ្រងឃ្លាំងកណ្តាល | own site | `manager/dashboard/` |
| `warehouse_staff` | បុគ្គលិកឃ្លាំងកណ្តាល | own site | stock screens (cannot approve) |
| `cashier` | អ្នកគិតលុយ | own site | `cashier/terminal/` |
| `kitchen` | ចុងភៅ | own site | `cashier/display/kitchen.html` |
| `sales` | អ្នកលក់ | assigned sites | `manager/invoices/` |
| `purchaser` | អ្នកបញ្ជាទិញ | all | `manager/purchase/` |
| `finance` | ហិរញ្ញវត្ថុ | all | `admin/bills/` |
| `rider` | អ្នកដឹកជញ្ជូន | own site | `ops/delivery/tasks.html` |
| `area_manager` *(template)* | អ្នកគ្រប់គ្រងតំបន់ | assigned sites | `admin/dashboard/` |

Other base types (waiter, storekeeper…) exist in `ROLE_REGISTRY` and the owner can create custom roles in **តួនាទី និងសិទ្ធិ**. Each role has **limits** (discount %, refund $, adjust $); the owner's approval rules cap every limit.

> Note: in code `ROLE_REGISTRY` keys are *base types* (`admin, manager, cashier, sales, purchaser, finance, kitchen, delivery, waiter, storekeeper`), different from the *role ids* above (`owner`, `branch_manager`, `rider`…); `LEGACY_ROLE_IDS` maps old → new.

### Features per business type (`FEATURE_PRESETS`)
| Feature | Mart | Restaurant | Warehouse |
|---|:-:|:-:|:-:|
| `till` | ✓ | ✓ | – |
| `tables` / `kitchen` / `recipe` | – | ✓ | – |
| `markdown` (near-expiry) | ✓ | – | – |
| `invoices` (wholesale + credit) | ✓ | – | optional, off |
| `cycleCount` | ✓ | – | ✓ |
| `stockRequest` (ask warehouse) | ✓ | ✓ | – |
| `warehouse` (approve/pick/send) | – | – | ✓ (forced by type) |
| `online` | later (forced off) | | |
| `delivery` | per-site switch (on at BR-01 in demo) | | |

The owner changes features per site under **ប្រភេទអាជីវកម្ម និងទីតាំង → site card → មុខងារ**.

### What the owner sees
- Works by **scope** (ទាំងអស់ → business → branch) via a scope card in the sidebar. **No role switching.**
- Sidebar = **8 fixed items**: overview, inbox («សំណើ និងការពិនិត្យ») + **6 hubs** with tab bars: របាយការណ៍ · ទំនិញ និងកាតាឡុក · អាជីវកម្ម និងសាខា · បុគ្គលិក និងតួនាទី · អ្នកផ្គត់ផ្គង់ និងវិក្កយបត្រ · ការកំណត់.
- **Two modes, never mixed:**
  - **Company** (all, or one business): the 8 items plus «ចូលគ្រប់គ្រងទីតាំង», with recent sites and their waiting counts. One business only filters the numbers («កំពុងមើលតែ … · មើលទាំងអស់»).
  - **Managing one site:** the hubs are hidden. The sidebar shows a branch card (it switches only between sites of the same business and keeps the page), ទិដ្ឋភាពទីតាំង, the inbox, and every tool that site's manager has (groups collapsible, remembered per person). The only way back is the coloured bar «កំពុងគ្រប់គ្រង … · ← ត្រឡប់ទៅក្រុមហ៊ុន».
- **Owner never uses the POS:** `OWNER_BLOCKED_PATHS = ['cashier/terminal/', 'cashier/shift/', 'cashier/receipts/']`; shift pages read-only (no countersign/reopen); payment at a table refused. Owner decisions are logged `by_owner`.
- Cost/profit only via `admin-data.js` (owner pages only).

---

## 7. Business flows

### 7.1 Till & shifts (mart + restaurant)
Open shift (count float; manager approves with PIN) → sell (scan/tap; cash USD/KHR or KHQR; discount over limit needs approval; sell at 0 stock: mart = manager PIN, restaurant = allowed + flagged) → receipts (reprint; void/refund *requested* here) → close shift (**blind** cash count; closing is never blocked; diff <$1 auto-accepted, larger reviewed by manager, >$10 to owner) → manager countersigns (blocked while drawer drops to the safe are unconfirmed) → exceptions page lists risky events (wrong PINs, voids, thrown-away held sales, reprints).

### 7.2 Strict approval system
Owner edits every limit in **ច្បាប់ និងការកំណត់ → ច្បាប់អនុម័ត**. Defaults:

| Action | Asked by | Approved by | → Owner when |
|---|---|---|---|
| Discount at till | Cashier | Manager (PIN) | >10% |
| Void paid sale / refund | Cashier | Manager | >$20 |
| Cancel dish sent to kitchen | Cashier | Manager (cooked → waste) | >$20 |
| Sell at 0 stock | Cashier | Mart: manager PIN; restaurant: allowed + flagged | – |
| Shift cash difference | Close shift | Manager review (<$1 auto) | >$10 |
| Paid-out from drawer | Manager | Manager | >$50 |
| Stock adjustment / waste | Manager | Manager | >$20 per entry |
| Count / daily-close difference | Manager | Manager confirms | >$20 or any item not counted |
| Transfer variance | Receiving site | **Sending** site's manager | >$20 |
| Purchase order | Manager | Owner | >$200 (never expires) |
| Receive goods | Not the PO creator | – | qty differs from PO |
| Supplier bill | – | Auto if matches PO + receipt | any mismatch |
| Expiry markdown | Manager | Owner | >30% |
| Pay salaries | Finance requests | Owner (PIN) | always |
| Pay supplier · change selling price · staff/roles/settings | – | Owner only | always |

**Invariants:** no self-approval (requester, seller, counter, receiver, drawer owner are never approvers) · approvers checked against the request's branch · every approval needs approver PIN, every rejection PIN + reason · nothing changes before approval, a rejection changes nothing · decisions can't be edited/deleted and all go to the audit log · till requests expire at shift close, others never.

**Remote approval:** with no approver on duty the till offers «ផ្ញើទៅទូរស័ព្ទអ្នកគ្រប់គ្រង»; sale is held as «រង់ចាំអនុម័ត», cashier serves the next customer.
**Manager on the till:** within own limit applies immediately, flagged `manager_on_till`; owner later marks them Reviewed / Ask why (grouped by branch and day; manager can't mark own items).

### 7.3 Inbox (`manager/approvals/inbox.html`)
One page for everything waiting in the person's scope. **ត្រូវអនុម័ត** sub-tabs: till requests, warehouse stock requests, transfer variances, items not counted, POs over limit, mismatched supplier bills, markdowns, invoices over credit, salary payouts. **ត្រូវពិនិត្យ** (owner only): managers' till actions. Sorted by amount then age; wait chip grey → amber → rose; filters (branch/type/date) live in the URL. Red **សំណើរង់ចាំ** header badge and sidebar badges use `inboxBadgeCount` / `branchInboxBadgeCount`.

### 7.4 Restaurant
Tables (open, add dishes, **send rounds** to kitchen/bar → **ingredients leave stock at send**, `deducted` flag so payment never cuts twice) → kitchen/bar screens (tickets, mark ready) → pay whole table or **split bill** (by items or equally by N; table locks after first part is paid and closes when all paid) → cancel a sent dish needs approval (not cooked → back to stock; cooked → waste) → waste log (reason) → **nightly daily close**: count ingredients by place (kitchen/bar/dry store); open tables don't cause false shortages; **an empty line = "not counted"** (stock unchanged, shown in variance report, owner inbox, Telegram summary).
The theory (from the review): *Expected closing = opening + received + transfers in − transfers out − theoretical use (dish × recipe) − waste; variance = counted − expected, in qty and $.*

### 7.5 Stock
- Three product layers (company → business catalog → branch settings).
- **Stock request to warehouse:** branch suggests qty = max − on hand − already coming, rounded up to pack (buy-direct items excluded) → warehouse manager approves/reduces/rejects each line → picks (list printed oldest first) → sends with driver's name (creates the transfer) → branch receives. Warehouse can also push stock unrequested; transfers/requests can never exceed available stock (on hand − already approved elsewhere). Tills may still sell below zero and flag it.
- **Transfer between sites:** sent → in transit → received / received with difference. Short delivery needs a reason from the receiver; **sender** manager confirms; shortage booked as *lost in transit*. Transfer carries the sender's weighted-average cost.
- **Receive from supplier:** receiver ≠ PO creator; owner confirms cost at `admin/stock/stock-in.html`.
- **Adjustment/damage** needs a reason. **Stock count** (marts + warehouse). **History** of every movement with who/when. **Labels** printing.

### 7.6 Purchasing & supplier bills
PO (>$200 waits for owner) → receive (flagged if qty differs) → supplier bill (`bill.create`): matches PO + receipt = auto-accepted; higher price/other mismatch = flagged, **cannot be paid until the owner (or a finance user who didn't record it) approves** → pay = **owner only, with PIN**. PO unit price visible only with `cost.view`/`po.create`.

### 7.7 Wholesale invoices & customer credit (sites with `invoices` on)
Site manager (or sales) adds customers and creates invoice → confirm within credit limit (stock leaves **that site**, even if the owner approves while viewing another) → over limit: «រង់ចាំម្ចាស់អនុម័ត» → payments recorded (credit balance counted **company-wide**) → **owner-only** with reason + audit: approve over-credit, cancel confirmed invoice, void payment. Defaults: on for marts, off for restaurants, optional for warehouse.

### 7.8 Delivery + COD (sites with `delivery` on; BR-01 in demo)
Cashier/sales/manager create task («ដឹកជូនភ្ញៀវ», `delivery.create`; COD or already-paid KHQR with reference) → status `ready` (restaurant waits for kitchen) → riders see it in «ការងារថ្មី», **first rider to take it wins** → «ដឹកដល់» (becomes a sale, stock deducted) or «ដឹកមិនដល់» (reason; goods return; owner gets Telegram message) → COD cash owed by rider until manager/finance (`cod.settle`) presses «ទទួលប្រាក់»; difference flagged to owner. Dispatchers (`delivery.assign`) see the board of riders/loads/cash owed. *Real system must lock the task server-side and scope riders to their site.*

### 7.9 Salary payout (v12, latest feature)
Finance sees payroll and sends «ស្នើបើកប្រាក់ខែ»; owner approves with PIN («អនុម័ត និងបើក») in inbox → ប្រាក់ខែ, and every salary in the request is recorded paid. Rejection needs a reason and pays nothing; requester can withdraw; if the owner pays directly first, the request drops out. Owner is not on payroll.

### 7.10 Reports & Telegram
Owner hub របាយការណ៍: profit, sales, stock value, shrinkage, stock by place, daily variance, payroll. Manager: sales report + stock by place for own site. **Telegram** (`admin/telegram/`): owner's nightly summary (includes "not counted" items). Mock-ups in `demo/telegram/order/order.html` (customer mini-app) and `demo/telegram/staff/staff.html` (staff bot chat) — simulated only.

### 7.11 Owner overview (`admin/dashboard/dashboard.html`)
Scope picker; KPIs (sales, gross profit, receipts, average sale, vs yesterday); business cards (warehouse card shows stock value/open requests/in-transit instead of sales); 14-day revenue+profit chart (click a day); «ត្រូវការការយកចិត្តទុកដាក់» attention list approved in place; stock overview (low stock, in transit, requests) + branch comparison.

---

## 8. Login and demo accounts

All demo passwords **and** PINs are `111111`. Login = username / email / phone + password; 5 wrong tries lock the form for 60 s. After login the role's home page opens; multi-module roles (owner, manager, cashier, sales) get an optional «កម្មវិធី» apps button. Optional **till mode**: bind the browser to a till (e.g. `POS-01`) from «ព័ត៌មានសម្រាប់គំរូសាកល្បង» to enable 6-digit PIN login + drawer locks. (PIN login finds the person by PIN alone, so real PINs must be unique.)

| Role | Sign in as |
|---|---|
| Owner | `chantha` (ហេង ចាន់ថា) |
| Mart managers | `vanna`, `sreynang`, `sokly` (BR-01) · `sophal` (BR-02) · `chenda` (BR-03) |
| Restaurant | `resto.manager`, `resto.cashier1`, `resto.cashier2`, `resto.kitchen` |
| Warehouse | `wh.manager`, `wh.store` |
| Mart cashiers | `makara`, `dara`, `sophea`, `sovannary`, `visal`, `ratana` (BR-01) · `sreyleak`, `chanra`, `sokha`, `panha` (BR-02) · `sreynich`, `vichet` (BR-03) |
| Sales / Purchaser / Finance | `sales`, `purchaser`, `finance` |
| Riders (BR-01) | `vibol`, `samnang` |
| Area manager (template) | `area.manager` (type it; not in quick-pick) |

`demo-accounts.md` also contains six end-to-end test scenarios (open table at nightly close, split bill, not-counted line, bill above PO, short transfer, Coca-Cola request) and a role-by-role "try this" table.

---

## 9. UI rules (summary of `ui_rule.md`)

These are mandatory for any change inside `demo/`:
- **Copy an existing page of the same kind**: list → `manager/shifts/shifts.html`; detail → `manager/shifts/view-shift.html`; form → `admin/bills/create-bill.html` / `manager/stock/create-adjustment.html`; dashboard → `admin/dashboard/dashboard.html`; inbox → `manager/approvals/inbox.html`.
- **Brand colour is green** — the Tailwind config remaps `blue-*` to emerald, so use `blue-*` classes for primary; slate = neutral. Colour carries meaning only (amber = waiting, rose = urgent/destructive, green = success). KPI numbers stay neutral. Business identity colours only via `BIZ_IDENTITY` (mart sky, restaurant orange, warehouse slate, all emerald).
- **Type scale:** use `sm-*` classes (`sm-card-title`, `sm-kpi-value`, `sm-th`, `sm-td`, `sm-badge`, `sm-figure`…); don't shrink Khmer text, no `uppercase`/tight leading, avoid `truncate` on readable text.
- **One tab-bar style**, one primary button per area, destructive buttons apart; KPI cards have no icons; every table has a **phone card list**; pager for long lists; forms use `f-input`/`f-err`/`form-card`.
- **No native `<select>`/`<input type=date>`/`alert`/`confirm`/`prompt`.** Use `data-bms-select`, date pickers, `partyPicker`, and the shared dialogs (`showCustomConfirm`, `showReasonPrompt`, `showOptionDialog`, `showFormDialog`, `showPinConfirm`…). Every action ends in `showToast` (`flashToast` before a redirect).
- **Charts only for trends over time**; no pie/donut/ranking charts; pages without a chart must not load `echarts`/`charts.js`.
- **Everything is Khmer** (including shared code comments). Use `fmtUSD/fmtKHR/fmtDate/fmtTime/fmtKhDate`, never raw ISO or `toFixed`.
- **Navigation/access** is configured in `portal.js` + `PAGE_PERMS`/`PAGE_FEATURES`; never hide things by role-name checks. Owner hub pages get the tab bar automatically.
- **No keyboard shortcuts or shortcut hints** yet. Keep focus outlines.
- **Responsive/dark mode:** 390 px must work; `.hidden` and `.bg-white` CSS gotchas; every tinted chip and `hover:bg-*` row needs a `html.dark` rule in `custom.css` (the latest commit fixed exactly this).
- Before finishing: check every role that can see the page, 1400 px + 390 px + dark mode, no console errors, side-by-side with the reference page, and update `demo-accounts.md` / the in-app guide if a flow changed.

---

## 10. What the real backend must do (so I don't mistake the prototype for security)

The prototype only *shows* rules; hiding a button is **not** security. A real server must enforce on every request: permission + branch scope + owner-only permissions; approval limits and no-self-approval with **server-checked PINs**; cost/profit only for permitted roles; append-only audit log; one PIN per person; stock deduction at send-to-kitchen in the same transaction as the ticket; split-bill totals and table lock; bill flags computed from PO + receipts with payment refused until approved; transfer cost from server average cost; transactional available-stock checks (two managers approving at once must not oversell); rider task locking. Comments marked `ប្រព័ន្ធពិត៖` ("real system:") in the code point at each such rule.

### Recommendations already made in `review-and-recommendations.md`
- **One system, one backend, one DB**; modular monolith; recommended stack **Angular + NestJS + PostgreSQL** (Angular confirmed on 2026-12-11 after briefly considering Vue 3); WebSocket for kitchen/queue/approvals; local print agent (e.g. QZ Tray); offline till deferred to a later phase (4G backup router + paper fallback in v1).
- **Payments:** dynamic KHQR via Bakong or ABA PayWay for auto-confirmation; static KHQR only as fallback with manager confirmation + bank reference; never mark paid from a screenshot; idempotency; daily reconciliation; refunds are separate records. *Start merchant paperwork early.*
- **Telegram security:** verify `initData` on the server, link accounts with one-time codes, approvals need PIN, never send cost/profit to groups, recompute prices server-side.
- **Security checklist (16 items):** HTTPS, DB not public, server-side permission checks, `company_id` on every table (consider row-level security), hashed passwords/PINs, 2FA for owner/admin, registered till devices, idempotency keys, signed payment callbacks, append-only audit, tested off-server backups, monitoring, secrets store, pen-test of role boundaries.
- **Structure:** Company → Business → Branch → Location (stock always in a location; central warehouse = location with no till).
- **Phases:** 0 planning+prototype → 1 core + mart/café POS → 2 restaurant (recipes, daily close, variance) → 3 online + delivery → 4 extras (offline, quotes, loyalty, expiry). Pilot one branch per business type.
- **16 client decisions (D1–D16)** to confirm (provider choice, delivery types, VAT, language, hardware, import data, costing = weighted average…), and 12 decisions (A1–A12) already baked into the demo.
- Left out of v1 by recommendation: general ledger/tax filing, offline, loyalty, quotes, SaaS billing console. *(The review also suggested leaving payroll out, but the prototype later added payroll view and salary payout requests, so that recommendation was not followed.)*

---

## 11. Known gaps, inconsistencies and things to be careful about

1. **`docs/architecture.md` says migration version 11; code has v12** (salary payout).
2. **`docs/README.md` says "Branch: `spg-system-v1`"**, but the working branch here is `main` (a remote `spg-system-v1` also exists).
3. **`docs/roles-and-access.md` still lists `sales` as a "template … not in use"** and says purchaser/finance/rider "still have screens… owner creates them only when needed", whereas `demo-accounts.md`, `ui_rule.md`, migration v9 and the seed code treat sales, purchaser, finance and rider as **normal seeded roles with demo accounts**. The code and `demo-accounts.md` are the newer truth.
4. **`demo/manager/README.md` is stale:** it points to `docs/spec/02-manager-pos.md` (that folder doesn't exist) and mentions old demo PINs `246810` / `135791`; today's PINs are all `111111`, and the main approval page is the inbox `manager/approvals/inbox.html` (the older `approvals.html` and `view-request.html` pages are still in the tree).
5. **`docs/running-and-testing.md`:** the Playwright suites (~200 checks) it describes are **not in the repo**; there is no automated test suite or `tests/` folder today. Verification is by hand.
6. **`firstopinion.txt` / review say "no accounting"** — the system keeps *operational* money tracking (payments, balances owed, supplier bills) but no ledger/tax.
7. **Demo-only simplifications:** auth is client-side; passwords/PINs sit in `localStorage`; cross-branch totals come from hidden iframes; CDNs required (no offline); payments/KHQR/Telegram/printing are simulated.
8. **Privacy:** `demo-accounts.md` contains fake names/emails/phones for demo staff — fake by design, but don't reuse them as real data.
9. **Working conventions:** per `AGENTS.md`, read `ui_rule.md` before creating/changing any page in `demo/`; don't add libraries, styles, tab designs or keyboard shortcuts. Per saved memory, **never add Claude attribution to commits or PRs**.

---

## 12. Cheat sheet — where to look for things

| I want to… | Look at |
|---|---|
| Add a permission / role / page access | `data.js`: `ALL_PERMS`, `roleSeed()`, `PAGE_PERMS`, `PAGE_FEATURES`, `OWNER_ONLY_PERMS` (+ add a migration) |
| Change what a business type turns on | `FEATURE_PRESETS`, `LATER_FEATURES`, `branchFeatures()` in `data.js` |
| Change sidebar/menu/owner hubs | `portal.js` (`ownerHubs()`, manager nav config) |
| Change an approval limit | `settings-page.js` (owner «ច្បាប់អនុម័ត») + approvals engine in `data.js` |
| Stock/recipe/daily-close/invoice/PO/transfer logic | `ops-data.js`, `manager-data.js` |
| Cost & profit | `admin-data.js` (owner pages only) |
| Shared dialogs/pickers | `ui-components.js` |
| Reset demo data | «ទិន្នន័យថ្មី» on `guide/flows/flows.html` |
| Sign in as a role | `demo-accounts.md` |
| Look rules | `ui_rule.md` |
