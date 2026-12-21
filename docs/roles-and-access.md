# Roles, permissions and access

## How access works

```
permission (small, e.g. stock.adjust)
   → role (a set of permissions + scope + limits + home page)
      → person (has a roleId, and branchIds when the scope is "assigned sites")
```

Access is decided by these three checks only, all in `data.js`. Pages never check role names to decide what to show.

1. **Feature on at the site:** `featureOn(feature, branchId)`. Example: tables exist only where `tables` is on.
2. **Permission at the site:** `canFor(person, perm, { branchId })`.
3. **Page allowed:** `canOpenPathFor(person, path, branchId)`. This uses `PAGE_PERMS` (needs any one of the listed permissions) and `PAGE_FEATURES` (needs the feature on).

Menus, app tiles, buttons and the page guard all use these checks, so a page hidden from the menu is also blocked if typed into the address bar.

## Permissions

| Group | Permissions |
|---|---|
| Till (លក់នៅបញ្ជរ) | `sale.sell`, `sale.request`, `sale.approve`, `sale.negativeStock`, `discount.manage`, `shift.review`, `review.mark`, `cash.manage` |
| Tables and kitchen | `table.serve`, `table.cancel`, `kitchen.view`, `kitchen.waste` |
| Online *(later)* and delivery | `online.view`, `online.accept`, `delivery.create`, `delivery.assign`, `delivery.deliver`, `cod.settle` |
| Invoices and payments | `invoice.create`, `invoice.confirm`, `customer.manage`, `payment.receive`, `invoice.overCredit`, `invoice.cancel`, `payment.void`, `bill.create`, `bill.pay` |
| Stock and purchasing | `stock.view`, `stock.receive`, `stock.adjust`, `stock.count`, `stock.transfer`, `stock.request`, `stock.request.approve`, `po.create`, `cost.view` |
| Products and prices | `product.manage`, `price.override` |
| Management | `dashboard.branch`, `dashboard.owner`, `report.sales`, `roster.manage`, `branch.settings`, `staff.manage`, `role.manage`, `settings.manage`, `payroll.view`, `payroll.request`, `payroll.pay`, `audit.view`, `telegram.manage` |

`supplier.pay` lets Finance record supplier payments within the limit **ការទូទាត់អ្នកផ្គត់ផ្គង់ដោយហិរញ្ញវត្ថុ** ($500).

**Owner-only** (`OWNER_ONLY_PERMS`): `invoice.overCredit`, `invoice.cancel`, `payment.void`, `bill.pay`, `payroll.pay`, `product.manage`, `price.override`, `staff.manage`, `role.manage`, `settings.manage`. Ticking one of these on another role has no effect.

**Company-wide** (`COMPANY_WIDE_PERMS`): `stock.request.approve`. The warehouse serves every branch.

## Roles

Seeded roles (the owner can edit them and create more under **តួនាទី និងសិទ្ធិ**):

| Role id | Name | Scope | In short | Lands on |
|---|---|---|---|---|
| `owner` | ម្ចាស់ក្រុមហ៊ុន | all sites | Every permission and no limits. Company overview and inbox; never uses the POS | `admin/dashboard/` |
| `branch_manager` | អ្នកគ្រប់គ្រងសាខា | own site | Till approvals within limits, shift review, cash, tables and kitchen, delivery (assign riders, settle COD), stock, receive goods, purchase orders, roster, branch settings. **No wholesale** | `manager/dashboard/` |
| `warehouse_manager` | អ្នកគ្រប់គ្រងឃ្លាំងកណ្តាល | own site | Approve, reduce or reject branch stock requests; pick and send; receive from suppliers; counts; purchase orders; sees cost | `manager/dashboard/` |
| `warehouse_staff` | បុគ្គលិកឃ្លាំងកណ្តាល | own site | Receive, pick, count, send. Cannot approve | stock screens |
| `cashier` | អ្នកគិតលុយ | own site | Sell (no discounts: prices come from owner-approved item discounts), ask for void/refund, tables, take payments | `cashier/terminal/` |
| `kitchen` | ចុងភៅ | own site | Kitchen screen, waste, daily close count | `cashier/display/kitchen.html` |
| `sales` | អ្នកលក់ | sites chosen per person (only sites with `invoices` on) | **The only wholesale role:** invoices, customers, customer payments, stock (read-only), my sales report. Never cancels a confirmed invoice (sends «ស្នើលុបចោល»), voids a payment, goes over credit without the owner, assigns riders or handles online | `manager/invoices/` |
| `purchaser` | អ្នកបញ្ជាទិញ | all sites | Suppliers, POs with an agreed price (over $200 → owner), price comparison («តម្លៃទិញ»). Never receives, approves own PO or pays | `manager/purchase/` |
| `finance` | ហិរញ្ញវត្ថុ | all sites | Enters supplier bills, records supplier payments (`supplier.pay`, alone up to $500, over → owner), settles COD, records invoice payments, sees cost/profit, requests payroll. Never approves own bill/payment, voids payments, or changes prices, staff, roles or settings | `admin/bills/` |
| `rider` | អ្នកដឹកជញ្ជូន | own site | Own assigned deliveries only: start, delivered or failed; hands in COD. Never sees other riders' work or settles own cash | `ops/delivery/tasks.html` |

**Display name of the branch manager:** there is one role, `branch_manager`, with the same permissions and limits everywhere. Screens show the word staff use at that site: **អ្នកគ្រប់គ្រងហាង** at a mart, **អ្នកគ្រប់គ្រងភោជនីយដ្ឋាន** at a restaurant, **អ្នកគ្រប់គ្រងគ្លីនិក** at a clinic. A person with sites of several types, or a role the owner has renamed, shows the role's own name. The code is `roleNameOf()` / `BRANCH_MANAGER_TITLE` in `data.js`. The roles page keeps «អ្នកគ្រប់គ្រងសាខា» with a note.

Receiving goods: storekeeper, warehouse staff or a manager, but never the person who created the PO; there is no owner exception. Online (`online.*`) is *later*: no active role has it. Other role types (waiter, storekeeper…) still have screens in the code (`ROLE_REGISTRY`). The owner creates them only when needed.

Each role has **limits** (refund $, adjustment $). Item discounts are not a role limit: every manager discount needs the owner's approval (see [business-flows.md](business-flows.md#markdowns-and-discounts)). The owner's **approval rules** (ច្បាប់ និងការកំណត់ → ច្បាប់អនុម័ត) cap every role's limit. Above the cap, the request goes to the owner. See [business-flows.md](business-flows.md#approvals).

## Features per business type

Each site's business type gives a preset (`FEATURE_PRESETS`). The owner can change a site's features under **ប្រភេទអាជីវកម្ម និងទីតាំង** → site card → **មុខងារ**.

| Feature | What it turns on | Mart | Restaurant | Warehouse |
|---|---|:-:|:-:|:-:|
| `till` | Till, shifts, drawer, approvals, exceptions | ✓ | ✓ | – |
| `tables` | Tables, sending rounds to the kitchen, split bill | – | ✓ | – |
| `kitchen` | Kitchen and bar screens | – | ✓ | – |
| `recipe` | Recipes, nightly daily close, dish and ingredient waste | – | ✓ | – |
| `markdown` | Near-expiry markdowns | ✓ | – | – |
| `invoices` | Wholesale invoices and customer credit | ✓ | – | optional (off) |
| `cycleCount` | Scheduled stock counts | ✓ | – | ✓ |
| `stockRequest` | Ask the central warehouse for stock | ✓ | ✓ | – |
| `warehouse` | Approve, pick, pack and send requests | – | – | ✓ |
| `online` | Telegram shop | *later*: locked off everywhere | | |
| `delivery` | Riders, COD | optional per site; on at BR-01 in the demo | | |

## What each person sees

### Branch manager

The manager sidebar is filtered by the three checks above. A mart manager therefore sees delivery (where on), markdowns and stock counts, while a restaurant manager sees tables, kitchen, daily close and waste instead. Wholesale (invoices, customers) is never in a manager sidebar: it is Sales only; the owner reaches it via **របាយការណ៍ → លក់ដុំ** and the inbox tab «លក់ដុំ».

### Owner

The owner works in **two modes that never mix**, with one control each:
- **Filter button** in the page header («🏢 ទាំងអស់ ▾»): a small dropdown with ✓ and no red badges. It shows all sites, one business or one branch. The owner menu stays. It appears on overview, requests, reports, staff, and suppliers & bills, and is remembered across those pages. A ✕ next to it goes back to all sites.
- **Sidebar card** «ទិដ្ឋភាពម្ចាស់ក្រុមហ៊ុន»: opens the big search window to pick a site to **manage** (Mode 2). Businesses are headings only there. The two look different on purpose.

**Mode 1 · Company (ទាំងអស់, or one business).** This is the owner's own job: compare, decide and approve. The sidebar has:
- **ទិដ្ឋភាពរួម** (overview) and **សំណើ និងការពិនិត្យ** (one inbox for everything waiting).
- Six **hubs**. Each hub opens a page with a tab bar, shown as a card grid on phones:

| Hub | Tabs |
|---|---|
| របាយការណ៍ | ចំណេញ · ការលក់ · តម្លៃស្តុក · ការបាត់បង់ · ស្តុកតាមទីតាំង · ភាពខុសគ្នាប្រចាំថ្ងៃ · ប្រាក់បៀវត្សរ៍ |
| ទំនិញ និងកាតាឡុក | ទំនិញក្រុមហ៊ុន · កាតាឡុកអាជីវកម្ម · ទំនិញតាមសាខា · បញ្ចុះតម្លៃ · នាំចូល · រូបមន្ត |
| អាជីវកម្ម និងសាខា | សាខា · ប្រភេទអាជីវកម្ម និងមុខងារ · ការរៀបចំ |
| បុគ្គលិក និងតួនាទី | បុគ្គលិក · តួនាទី |
| អ្នកផ្គត់ផ្គង់ និងវិក្កយបត្រ | អ្នកផ្គត់ផ្គង់ · ការបញ្ជាទិញ · ទទួលទំនិញ (cost confirmation) · វិក្កយបត្រអ្នកផ្គត់ផ្គង់ |
| ការកំណត់ | ការកំណត់ · កំណត់ហេតុសកម្មភាព · Telegram |

- **«ចូលគ្រប់គ្រងទីតាំង»:** below a divider, with the number of sites. Up to 3 recently opened sites, each with its waiting count. A «ទីតាំងផ្សេងទៀត… +N» row appears only when there are more; it opens the manage picker.
- **Filtering** to one business or one branch only narrows the numbers; the menu is the same. The filter button shows what is selected. On report pages, clicking a business or branch row in the scope table sets the filter. The business overview's comparison table has a **«គ្រប់គ្រង»** button on each branch.

**Mode 2 · Managing one site (ចូលគ្រប់គ្រង).** The owner temporarily does that site's manager job.
- **Whole business from the card:** in the manage window, «ម៉ាត»/«គ្លីនិក» (businesses with several sites) show «មើលទាំងអស់ ›». Clicking returns to the owner menu with data filtered to that business; it does not enter manage mode.
- **How to enter:** a branch row on the overview, «ចូលគ្រប់គ្រងទីតាំង» in the sidebar, the scope picker, or an alert or inbox item. An alert or inbox item opens the exact page (for example the branch's stock page).
- **Sidebar:**
  - At the top, a **branch card** (logo, name, business). Clicking it switches to **another site of the same business** and keeps the current page, for example FENNA stock → LUMIGLOW stock. It never offers a site of another business type. When the business has only one site, the card cannot be clicked.
  - **ទិដ្ឋភាពទីតាំង** and **សំណើ និងការពិនិត្យ**.
  - Every tool that site's manager has, grouped into ថ្ងៃនេះ · លក់ · ស្តុក · បុគ្គលិក · សាខា, or the warehouse group. Groups can be collapsed, and each person's collapsed groups are remembered. A **បើកកម្មវិធី** row opens តុ and ផ្ទះបាយ / បារ at restaurants.
  - The company hubs are hidden.
- **One way out:** a bar in the business colour under the header says «កំពុងគ្រប់គ្រង [site]», with a white button **«← ត្រឡប់ទៅក្រុមហ៊ុន»**. If the owner entered from one business, the button reads «← ត្រឡប់ទៅម៉ាតទាំងអស់» instead. There is no breadcrumb, and on phones there is no scope chip in the header.
- **Messages:** entering shows «កំពុងគ្រប់គ្រង … · ម៉ឺនុយខាងឆ្វេងមានតែការងារទីតាំងនេះ · ចុច «ត្រឡប់…» ខាងលើដើម្បីចេញ» for 7 seconds. Switching and leaving also show a short message.
- **Phone tabs:** ទីតាំង · សំណើ · ស្តុក · ច្រើនទៀត. In company mode they are ទិដ្ឋភាពរួម · សំណើ · របាយការណ៍ · ច្រើនទៀត.
- The owner acts as themself, and actions are flagged `by_owner`.

**Rules for the owner:**
- No role switching. The user menu keeps «ផ្ទាំងកម្មវិធី BMS».
- **Never uses the POS.** `cashier/terminal/`, `cashier/shift/` and `cashier/receipts/` are blocked (`OWNER_BLOCKED_PATHS`) with the message «ម្ចាស់ក្រុមហ៊ុនមិនប្រើផ្ទាំងគិតលុយទេ…». Payment at a table is also refused.
- **Shift pages are read-only:** no countersign and no reopen. Sales, shifts and cash are all visible in the overview, the reports and the branch tools.
- Cost and profit pages load `admin-data.js`, which only owner pages include.
