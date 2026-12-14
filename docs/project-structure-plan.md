# BMS project structure plan

**Status:** draft for your review. Nothing is built yet. Internal: do not send to the client.
**Date:** 2026-12-11

This plan answers one question: how do we organise the real system so that backend and frontend match each other and follow the way people use it?

**Stack:** Angular (web) · NestJS (API) · PostgreSQL (database) · WebSocket (live updates) · jsreport (PDF and Excel).

Business rules, security and testing are already in [technical-build-plan.md](technical-build-plan.md), and this plan does not repeat them.

---

## 1. Decisions I need from you

| # | Question | My recommendation | Your answer |
|---|---|---|---|
| 1 | Angular or Vue for the web app? | **Angular.** Strict structure, planned upgrades, better for a large system that lives many years. | **Angular** (2026-12-11, changed back from Vue 3) |
| 2 | Folders by role (like your samples) or by business flow? | **By flow.** See section 2. | |
| 3 | Separate Express file service? | **Not in version 1.** Keep it inside NestJS, ready to split later. See section 7. | |
| 4 | Report tool? | **jsreport**, with templates saved in Git. See section 8. | |
| 5 | Database library? | **TypeORM.** Your API sample uses it, so the team already has examples. | |
| 6 | Weeks 1-10 have more work than the team has hours. What do we do? | **Hand over the testing version in two steps.** See section 10. | |

---

## 2. What we keep and change from your two samples

**Keep:**

- Separate `api/` and `web/` folders.
- Numbered folders inside `resources/`.
- `shared/` for logic used by many features, and `model/` for database entities.
- `core/` and `layout/` in the web app.
- jsreport for reports.

**Change:**

| In the samples | Problem for BMS | What we do |
|---|---|---|
| Folders by role: `2-user`, `3-org-admin`, `4-sup-admin` | The same `project` folders are repeated under all three roles. In BMS the owner can create new roles, so a folder per role cannot work. | Folders by business flow. **Permissions** decide who can enter. |
| API and web names differ: `4-sup-admin` and `4-super-admin`, `5-organization` and `6-organization` | Hard to find the other half of a feature | Same number and name on both sides, checked automatically |
| `1-`, `2-`, `10-` | `10-` sorts before `2-` | Two digits: `01-`, `02-`, `10-` |
| Many dated `.sql` files | Hard to know which ones already ran | TypeORM migrations |
| Angular web sample | Same framework, but another company's code | Copy the folder idea, not the code |

The samples look like another company's product. We use them for structure only, because our client receives our source code.

---

## 3. The main rule: one name everywhere

A feature has **one name**, used in every layer. Example: purchase orders.

| Layer | Name |
|---|---|
| API folder | `api/src/app/resources/05-purchase/02-order/` |
| Web folder | `web/src/app/resources/05-purchase/02-order/` |
| Database entities | `api/src/app/model/05-purchase/` |
| API address | `/api/purchase/order` |
| Web page address | `/purchase/order` |
| WebSocket event | `purchase.order.changed` |
| Git branch | `feat/05-purchase-02-order` |

If you know one, you know all the others. Numbers are only in folder names and Git branches, never in addresses.

**Automatic check:** a small script compares the two `resources/` folders on every push. If they differ, the push fails. The only allowed differences are listed in section 5.

---

## 4. Folder structure

### Whole project

```
D:\project
├── demo/            the prototype. It stays as the specification.
├── docs/
├── api/             NestJS
├── web/             Angular
├── contract/        what api and web agree on
├── report/          jsreport templates
├── deploy/          Docker, web server, backup scripts
└── package.json     pnpm workspace: one install, one start command
```

### contract/ (the bridge between backend and frontend)

```
contract/
├── permissions.ts   stock.adjust, bill.pay ...
├── features.ts      till, tables, kitchen, delivery ...
├── enums/           order status, payment method ...
├── events.ts        WebSocket event names
├── money.ts         USD and KHR rounding
└── generated/       API types made from NestJS. Never edit by hand.
```

If the API changes a field, the web app fails to build until it is fixed. Mistakes show up before the client sees them.

### api/

```
api/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── app/
│   │   ├── app.routes.ts
│   │   ├── common/        guards, decorators, filters, interceptors
│   │   ├── model/         database entities, same area names as resources
│   │   ├── realtime/      WebSocket gateway
│   │   ├── shared/        engines used by many features
│   │   │   ├── access/          permission + branch + feature check
│   │   │   ├── approval/        limits, PIN, no self-approval
│   │   │   ├── stock-ledger/    the ONLY code that changes stock
│   │   │   ├── audit/           the log nobody can edit
│   │   │   ├── idempotency/     a double click never sells twice
│   │   │   ├── file/
│   │   │   ├── report/
│   │   │   └── telegram/
│   │   └── resources/     01-account ... 13-report, 14-webhook
│   ├── config/
│   └── database/
│       ├── migrations/
│       └── seed/          the demo company and accounts
└── test/
```

### web/

```
web/
├── public/                fonts, icons, Khmer text (kh.json)
└── src/
    ├── main.ts
    ├── styles/            Tailwind + custom.css + portal.css from the demo
    └── app/
        ├── app.component.ts
        ├── app.config.ts
        ├── app.routes.ts
        ├── core/
        │   ├── http/        one API client
        │   ├── auth/        sign in, session
        │   ├── access/      can(permission), featureOn(feature)
        │   ├── scope/       all → business → branch
        │   └── realtime/    one WebSocket connection
        ├── layout/
        │   ├── portal/      sidebar + header (owner, manager)
        │   ├── till/        full screen (POS, kitchen)
        │   └── navigation/  menu for each kind of user
        ├── shared/
        │   └── ui/          dialogs, PIN box, dropdown, dates, pager ...
        └── resources/       01-account ... 13-report
```

**Menus do not change.** The owner still sees 8 menu items, as in the demo. Folders follow the flow, and menus are only a list in `layout/navigation/`.

**No new UI library.** We rebuild the parts in `ui-components.js` as Angular standalone components (using Signals) and follow `ui_rule.md`.

### Inside one feature

```
api/.../05-purchase/02-order/        web/.../05-purchase/02-order/
├── order.module.ts                  ├── order.routes.ts
├── order.controller.ts              ├── order.api.ts
├── order.dto.ts                     ├── order-list.component.ts
├── order.service.ts                 ├── order-create.component.ts
└── order.service.spec.ts            ├── order-view.component.ts
                                     └── components/
```

---

## 5. All features, in the order the business works

```
Sign in → Set up → Products → Buy → Store → Sell → Deliver → Control → Report
   01       03        04       05     06    07-09     10      11-12     13
```

Each row is one folder in **both** `api` and `web`. "Demo pages" shows what it replaces.

### 01-account

| Folder | Demo pages | Permission |
|---|---|---|
| `01-login` | `index.html` | everyone |
| `02-till-device` (register a till, PIN sign-in) | `index.html` (till mode) | everyone / owner |
| `03-profile` | header menu | signed in |
| `04-apps` (web only) | `apps/home/*` | signed in |

### 02-home

| Folder | Demo pages | Permission |
|---|---|---|
| `01-company` (owner overview) | `admin/dashboard/*` | `dashboard.owner` |
| `02-branch` (manager overview) | `manager/dashboard/*` | `dashboard.branch` |

### 03-setup

| Folder | Demo pages | Permission |
|---|---|---|
| `01-branch` | `admin/branches/*` | `settings.manage` |
| `02-location` (business type, features) | `admin/locations/*` | `settings.manage` |
| `03-wizard` | `admin/setup/*` | `settings.manage` |
| `04-staff` | `admin/staff/*` | `staff.manage` |
| `05-role` | `admin/roles/*` | `role.manage` |
| `06-company-setting` (rules, limits) | `admin/settings/*` | `settings.manage` |
| `07-branch-setting` | `manager/settings/*` | `branch.settings` |
| `08-telegram` | `admin/telegram/*` | `telegram.manage` |

### 04-catalog

| Folder | Demo pages | Permission |
|---|---|---|
| `01-product` | `admin/products/products.html`, `admin/products/create-product.html`, `ops/catalog/*` | `product.manage` |
| `02-business-catalog` (prices per business) | `ops/catalog/*` | `product.manage`, `price.override` |
| `03-assortment` (items per branch) | `admin/products/assortment.html` | `product.manage` |
| `04-recipe` | `admin/products/edit-recipe.html` | `product.manage` |
| `05-import` | `admin/products/import-products.html` | `product.manage` |
| `06-discount` | `admin/discounts/*`, `manager/discounts/*` | `discount.manage` |

### 05-purchase

| Folder | Demo pages | Permission |
|---|---|---|
| `01-supplier` | `manager/suppliers/*` | `po.create` |
| `02-order` | `manager/purchase/*` | `po.create`, `stock.receive` |
| `03-receive` | `manager/stock/create-stock-in.html`, `admin/stock/*` | `stock.receive`, `cost.view` |
| `04-bill` | `admin/bills/*` | `bill.create`, `bill.pay` |

### 06-stock

| Folder | Demo pages | Permission |
|---|---|---|
| `01-on-hand` | `manager/stock/stock.html` | `stock.view` |
| `02-history` | `manager/stock-history/*` | `stock.view` |
| `03-adjustment` | `manager/stock/create-adjustment.html` | `stock.adjust` |
| `04-count` | `manager/stock-count/*` | `stock.count` |
| `05-transfer` | `manager/stock-transfer/*` | `stock.transfer` |
| `06-request` (branch asks) | `manager/stock-request/*` | `stock.request` |
| `07-warehouse` (warehouse answers) | `manager/warehouse/*` | `stock.request.approve`, `stock.transfer` |
| `08-label` | `manager/stock/print-labels.html` | `stock.receive`, `discount.manage` |

### 07-sale

| Folder | Demo pages | Permission |
|---|---|---|
| `01-shift` | `cashier/shift/*` | `sale.sell` |
| `02-terminal` (POS) | `cashier/terminal/*` | `sale.sell` |
| `03-receipt` | `cashier/receipts/*` | `sale.sell` |
| `04-customer-display` (web only) | `cashier/display/customer-display.html` | `sale.sell` |

### 08-restaurant

| Folder | Demo pages | Permission |
|---|---|---|
| `01-table` | `cashier/tables/*` | `table.serve` |
| `02-kitchen` (two demo pages become one) | `ops/kitchen/*`, `cashier/display/kitchen.html` | `kitchen.view` |
| `03-waste` | `manager/waste/*` | `kitchen.waste` |
| `04-daily-close` | `manager/daily-close/*` | `stock.count` |

### 09-wholesale

| Folder | Demo pages | Permission |
|---|---|---|
| `01-customer` | `manager/customers/*` | `customer.manage` |
| `02-invoice` | `manager/invoices/*` | `invoice.create`, `invoice.confirm`, `payment.receive` |

### 10-delivery

| Folder | Demo pages | Permission |
|---|---|---|
| `01-new` | `ops/delivery/new-delivery.html` | `delivery.create` |
| `02-board` | `ops/delivery/delivery.html` | `delivery.assign`, `cod.settle` |
| `03-rider` | `ops/delivery/tasks.html`, `ops/delivery/my-deliveries.html`, `ops/delivery/my-cash.html` | `delivery.deliver` |
| `04-cod` | `ops/delivery/settle-cod.html` | `cod.settle` |

### 11-control

| Folder | Demo pages | Permission |
|---|---|---|
| `01-inbox` (approve and review) | `manager/approvals/*`, `manager/reviews/*` | `sale.approve`, `review.mark` ... |
| `02-shift-review` | `manager/shifts/*` | `shift.review` |
| `03-cash` | `manager/cash/*` | `cash.manage` |
| `04-exception` | `manager/exceptions/*` | `shift.review` |
| `05-audit` | `admin/audit/*` | `audit.view` |

### 12-people

| Folder | Demo pages | Permission |
|---|---|---|
| `01-roster` | `manager/roster/*` | `roster.manage` |
| `02-payroll` (only if the client confirms) | `admin/reports/payroll.html` | `payroll.view`, `payroll.request`, `payroll.pay` |

### 13-report

| Folder | Demo pages | Permission |
|---|---|---|
| `01-sales` | `manager/reports/sales-report.html` | `report.sales` |
| `02-profit` | `admin/reports/profit-report.html` | `cost.view` |
| `03-stock-value` | `admin/reports/stock-value.html` | `cost.view` |
| `04-stock-place` | `manager/reports/stock-places.html` | `dashboard.owner`, `stock.request.approve` |
| `05-shrinkage` | `admin/reports/shrinkage.html` | `cost.view` |
| `06-daily-variance` | `admin/reports/daily-variance.html` | `cost.view` |

### Allowed differences between api and web

| Folder | Where | Why |
|---|---|---|
| `01-account/04-apps` | web only | just a menu |
| `07-sale/04-customer-display` | web only | shows data from the terminal |
| `14-webhook` (Telegram, KHQR/PayWay) | API only | other systems call it; no page |

### Not built in version 1

- `ops/online/*` and `telegram/order/*`: the online shop, later.
- `telegram/staff/*`: a mock-up. Staff get Telegram messages instead.
- `guide/*`: the demo guide. The QA person writes a UAT guide.
- `404.html` becomes an Angular route.

---

## 6. How backend and frontend connect

### Example: a waiter sends food to the kitchen

```
 1  WEB   08-restaurant/01-table/table-order.component.ts   waiter taps «send»
 2  WEB   table.api.ts            POST /api/restaurant/table/12/round
                                  + branch + one-time key (no double send)
                                            │
 3  API   shared/access           signed in? permission? this branch? feature on?
 4  API   table.controller.ts     is the input correct?
 5  API   table.service.ts        ONE database transaction:
                                     • save the round
                                     • stock-ledger: cut the ingredients
                                     • make the kitchen ticket
                                     • write the audit log
                                            │  only after it is saved
 6  API   realtime                «restaurant.kitchen.changed»
                                            │  WebSocket
 7  WEB   08-restaurant/02-kitchen/kitchen-screen.component.ts   loads the new ticket
```

If any part of step 5 fails, nothing is saved and the waiter sees a Khmer error message.

### REST or WebSocket?

| | REST | WebSocket |
|---|---|---|
| Job | read and change data | tell screens "something changed" |
| Changes data? | yes | **never** |
| If it disconnects | shows an error | reconnects, then reloads the screen |

The WebSocket message carries only an ID, never prices or cost. The screen then asks REST, which checks permission again. This keeps cost and profit safe.

### Which screens are live

| Event | Who receives it | Started by |
|---|---|---|
| `restaurant.kitchen.changed` | kitchen and bar of that branch | round sent, dish ready, dish cancelled |
| `restaurant.table.changed` | table screens of that branch | round sent, dish ready, bill paid |
| `control.inbox.changed` | people who can approve | new request |
| `sale.approval.changed` | the till that asked | approved or rejected |
| `sale.payment.changed` | the till waiting for money | KHQR confirmed |
| `sale.cart.changed` | customer display of that till | cart changed |
| `delivery.task.changed` | riders of that branch | new task, or taken by another rider |
| `stock.request.changed` | the branch and the warehouse | approved, sent, received |

All other screens load normally. We do not make everything live.

---

## 7. File service: inside NestJS or separate Express?

**My recommendation: keep it inside NestJS for version 1.**

BMS has few files: product photos, supplier bills, payment and delivery proof, Excel imports. A separate service is one more thing to deploy, protect, back up and monitor, and our hours are already over the limit (section 10).

We build it so that it can be split later:

- All file code stays in `api/src/app/shared/file/`.
- The database has one `file` table. Other tables keep only the `file_id`.
- The browser always asks `/api/file/:id`, and NestJS checks permission first.
- Files go to the server disk (office server) or to S3-type storage (cloud). Avoid MinIO: [its project was closed in 2026](https://github.com/minio/minio).

**Split it when** another product needs the same file service, or uploads make the till slow.

**If you still want Express now,** add this folder beside `api/` and `web/`:

```
file/
└── src/
    ├── server.ts
    ├── routes/        upload.ts, download.ts, remove.ts
    ├── middleware/    check-token.ts, check-size-and-type.ts
    └── storage/       local.ts, s3.ts
```

Express must follow two rules: it never opens the database, and it accepts only a short-life token made by NestJS. Otherwise anyone with a link could open a supplier bill.

---

## 8. Reports

| Need | Tool |
|---|---|
| Reports on screen | Angular page + PostgreSQL query |
| PDF (invoice, purchase order, payroll ...) | **jsreport** |
| Excel export | **jsreport** |
| Till receipt | print from the browser |

**Why jsreport:** your sample already uses it, it makes both PDF and Excel, and it uses Chrome, which draws Khmer text correctly. Many other PDF tools break Khmer letters.

**Licence:** free jsreport allows [5 saved templates](https://jsreport.net/buy), and we need about 8. The vendor says there is no limit when templates are [sent with each request](https://forum.jsreport.net/post/7200). So we keep them in `report/` in Git and send them. Confirm this with the vendor; the paid licence is listed at $295 a year.

**Free alternative:** [Gotenberg](https://github.com/gotenberg/gotenberg) (PDF only) with ExcelJS for Excel.

```
report/
├── _layout/                 logo, header, Khmer font
├── 05-purchase/order/       template.html, style.css, sample.json
├── 09-wholesale/invoice/
├── 12-people/payroll/
└── 13-report/sales/
```

**Receipts:** test Khmer printing on the client's real printer early. Cheap receipt printers often cannot print Khmer as text, so it must be sent as an image.

---

## 9. How the team works together

Every feature has **two owners**, one for API and one for web, on **one Git branch** with **one pull request**.

| Step | API developer | Web developer |
|---|---|---|
| 1. Agree | Open the demo page together. Write the fields, rules and permission. | Same meeting |
| 2. Contract | Push the DTO and an endpoint that returns sample data | Run `pnpm gen:api` to get the types |
| 3. Build | Real service + tests | Angular pages using the sample data |
| 4. Join | Replace the sample data with real data | Nothing to change |
| 5. Check | Sign in with the demo role from `demo-accounts.md` and walk the flow together | Same |

After step 2, nobody waits for anybody.

**Who does what** (names from the project workbook):

| Person | Main work |
|---|---|
| Lead | `shared/` engines (access, approval, stock-ledger), payment, Telegram, deploy |
| Dev 1 | API features |
| Dev 2 | Web features |
| QA / UI | shared Angular components, Khmer text, testing |

Only the lead approves changes in `contract/` and `api/src/app/shared/`, because they affect everyone.

---

## 10. Build order and a time problem

| Weeks | Build | Finished when |
|---|---|---|
| 1 | Empty project + sign-in + one page (branches) | Sign in on Angular → NestJS → PostgreSQL → a WebSocket message returns |
| 1-3 | `01` `03` + `shared/` engines | Each role sees only its own pages and branch |
| 3-6 | `04` `05` `06` | A branch asks for stock, the warehouse sends it, stock is correct |
| 5-8 | `07` `09` `11` | A full till day: open, sell, approve, close |
| 6-9 | `08` | Table → kitchen → bill → daily close |
| 8-10 | `02` `10` `12` `13` + Telegram + backup | The owner sees everything |
| 11-19 | Client testing (UAT) | Client confirms |
| 20 | Go live | |

### The problem

The workbook says the team is 94% busy, which looks fine. But that is the average of 20 weeks:

| | Work (hours) | Team hours available | |
|---|---:|---:|---|
| **Weeks 1-10** | **1,444** | **1,000** | **44% too much** |
| Weeks 11-20 | 440 | 1,000 | 560 hours free |

The hours and team size in the workbook are still first guesses, but the gap is too big to ignore.

### My recommendation: two handovers

| | Content | Hours |
|---|---|---:|
| **Week 10** | Mart, stock, purchasing, warehouse, till, approvals, owner overview, reports | about 1,036 |
| **Week 14** | Restaurant, delivery, wholesale, live KHQR, payroll | about 408 |

This still reaches week 20, but **the client must agree in writing first**, because the contract says the testing version is ready in weeks 8-10. Ask before work starts. The other choices are adding one developer or cutting scope.

---

## 11. After you approve

1. ~~Update the documents to the final web framework.~~ Done 2026-12-11: **Angular** (briefly changed to Vue 3 the same day, then changed back).
2. Create the `api/`, `web/` and `contract/` folders.
3. Build sign-in as the first complete feature. The team copies it as the example for all others.
