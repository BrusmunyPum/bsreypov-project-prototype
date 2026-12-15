# Architecture

## Folder layout

```
demo/
├── index.html                login (username / email / phone + password; optional till PIN mode)
├── admin/                    owner pages (company-wide; cost and profit live here)
│   ├── dashboard/            company overview (scope: all → business → branch)
│   ├── branches/             branches, create/edit, branch-summary.html (hidden calculator, see below)
│   ├── locations/            business types and features per site
│   ├── products/             company items, assortment per branch, import, recipes
│   ├── discounts/  bills/  stock/ (stock-in cost confirmation)
│   ├── reports/              profit, stock value, shrinkage, daily variance, payroll
│   ├── staff/  roles/  settings/  setup/  audit/  telegram/
├── manager/                  branch and warehouse work (also opened by the owner for one branch)
│   ├── dashboard/  approvals/ (inbox.html = the approval and review inbox)  reviews/
│   ├── shifts/  cash/  exceptions/  roster/  settings/
│   ├── stock/  stock-count/  stock-history/  stock-transfer/  stock-request/  warehouse/
│   ├── purchase/  suppliers/  invoices/  customers/  discounts/  daily-close/  waste/  reports/
├── cashier/                  till: terminal/, shift/ (open, close), receipts/, tables/, display/ (customer + kitchen)
├── ops/                      shared operations: catalog/, kitchen/, online/ (later), delivery/
├── apps/home/                apps launcher («កម្មវិធី» button in the header)
├── guide/flows/              in-app guide of the flows, with a "reset data" button
├── telegram/                 Telegram Mini App mock-ups (order, staff)
└── shared/
    ├── scripts/              all shared logic (below)
    ├── styles/               custom.css (base) + portal.css (portal layer, type scale, sidebar)
    └── assets/               logo, icons, product images, avatars
```

## Page anatomy

Every page is a standalone HTML file with the same structure. The exact rules are in [../ui_rule.md](../ui_rule.md).

1. `<head>`: Tailwind CDN with the shared `tailwind.config`, the Kantumruy Pro font, Font Awesome, iconify, `custom.css`, `portal.css`.
2. `<body id="managerPortal | adminPortal | posPortal" data-role-root="../.." data-active="<nav id>">`.
3. `#sidebarHost` and `#headerHost` (`data-title`, `data-subtitle`). `portal.js` draws both from config, the signed-in person and the current scope.
4. `<main>` with the page content, drawn by a page `render()` function from shared data helpers.
5. Scripts at the end, in this order: `ui-components.js` → `data.js` → `manager-data.js` → (`ops-data.js`) → (`admin-data.js`, owner pages only) → `portal.js` → page script.

## Shared scripts

| File | Holds |
|---|---|
| `data.js` | The core:<br>• storage and multi-branch keys, session, guard on every page<br>• company, businesses, branches, features<br>• people, roles, permissions, page access<br>• items and catalog layers, sales, shifts, approvals engine, audit<br>• view scope and inbox items, schema migrations |
| `manager-data.js` | Branch history and calculations: shift summaries, variance, cash, stock levels, badges for the manager sidebar |
| `ops-data.js` | Business-type operations:<br>• tables, kitchen tickets, waste, daily close, recipes<br>• wholesale invoices and customer credit<br>• supplier bills, purchase orders, transfers, warehouse requests<br>• online and delivery (later) |
| `admin-data.js` | Cost and profit (loaded **only on owner pages**, so cashiers and managers never receive cost data) |
| `portal.js` | Sidebar, header, owner scope card and scope picker, owner hubs and hub tab bar, branch work section, notifications, badges, apps button, dark mode |
| `ui-components.js` | Toasts, dialogs (confirm, reason, option, form, PIN, manager override), dropdown (`data-bms-select`), date pickers, pager, cash counter |
| `charts.js` | ECharts styling (`posChart`) |
| `settings-page.js` | Settings page shared by manager (daily settings) and owner (rules, limits, approval rules) |
| `staff-actions.js` | Owner actions on staff (rename, change role, reset password/PIN, suspend) |
| `i18n.js` | Khmer / English (`KH \| EN`) UI translation engine, auto-loaded by `portal.js` and `ui-components.js` across portal and standalone screens |

## Data storage

`localStorage` is the database. Values are JSON, read and written through helpers in `data.js`.

- **Global keys** (`GLOBAL_KEYS`): one copy for the whole system. They hold session, devices, staff, PINs, passwords, shop profile, schema version and recent branches.
- **Branch keys** (`BRANCH_KEYS`): one copy per branch. They hold shifts, sales, held sales, approvals, cash movements, events, roster, stock moves and counts, purchase orders, markdowns and similar.
  - `storeKey(key, branchId, shopId)` builds the real key.
  - `posReadAt` / `posWriteAt` read and write another branch's data. The owner inbox and cross-branch approvals use them.
- **Company keys:** the other `pos_*` keys are per company (shop). The demo company `SHOP-01` uses plain keys; any other company uses `key@SHOP-NN`.
- **Audit log:** `pos_admin_log`. Entries are only appended.
- **Demo data** is generated with a seeded random generator per branch (`DEMO_SCOPES` scales volume per branch), so every browser sees the same history.
- **Reset:** "ទិន្នន័យថ្មី" on the guide page clears the data and the schema version.

### Schema migrations

Stored data from an older version must keep loading. `SCHEMA_MIGRATIONS[n]` runs once, in order, and the last version is saved in `pos_schema_version`. The current version is **22**:

| Version | Change |
|---|---|
| v1 | `p.role` → `p.roleId`, new permissions added to edited roles |
| v2 | Three product layers: company items → business catalog → branch settings |
| v3 | v3 role set; online business removed |
| v4 | Unused seeded roles removed |
| v5 | Second demo company (SHOP-02) removed |
| v6 | Role permission fixes |
| v7 | Wholesale invoices per site (on for marts); warehouse manager gets invoice permissions |
| v8 | Strict approvals:<br>• the owner gets every permission;<br>• area manager template added;<br>• owner-only permissions removed from other roles (`bill.pay` → `bill.create`) |
| v9 | Roles purchaser, finance and rider come back (with demo accounts); sales is no longer a template |
| v10 | Delivery and COD can be switched on per site (no longer "later"); on at BR-01 for the demo |
| v11 | New permission `delivery.create` (cashier, sales, manager); `cod.settle` for finance; rider home = new tasks; second demo rider |
| v12 | Payroll payout requests: finance gets `payroll.view` and `payroll.request`; `payroll.pay` is owner only |
| v13 | Wholesale invoices belong to Sales only; managers lose invoice permissions; online permissions removed while online is "later" |
| v14 | Demo data switched to SP Group's real products (`SPG-xxx`, brands as categories) and renamed businesses and branches. Every stored `pos_*` key except session, devices, login and staff edits is cleared, so the demo regenerates with the new catalog |
| v15 | Full SP Group multi-brand & OBM upgrade: 9 official brands + logos, all 89 SKUs (`SPG-001`–`SPG-089`) with 75% wholesale prices, expiry dates, box-to-unit unpack mappings & $0 gift SKUs; `BIZ-CLINIC` (`BR-07` SP Clinic, `BR-08` SP Prevention); `online` OBM/OCM unlocked (`online.view`/`online.accept` on sales, cashier, manager); expanded payment channels & $2 delivery default; recalibrated approval caps |
| v16 | Canonicalize `SP GROUP BUSINESS` (`brandId: 'spg'`) as the main parent company across shop profile, businesses, branches, payroll `SP-HQ` entity, RHB Bank transfer letter, and all printed corporate forms |
| v17 | Calibrate daily demo sales volume (~35–48 receipts/day across the company) and enable seeded clinic shift activity on `BR-07` (`SP Clinic`) and `BR-08` (`SP Prevention`) |
| v18 | Non-destructively merge the 5 non-stock SP Clinic / SP Prevention service SKUs (`SVC-CLN-01`–`SVC-CLN-05`, `kind: 'service'`, `brandId: 'sp_clinic'`) and `'clinic_service'` (`សេវាពិគ្រោះ និងពិនិត្យ`) category into existing `localStorage` catalogs for `BIZ-CLINIC` (`BR-07`, `BR-08`); spec-freeze alignment for 2-digit year receipt IDs (`RCP-RR-YYMMDD-NNNN`), restaurant void `already_made` vs `unmade` recipe stock rule, cumulative PO over-billing guard across supplier bills, `safeBalance()` Rider COD & wholesale cash reconciliation, optional `clinicalNote` & `followUpDate`, and standalone-page `KH \| EN` parity |
| v19 | Discount policy update: remove bill-level discounts at the till; `sale.discount` removed from edited roles; `managerDiscountLimit` & `markdownPct` default to `0%` (all manager markdowns require owner approval first) |
| v20 | Branch price overrides restricted to owner only (`price.override` stripped from non-owner roles) |
| v21 | Branch-manager-only default: remove seeded `area_manager` template & `MGR-06` demo account (existing `area_manager` staff migrated to `branch_manager`) |
| v22 | Seed all 8 sub-brand branches (`FENNA`, `LUMIGLOW`, `NUTRA GLOW`, `THURA`, `VETRA`, `H4 Shop`, `H4 Restaurant`, `SP Clinic` / `SP Prevention`) plus `Central Warehouse` under main company `SP GROUP BUSINESS`, with brand-weighted demo sales, cropped high-DPI emblem marks, and `staffDefaults` shift schedules for `NUTRA GLOW`, `THURA`, and `VETRA` |

When you change the shape of stored data, add the next migration. Do not break old data. If a migration throws, the runner stops there and saves only the last version that succeeded, so the failed one runs again on the next page load.

## Scope and branches

- `ACTIVE_BRANCH_ID` is the branch the page works on: the session branch, or the till device's branch.
- Owners (and area managers) also have a **view scope**: `{ level: 'all' | 'business' | 'branch', businessId?, branchId? }`.
  - `setViewScope()` sets it and `scopeBranchIds()` lists the branches inside it.
  - Opening a branch tool from the overview switches into that branch: `openWorkItemInBranch(branchId, href)`.
- **Cross-branch numbers:** each branch's demo data is generated in that branch's own context. To add up several branches, the overview and the reports load `admin/branches/branch-summary.html?summaryBranch=BR-xx` in hidden iframes, one per branch, and combine the results. That is why the overview shows «កំពុងគណនា 3/5 សាខា» while loading. A real backend replaces this with server-side queries.

## Permissions engine (summary)

Full detail is in [roles-and-access.md](roles-and-access.md).

- `canFor(personId, perm, { branchId })`: the role has the permission and the person is assigned to that branch.
  - Owner-only permissions apply to the owner role only.
  - `stock.request.approve` is company-wide.
- `pagePerms(path)` comes from `PAGE_PERMS`, and `pageFeature(path)` from `PAGE_FEATURES`.
- `canOpenPathFor(person, path, branchId)` combines the feature, the permission and owner blocks.
- The page guard at the top of `data.js` runs on every page load:
  - not signed in → sends the person to login;
  - no access → sends them to their home page with a Khmer toast saying why.

## What the real backend must enforce

The prototype shows the rules. The server must make them true. Check every API request for:

- permission, branch scope and owner-only permissions;
- approval limits and the no-self-approval rule, with the approver's PIN checked on the server;
- cost and profit data only for roles that may see them;
- an audit log that can only be appended to;
- one PIN per person (till sign-in finds the person by PIN alone).

Each `ប្រព័ន្ធពិត៖` ("real system:") comment in the code marks a rule like this.
