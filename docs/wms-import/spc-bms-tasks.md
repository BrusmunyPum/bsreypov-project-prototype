# SPC-BMS tasks for WMS: M0-M6 in full detail (everything before client UAT)

**Status:** ready to import, 13 Dec 2026. Internal: do not send to the client.  
**Project:** SPC-BMS (`8e4f12ff-6f01-4070-bfee-4e2d769903e0`).  
**Files:** `spc-bms-import.json` (what the WMS session loads) · `spc-bms-tasks.csv` (for the Google Sheet). Edit the `tasks_*.py` files, then run `python -I -X utf8 build.py`; never edit the outputs by hand.

## Totals

- **259 tasks**, 1274 hours, weeks 1-10 (M0-M6, up to the testing version handed to the client). Layers: API 117, Web 86, Test 23, DevOps 15, Prototype 6, Contract 5, Client 4, Decision 3.
- **9 milestones** (M0-M8) and **66 activities**. M7 (client UAT) and M8 (go-live) have dates and owners; their tasks follow the client's test results.
- Every task starts as Not started, including T-001 (repo, lint) and T-002 (CI).

| Person | Tasks | Hours |
|---|---:|---:|
| PUM Brusmuny (Lead) | 85 | 368 |
| PISETH Panhavorn | 79 | 377 |
| THA WInner | 48 | 273 |
| PHOUNG Sovannara | 47 | 256 |

Hours per week (a guide; the team has no fixed hours):

| Week (starts) | Brusmuny | Panhavorn | Winner | Sovannara |
|---|---:|---:|---:|---:|
| 1 (11 Dec) | 28 | 21 | 22 | 4 |
| 2 (18 Dec) | 44 | 47 | 21 | 19 |
| 3 (25 Dec) | 41 | 41 | 27 | 24 |
| 4 (01 Jan) | 37 | 36 | 27 | 29 |
| 5 (08 Jan) | 45 | 61 | 34 | 31 |
| 6 (15 Jan) | 39 | 48 | 35 | 30 |
| 7 (22 Jan) | 37 | 40 | 35 | 33 |
| 8 (29 Jan) | 40 | 40 | 32 | 27 |
| 9 (05 Feb) | 40 | 33 | 16 | 27 |
| 10 (12 Feb) | 17 | 10 | 24 | 32 |

## Tasks by milestone and activity

### M0 · Prototype clean-up and client sign-off  (11 Dec – 17 Dec)

**Prototype clean-up**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| P01 | Prototype \| Login \| ROLE_NAME_EN crash on every page | Prototype | Brusmuny | 1 | 1 |  |
| P02 | Prototype \| Scripts \| STOCK_MOVE_TYPE, THIS_DEVICE_KEY, SESSION not defined | Prototype | Brusmuny | 1 | 2 | P01 |
| P05 | Prototype \| Roles \| Label demo roles as examples the owner can edit | Prototype | Sovannara | 1 | 1 | P02 |
| P03 | Prototype \| Invoices \| Cashier sidebar shows branch manager title | Prototype | Sovannara | 1 | 1 | P02 |
| P04 | Prototype \| Customers \| Cashier sees all customer debts and credit limits | Prototype | Brusmuny | 1 | 2 | P02 |
| P06 | Prototype \| Brand \| One product name on every page | Prototype | Sovannara | 1 | 2 | P02, C01 |

**Client sign-off and kick-off decisions**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| D01 | Decision \| Stack \| ORM, migrations and validator | Decision | Brusmuny | 1 | 1 |  |
| D02 | Decision \| Auth \| Session design: access + refresh token or server session | Decision | Brusmuny | 1 | 2 |  |
| C01 | Client \| Sign-off \| One final version of price, payments and warranty | Client | Brusmuny | 1 | 2 |  |
| C02 | Client \| Sign-off \| Client approves prototype as scope (roles, online later, payroll) | Client | Brusmuny | 1 | 3 | P05, C01 |

### M1 · Foundation  (11 Dec – 14 Jan)

**T-001 · Repository, workspace, lint and commit rules**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| F01 | Decision \| Repo \| Git host, CI provider, folder layout by flow | Decision | Brusmuny | 1 | 1 |  |
| F02 | Foundation \| Repo \| pnpm workspace with api, web, contract, report, deploy | DevOps | Brusmuny | 1 | 3 | F01 |
| F03 | Foundation \| Repo \| Lint, format and commit-message rules | DevOps | Brusmuny | 1 | 2 | F02 |
| F04 | Foundation \| Repo \| Script: api and web resources folders must match | DevOps | Panhavorn | 1 | 3 | F02 |

**T-002 · CI pipeline**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| F05 | CI \| Pipeline \| Install, lint, type-check and build on every push | DevOps | Panhavorn | 1 | 4 | F02 |
| F06 | CI \| Pipeline \| Unit tests with a test PostgreSQL | DevOps | Panhavorn | 2 | 4 | F05, A01 |
| F07 | CI \| Review \| Pull-request template with Definition of Done; block merge on red CI | DevOps | Brusmuny | 2 | 2 | F05 |

**T-003 · Database baseline, seed and shared contract**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| A01 | DB \| Migrations \| Migration tool setup and first migration | API | Panhavorn | 1 | 4 | D01, F02 |
| A02 | DB \| Base \| Base entity: id, company/branch id, created and updated by/at | API | Panhavorn | 1 | 4 | A01 |
| A03 | Contract \| Enums \| Status lists shared by api and web | Contract | Panhavorn | 2 | 3 | A01 |
| A04 | DB \| Seed \| Demo company, branches and 12 demo accounts | API | Panhavorn | 2 | 6 | A02, B01 |
| A05 | Contract \| Money \| USD and KHR rounding with exact decimals | Contract | Brusmuny | 2 | 4 | F02 |
| A06 | Contract \| Types \| Generate API types for web (pnpm gen:api) | Contract | Brusmuny | 2 | 3 | A01 |

**T-004 · Sign-in, sessions, lockout, till PIN**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| A07 | Account \| Login \| Password sign-in API (argon2 hash) | API | Panhavorn | 1 | 6 | A02, D02 |
| A13 | Account \| Login \| Login page (port index.html) | Web | Winner | 1 | 5 | W01, W04 |
| A08 | Account \| Login \| Lock account after 5 wrong passwords; owner unlocks | API | Panhavorn | 2 | 4 | A07 |
| A09 | Account \| Session \| Access and refresh tokens, expiry, sign out | API | Panhavorn | 2 | 5 | A07 |
| A10 | Account \| Session \| Deactivated user is signed out everywhere | API | Panhavorn | 2 | 2 | A09 |
| A11 | Account \| Till \| Register a till device (owner) | API | Brusmuny | 2 | 4 | A09 |
| A15 | Account \| Profile \| Header menu: profile, change password/PIN, sign out | Web | Winner | 2 | 4 | A13 |
| A16 | Core \| Auth \| Route guard, token refresh, back to login when expired | Web | Winner | 2 | 4 | A13, A09 |
| A12 | Account \| Till \| PIN sign-in: pick your name, then PIN | API | Panhavorn | 3 | 5 | A11 |
| A14 | Account \| Till \| Till sign-in screen: staff list + PIN pad | Web | Winner | 3 | 5 | A12, W03, W06 |
| A17 | Test \| Auth \| Sign-in, lockout and session tests | Test | Brusmuny | 3 | 4 | A08, A10, A12 |

**T-005 · Roles and permissions**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| B01 | Contract \| Permissions \| permissions.ts from prototype PAGE_PERMS | Contract | Brusmuny | 1 | 4 | F02 |
| B02 | Contract \| Features \| features.ts: till, tables, kitchen, delivery … | Contract | Brusmuny | 1 | 2 | B01 |
| B03 | Access \| Engine \| Permission guard on every endpoint | API | Brusmuny | 2 | 6 | B01, A09 |
| B04 | Access \| Engine \| Branch scope: person sees only their branches | API | Brusmuny | 2 | 8 | B03, E01 |
| B05 | Access \| Engine \| Feature switch check per branch | API | Brusmuny | 2 | 3 | B04 |
| B06 | Access \| Roles \| Seed 6 default roles + 5 optional templates | API | Panhavorn | 2 | 4 | B01, A02 |
| B10 | Core \| Access \| can() and featureOn() in Angular; menus hide what you cannot use | Web | Winner | 2 | 3 | B01 |
| B07 | Access \| Roles \| Safety rules: owner-only powers, always one owner, no self-edit | API | Brusmuny | 3 | 4 | B06 |
| B08 | Access \| Roles \| Role API: list, create, copy, edit, reset to default | API | Panhavorn | 3 | 6 | B07 |
| B09 | Setup \| Role \| Role editor screen (port admin/roles) | Web | Winner | 3 | 8 | B08, W06 |
| B11 | Test \| Access \| Role x endpoint permission table test | Test | Brusmuny | 3 | 6 | B04 |

**T-006 · Audit log**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| E02 | Audit \| Engine \| audit_log table the app cannot update or delete | API | Panhavorn | 2 | 4 | A02 |
| E03 | Audit \| Engine \| audit.write(): who, what, when, before/after, approver | API | Panhavorn | 2 | 5 | E02 |
| E04 | Audit \| Events \| Log sign-in, failed sign-in, unlock, role and staff changes | API | Panhavorn | 3 | 4 | E03, A08 |
| E05 | Control \| Audit \| Audit list API: filter, paging (audit.view) | API | Brusmuny | 3 | 5 | E03 |
| E06 | Control \| Audit \| Audit log screen (port admin/audit) | Web | Sovannara | 3 | 6 | E05, W06 |

**T-007 · Branches, locations and staff**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| E01 | Setup \| Branch \| Company, business, branch, warehouse, till tables | API | Panhavorn | 2 | 5 | A02 |
| E07 | Setup \| Branch \| Branch API: list, create, edit, deactivate | API | Panhavorn | 2 | 5 | E01, B03 |
| E08 | Setup \| Branch \| Branch list and form screen | Web | Winner | 2 | 6 | E07, W02 |
| E09 | Setup \| Location \| Business type and feature switches (API) | API | Panhavorn | 3 | 4 | E07, B02 |
| E10 | Setup \| Location \| Business type and feature switches (screen) | Web | Sovannara | 3 | 4 | E09, W06 |
| E11 | Setup \| Staff \| Staff API: role, branches, limits per person | API | Panhavorn | 3 | 6 | B08, E07 |
| E12 | Setup \| Staff \| Staff list and form screen (port admin/staff) | Web | Winner | 3 | 8 | E11, W06 |
| E13 | Core \| Scope \| Header picker: all → business → branch | Web | Winner | 3 | 4 | E07, W02 |
| E14 | Test \| Branch & staff \| Permission and scope tests | Test | Brusmuny | 3 | 4 | E07, E11 |

**T-008 · Angular shell and shared UI**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| W01 | Web \| Style \| Tailwind build with demo tokens, Kantumruy Pro, dark mode | Web | Winner | 1 | 6 | F02 |
| W04 | Web \| Http \| One API client: token, branch, Khmer error keys, one-time key | Web | Winner | 1 | 5 | F02 |
| W02 | Web \| Layout \| Portal layout: sidebar + header | Web | Winner | 1 | 6 | W01 |
| W03 | Web \| Layout \| Till layout: full screen for POS and kitchen | Web | Sovannara | 2 | 3 | W01 |
| W05 | Web \| Navigation \| Menu lists for each kind of user | Web | Winner | 2 | 4 | W02, B10 |
| W06 | Web \| UI \| Port buttons, inputs, dropdown, date picker | Web | Sovannara | 2 | 8 | W01 |
| W07 | Web \| UI \| Port table, pager, tabs, dialog, toast, PIN box | Web | Sovannara | 3 | 8 | W06 |
| W10 | Realtime \| Gateway \| WebSocket gateway: sign-in check, per-branch channels | API | Brusmuny | 3 | 2 | A09 |
| W08 | Web \| Realtime \| One WebSocket connection; reconnect then reload | Web | Winner | 3 | 2 | W04, W10 |
| W09 | Milestone \| Check \| Sign in → branch page → live message end to end | Test | Brusmuny | 3 | 2 | E08, W08, V03 |

**T-009 · Khmer text and formats**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| I01 | Web \| i18n \| Khmer text files and translate setup (Khmer default) | Web | Sovannara | 2 | 4 | W01 |
| I04 | Web \| Format \| Money (USD / KHR) and Khmer date pipes | Web | Sovannara | 2 | 4 | A05 |
| I02 | Web \| i18n \| Move shared strings from prototype i18n.js | Web | Sovannara | 3 | 6 | I01 |
| I03 | Web \| i18n \| Khmer / English switch in profile | Web | Sovannara | 4 | 3 | I02, A15 |
| I05 | Test \| i18n \| Khmer text check at till size | Test | Sovannara | 4 | 3 | I02 |

**T-010 · Environments**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| V01 | DevOps \| Local \| Docker compose: app + PostgreSQL | DevOps | Brusmuny | 1 | 3 | F02 |
| V02 | DevOps \| Staging \| Staging server, HTTPS, reverse proxy | DevOps | Brusmuny | 2 | 8 | V01 |
| V04 | DevOps \| Secrets \| Secrets in environment; staging and production differ | DevOps | Brusmuny | 2 | 3 | V02 |
| V05 | DevOps \| Network \| Database not reachable from internet; firewall | DevOps | Brusmuny | 2 | 3 | V02 |
| V03 | DevOps \| Staging \| Auto-deploy main to staging | DevOps | Brusmuny | 3 | 6 | V02 |

**T-011 · Excel import**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| X01 | Data \| Import \| Excel templates: products, staff, opening stock (Khmer headers) | API | Panhavorn | 4 | 3 |  |
| X02 | Data \| Import \| Import engine: check every row, show errors, all or nothing | API | Panhavorn | 4 | 8 | A02 |
| X03 | Data \| Import \| Product import | API | Brusmuny | 4 | 5 | X02, G02 |
| X04 | Data \| Import \| Staff and opening stock import | API | Panhavorn | 5 | 6 | X02, H02, E11 |
| X05 | Data \| Import \| Import screen with preview and error list | Web | Sovannara | 5 | 8 | X02, W07 |

### M2 · Products, stock, purchasing, warehouse  (25 Dec – 21 Jan)

**T-012 · Products and prices**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| G01 | Catalog \| Product \| Product, unit, pack, barcode, price tables | API | Panhavorn | 3 | 5 | E01 |
| G02 | Catalog \| Product \| Product API: search, barcode lookup, create, edit, archive | API | Panhavorn | 3 | 6 | G01, B03 |
| G03 | Catalog \| Price \| Price per business; override needs price.override | API | Panhavorn | 4 | 5 | G02 |
| G04 | Catalog \| Product \| Hide cost without cost.view (API) | API | Panhavorn | 4 | 1 | G02 |
| G05 | Catalog \| Product \| Hide cost without cost.view (screen) | Web | Winner | 4 | 1 | G04 |
| G06 | Catalog \| Product \| Product list screen | Web | Winner | 4 | 6 | G02, W07 |
| G07 | Catalog \| Product \| Create / edit product screen with units and packs | Web | Winner | 4 | 8 | G02 |
| G08 | Catalog \| Assortment \| Items per branch: max stock, buy direct (API) | API | Brusmuny | 4 | 4 | G02 |
| G09 | Catalog \| Assortment \| Items per branch (screen) | Web | Winner | 4 | 4 | G08 |
| G10 | Test \| Products \| Price, barcode and cost-visibility tests | Test | Brusmuny | 4 | 3 | G03, G04 |

**T-013 · Stock ledger**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| H01 | Stock \| Ledger \| stock_movement table, append-only, movement types | API | Panhavorn | 3 | 5 | A02 |
| H02 | Stock \| Ledger \| Ledger service: the only code that changes stock | API | Brusmuny | 3 | 8 | H01 |
| H03 | Stock \| Ledger \| Weighted average cost per branch on each receipt | API | Brusmuny | 4 | 6 | H02 |
| H04 | Stock \| Ledger \| On-hand balance per branch | API | Panhavorn | 4 | 5 | H02 |
| H05 | Stock \| On-hand \| On-hand API | API | Panhavorn | 4 | 4 | H04, G04 |
| H06 | Stock \| On-hand \| On-hand screen (port stock.html) | Web | Sovannara | 4 | 6 | H05, W07 |
| H07 | Stock \| History \| Stock history API | API | Panhavorn | 5 | 3 | H04 |
| H08 | Stock \| History \| Stock history screen | Web | Winner | 5 | 5 | H07 |

**T-014 · Suppliers and purchase orders**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| J01 | Purchase \| Supplier \| Supplier API | API | Brusmuny | 4 | 4 | E01 |
| J02 | Purchase \| Supplier \| Supplier screens | Web | Sovannara | 4 | 5 | J01 |
| J03 | Purchase \| Order \| PO tables with agreed unit price (A6) | API | Panhavorn | 4 | 4 | G02, J01 |
| J04 | Purchase \| Order \| PO API: create, edit draft, send, cancel | API | Panhavorn | 4 | 6 | J03 |
| J05 | Purchase \| Order \| PO list and create screen | Web | Winner | 5 | 8 | J04 |
| J06 | Purchase \| Order \| PO as PDF in Khmer (jsreport) | API | Brusmuny | 5 | 5 | J04 |

**T-015 · Receiving**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| K01 | Purchase \| Receive \| Goods receipt API with partial receipt | API | Panhavorn | 5 | 8 | J04, H03 |
| K02 | Purchase \| Receive \| Receive screen (port create-stock-in) | Web | Winner | 5 | 8 | K01 |
| K03 | Test \| Receive \| Partial receipt and cost tests | Test | Brusmuny | 5 | 4 | K01 |

**T-016 · Supplier bills**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| M01 | Shared \| File \| Upload and download with permission check | API | Brusmuny | 4 | 6 | B04 |
| M02 | Purchase \| Bill \| Supplier bill with photo | API | Panhavorn | 5 | 5 | M01, K01 |
| M03 | Purchase \| Bill \| Match bill to PO and receipt: quantity and price flags (A6) | API | Panhavorn | 6 | 8 | M02 |
| M04 | Purchase \| Bill \| Owner approves and marks paid (bill.pay) | API | Panhavorn | 6 | 5 | M03 |
| M05 | Purchase \| Bill \| Bill list and detail screen with flags | Web | Winner | 6 | 10 | M03 |

**T-017 · Stock requests**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| R01 | Stock \| Request \| Request tables and statuses | API | Brusmuny | 4 | 4 | H02, A03 |
| R02 | Stock \| Request \| Branch creates a request | API | Brusmuny | 4 | 5 | R01, G08 |
| R03 | Stock \| Request \| Warehouse approves, changes quantity or rejects (A9) | API | Brusmuny | 5 | 6 | R02 |
| R04 | Stock \| Request \| Pick, pack and send (A10) | API | Brusmuny | 5 | 8 | R03 |
| R07 | Stock \| Request \| Branch request screens: list, create, receive | Web | Sovannara | 5 | 10 | R02, W07 |
| R05 | Stock \| Request \| Branch receives and records short items (A11) | API | Brusmuny | 6 | 6 | R04, S02 |
| R06 | Stock \| Request \| Live update stock.request.changed | API | Brusmuny | 6 | 3 | R03, W10 |
| R08 | Test \| Request \| Full flow: request → approve → send → receive | Test | Brusmuny | 6 | 6 | R05 |

**T-018 · Transfers**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| S01 | Stock \| Transfer \| Transfer tables with sender cost | API | Panhavorn | 5 | 4 | H02 |
| S02 | Stock \| Transfer \| Send and receive with variance reason (A7-A8) | API | Panhavorn | 5 | 8 | S01 |
| S03 | Stock \| Transfer \| Variance above limit needs approval | API | Panhavorn | 6 | 5 | S02, E11 |
| S04 | Stock \| Transfer \| Transfer screens (port stock-transfer) | Web | Sovannara | 6 | 10 | S02 |
| S05 | Test \| Transfer \| Cost and variance tests | Test | Brusmuny | 6 | 5 | S02, S03 |

**T-019 · Count, adjustment, waste**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| U01 | Stock \| Count \| Count API: start, enter, empty = not counted, finish | API | Brusmuny | 5 | 8 | H04 |
| U02 | Stock \| Count \| Count screen for tablet | Web | Winner | 5 | 8 | U01 |
| U03 | Stock \| Adjustment \| Adjustment API; above role limit needs approval | API | Panhavorn | 6 | 5 | H04, E11 |
| U04 | Stock \| Adjustment \| Adjustment screen | Web | Winner | 6 | 5 | U03 |
| U05 | Stock \| Waste \| Waste API | API | Brusmuny | 6 | 3 | H04 |
| U06 | Stock \| Waste \| Waste screen | Web | Winner | 6 | 3 | U05 |

**T-020 · Warehouse screens**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| Y01 | Warehouse \| Inbox \| Incoming requests screen | Web | Sovannara | 5 | 8 | R03 |
| Y02 | Warehouse \| Pick \| Pick list screen and print | Web | Sovannara | 6 | 8 | R04 |
| Y03 | Warehouse \| Send \| Send screen | Web | Sovannara | 6 | 6 | R04 |

### M3 · POS, approvals, payments  (01 Jan – 11 Feb)

**T-021 · POS: scan/search, cart, server-side price and totals**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| N01 | POS \| Terminal \| Till screen: product grid, search and barcode box | Web | Winner | 4 | 8 | W03, W07, I04 |
| PS01 | POS \| Sale \| Sale, sale line, payment and payment attempt tables | API | Panhavorn | 5 | 5 | G01, E01 |
| PS02 | POS \| Sale \| Cart API: add, change, remove lines; server prices and totals | API | Panhavorn | 5 | 8 | PS01, G03, CO01 |
| N02 | POS \| Terminal \| Cart: quantity, remove, hold, bill discount request | Web | Winner | 6 | 8 | N01 |
| PS03 | POS \| Sale \| Complete sale: payment, stock cut, receipt number in one transaction | API | Brusmuny | 6 | 8 | PS02, H02, RC01 |
| PS04 | POS \| Sale \| Hold and resume a sale | API | Brusmuny | 6 | 3 | PS02 |
| PS05 | POS \| Sale \| Selling at zero stock: mart needs manager PIN, restaurant is flagged | API | Panhavorn | 6 | 3 | PS02, AP02 |
| PS06 | POS \| Terminal \| Connect till screen, cart and payment to the real API | Web | Winner | 7 | 6 | N03, PS03, PS04 |
| PS07 | Test \| POS \| Sale end to end: scan, discount, pay, stock, receipt | Test | Brusmuny | 7 | 5 | PS06 |
| PS08 | POS \| Display \| Live cart event for the customer display | API | Brusmuny | 7 | 2 | PS02, W10 |
| PS09 | POS \| Display \| Customer display screen | Web | Sovannara | 7 | 5 | PS08, W03 |

**T-022 · Shifts: open/close, cash count, review over $10**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| N04 | Shift \| Open \| Open shift: count the float in USD and KHR, manager PIN | Web | Sovannara | 4 | 6 | W03, W07, I04 |
| N05 | Shift \| Close \| Close shift: blind cash count and difference reason | Web | Sovannara | 4 | 6 | N04 |
| N09 | Shift \| Review \| Manager shift list and shift detail | Web | Winner | 5 | 5 | W07, I04 |
| SH01 | Shift \| Open \| Shift tables and open-shift API with manager PIN | API | Panhavorn | 5 | 6 | E01, AP02 |
| SH02 | Shift \| Close \| Close-shift API: blind count and difference rules | API | Panhavorn | 6 | 6 | SH01, PS03 |
| SH04 | Cash \| Drawer \| Drops to the safe and paid-outs API | API | Panhavorn | 7 | 5 | SH01, AP02 |
| SH03 | Shift \| Review \| Countersign and reopen API; blocked while drops are unconfirmed | API | Panhavorn | 7 | 5 | SH02, SH04 |
| SH05 | Cash \| Drawer \| Cash movement screens | Web | Sovannara | 7 | 6 | SH04, W07 |
| SH06 | Shift \| Open/Close \| Connect open and close screens to the real API | Web | Sovannara | 7 | 4 | N05, SH02 |
| SH07 | Shift \| Review \| Connect shift list and detail to the real API | Web | Winner | 7 | 2 | N09, SH03 |
| SH08 | Control \| Exceptions \| Risky events list API | API | Brusmuny | 8 | 4 | SH02, AP02 |
| SH09 | Control \| Exceptions \| Exceptions screen | Web | Sovannara | 8 | 5 | SH08, W07 |

**T-023 · Approval rules: discount, void, refund, cash expense; PIN; no self-approval**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| AP01 | Approvals \| Rules \| Approval rules and limits set by the owner | API | Brusmuny | 5 | 6 | B07, E11 |
| AP02 | Approvals \| Engine \| Request, PIN check, no self-approval, branch check, expiry | API | Brusmuny | 5 | 8 | AP01, B04, E03 |
| N07 | Approvals \| Inbox \| Approval inbox and request detail with PIN | Web | Sovannara | 6 | 6 | W07 |
| AP03 | Approvals \| Inbox \| Inbox API: waiting, decided, by branch | API | Brusmuny | 7 | 5 | AP02 |
| AP04 | Approvals \| Rules \| Approval rules settings screen | Web | Winner | 7 | 6 | AP01, W07 |
| AP05 | Approvals \| Inbox \| Connect inbox screen to the real API | Web | Sovannara | 7 | 3 | N07, AP03 |
| AP09 | Test \| Approvals \| Limits, self-approval, branch and expiry | Test | Brusmuny | 7 | 5 | AP02, AP03 |
| AP06 | Approvals \| Remote \| Send to manager's phone; sale held until decided | API | Brusmuny | 8 | 5 | AP03, TG01 |
| AP07 | Approvals \| Review \| Manager-on-till actions review API | API | Panhavorn | 8 | 3 | AP02 |
| AP08 | Approvals \| Review \| Manager-on-till review screen | Web | Winner | 8 | 4 | AP07 |

**T-024 · Receipts and invoice numbering, VAT-ready fields**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| N06 | Receipt \| List \| Receipts in the shift: search, reprint, request void or return | Web | Sovannara | 5 | 5 | W07, I04 |
| RC01 | Receipt \| Number \| Receipt numbering per branch and till, VAT-ready fields | API | Panhavorn | 5 | 4 | PS01 |
| RC02 | Receipt \| List \| Receipt list, view and reprint API (reprint logged) | API | Panhavorn | 6 | 3 | PS03 |
| RC03 | Receipt \| Return \| Void and return requests through approvals | API | Panhavorn | 7 | 6 | RC02, AP02 |
| RC04 | Receipt \| List \| Connect receipts screen to the real API | Web | Sovannara | 7 | 3 | N06, RC03 |
| RC05 | Receipt \| Print \| Receipt print layout in Khmer (browser print) | Web | Winner | 7 | 5 | PS06 |

**T-025 · Cash USD/KHR handling and exchange rate**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| CA01 | Cash \| Rate \| Exchange rate set by the owner, stored with each sale | API | Panhavorn | 6 | 3 | PS01 |
| CA02 | Cash \| Rate \| Exchange rate setting screen | Web | Winner | 6 | 3 | CA01 |
| N03 | POS \| Payment \| Payment dialog: cash USD/KHR, change, KHQR placeholder | Web | Winner | 6 | 6 | N02, I04 |

**T-026 · KHQR / PayWay (sandbox, then live)**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| KH01 | Payment \| Provider \| Payment interface with cash implementation | API | Brusmuny | 7 | 4 | PS03 |
| KH02 | Payment \| KHQR \| KHQR in sandbox: create QR, verified callback | API | Brusmuny | 7 | 8 | KH01, CO01 |
| KH03 | Payment \| KHQR \| Live payment status to the till | API | Brusmuny | 8 | 3 | KH02, W10 |
| KH04 | Payment \| KHQR \| KHQR in the payment dialog | Web | Winner | 8 | 5 | KH03, PS06 |
| KH05 | Payment \| KHQR \| Live merchant keys (needs the client's merchant account) | DevOps | Brusmuny | 9 | 3 | KH04 |

**T-027 · Wholesale invoices, partial payments, customer debt**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| IV01 | Wholesale \| Customer \| Customer tables and API: credit limit, company-wide balance | API | Panhavorn | 6 | 5 | E01 |
| IV02 | Wholesale \| Invoice \| Invoice API: create, confirm within limit, over limit to owner | API | Panhavorn | 7 | 8 | IV01, AP02, H02 |
| IV05 | Wholesale \| Customer \| Customer screens | Web | Sovannara | 7 | 6 | IV01, W07 |
| IV03 | Wholesale \| Invoice \| Payments; owner cancels invoices and voids payments | API | Panhavorn | 8 | 6 | IV02 |
| IV04 | Wholesale \| Payment \| Cashier takes a payment for one customer (no debt list) | API | Panhavorn | 8 | 3 | IV03 |
| IV06 | Wholesale \| Invoice \| Invoice screens and payment entry | Web | Winner | 8 | 8 | IV03 |
| IV07 | Wholesale \| Invoice \| Invoice PDF in Khmer | API | Brusmuny | 8 | 4 | IV02, J06 |
| IV08 | Test \| Wholesale \| Credit limit, stock and payment tests | Test | Brusmuny | 8 | 4 | IV03 |

**T-028 · Idempotency keys on sale, payment, confirm, receive**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| CO01 | Core \| Idempotency \| Idempotency-Key on sale, payment, confirm and receive | API | Panhavorn | 5 | 4 | A09 |
| CO02 | Test \| Idempotency \| Double submit on sale, payment and receive | Test | Brusmuny | 7 | 2 | CO01, PS03, K01 |

**Discounts, markdowns and labels**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| DS01 | Catalog \| Discount \| Item discounts and promotions API | API | Panhavorn | 7 | 5 | G03, AP02 |
| DS02 | Catalog \| Discount \| Till applies active discounts on the server | API | Panhavorn | 8 | 3 | DS01, PS02 |
| DS03 | Catalog \| Discount \| Discount screens (manager and owner) | Web | Winner | 8 | 6 | DS01 |
| DS04 | Stock \| Label \| Shelf and price labels print screen | Web | Sovannara | 8 | 4 | G06 |

### M4 · Restaurant and kitchen  (15 Jan – 11 Feb)

**T-029 · Tables and floor map, open/close table**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| TB01 | Restaurant \| Table \| Tables, floor areas and open/close/move API | API | Panhavorn | 6 | 5 | E09, PS01 |
| TB02 | Restaurant \| Table \| Floor map screen | Web | Winner | 7 | 8 | TB01, W03 |

**T-030 · Orders: items, notes, send to kitchen in rounds**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| OR01 | Restaurant \| Order \| Order lines, notes and send-to-kitchen rounds API | API | Panhavorn | 7 | 6 | TB01, PS02 |
| OR02 | Restaurant \| Order \| Table order screen | Web | Winner | 7 | 8 | OR01, TB02 |

**T-031 · Kitchen/bar screen over WebSocket**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| KI01 | Kitchen \| Ticket \| Kitchen and bar ticket API: list by station, mark ready | API | Panhavorn | 7 | 5 | OR01 |
| KI02 | Kitchen \| Live \| restaurant.kitchen.changed and table.changed events | API | Brusmuny | 8 | 3 | KI01, W10 |
| KI03 | Kitchen \| Screen \| Kitchen and bar screen (one screen for both demo pages) | Web | Sovannara | 8 | 8 | KI02, W03 |

**T-032 · Recipes and stock cut at send to kitchen (A2)**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| RE01 | Restaurant \| Recipe \| Recipe tables and API | API | Brusmuny | 6 | 5 | G02 |
| RE02 | Restaurant \| Recipe \| Recipe editor screen | Web | Sovannara | 7 | 6 | RE01, W07 |
| RE03 | Restaurant \| Recipe \| Stock cut at send to kitchen; lines marked deducted (A2) | API | Brusmuny | 7 | 6 | RE01, H02 |

**T-033 · Cancel after send: approval, return or waste (A3)**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| CS01 | Restaurant \| Cancel \| Cancel a sent dish: approval, return or waste (A3) | API | Panhavorn | 8 | 5 | OR01, AP02, U05 |
| CS02 | Restaurant \| Cancel \| Cancel dish in the table order screen | Web | Winner | 8 | 3 | CS01, OR02 |

**T-034 · Split bill by items or equally (A4)**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| SB01 | Restaurant \| Bill \| Split bill by items or equally; table lock after first part (A4) | API | Panhavorn | 8 | 6 | OR01, PS03 |
| SB02 | Restaurant \| Bill \| Split bill screen | Web | Winner | 8 | 6 | SB01 |
| SB03 | Test \| Restaurant \| Split bill and lock tests | Test | Brusmuny | 9 | 3 | SB01 |

**T-035 · Daily stock close, not-counted rule, variance (A5)**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| DC01 | Restaurant \| Close \| Daily stock close by place; not counted ≠ zero (A5) | API | Panhavorn | 8 | 6 | RE03, U01 |
| DC02 | Restaurant \| Close \| Daily close screens | Web | Sovannara | 8 | 6 | DC01 |
| DC03 | Test \| Restaurant \| Table to kitchen to bill to daily close end to end | Test | Brusmuny | 9 | 5 | DC01, SB01, KI01 |

**T-036 · Print agent: receipt and kitchen printers**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| PR01 | Print \| Agent \| Branch print agent: receipt and kitchen jobs (ESC/POS) | API | Brusmuny | 8 | 8 | KI01, RC05 |
| PR02 | Print \| Layout \| Kitchen ticket and invoice print layouts | Web | Sovannara | 8 | 4 | RC05 |
| PR03 | Print \| Test \| Khmer printing on the client's real printers | Test | Brusmuny | 9 | 3 | PR01 |

### M5 · Delivery, owner overview, reports, Telegram, backups  (29 Jan – 18 Feb)

**T-037 · Delivery jobs, rider screen, COD handover**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| DV01 | Delivery \| Task \| Delivery tasks: create, rider takes (locked), delivered or not | API | Panhavorn | 8 | 8 | PS03, E09 |
| DV02 | Delivery \| COD \| Cash on delivery handover and reconcile | API | Panhavorn | 9 | 4 | DV01 |
| DV03 | Delivery \| Live \| delivery.task.changed event | API | Panhavorn | 9 | 2 | DV01, W10 |
| DV04 | Delivery \| Rider \| Rider screens: new tasks, my deliveries, my cash | Web | Sovannara | 9 | 8 | DV03 |
| DV05 | Delivery \| Board \| New delivery, dispatcher board and COD settle screens | Web | Winner | 9 | 8 | DV02 |

**T-038 · Owner overview and approvals inbox**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| OW01 | Home \| Owner \| Owner overview API: company and branch figures | API | Panhavorn | 9 | 6 | PS03, H04 |
| OW02 | Home \| Owner \| Owner overview screen | Web | Winner | 9 | 8 | OW01 |
| OW03 | Home \| Manager \| Manager overview API | API | Panhavorn | 9 | 4 | OW01 |
| OW04 | Home \| Manager \| Manager overview screen | Web | Sovannara | 9 | 6 | OW03 |

**T-039 · Reports: sales, profit, stock, variance**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| RP01 | Report \| Sales \| Sales report API | API | Panhavorn | 9 | 5 | PS03 |
| RP02 | Report \| Owner \| Profit, stock value, shrinkage and daily variance APIs | API | Brusmuny | 9 | 8 | PS03, H04, DC01 |
| RP03 | Report \| Stock \| Stock by place API | API | Panhavorn | 9 | 3 | H04 |
| RP05 | Report \| Screens \| Profit, stock value, shrinkage and variance screens | Web | Sovannara | 10 | 8 | RP02 |
| RP04 | Report \| Screens \| Sales and stock-by-place report screens | Web | Winner | 10 | 8 | RP01, RP03 |
| RP06 | Report \| Export \| Excel export for lists and reports (jsreport) | API | Brusmuny | 10 | 6 | RP01, RP02 |
| RP07 | Report \| Export \| Export buttons on reports and lists | Web | Winner | 10 | 3 | RP06 |

**T-040 · Telegram bot: owner/staff notifications**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| TG01 | Telegram \| Bot \| Bot setup, staff account link, initData check | API | Brusmuny | 8 | 5 | A09 |
| TG02 | Telegram \| Owner \| Owner daily summary including items not counted | API | Brusmuny | 9 | 4 | TG01, DC01, OW01 |
| TG03 | Telegram \| Alerts \| Alerts respect cost and branch permissions | API | Brusmuny | 9 | 3 | TG01 |
| TG04 | Telegram \| Settings \| Telegram settings screen | Web | Sovannara | 9 | 4 | TG01 |

**T-041 · Salary payout requests (only if the client confirms)**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| PY01 | People \| Payroll \| Salary payout requests API (start only if C02 keeps payroll) | API | Panhavorn | 10 | 6 | AP02, C02 |
| PY02 | People \| Payroll \| Payroll screen (start only if C02 keeps payroll) | Web | Sovannara | 10 | 5 | PY01 |

**T-042 · Backups: daily automatic + off-server copy**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| BK01 | DevOps \| Backup \| Daily automatic dump and off-server copy | DevOps | Brusmuny | 8 | 4 | V02 |
| BK02 | DevOps \| Backup \| Timed restore test | DevOps | Brusmuny | 9 | 3 | BK01 |
| BK03 | DevOps \| Backup \| Backup status API for the owner | API | Panhavorn | 9 | 2 | BK01 |
| BK04 | DevOps \| Backup \| Backup status on the owner settings page | Web | Sovannara | 9 | 3 | BK03 |

**T-043 · Monitoring and alerts**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| MO01 | DevOps \| Monitor \| Uptime, error tracking and failed-backup alerts | DevOps | Brusmuny | 9 | 5 | BK01, TG01 |

**Operations: internet-down procedure and roster**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| OF01 | Client \| Offline \| Internet-down procedure: paper fallback and re-entry | Client | Brusmuny | 9 | 3 | PS07 |
| RS01 | People \| Roster \| Staff roster API | API | Panhavorn | 9 | 3 | E11 |
| RS02 | People \| Roster \| Roster screen | Web | Sovannara | 10 | 5 | RS01 |

### M6 · Testing version  (05 Feb – 18 Feb)

**T-044 · Internal regression pass on all UAT test cases**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| QA01 | QA \| UAT \| Write UAT test cases from the workbook | Test | Sovannara | 9 | 6 |  |
| QA02 | QA \| Regression \| Regression pass: owner, manager and warehouse flows | Test | Sovannara | 10 | 8 | QA01, RP05 |
| QA03 | QA \| Regression \| Regression pass: till, restaurant and delivery flows | Test | Winner | 10 | 8 | QA01, DC03 |

**T-045 · Seed test data and demo accounts on staging**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| SD01 | QA \| Data \| Staging test data and bulk generator | API | Panhavorn | 9 | 4 | A04, PS03 |

**T-046 · Khmer UAT guide**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| UG01 | QA \| Guide \| Khmer UAT guide: owner and manager | Test | Sovannara | 10 | 6 | QA01 |
| UG02 | QA \| Guide \| Khmer UAT guide: cashier, kitchen and warehouse | Test | Winner | 10 | 5 | QA01 |

**T-047 · Security pass 1 (checklist 1-10)**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| SE01 | Security \| Pass 1 \| Security checklist SEC-01 to SEC-10 | Test | Brusmuny | 10 | 8 | B11, KH02 |
| SE02 | Security \| Roles \| Role-boundary spot test (cashier vs cost, branch A vs B) | Test | Panhavorn | 10 | 4 | B11 |

**T-048 · Testing version handover + invoice payment 2**

| Key | Title | Layer | Owner | Wk | h | Depends on |
|---|---|---|---|---:|---:|---|
| HO01 | Client \| Handover \| Testing version handover and invoice payment 2 | Client | Brusmuny | 10 | 3 | QA02, QA03, SE01 |

Team rule: Winner and Sovannara build screens (Web) only; all API, contract and API-test work is Panhavorn's or Brusmuny's.

## Example: full description of E07

```
GOAL
The owner manages branches through the API. First full slice the team copies.

WHERE
API       api/src/app/resources/03-setup/01-branch/ (branch.controller.ts, branch.service.ts, branch.dto.ts, branch.service.spec.ts)
Endpoint  GET /api/setup/branch · GET /api/setup/branch/:id · POST /api/setup/branch · PUT /api/setup/branch/:id · PUT /api/setup/branch/:id/deactivate
Copy      prototype/demo/admin/branches/create-branch.html (name, phone, address, number of tills)
Rules     docs/project-structure-plan.md §5 (03-setup) · technical-build-plan.md §4

FLOW
1. DTOs: CreateBranchDto (name, phone, address, till_count 1-20), UpdateBranchDto.
2. Every route has @Can('settings.manage') and the branch-scope guard.
3. Deactivate sets is_active=false; never deletes. Refuse while a shift is open (errors.branch.open_shift).
4. audit.write for create, edit, deactivate.
5. Push the DTO first so Web can run pnpm gen:api.

RULES
- Branch name unique per company (case ignored) → errors.branch.name_taken

DONE WHEN (also the checklist)
- All five endpoints work on staging as owner
- Cashier gets 403 on every endpoint
- Each change in the audit log
- Types generated for Web

TESTS
- Service tests: create, duplicate name, edit, deactivate

DEPENDS ON (finish these first)
{{E01}}  Setup | Branch | Company, business, branch, warehouse, till tables
{{B03}}  Access | Engine | Permission guard on every endpoint

TEAM RULES
- Definition of Done: docs/technical-build-plan.md §8 (13 points).
- Branch feat/<area>-<feature>, one pull request, CI green before merge.

Plan: E07 · T-007 · Branches, locations and staff · week 2 (18 Dec–24 Dec) · est. 5 h
```
