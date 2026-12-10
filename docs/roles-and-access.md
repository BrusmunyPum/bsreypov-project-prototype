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
| Till (លក់នៅបញ្ជរ) | `sale.sell`, `sale.discount`, `sale.request`, `sale.approve`, `sale.negativeStock`, `discount.manage`, `shift.review`, `review.mark`, `cash.manage` |
| Tables and kitchen | `table.serve`, `table.cancel`, `kitchen.view`, `kitchen.waste` |
| Online *(later)* and delivery | `online.view`, `online.accept`, `delivery.create`, `delivery.assign`, `delivery.deliver`, `cod.settle` |
| Invoices and payments | `invoice.create`, `invoice.confirm`, `customer.manage`, `payment.receive`, `invoice.overCredit`, `invoice.cancel`, `payment.void`, `bill.create`, `bill.pay` |
| Stock and purchasing | `stock.view`, `stock.receive`, `stock.adjust`, `stock.count`, `stock.transfer`, `stock.request`, `stock.request.approve`, `po.create`, `cost.view` |
| Products and prices | `product.manage`, `price.override` |
| Management | `dashboard.branch`, `dashboard.owner`, `report.sales`, `roster.manage`, `branch.settings`, `staff.manage`, `role.manage`, `settings.manage`, `payroll.view`, `payroll.request`, `payroll.pay`, `audit.view`, `telegram.manage` |

**Owner-only** (`OWNER_ONLY_PERMS`): `invoice.overCredit`, `invoice.cancel`, `payment.void`, `bill.pay`, `payroll.pay`, `product.manage`, `price.override`, `staff.manage`, `role.manage`, `settings.manage`. Ticking one of these on another role has no effect.

**Company-wide** (`COMPANY_WIDE_PERMS`): `stock.request.approve`. The warehouse serves every branch.

## Roles

Seeded roles (the owner can edit them and create more under **តួនាទី និងសិទ្ធិ**):

| Role id | Name | Scope | In short | Lands on |
|---|---|---|---|---|
| `owner` | ម្ចាស់ក្រុមហ៊ុន | all sites | Every permission and no limits. Company overview and inbox; never uses the POS | `admin/dashboard/` |
| `branch_manager` | អ្នកគ្រប់គ្រងសាខា | own site | Till approvals within limits, shift review, cash, tables and kitchen, wholesale invoices (if on), stock, purchase orders, roster, branch settings | `manager/dashboard/` |
| `warehouse_manager` | អ្នកគ្រប់គ្រងឃ្លាំងកណ្តាល | own site | Approve, reduce or reject branch stock requests; pick and send; receive from suppliers; counts; purchase orders; sees cost | `manager/dashboard/` |
| `warehouse_staff` | បុគ្គលិកឃ្លាំងកណ្តាល | own site | Receive, pick, count, send. Cannot approve | stock screens |
| `cashier` | អ្នកគិតលុយ | own site | Sell, discount within limit, ask for void/refund, tables, take payments | `cashier/terminal/` |
| `kitchen` | ចុងភៅ | own site | Kitchen screen, waste, daily close count | `cashier/display/kitchen.html` |
| `area_manager` *(template)* | អ្នកគ្រប់គ្រងតំបន់ | assigned sites | Like a branch manager over several sites, plus reviewing managers' till work. Not in use for this client | `admin/dashboard/` |
| `sales` *(template)* | អ្នកលក់ | assigned sites | Wholesale invoices and customers. Not in use; site managers do invoices | `manager/invoices/` |

Other role types (purchaser, finance, waiter, storekeeper, rider…) still have screens in the code (`ROLE_REGISTRY`). The owner creates them only when needed.

Each role has **limits** (discount %, refund $, adjustment $). The owner's **approval rules** (ច្បាប់ និងការកំណត់ → ច្បាប់អនុម័ត) cap every role's limit. Above the cap, the request goes to the owner. See [business-flows.md](business-flows.md#approvals).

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

The manager sidebar is filtered by the three checks above. A mart manager therefore sees invoices, customers, markdowns and stock counts, while a restaurant manager sees tables, kitchen, daily close and waste instead.

### Owner

The owner works by **scope**, chosen on the scope card at the top of the sidebar: **ទាំងអស់** (all) → a business → one branch.

The sidebar has two parts.

**1. Eight fixed items:**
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

**2. The bottom section changes with the scope:**
- **All or one business:** «ចូលធ្វើការនៅទីតាំង» (recently opened sites, each with its waiting count) and «ទីតាំងផ្សេងទៀត…».
- **One branch:** «ការងារនៅ [branch]» lists every tool that branch's manager has.
  - Tools are grouped into ថ្ងៃនេះ · លក់ · ស្តុក · បុគ្គលិក · សាខា, or the warehouse group.
  - Groups can be collapsed, and each person's collapsed groups are remembered.
  - A **បើកកម្មវិធី** row opens តុ and ផ្ទះបាយ / បារ at restaurants. The owner acts as themself, and actions are flagged `by_owner`.

**Rules for the owner:**
- No role switching. The user menu keeps «ផ្ទាំងកម្មវិធី BMS».
- **Never uses the POS.** `cashier/terminal/`, `cashier/shift/` and `cashier/receipts/` are blocked (`OWNER_BLOCKED_PATHS`) with the message «ម្ចាស់ក្រុមហ៊ុនមិនប្រើផ្ទាំងគិតលុយទេ…». Payment at a table is also refused.
- **Shift pages are read-only:** no countersign and no reopen. Sales, shifts and cash are all visible in the overview, the reports and the branch tools.
- Cost and profit pages load `admin-data.js`, which only owner pages include.
