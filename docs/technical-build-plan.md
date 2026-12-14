# Technical build plan (prototype to real system)

For the developers who turn the clickable prototype in `demo/` into the real system. Internal: do not send to the client.
Companion files: `sp-doc/BMS - Project Management Workbook.xlsx` (tasks, hours, checklists, tests, risks) and the v2.0 progress deck (the document the client signs).

Status: **draft for team review.** Items marked **(open)** need a team or client decision. Week numbers are an internal plan inside the contract phases (testing version weeks 8-10, UAT weeks 11-19, production week 20).

## 1. Starting point and rules

- The prototype is the specification: 103 static HTML pages, `localStorage` as the database, all UI in Khmer. Behaviour and rules are read from `demo/` and `docs/`.
- Everything the browser enforces today must be enforced **on the server**. Hiding a menu is not security. Search the code for `ប្រព័ន្ធពិត៖` comments: each one marks a rule the server must make true.
- UI rules (`ui_rule.md`) apply to the new Angular screens too: same look, same tabs, same shortcuts. No new UI libraries or styles.
- One stack only: **Angular + NestJS + PostgreSQL** (Angular confirmed 2026-12-11 for long-term maintenance), one repository, one deployable application (modular monolith). No microservices.

## 2. Target architecture

```
Browser (Angular) ────HTTPS──►  Reverse proxy (TLS)  ──►  NestJS app (modules below)  ──►  PostgreSQL
Kitchen / approvals ──WebSocket──►  same app                         │
Branch print agent  ◄── jobs ───────┘                                 ├──► Telegram Bot API
                                                                      └──► KHQR / PayWay (callbacks verified)
```

### Modules (NestJS)

| Module | Owns | Prototype source |
|---|---|---|
| identity | users, PIN, sessions, 2FA, registered tills | login pages, `data.js` guard |
| access | roles, permissions, branch scope, approval limits | `docs/roles-and-access.md` |
| org | company, business, branch, warehouse, till, kitchen station, feature switches | locations pages |
| catalogue | products, units, packs, barcodes, prices, recipes | products, recipes |
| inventory | stock ledger, on-hand, weighted average cost, counts, waste, adjustments | stock pages |
| warehouse | stock requests, picking, transfers, variance (A7-A11) | warehouse pages |
| purchasing | suppliers, purchase orders, receipts, supplier bills, bill matching (A6) | purchasing, bills |
| pos | sales, cart, shifts, cash count, receipts, invoices, returns | POS pages |
| restaurant | tables, orders, rounds, split bill, cancel (A2-A4) | tables pages |
| kitchen | kitchen/bar tickets (WebSocket) | kitchen pages |
| daily-close | stock close, not-counted rule, variance (A5) | close pages |
| approvals | rules, inbox, PIN check, no self-approval | approvals, inbox |
| payments | cash USD/KHR, KHQR/PayWay, callbacks | payment screens |
| sales-invoice | wholesale invoices, partial payments, customer debt | invoices |
| delivery | jobs, rider, COD handover and reconcile | delivery pages |
| payroll | salary payout requests (only if the client keeps it in scope) | finance pages |
| reporting | sales, profit, stock, variance, owner overview | reports, dashboards |
| telegram | notifications, staff bot, `initData` check | telegram pages |
| audit | append-only log | audit page |

Module rule: a module may call another only through its service interface, never read its tables.

## 3. Data model outline

**The full design is now in [database/README.md](database/README.md)** (93 tables, tested). It replaces the outline below where they differ.

One database = one company (decided 2026-12-11). Company-wide tables have `company_id`; branch-level tables have `branch_id` only. Consider PostgreSQL row-level security as a second fence.

Core entities (names are proposals):

- **org**: `company`, `business` (type: mart / restaurant / warehouse), `branch`, `till`, `kitchen_station`, `branch_feature` (online, delivery, ...).
- **access**: `person`, `role`, `role_permission`, `person_branch`, `approval_rule` (action, limit, approver role), `registered_device`.
- **catalogue**: `product`, `unit`, `pack`, `price`, `recipe`, `recipe_line`, `branch_item` (`max_stock`, `buy_direct`; A12).
- **inventory**: `stock_movement` (append-only; type, qty, unit cost, source document), `stock_balance` (view or table maintained by movements), `stock_count`, `stock_count_line` (nullable count = not counted; A5), `adjustment`.
- **warehouse**: `stock_request`, `stock_request_line`, `transfer`, `transfer_line` (sender cost, variance reason; A7-A8).
- **purchasing**: `supplier`, `purchase_order`, `po_line` (agreed unit price), `goods_receipt`, `supplier_bill`, `bill_flag`.
- **sales**: `sale`, `sale_line` (`deducted` flag), `shift`, `cash_count`, `payment`, `payment_attempt` (idempotency key), `return`.
- **restaurant**: `table`, `order`, `order_round`, `ticket`.
- **sales invoices**: `customer`, `sales_invoice`, `invoice_payment`.
- **delivery**: `delivery_job`, `cod_handover`.
- **control**: `approval_request`, `approval_decision` (approver, PIN verified, reason), `audit_log` (no UPDATE/DELETE grant for the app role).

Rules for the data layer:

- Money and quantities use exact decimals. USD and KHR are stored with the rate used at the time of the sale.
- Stock is derived from movements, never edited in place. Weighted average cost is recalculated per branch on each receipt (D16, A7).
- Sale, payment, confirm and receive endpoints accept an **idempotency key**; a repeated key returns the first result.
- Migrations are versioned and reversible; seed data mirrors the demo company so the team and the client see familiar data.

## 4. API conventions

- REST + OpenAPI; one controller per module; DTO validation on every input (**ORM and validator: open**).
- Every request: authenticate, load person and branch scope, check permission, then run the use case. A guard (decorator) per endpoint, tested.
- The client never sends totals, prices, discounts, cost or payment status. The server computes them.
- Errors carry a stable code plus a Khmer message key (`errors.approval.limit_exceeded`); the Angular app maps keys to Khmer text.
- Lists are paginated and filtered on the server; cost and profit fields are removed from the response unless the person has the cost permission.
- WebSocket channels: `kitchen:{station}`, `approvals:{person}`, `shift:{till}`. Authenticate on connect; authorise per channel.

## 5. Porting the prototype

Work in vertical slices (screen + API + test), module by module, in the order of the plan:

| Wk | Slice | Done when |
|---|---|---|
| 1-3 | Foundation: repo, CI, DB, identity, roles and permissions, audit, org structure, Angular shell | A user can sign in with PIN, sees only their branch, every action is audited |
| 3-6 | Catalogue, inventory, purchasing, central warehouse | A request goes from branch to warehouse to transfer to receipt with variance, stock and cost correct |
| 5-8 | POS, shifts, approvals, invoices, payments | Full till day with approvals and shift close; KHQR works in sandbox |
| 6-9 | Restaurant, kitchen, printing, daily stock close | Table to kitchen to bill to close; recipe stock cut at send |
| 8-10 | Delivery, reports, owner overview, Telegram, backups | Owner sees the company and gets notifications; backup runs |
| 9-10 | Internal QA, security pass 1, staging data, UAT guide | Testing version handed over |

Porting method per page:

1. Open the prototype page and its script; list the rules it models.
2. Write the use case and tests on the server first.
3. Build the Angular screen with the same layout and Khmer text.
4. Walk it with the matching demo role (`demo-accounts.md`).
5. Tick the Definition of Done (section 8).

Do not rewrite the look: port `demo/` markup and tokens. Keep dark mode.

## 6. Environments and delivery

| Env | Purpose | Data | Deploy |
|---|---|---|---|
| local | developer machine (Docker compose: app + PostgreSQL) | seed = demo company | manual |
| staging | team QA now, client UAT later | seed + test data, never real | automatic from `main` |
| production | the client's live system | real | manual approval, tagged release |

- Secrets (DB password, bot token, payment keys) in a secrets store or environment, never in Git or the frontend. Staging and production secrets differ.
- Hosting is **outside the contract price** and the client's choice (D13): cloud VPS or office server. If office-hosted: backup 4G router, UPS, remote access plan.
- Backups: daily database dump, copy kept off the server, **restore tested** (timed) before go-live and after any change to the backup method.
- Monitoring: uptime check, error tracking, alert when a backup fails. Alerts reach the team phone.

## 7. Git and review

- Trunk-based: short branches from `main`, one review per pull request, squash merge, `main` is always deployable to staging.
- Commit format: `type: short summary` (`feat`, `fix`, `docs`, `chore`, `test`). Do not add AI or tool attribution lines to commits or pull requests (project rule).
- CI on every push: install, lint, type-check, unit tests, build; e2e on merge to `main`.
- Release: tag `vX.Y.Z`, release note with the changed rules; the client-facing version number follows the deck (V2.0 is the requirement document, not the software).

## 8. Definition of Done (per feature)

The same list is in the workbook (Checklists, DD-01 to DD-13):

1. Requirement traced to the signed document, a flow slide or an A-rule.
2. Server checks permission and branch scope.
3. Totals, prices, discounts, stock and payment status computed on the server.
4. Sensitive actions write an audit entry.
5. Unit tests cover the business rule.
6. One happy-path and one failure-path end-to-end test.
7. Khmer text, USD/KHR and date formats checked on screen.
8. Works at till size (1366x768) and on tablet where the role needs it.
9. Reviewed by a second developer.
10. Migrations reversible; seed and demo accounts updated.
11. QA walked it with the matching demo role.
12. `docs/` updated; one-line release note.
13. Lint clean, no console errors, merged and on staging.

## 9. Testing strategy

| Level | Tool (proposed) | What |
|---|---|---|
| Unit | Jest | approval limits, stock cut, weighted cost, split bill, transfer variance, bill matching |
| API / integration | Jest + test database | permission and branch-scope guards for every endpoint (table-driven: role x endpoint) |
| End to end | Playwright on staging | the flows in the workbook UAT sheet (40 starter cases) |
| Security | scripted + manual | role-boundary test (cashier reads cost? branch A reads branch B?); checklist SEC-01 to SEC-16 |
| Acceptance | client UAT, weeks 11-19 | same test cases; defects in the Bugs sheet, new requests in ChangeReq |

Test data: the demo company seeded on staging, plus a bulk generator (thousands of sales and movements) for the performance check.

## 10. Security requirements (summary)

From the project review (section 9); the full list with owners and due weeks is in the workbook (Checklists, SEC-01 to SEC-16).

- HTTPS everywhere; database never reachable from the internet.
- Server-side permission and branch scope on every call; every table belongs to a company or a branch.
- Passwords and PINs hashed (argon2 or bcrypt), rate limits and lockouts; two-factor login for owner and admins; PIN login only on registered tills.
- Sessions expire; deactivating a user ends their sessions.
- Idempotency keys; payment callbacks and Telegram `initData` verified.
- Append-only audit log; daily backups with a tested restore; monitoring; secrets store; upload checks; penetration test of role boundaries before go-live.
- Before go-live: **remove the demo accounts** (password and PIN `111111`).

## 11. Integrations

| Integration | Plan | Risk |
|---|---|---|
| KHQR / PayWay | Build a payment interface with a cash implementation first; add KHQR in sandbox; live needs the client's merchant account | Account paperwork is slow: ask the client to start now (D7) |
| Telegram Bot | Notifications to owner and staff; verify `initData`; no secrets in messages | Message content must respect cost/profit permissions |
| Printers | Local print agent per branch (receipt and kitchen, ESC/POS); jobs from the server | Needs real hardware early (D14) |
| Exchange rate | Rate stored with each sale; set by the owner | Policy to confirm with the client |

## 12. Open technical decisions

Track in the workbook (TechStack and Decisions sheets). Needed in the first two weeks:

1. ORM and migration tool, validator library. **(open)**
2. Session design: access + refresh tokens or server sessions. **(open)**
3. CI provider and where the repository lives. **(open)**
4. Tailwind build step setup shared with the prototype tokens. **(open)**
5. Hosting model and region (client, D13). **(open)**
6. Payment provider (client, D7). **(open)**
7. Whether salary payout requests are in scope (client). **(open)**

## 13. Known gaps between prototype and real system

- The prototype has no server: no real authentication, no concurrency, no backup, no real payment or printer, Telegram is simulated.
- Offline selling is **not** in version 1 (D13): internet loss means paper fallback.
- Online shop (Telegram Mini App), member points, quotations, expiry dates and the area-manager role are later phases and excluded from the signed scope.
- Estimates in the workbook are first guesses. Re-estimate in week 1 and compare with capacity; if the plan does not fit, tell the project lead before week 3.
