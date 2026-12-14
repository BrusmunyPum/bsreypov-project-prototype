# BMS task draft for WMS (project SPC-BMS)

**Status:** draft for your review. Nothing is in WMS yet. Internal: do not send to the client.
**Made:** 12 Dec 2026, from the Google Sheet _BMS project management workbook_ (Tasks and Settings), `technical-build-plan.md` and `project-structure-plan.md`.
**Import file:** [wms-task-draft.csv](wms-task-draft.csv) (same rows, for WMS and the Google Sheet).

## How to read this

- **Detailed now:** M0, M1 and M2 (weeks 1-6): **127 tasks**, of which 7 are already done (T-001 and T-002 are _Done_ in your sheet). M3-M8 stay as the sheet's big tasks and get split about two weeks before they start.
- **Title** follows your WMS style: `Area | Screen | What`. The `Area` matches the folder names in the structure plan.
- **Size:** 1-10 hours each, so one person finishes a task in a day or two. API and screen work are separate tasks.
- **Week** is the project week from your sheet (week 1 starts 11 Dec 2026). It is a target, not a deadline.
- **Depends on** uses draft IDs (`D-012`). WMS gives its own numbers (`SPC-BMS-1` …) when the tasks are created.
- **Done when** goes into each task's description, with the 13-point Definition of Done from the build plan.

## Who does what

| Person              | Role                             | Main areas in this draft                                                                                                                                                                     | Open tasks | Hours |
| ------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------: | ----: |
| PUM Brusmuny (Lead) | Lead / architect + backend       | Architecture and shared engines (permissions, stock ledger, stock requests), DevOps, decisions, reviews and receipt tests, prototype fixes, client sign-off                                  |         34 |   143 |
| PISETH Panhavorn    | Backend                          | Hard backend: database, login and sessions, audit engine, products and prices, purchase orders and receiving, bill matching, transfers and cost, import engine                               |         28 |   146 |
| THA WInner          | Frontend + simple APIs           | Full stack: login and till screens, roles and staff (screen + API), branches (screen + API), products, purchase orders, receiving, supplier bills, adjustments, stock history                |         29 |   172 |
| PHOUNG Sovannara    | Frontend + simple APIs + testing | Full stack: shared UI parts, Khmer text, audit list (screen + API), feature switches, suppliers, import, on-hand stock, stock requests, counting (screen + API), transfers, warehouse, tests |         29 |   165 |

**How the work is split (13 Dec 2026):** each frontend developer owns a feature end to end, the screen and the simple API behind it (lists, forms, saving). Panhavorn keeps the backend that is hard to get right: login, audit engine, stock ledger, cost, matching and transfers. Brusmuny keeps the shared engines, DevOps and reviews. A frontend developer's API work is reviewed by Panhavorn or Brusmuny before it merges.

Hours per week are **a guide only**. The team does not work set hours; use this to spot weeks where one person has much more than the others.

| Week (starts) | Brusmuny | Panhavorn | Winner | Sovannara |
| ------------- | -------: | --------: | -----: | --------: |
| 1 (11 Dec)    |       22 |        14 |     22 |         4 |
| 2 (18 Dec)    |       38 |        35 |     30 |        22 |
| 3 (25 Dec)    |       30 |        25 |     33 |        40 |
| 4 (01 Jan)    |       21 |        28 |     24 |        30 |
| 5 (08 Jan)    |       23 |        26 |     37 |        34 |
| 6 (15 Jan)    |        9 |        18 |     26 |        35 |

## Totals per sheet task

| Sheet task                                                              | Sheet hours | Draft tasks | Draft hours |
| ----------------------------------------------------------------------- | ----------: | ----------: | ----------: |
| M0 Prototype clean-up and sign-off (new)                                |           – |           8 |          14 |
| T-001 Repository, monorepo layout, lint and commit rules _(Done)_       |           8 |           6 |          12 |
| T-002 CI pipeline: build, lint, tests on every push _(Done)_            |          12 |           3 |          10 |
| T-003 PostgreSQL schema baseline and migration tooling                  |          24 |           6 |          24 |
| T-004 Login, PIN login, sessions, lockout, deactivate = logout          |          32 |          10 |          44 |
| T-005 Roles and permissions engine (server-side, branch scope)          |          48 |          11 |          54 |
| T-006 Audit log: append-only, who/what/when/before-after/approver       |          24 |           5 |          24 |
| T-007 Company, business, branch, warehouse structure                    |          24 |           7 |          42 |
| T-008 Angular app shell, routing, layout ported from demo               |          40 |           9 |          46 |
| T-009 Khmer UI strings and Khmer/English switch                         |          20 |           5 |          20 |
| T-010 Dev + staging environments, secrets store, HTTPS                  |          24 |           5 |          23 |
| T-011 Excel import templates + import tool (products, staff, stock)     |          32 |           5 |          30 |
| T-012 Products, units, packs, barcodes, prices                          |          32 |           7 |          40 |
| T-013 Stock ledger: movements, on-hand, weighted average cost           |          48 |           6 |          42 |
| T-014 Suppliers and purchase orders with agreed unit price (A6)         |          32 |           5 |          32 |
| T-015 Goods receipt including partial receipt                           |          24 |           3 |          20 |
| T-016 Supplier invoices: quantity/price match, owner approves payment   |          32 |           5 |          34 |
| T-017 Stock requests: request, approve, pick, send, receive (A9-A11)    |          56 |           8 |          48 |
| T-018 Transfers with sender cost and variance reasons (A7-A8)           |          32 |           5 |          32 |
| T-019 Stock count, variance report, waste and adjustments with approval |          32 |           5 |          32 |
| T-020 Central warehouse screens (approve, pick list, send)              |          28 |           3 |          22 |
| **Total**                                                               |     **604** |     **127** |     **645** |

## M0 · Prototype clean-up and sign-off (week 1)

### Fix the prototype and get it signed

| ID    | Title                                                                                   | Type        | Tags      | Priority | Owner     |  Wk |   h | Depends on   | Done when                                                                          |
| ----- | --------------------------------------------------------------------------------------- | ----------- | --------- | -------- | --------- | --: | --: | ------------ | ---------------------------------------------------------------------------------- |
| D-001 | Prototype \| Login \| ROLE_NAME_EN crash on every page                                  | Bug         | Prototype | Urgent   | Brusmuny  |   1 |   1 |              | Working copy opens with no console error; all 12 demo accounts sign in             |
| D-002 | Prototype \| Scripts \| STOCK_MOVE_TYPE, THIS_DEVICE_KEY, SESSION not defined           | Bug         | Prototype | Urgent   | Brusmuny  |   1 |   2 | D-001        | No ReferenceError on any of the 103 pages                                          |
| D-003 | Prototype \| Invoices \| Cashier sidebar shows branch manager title                     | Bug         | Prototype | Medium   | Sovannara |   1 |   1 |              | Cashier sees «អ្នកគិតលុយ» on every page                                            |
| D-004 | Prototype \| Customers \| Cashier sees all customer debts and credit limits             | Improvement | Prototype | Medium   | Brusmuny  |   1 |   2 |              | Cashier can take a payment for one customer without the full debt list             |
| D-005 | Prototype \| Roles \| Label demo roles as examples the owner can edit                   | Improvement | Prototype | Medium   | Sovannara |   1 |   1 |              | Login and demo-accounts page say: example roles, owner can turn on, edit or remove |
| D-006 | Prototype \| Brand \| One product name on every page                                    | Improvement | Prototype | Low      | Sovannara |   1 |   2 |              | Only one name (BMS / SP Group Business, as decided) appears                        |
| D-007 | Client \| Sign-off \| One final version of price, payments and warranty                 | Task        | Client    | Urgent   | Brusmuny  |   1 |   2 |              | Client signs one document; the other two are marked replaced                       |
| D-008 | Client \| Sign-off \| Client approves prototype as scope (roles, online later, payroll) | Task        | Client    | Urgent   | Brusmuny  |   1 |   3 | D-005, D-007 | Written approval: 6 default roles + templates, what is later, payroll in or out    |

## M1 · Foundation (weeks 1-5)

### T-001 · Repository, monorepo layout, lint and commit rules (Done in the sheet)

| ID    | Title                                                                        | Type    | Tags     | Priority | Owner     |  Wk |   h | Depends on | Done when                                                                 |
| ----- | ---------------------------------------------------------------------------- | ------- | -------- | -------- | --------- | --: | --: | ---------- | ------------------------------------------------------------------------- |
| D-009 | Decision \| Stack \| ORM, migrations and validator                           | Task    | Decision | High     | Brusmuny  |   1 |   1 |            | Choice written in TechStack sheet (plan suggests TypeORM)                 |
| D-010 | Decision \| Auth \| Session design: access + refresh token or server session | Task    | Decision | High     | Brusmuny  |   1 |   2 |            | Choice written, with expiry times                                         |
| D-011 | Decision \| Repo \| Git host, CI provider, folder layout by flow             | Task    | Decision | High     | Brusmuny  |   1 |   1 |            | Choice written in Decisions sheet                                         |
| D-012 | Foundation \| Repo \| pnpm workspace with api, web, contract, report, deploy | Feature | DevOps   | High     | Brusmuny  |   1 |   3 | D-011      | pnpm install and pnpm dev start api and web                               |
| D-013 | Foundation \| Repo \| Lint, format and commit-message rules                  | Feature | DevOps   | High     | Brusmuny  |   1 |   2 | D-012      | Lint runs on commit; commit format type: summary; no AI attribution lines |
| D-014 | Foundation \| Repo \| Script: api and web resources folders must match       | Feature | DevOps   | Medium   | Panhavorn |   1 |   3 | D-012      | Push fails when a folder exists on one side only (except allowed list)    |

### T-002 · CI pipeline: build, lint, tests on every push (Done in the sheet)

| ID    | Title                                                                                | Type    | Tags   | Priority | Owner     |  Wk |   h | Depends on   | Done when                                                     |
| ----- | ------------------------------------------------------------------------------------ | ------- | ------ | -------- | --------- | --: | --: | ------------ | ------------------------------------------------------------- |
| D-015 | CI \| Pipeline \| Install, lint, type-check and build on every push                  | Feature | DevOps | High     | Panhavorn |   1 |   4 | D-012        | Red X on a broken push                                        |
| D-016 | CI \| Pipeline \| Unit tests with a test PostgreSQL                                  | Feature | DevOps | High     | Panhavorn |   2 |   4 | D-015, D-018 | Tests run against a fresh database in CI                      |
| D-017 | CI \| Review \| Pull-request template with Definition of Done; block merge on red CI | Feature | DevOps | Medium   | Brusmuny  |   2 |   2 | D-015        | PR shows the 13 DoD checks; merge button locked when CI fails |

### T-003 · PostgreSQL schema baseline and migration tooling

| ID    | Title                                                                       | Type    | Tags     | Priority | Owner     |  Wk |   h | Depends on   | Done when                                                    |
| ----- | --------------------------------------------------------------------------- | ------- | -------- | -------- | --------- | --: | --: | ------------ | ------------------------------------------------------------ |
| D-018 | DB \| Migrations \| Migration tool setup and first migration                | Feature | API      | High     | Panhavorn |   1 |   4 | D-009, D-012 | migrate up / down work locally and in CI                     |
| D-019 | DB \| Base \| Base entity: id, company/branch id, created and updated by/at | Feature | API      | High     | Panhavorn |   1 |   4 | D-018        | All new tables extend it                                     |
| D-020 | Contract \| Money \| USD and KHR rounding with exact decimals               | Feature | Contract | High     | Brusmuny  |   2 |   4 | D-012        | Unit tests: 4,100៛ rate, change in USD + KHR, no float       |
| D-021 | Contract \| Enums \| Status lists shared by api and web                     | Feature | Contract | Medium   | Sovannara |   2 |   3 | D-012        | Order, payment, request, transfer statuses in contract/enums |
| D-022 | DB \| Seed \| Demo company, branches and 12 demo accounts                   | Feature | API      | High     | Panhavorn |   2 |   6 | D-019        | One command loads the demo company; same data as prototype   |
| D-023 | Contract \| Types \| Generate API types for web (pnpm gen:api)              | Feature | Contract | High     | Brusmuny  |   2 |   3 | D-012        | Web build fails when an API field changes                    |

### T-004 · Login, PIN login, sessions, lockout, deactivate = logout

| ID    | Title                                                                     | Type    | Tags | Priority | Owner     |  Wk |   h | Depends on          | Done when                                                     |
| ----- | ------------------------------------------------------------------------- | ------- | ---- | -------- | --------- | --: | --: | ------------------- | ------------------------------------------------------------- |
| D-024 | Account \| Login \| Password sign-in API (argon2 hash)                    | Feature | API  | High     | Panhavorn |   1 |   6 | D-019, D-010        | Right password signs in; wrong one returns Khmer error key    |
| D-025 | Account \| Login \| Lock account after 5 wrong passwords; owner unlocks   | Feature | API  | High     | Panhavorn |   2 |   4 | D-024               | 6th try refused even with right password; unlock writes audit |
| D-026 | Account \| Session \| Access and refresh tokens, expiry, sign out         | Feature | API  | High     | Panhavorn |   2 |   5 | D-024               | Expired token refused; sign out ends the session              |
| D-027 | Account \| Session \| Deactivated user is signed out everywhere           | Feature | API  | High     | Panhavorn |   2 |   2 | D-026               | Deactivate → next request of that user fails                  |
| D-028 | Account \| Till \| Register a till device (owner)                         | Feature | API  | High     | Winner    |   2 |   4 | D-026               | Only registered tills may use PIN sign-in                     |
| D-029 | Account \| Till \| PIN sign-in: pick your name, then PIN                  | Feature | API  | High     | Panhavorn |   3 |   5 | D-028               | Two staff with the same PIN stay two different people         |
| D-030 | Account \| Login \| Login page (port index.html)                          | Feature | Web  | High     | Winner    |   1 |   5 | D-058, D-061        | Same look as demo; Khmer errors; lock message                 |
| D-031 | Account \| Till \| Till sign-in screen: staff list + PIN pad              | Feature | Web  | High     | Winner    |   3 |   5 | D-029, D-059, D-063 | Works with keyboard and touch at 1366x768                     |
| D-032 | Account \| Profile \| Header menu: profile, change password/PIN, sign out | Feature | Web  | Medium   | Winner    |   2 |   4 | D-030               | Change PIN asks the old PIN                                   |
| D-033 | Core \| Auth \| Route guard, token refresh, back to login when expired    | Feature | Web  | High     | Winner    |   2 |   4 | D-030, D-026        | No page opens without sign-in                                 |

### T-005 · Roles and permissions engine (server-side, branch scope)

| ID    | Title                                                                              | Type    | Tags     | Priority | Owner     |  Wk |   h | Depends on   | Done when                                                                                                                       |
| ----- | ---------------------------------------------------------------------------------- | ------- | -------- | -------- | --------- | --: | --: | ------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| D-034 | Contract \| Permissions \| permissions.ts from prototype PAGE_PERMS                | Feature | Contract | High     | Brusmuny  |   1 |   4 | D-012        | Every permission in the demo listed once, with Khmer name                                                                       |
| D-035 | Contract \| Features \| features.ts: till, tables, kitchen, delivery …             | Feature | Contract | High     | Brusmuny  |   1 |   2 | D-034        | Same feature switches as demo locations page                                                                                    |
| D-036 | Access \| Engine \| Permission guard on every endpoint                             | Feature | API      | High     | Brusmuny  |   2 |   6 | D-034, D-026 | Endpoint without a guard fails a test                                                                                           |
| D-037 | Access \| Engine \| Branch scope: person sees only their branches                  | Feature | API      | High     | Brusmuny  |   2 |   8 | D-036, D-050 | Branch A user gets 403 for branch B data                                                                                        |
| D-038 | Access \| Engine \| Feature switch check per branch                                | Feature | API      | Medium   | Brusmuny  |   2 |   3 | D-037        | Tables off → table endpoints refuse                                                                                             |
| D-039 | Access \| Roles \| Seed 6 default roles + 5 optional templates                     | Feature | API      | High     | Panhavorn |   2 |   4 | D-034, D-019 | Owner, Manager, Cashier, Kitchen, Warehouse, Accountant on; Area manager, Warehouse staff, Purchaser, Sales, Rider as templates |
| D-040 | Access \| Roles \| Safety rules: owner-only powers, always one owner, no self-edit | Feature | API      | High     | Brusmuny  |   3 |   4 | D-039        | Tests: cannot give bill.pay, remove last owner or edit own role                                                                 |
| D-041 | Access \| Roles \| Role API: list, create, copy, edit, reset to default            | Feature | API      | High     | Winner    |   3 |   6 | D-040        | Every change writes audit                                                                                                       |
| D-042 | Setup \| Role \| Role editor screen (port admin/roles)                             | Feature | Web      | High     | Winner    |   3 |   8 | D-041, D-063 | Owner turns a template on, copies and edits a role                                                                              |
| D-043 | Core \| Access \| can() and featureOn() in Angular; menus hide what you cannot use | Feature | Web      | High     | Winner    |   2 |   3 | D-034        | Cashier menu shows only cashier pages                                                                                           |
| D-044 | Test \| Access \| Role x endpoint permission table test                            | Task    | QA       | High     | Brusmuny  |   3 |   6 | D-037        | Runs in CI for every endpoint                                                                                                   |

### T-006 · Audit log: append-only, who/what/when/before-after/approver

| ID    | Title                                                                          | Type    | Tags | Priority | Owner     |  Wk |   h | Depends on   | Done when                          |
| ----- | ------------------------------------------------------------------------------ | ------- | ---- | -------- | --------- | --: | --: | ------------ | ---------------------------------- |
| D-045 | Audit \| Engine \| audit_log table the app cannot update or delete             | Feature | API  | High     | Panhavorn |   2 |   4 | D-019        | DB user has INSERT and SELECT only |
| D-046 | Audit \| Engine \| audit.write(): who, what, when, before/after, approver      | Feature | API  | High     | Panhavorn |   2 |   5 | D-045        | One call from any module           |
| D-047 | Audit \| Events \| Log sign-in, failed sign-in, unlock, role and staff changes | Feature | API  | High     | Panhavorn |   3 |   4 | D-046, D-025 | Each event visible in audit list   |
| D-048 | Control \| Audit \| Audit list API: filter, paging (audit.view)                | Feature | API  | Medium   | Sovannara |   3 |   5 | D-046        | Cashier gets 403                   |
| D-049 | Control \| Audit \| Audit log screen (port admin/audit)                        | Feature | Web  | Medium   | Sovannara |   3 |   6 | D-048, D-063 | Same filters as demo               |

### T-007 · Company, business, branch, warehouse structure

| ID    | Title                                                                  | Type    | Tags     | Priority | Owner     |  Wk |   h | Depends on   | Done when                                       |
| ----- | ---------------------------------------------------------------------- | ------- | -------- | -------- | --------- | --: | --: | ------------ | ----------------------------------------------- |
| D-050 | Setup \| Branch \| Company, business, branch, warehouse, till tables   | Feature | API      | High     | Panhavorn |   2 |   5 | D-019        | Migration up/down; seed fills them              |
| D-051 | Setup \| Branch \| Branch API: list, create, edit, deactivate          | Feature | API      | High     | Winner    |   2 |   5 | D-050, D-036 | First full slice: Angular → NestJS → PostgreSQL |
| D-052 | Setup \| Branch \| Branch list and form screen                         | Feature | Web      | High     | Winner    |   2 |   6 | D-051, D-058 | Same look as admin/branches                     |
| D-053 | Setup \| Location \| Business type and feature switches (API + screen) | Feature | API, Web | Medium   | Sovannara |   3 |   8 | D-051, D-035 | Owner turns tables on for one branch only       |
| D-054 | Setup \| Staff \| Staff API: role, branches, limits per person         | Feature | API      | High     | Winner    |   3 |   6 | D-041, D-051 | Limits: max discount, refund, adjust            |
| D-055 | Setup \| Staff \| Staff list and form screen (port admin/staff)        | Feature | Web      | High     | Winner    |   3 |   8 | D-054, D-063 | Owner adds a cashier to one branch              |
| D-056 | Core \| Scope \| Header picker: all → business → branch                | Feature | Web      | Medium   | Sovannara |   3 |   4 | D-051, D-058 | Pages reload for the chosen branch              |

### T-008 · Angular app shell, routing, layout ported from demo

| ID    | Title                                                                        | Type    | Tags | Priority | Owner     |  Wk |   h | Depends on          | Done when                                              |
| ----- | ---------------------------------------------------------------------------- | ------- | ---- | -------- | --------- | --: | --: | ------------------- | ------------------------------------------------------ |
| D-057 | Web \| Style \| Tailwind build with demo tokens, Kantumruy Pro, dark mode    | Feature | Web  | High     | Winner    |   1 |   6 | D-012               | No CDN; same colours as demo                           |
| D-058 | Web \| Layout \| Portal layout: sidebar + header                             | Feature | Web  | High     | Winner    |   1 |   6 | D-057               | Matches demo portal at 1366x768                        |
| D-059 | Web \| Layout \| Till layout: full screen for POS and kitchen                | Feature | Web  | High     | Sovannara |   2 |   3 | D-057               | No sidebar; large touch targets                        |
| D-060 | Web \| Navigation \| Menu lists for each kind of user                        | Feature | Web  | Medium   | Winner    |   2 |   4 | D-058, D-043        | Owner sees 8 menu items like demo                      |
| D-061 | Web \| Http \| One API client: token, branch, Khmer error keys, one-time key | Feature | Web  | High     | Winner    |   1 |   5 | D-012               | All screens use it; no direct fetch                    |
| D-062 | Web \| UI \| Port buttons, inputs, dropdown, date picker                     | Feature | Web  | High     | Sovannara |   2 |   8 | D-057               | Same as ui-components.js; one demo page shows them all |
| D-063 | Web \| UI \| Port table, pager, tabs, dialog, toast, PIN box                 | Feature | Web  | High     | Sovannara |   3 |   8 | D-062               | Keyboard shortcuts as ui_rule.md                       |
| D-064 | Web \| Realtime \| One WebSocket connection; reconnect then reload           | Feature | Web  | Medium   | Brusmuny  |   3 |   4 | D-061               | Lost connection shows a banner and recovers            |
| D-065 | Milestone \| Check \| Sign in → branch page → live message end to end        | Task    | QA   | High     | Brusmuny  |   3 |   2 | D-052, D-064, D-073 | Recorded walk-through on staging                       |

### T-009 · Khmer UI strings and Khmer/English switch

| ID    | Title                                                               | Type    | Tags | Priority | Owner     |  Wk |   h | Depends on   | Done when                              |
| ----- | ------------------------------------------------------------------- | ------- | ---- | -------- | --------- | --: | --: | ------------ | -------------------------------------- |
| D-066 | Web \| i18n \| Khmer text files and translate setup (Khmer default) | Feature | Web  | Medium   | Sovannara |   2 |   4 | D-057        | No Khmer text hard-coded in components |
| D-067 | Web \| i18n \| Move shared strings from prototype i18n.js           | Feature | Web  | Medium   | Sovannara |   3 |   6 | D-066        | Menus, buttons, errors from kh.json    |
| D-068 | Web \| i18n \| Khmer / English switch in profile                    | Feature | Web  | Low      | Sovannara |   4 |   3 | D-067, D-032 | Choice kept after sign out             |
| D-069 | Web \| Format \| Money (USD / KHR) and Khmer date pipes             | Feature | Web  | High     | Sovannara |   2 |   4 | D-020        | Same rounding as contract/money.ts     |
| D-070 | QA \| i18n \| Khmer text check at till size                         | Task    | QA   | Medium   | Sovannara |   4 |   3 | D-067        | No cut text at 1366x768                |

### T-010 · Dev + staging environments, secrets store, HTTPS

| ID    | Title                                                                      | Type    | Tags   | Priority | Owner    |  Wk |   h | Depends on   | Done when                                  |
| ----- | -------------------------------------------------------------------------- | ------- | ------ | -------- | -------- | --: | --: | ------------ | ------------------------------------------ |
| D-071 | DevOps \| Local \| Docker compose: app + PostgreSQL                        | Feature | DevOps | High     | Brusmuny |   1 |   3 | D-012        | New developer runs the app in one command  |
| D-072 | DevOps \| Staging \| Staging server, HTTPS, reverse proxy                  | Feature | DevOps | High     | Brusmuny |   2 |   8 | D-071        | https://staging… opens the login page      |
| D-073 | DevOps \| Staging \| Auto-deploy main to staging                           | Feature | DevOps | High     | Brusmuny |   3 |   6 | D-072, D-015 | Merge to main → staging updated in minutes |
| D-074 | DevOps \| Secrets \| Secrets in environment; staging and production differ | Feature | DevOps | High     | Brusmuny |   2 |   3 | D-072        | No secret in Git                           |
| D-075 | DevOps \| Network \| Database not reachable from internet; firewall        | Feature | DevOps | High     | Brusmuny |   2 |   3 | D-072        | Port 5432 closed from outside              |

### T-011 · Excel import templates + import tool (products, staff, stock)

| ID    | Title                                                                             | Type    | Tags | Priority | Owner     |  Wk |   h | Depends on          | Done when                                          |
| ----- | --------------------------------------------------------------------------------- | ------- | ---- | -------- | --------- | --: | --: | ------------------- | -------------------------------------------------- |
| D-076 | Data \| Import \| Excel templates: products, staff, opening stock (Khmer headers) | Feature | Data | Medium   | Sovannara |   3 |   3 |                     | Templates downloadable from import page            |
| D-077 | Data \| Import \| Import engine: check every row, show errors, all or nothing     | Feature | API  | Medium   | Panhavorn |   4 |   8 | D-019               | Bad row → nothing saved, row number + reason shown |
| D-078 | Data \| Import \| Product import                                                  | Feature | API  | Medium   | Sovannara |   4 |   5 | D-077, D-082        | 500 products import in one go                      |
| D-079 | Data \| Import \| Staff and opening stock import                                  | Feature | API  | Medium   | Panhavorn |   5 |   6 | D-077, D-089, D-054 | Opening stock goes through the stock ledger        |
| D-080 | Data \| Import \| Import screen with preview and error list                       | Feature | Web  | Medium   | Sovannara |   5 |   8 | D-077, D-063        | Same look as admin/products/import-products        |

## M2 · Products, stock, purchasing, warehouse (weeks 3-6)

### T-012 · Products, units, packs, barcodes, prices

| ID    | Title                                                                            | Type    | Tags     | Priority | Owner     |  Wk |   h | Depends on   | Done when                                       |
| ----- | -------------------------------------------------------------------------------- | ------- | -------- | -------- | --------- | --: | --: | ------------ | ----------------------------------------------- |
| D-081 | Catalog \| Product \| Product, unit, pack, barcode, price tables                 | Feature | API      | High     | Panhavorn |   3 |   5 | D-050        | Migration up/down; seed has demo products       |
| D-082 | Catalog \| Product \| Product API: search, barcode lookup, create, edit, archive | Feature | API      | High     | Panhavorn |   3 |   6 | D-081        | Barcode lookup under 100 ms with 5,000 products |
| D-083 | Catalog \| Price \| Price per business; override needs price.override            | Feature | API      | High     | Panhavorn |   4 |   5 | D-082        | Mart and restaurant prices differ               |
| D-084 | Catalog \| Product \| Hide cost without cost.view (API and screen)               | Feature | API, Web | High     | Winner    |   4 |   2 | D-082        | Cashier response has no cost field              |
| D-085 | Catalog \| Product \| Product list screen                                        | Feature | Web      | High     | Winner    |   4 |   6 | D-082, D-063 | Search, filter, barcode scan                    |
| D-086 | Catalog \| Product \| Create / edit product screen with units and packs          | Feature | Web      | High     | Winner    |   4 |   8 | D-082        | Box of 24 sells as 1 or 24                      |
| D-087 | Catalog \| Assortment \| Items per branch: max stock, buy direct                 | Feature | API, Web | Medium   | Winner    |   4 |   8 | D-082        | Branch sees only its items                      |

### T-013 · Stock ledger: movements, on-hand, weighted average cost

| ID    | Title                                                                | Type    | Tags     | Priority | Owner     |  Wk |   h | Depends on | Done when                                     |
| ----- | -------------------------------------------------------------------- | ------- | -------- | -------- | --------- | --: | --: | ---------- | --------------------------------------------- |
| D-088 | Stock \| Ledger \| stock_movement table, append-only, movement types | Feature | API      | High     | Panhavorn |   3 |   5 | D-019      | No UPDATE / DELETE on movements               |
| D-089 | Stock \| Ledger \| Ledger service: the only code that changes stock  | Feature | API      | High     | Brusmuny  |   3 |   8 | D-088      | One transaction per document; tests           |
| D-090 | Stock \| Ledger \| Weighted average cost per branch on each receipt  | Feature | API      | High     | Brusmuny  |   4 |   6 | D-089      | Unit tests match the A7 examples              |
| D-091 | Stock \| Ledger \| On-hand balance per branch                        | Feature | API      | High     | Panhavorn |   4 |   5 | D-089      | Balance = sum of movements, checked by a test |
| D-092 | Stock \| On-hand \| On-hand API and screen (port stock.html)         | Feature | API, Web | High     | Sovannara |   4 |  10 | D-091      | Low-stock filter; cost only with cost.view    |
| D-093 | Stock \| History \| Stock history API and screen                     | Feature | API, Web | Medium   | Winner    |   5 |   8 | D-091      | Every movement links to its document          |

### T-014 · Suppliers and purchase orders with agreed unit price (A6)

| ID    | Title                                                         | Type    | Tags     | Priority | Owner     |  Wk |   h | Depends on   | Done when                        |
| ----- | ------------------------------------------------------------- | ------- | -------- | -------- | --------- | --: | --: | ------------ | -------------------------------- |
| D-094 | Purchase \| Supplier \| Supplier API and screen               | Feature | API, Web | High     | Sovannara |   4 |   9 | D-050        | Same fields as manager/suppliers |
| D-095 | Purchase \| Order \| PO tables with agreed unit price (A6)    | Feature | API      | High     | Panhavorn |   4 |   4 | D-082, D-094 | Price saved per line             |
| D-096 | Purchase \| Order \| PO API: create, edit draft, send, cancel | Feature | API      | High     | Panhavorn |   4 |   6 | D-095        | Sent PO cannot be edited         |
| D-097 | Purchase \| Order \| PO list and create screen                | Feature | Web      | High     | Winner    |   5 |   8 | D-096        | Same look as manager/purchase    |
| D-098 | Purchase \| Order \| PO as PDF in Khmer (jsreport)            | Feature | API      | Medium   | Brusmuny  |   5 |   5 | D-096        | Khmer letters correct in the PDF |

### T-015 · Goods receipt including partial receipt

| ID    | Title                                                         | Type    | Tags | Priority | Owner     |  Wk |   h | Depends on   | Done when                                            |
| ----- | ------------------------------------------------------------- | ------- | ---- | -------- | --------- | --: | --: | ------------ | ---------------------------------------------------- |
| D-099 | Purchase \| Receive \| Goods receipt API with partial receipt | Feature | API  | High     | Panhavorn |   5 |   8 | D-096, D-090 | Receipt writes stock and new cost in one transaction |
| D-100 | Purchase \| Receive \| Receive screen (port create-stock-in)  | Feature | Web  | High     | Winner    |   5 |   8 | D-099        | Shows ordered vs received                            |
| D-101 | Test \| Receive \| Partial receipt and cost tests             | Task    | QA   | High     | Brusmuny  |   5 |   4 | D-099        | Two partial receipts = one full order                |

### T-016 · Supplier invoices: quantity/price match, owner approves payment

| ID    | Title                                                                           | Type    | Tags | Priority | Owner     |  Wk |   h | Depends on   | Done when                                                       |
| ----- | ------------------------------------------------------------------------------- | ------- | ---- | -------- | --------- | --: | --: | ------------ | --------------------------------------------------------------- |
| D-102 | Shared \| File \| Upload and download with permission check                     | Feature | API  | High     | Brusmuny  |   4 |   6 | D-037        | /api/file/:id refuses without permission; size and type checked |
| D-103 | Purchase \| Bill \| Supplier bill with photo                                    | Feature | API  | High     | Winner    |   5 |   5 | D-102, D-099 | Bill links to PO and receipt                                    |
| D-104 | Purchase \| Bill \| Match bill to PO and receipt: quantity and price flags (A6) | Feature | API  | High     | Panhavorn |   6 |   8 | D-103        | Different price → flag shown                                    |
| D-105 | Purchase \| Bill \| Owner approves and marks paid (bill.pay)                    | Feature | API  | High     | Panhavorn |   6 |   5 | D-104        | Only owner can pay; audit written                               |
| D-106 | Purchase \| Bill \| Bill list and detail screen with flags                      | Feature | Web  | High     | Winner    |   6 |  10 | D-104        | Same look as admin/bills                                        |

### T-017 · Stock requests: request, approve, pick, send, receive (A9-A11)

| ID    | Title                                                                    | Type    | Tags | Priority | Owner     |  Wk |   h | Depends on   | Done when                             |
| ----- | ------------------------------------------------------------------------ | ------- | ---- | -------- | --------- | --: | --: | ------------ | ------------------------------------- |
| D-107 | Stock \| Request \| Request tables and statuses                          | Feature | API  | High     | Brusmuny  |   4 |   4 | D-089        | Statuses in contract/enums            |
| D-108 | Stock \| Request \| Branch creates a request                             | Feature | API  | High     | Brusmuny  |   4 |   5 | D-107, D-087 | Suggests quantity up to max stock     |
| D-109 | Stock \| Request \| Warehouse approves, changes quantity or rejects (A9) | Feature | API  | High     | Brusmuny  |   5 |   6 | D-108        | Reason required when quantity changes |
| D-110 | Stock \| Request \| Pick, pack and send (A10)                            | Feature | API  | High     | Brusmuny  |   5 |   8 | D-109        | Send creates a transfer               |
| D-111 | Stock \| Request \| Branch receives and records short items (A11)        | Feature | API  | High     | Brusmuny  |   6 |   6 | D-110, D-116 | Short items go to variance            |
| D-112 | Stock \| Request \| Live update stock.request.changed                    | Feature | API  | Medium   | Brusmuny  |   6 |   3 | D-109, D-064 | Branch screen updates without refresh |
| D-113 | Stock \| Request \| Branch request screens: list, create, receive        | Feature | Web  | High     | Sovannara |   5 |  10 | D-108        | Same look as manager/stock-request    |
| D-114 | Test \| Request \| Full flow: request → approve → send → receive         | Task    | QA   | High     | Sovannara |   6 |   6 | D-111        | Stock and cost correct at both ends   |

### T-018 · Transfers with sender cost and variance reasons (A7-A8)

| ID    | Title                                                              | Type    | Tags | Priority | Owner     |  Wk |   h | Depends on   | Done when                           |
| ----- | ------------------------------------------------------------------ | ------- | ---- | -------- | --------- | --: | --: | ------------ | ----------------------------------- |
| D-115 | Stock \| Transfer \| Transfer tables with sender cost              | Feature | API  | High     | Panhavorn |   5 |   4 | D-089        | Cost travels with the stock         |
| D-116 | Stock \| Transfer \| Send and receive with variance reason (A7-A8) | Feature | API  | High     | Panhavorn |   5 |   8 | D-115        | Difference needs a reason           |
| D-117 | Stock \| Transfer \| Variance above limit needs approval           | Feature | API  | High     | Panhavorn |   6 |   5 | D-116, D-054 | Uses role limit from staff settings |
| D-118 | Stock \| Transfer \| Transfer screens (port stock-transfer)        | Feature | Web  | High     | Sovannara |   6 |  10 | D-116        | Same look as demo                   |
| D-119 | Test \| Transfer \| Cost and variance tests                        | Task    | QA   | High     | Sovannara |   6 |   5 | D-116        | Matches A7-A8 examples              |

### T-019 · Stock count, variance report, waste and adjustments with approval

| ID    | Title                                                                  | Type    | Tags     | Priority | Owner     |  Wk |   h | Depends on   | Done when                                 |
| ----- | ---------------------------------------------------------------------- | ------- | -------- | -------- | --------- | --: | --: | ------------ | ----------------------------------------- |
| D-120 | Stock \| Count \| Count API: start, enter, empty = not counted, finish | Feature | API      | Medium   | Sovannara |   5 |   8 | D-091        | Not counted stays empty, not zero (A5)    |
| D-121 | Stock \| Count \| Count screen for tablet                              | Feature | Web      | Medium   | Winner    |   5 |   8 | D-120        | Works on tablet; barcode scan             |
| D-122 | Stock \| Adjustment \| Adjustment API; above role limit needs approval | Feature | API      | Medium   | Winner    |   6 |   5 | D-091, D-054 | Reason required; audit written            |
| D-123 | Stock \| Adjustment \| Adjustment screen                               | Feature | Web      | Medium   | Winner    |   6 |   5 | D-122        | Same look as create-adjustment            |
| D-124 | Stock \| Waste \| Waste API and screen                                 | Feature | API, Web | Medium   | Winner    |   6 |   6 | D-091        | Waste lowers stock and shows in shrinkage |

### T-020 · Central warehouse screens (approve, pick list, send)

| ID    | Title                                           | Type    | Tags | Priority | Owner     |  Wk |   h | Depends on | Done when                                 |
| ----- | ----------------------------------------------- | ------- | ---- | -------- | --------- | --: | --: | ---------- | ----------------------------------------- |
| D-125 | Warehouse \| Inbox \| Incoming requests screen  | Feature | Web  | Medium   | Sovannara |   5 |   8 | D-109      | Approve / change / reject from one screen |
| D-126 | Warehouse \| Pick \| Pick list screen and print | Feature | Web  | Medium   | Sovannara |   6 |   8 | D-110      | Printed list grouped by shelf             |
| D-127 | Warehouse \| Send \| Send screen                | Feature | Web  | Medium   | Sovannara |   6 |   6 | D-110      | Shows what was packed vs approved         |

## M3-M8: split later

These stay as one task each for now. About two weeks before each starts, we split it the same way. Splitting now would mean guessing details that the M1-M2 work will change.

| Milestone                                                     | Sheet tasks    |
| ------------------------------------------------------------- | -------------- |
| M3 · POS, approvals, payments (weeks 5-9)                     | T-021 to T-028 |
| M4 · Restaurant and kitchen (weeks 6-9)                       | T-029 to T-036 |
| M5 · Delivery, owner, reports, Telegram, backups (weeks 8-10) | T-037 to T-043 |
| M6 · Testing version (weeks 9-10)                             | T-044 to T-048 |
| M7 · Client testing (weeks 11-19)                             | T-049 to T-057 |
| M8 · Go-live (week 20)                                        | T-058 to T-062 |

## Things I noticed

1. **Discounts** (`04-catalog/06-discount`) are in the structure plan but have no sheet task. They likely belong in M3 with approvals.
2. **Branch items** (D-087), **PO as PDF** (D-098) and the **staff screen** (D-054, D-055) had no sheet task of their own; I put them under T-012, T-014 and T-007.
3. **Panhavorn is the only backend developer.** Even with the `API, Web` tasks moved to frontend, that list has the most API work. If Panhavorn is away, API work waits. Brusmuny is the backup for API work.
4. **In the sheet, T-001 and T-002 say _Done_ but show 0% done.** Set % done to 100% so the dashboard counts them.
5. **Sheet dates:** the start date is 11 Dec 2026 (a Friday), but the sheet treats it as a Monday, so the "Due date (Fri)" column shows Tuesdays (15 Dec, 22 Dec …). Either set the start to Monday 14 Dec, or rename the column.

## Using WMS and the Google Sheet together

- **WMS = the small tasks** (this draft). Developers pick them up, comment and move them to done there.
- **Google Sheet = the big picture.** Keep the 62 sheet tasks; each WMS task carries its sheet task (T-0xx) as a tag, so you can see how many small tasks of T-013 are finished.
- Add the WMS task key to the sheet task's Notes column, so each row links to its tasks in WMS.

## After you approve

1. You connect WMS to Claude (key from an assistant account, SPC-BMS project only).
2. I read WMS's types, priorities and members, then create M0 + M1 first and show you the list. M2 after you check it.
