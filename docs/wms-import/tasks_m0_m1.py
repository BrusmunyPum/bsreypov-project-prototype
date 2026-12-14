# M0 (prototype clean-up, kick-off decisions) and M1 (foundation) tasks for SPC-BMS.
# One record per WMS task. build.py turns these into the import file and the review document.
from common import T, L, A, W, Q

# ───────────────────────── M0 · Prototype clean-up and sign-off ─────────────────────────
ACT = "M0-PROTO"
T("P01", ACT, 1, "Prototype | Login | ROLE_NAME_EN crash on every page", "Prototype", "Bug", "Highest", L, 1, [],
  goal="The working copy of the prototype opens again. data.js uses ROLE_NAME_EN, which is defined nowhere, so every page stops with a ReferenceError and nobody can sign in.",
  where={"Files": "prototype/demo/shared/scripts/data.js (line ~653, role builder R())",
         "Rules": "prototype/AGENTS.md and ui_rule.md before touching demo pages"},
  flow=["Define ROLE_NAME_EN next to the role list (English name per role id) or read it from i18n.js.",
        "Reload index.html with the browser console open.",
        "Sign in with every account in demo-accounts.md (password and PIN 111111)."],
  done=["No ReferenceError in the console on index.html",
        "All 12 demo accounts sign in and land on their home page"],
  tests=["Open the 103 pages as owner: no script error (same sweep as the review)"],
  notin=["The other undefined names: separate task"])

T("P02", ACT, 1, "Prototype | Scripts | STOCK_MOVE_TYPE, THIS_DEVICE_KEY, SESSION not defined", "Prototype", "Bug", "Highest", L, 2, ["P01"],
  goal="Finish the unsaved English-switch work so the prototype has no undefined names left.",
  where={"Files": "prototype/demo/shared/scripts/ops-data.js (STOCK_MOVE_TYPE, line ~37) · portal.js (THIS_DEVICE_KEY used before it is set, SESSION)"},
  flow=["Define STOCK_MOVE_TYPE before ops-data.js uses it.",
        "Move the THIS_DEVICE_KEY assignment above its first use.",
        "Replace the bare SESSION reference with the session helper used elsewhere in portal.js.",
        "Commit the prototype once all pages open."],
  done=["No ReferenceError on any of the 103 pages for owner, manager and cashier",
        "Prototype committed with a message that lists the fixes"],
  tests=["Repeat the page sweep for 3 roles"])

T("P03", ACT, 1, "Prototype | Invoices | Cashier sidebar shows branch manager title", "Prototype", "Bug", "Normal", Q, 1, ["P02"],
  goal="On the invoices and customers pages the cashier's sidebar header says «អ្នកគ្រប់គ្រងសាខា» (branch manager). It must say «អ្នកគិតលុយ».",
  where={"Files": "prototype/demo/manager/invoices/*.html · manager/customers/*.html · shared/scripts/ui-components.js (sidebar header)",
         "Copy": "Any cashier page that already shows the right title, e.g. cashier/receipts/receipts.html"},
  flow=["Find where the sidebar picks its title (it uses the page folder, not the signed-in role).",
        "Take the title from the signed-in person's role instead."],
  done=["Cashier sees «អ្នកគិតលុយ» on invoices, customers and every other page",
        "Manager still sees «អ្នកគ្រប់គ្រងសាខា»"])

T("P04", ACT, 1, "Prototype | Customers | Cashier sees all customer debts and credit limits", "Prototype", "Improvement", "Normal", L, 2, ["P02"],
  goal="A cashier takes a customer payment without seeing every wholesale customer's debt and credit limit.",
  where={"Files": "prototype/demo/manager/customers/customers.html · manager/invoices/*.html · shared/scripts/portal.js (PAGE_PERMS)",
         "Rules": "docs/roles-and-access.md (payment.receive vs customer.manage)"},
  flow=["Add a 'take payment' view: search one customer by name or phone, show only that customer's open invoices.",
        "Keep the full list and credit limits for customer.manage."],
  rules=["Credit limits and other customers' balances are hidden without customer.manage"],
  done=["Cashier can find one customer and record a payment",
        "Cashier cannot see the full customer list or any credit limit"])

T("P05", ACT, 1, "Prototype | Roles | Label demo roles as examples the owner can edit", "Prototype", "Improvement", "Normal", Q, 1, ["P02"],
  goal="The client understands that the 11 demo roles are examples: the real system starts with 6 roles plus optional templates the owner can switch on, edit or remove.",
  where={"Files": "prototype/demo/index.html (demo account picker) · admin/roles/roles.html · prototype/demo-accounts.md"},
  flow=["Add one line under the demo account list and on the roles page (Khmer + English).",
        "Mark the 6 default roles and the 5 optional templates."],
  done=["Login page and roles page show the note",
        "demo-accounts.md lists default roles and templates"])

T("P06", ACT, 1, "Prototype | Brand | One product name on every page", "Prototype", "Improvement", "Low", Q, 2, ["P02", "C01"],
  goal="The prototype uses one product name. Today pages say BMS, SP Group Business and SPG System.",
  where={"Files": "prototype/demo/**/*.html titles and headers · shared/scripts/ui-components.js · docs/README.md"},
  flow=["Use the name agreed with the client in C01.", "Search all pages for the old names and replace them."],
  done=["Only the agreed name appears in titles, headers and the guide"])

ACT = "M0-SIGNOFF"
T("C01", ACT, 1, "Client | Sign-off | One final version of price, payments and warranty", "Client", "Task", "Highest", L, 2, [],
  goal="One signed version of the terms. Today the quotation, the 9 Dec agreement and the 10 Dec revised agreement disagree on price ($2,350 / $2,500), payments (40/30/30 or 30/30/40) and warranty (6, 9 or 12 months).",
  where={"Files": "prototype/sp-doc/Qoutation.pdf · Service Agreement.pdf · Service Agreement (Revised).docx"},
  flow=["Pick the version to keep (the revised agreement is the latest).",
        "Ask the client to sign it and to confirm in writing that the other two are replaced.",
        "Save the signed copy in sp-doc and update the Google Sheet Settings."],
  done=["Signed agreement saved in sp-doc",
        "Client confirmed in writing that the older versions are replaced",
        "Google Sheet Settings match the signed terms"])

T("C02", ACT, 1, "Client | Sign-off | Client approves prototype as scope (roles, online later, payroll)", "Client", "Task", "Highest", L, 3, ["P05", "C01"],
  goal="Written approval of what will be built, because the revised agreement makes the prototype the scope.",
  where={"Files": "prototype review deck · docs/README.md (Scope) · review-and-recommendations.md (A1-A12)"},
  flow=["Walk the client through the prototype (owner, manager, cashier, warehouse).",
        "Agree in writing: 6 default roles + 5 templates; online shop, Telegram ordering, PayWay and COD are later; payroll in or out; export and printouts.",
        "Record the answers in the Decisions sheet."],
  done=["Client email or signed note confirming the scope",
        "Decisions sheet updated (payroll, online, roles)"])

T("D01", ACT, 1, "Decision | Stack | ORM, migrations and validator", "Decision", "Task", "High", L, 1, [],
  goal="The team uses one database library and one validator from day one.",
  where={"Rules": "docs/technical-build-plan.md §12 · project-structure-plan.md §1 (TypeORM recommended)",
         "Files": "Google Sheet → TechStack and Decisions tabs"},
  flow=["Confirm TypeORM + class-validator (already used in the WMS API, so the team knows them).",
        "Write the choice and the reason in the Decisions tab."],
  done=["Decision row filled in with date and reason"])

T("D02", ACT, 1, "Decision | Auth | Session design: access + refresh token or server session", "Decision", "Task", "High", L, 2, [],
  goal="Login and till sign-in are built on an agreed session model.",
  where={"Rules": "docs/technical-build-plan.md §10 (sessions expire; deactivating a user ends their sessions)"},
  flow=["Compare access + refresh tokens with server sessions for: till PIN sign-in, forced logout, multi-device.",
        "Choose, and set expiry times (access, refresh, till session).",
        "Write it in the Decisions tab and tell Panhavorn before A04."],
  done=["Decision row filled in with expiry times",
        "Panhavorn confirmed he can start the login API with it"])

# ───────────────────────── M1 · Foundation ─────────────────────────
ACT = "T-001"
T("F01", ACT, 1, "Decision | Repo | Git host, CI provider, folder layout by flow", "Decision", "Task", "High", L, 1, [],
  goal="The team agrees where the code lives, which CI runs it and how folders are named, before anyone writes code.",
  where={"Rules": "docs/project-structure-plan.md §1-§3 (folders by flow, one name everywhere) · technical-build-plan.md §7",
         "Files": "Google Sheet → Decisions tab"},
  flow=["Choose the Git host and CI (e.g. the company GitLab, like WMS).", "Confirm folders by business flow with two-digit numbers (01-account … 14-webhook).", "Write both in the Decisions tab."],
  done=["Decision rows filled in with date and reason", "Every developer has access to the repository"])

T("F02", ACT, 1, "Foundation | Repo | pnpm workspace with api, web, contract, report, deploy", "DevOps", "Feature", "Highest", L, 3, ["F01"],
  goal="One repository that every developer can clone and run with one install.",
  where={"Files": "repository root: package.json (pnpm workspace) · api/ (NestJS) · web/ (Angular) · contract/ · report/ · deploy/",
         "Rules": "docs/project-structure-plan.md §4 (folder structure)"},
  flow=["Create the workspace and the five folders.", "api: NestJS app; web: Angular app; contract: TypeScript package used by both.", "pnpm dev starts api and web together."],
  done=["Fresh clone → pnpm install → pnpm dev starts api and web", "contract/ can be imported from api and web"])

T("F03", ACT, 1, "Foundation | Repo | Lint, format and commit-message rules", "DevOps", "Feature", "High", L, 2, ["F02"],
  goal="Code looks the same whoever writes it, and commit messages are readable.",
  where={"Files": "eslint config · prettier config · commitlint · git hooks", "Rules": "docs/technical-build-plan.md §7 (commit format type: summary)"},
  flow=["ESLint + Prettier for api, web and contract.", "Commit message check: feat|fix|docs|chore|test: summary.", "Run both on commit."],
  rules=["No AI or tool attribution lines in commits or pull requests (project rule)"],
  done=["Lint runs on commit and in CI", "A wrong commit message is refused"])

T("F04", ACT, 1, "Foundation | Repo | Script: api and web resources folders must match", "DevOps", "Feature", "Normal", A, 3, ["F02"],
  goal="Every feature has the same folder name in api and web, so the other half is always easy to find.",
  where={"Files": "scripts/check-folders.mjs · CI job", "Rules": "docs/project-structure-plan.md §3 (automatic check) and §5 (allowed differences)"},
  flow=["Compare api/src/app/resources and web/src/app/resources.", "Allow only the listed differences (04-apps, 04-customer-display, 14-webhook).", "Fail the push when they differ."],
  done=["A folder on one side only fails CI with a clear message"])

ACT = "T-002"
T("F05", ACT, 1, "CI | Pipeline | Install, lint, type-check and build on every push", "DevOps", "Feature", "Highest", A, 4, ["F02"],
  goal="A broken push is caught within minutes.",
  where={"Files": "CI config (.gitlab-ci.yml or equivalent)", "Rules": "docs/technical-build-plan.md §7 (CI on every push)"},
  flow=["Jobs: install (cached), lint, type-check, build api and web."],
  done=["Red pipeline on a broken push", "Pipeline under 10 minutes"])

T("F06", ACT, 2, "CI | Pipeline | Unit tests with a test PostgreSQL", "DevOps", "Feature", "High", A, 4, ["F05", "A01"],
  goal="Tests run against a real, fresh database on every push.",
  where={"Files": "CI config · api/test/ setup"},
  flow=["PostgreSQL service in CI; run migrations; run unit and e2e tests."],
  done=["Tests run against a fresh database in CI"])

T("F07", ACT, 2, "CI | Review | Pull-request template with Definition of Done; block merge on red CI", "DevOps", "Feature", "Normal", L, 2, ["F05"],
  goal="Every pull request is checked against the same list before merge.",
  where={"Files": "merge request template · branch protection on main", "Rules": "docs/technical-build-plan.md §8 (13-point Definition of Done)"},
  flow=["Template with the 13 DoD checkboxes.", "Protect main: merge only with green CI and one approval."],
  done=["New pull requests show the DoD checklist", "Merge is blocked while CI is red"])

ACT = "T-003"
T("A01", ACT, 1, "DB | Migrations | Migration tool setup and first migration", "API", "Feature", "High", A, 4, ["D01", "F02"],
  goal="Every database change goes through a versioned migration that can run up and down.",
  where={"API": "api/src/database/migrations/ · api/src/config/ (TypeORM data source)",
         "Rules": "docs/technical-build-plan.md §3 (migrations versioned and reversible)"},
  flow=["Add the TypeORM data source config and the pnpm scripts migrate:create, migrate:up, migrate:down.",
        "Create the first empty migration and run it locally and in CI."],
  done=["pnpm migrate:up and migrate:down work locally",
        "CI runs migrations against the test database"])

T("A02", ACT, 1, "DB | Base | Base entity: id, company/branch id, created and updated by/at", "API", "Feature", "High", A, 4, ["A01"],
  goal="All tables share the same id and audit columns, so nobody re-invents them.",
  where={"API": "api/src/app/model/_base/base.entity.ts",
         "Rules": "docs/database/README.md (column names) · technical-build-plan.md §3 (one database = one company)"},
  flow=["Base entity: uuid id, created_at/by, updated_at/by, deleted_at.",
        "Mixins: CompanyScoped (company_id) and BranchScoped (branch_id).",
        "Short README note on which mixin to use."],
  done=["New tables extend the base entity", "Example entity in the README"])

T("A03", ACT, 2, "Contract | Enums | Status lists shared by api and web", "Contract", "Feature", "Normal", A, 3, ["A01"],
  goal="Statuses are written once and used by both API and Web, so a typo cannot split them.",
  where={"Files": "contract/enums/ (order-status.ts, payment-method.ts, request-status.ts, transfer-status.ts)",
         "Rules": "review-and-recommendations.md A8 (transfer) and A9 (request) status flows"},
  flow=["Copy the status lists from the prototype (data.js / ops-data.js).",
        "Export them from contract/index.ts; import them in one API and one Web file as an example."],
  done=["Enums exist for order, payment, request and transfer", "Both api and web build with them"])

T("A04", ACT, 2, "DB | Seed | Demo company, branches and 12 demo accounts", "API", "Feature", "High", A, 6, ["A02", "B01"],
  goal="One command loads the same demo company as the prototype, so the team and the client test with familiar data.",
  where={"API": "api/src/database/seed/",
         "Copy": "prototype/demo/shared/scripts/data.js (company, branches, people) · prototype/demo-accounts.md"},
  flow=["Seed company, businesses, branches, warehouse and tills from data.js.",
        "Seed the 12 demo accounts with password and PIN 111111 (development and staging only).",
        "pnpm seed resets and reloads."],
  rules=["Never runs in production: refuse when NODE_ENV=production"],
  done=["pnpm seed loads the demo company", "Every demo account signs in on staging", "Seed refuses to run in production"])

T("A05", ACT, 2, "Contract | Money | USD and KHR rounding with exact decimals", "Contract", "Feature", "High", L, 4, ["F02"],
  goal="Money is calculated the same way in API and Web, with exact decimals and the shop's riel rounding.",
  where={"Files": "contract/money.ts · contract/money.spec.ts",
         "Rules": "docs/business-flows.md (Till and shifts) · technical-build-plan.md §3 (exact decimals, rate stored per sale)"},
  flow=["Decimal type (no float), toKhr(usd, rate), change in USD + KHR, KHR rounding to 100៛.",
        "Unit tests with the demo sale: 2 waters $1.00 = 4,100៛ at 4,100, paid $5 → change $4.00."],
  done=["money.ts has unit tests for rounding and change", "API and Web import it"])

T("A06", ACT, 2, "Contract | Types | Generate API types for web (pnpm gen:api)", "Contract", "Feature", "High", L, 3, ["A01"],
  goal="When an API field changes, the web build fails until the screen is fixed.",
  where={"Files": "contract/generated/ · api OpenAPI setup · package.json script gen:api",
         "Rules": "docs/project-structure-plan.md §4 (contract/)"},
  flow=["Expose OpenAPI from NestJS.", "pnpm gen:api writes TypeScript types into contract/generated.", "CI runs gen:api and fails on a diff."],
  done=["pnpm gen:api works", "Changing a DTO field breaks the web build until fixed"])

ACT = "T-004"
T("A07", ACT, 1, "Account | Login | Password sign-in API (argon2 hash)", "API", "Feature", "High", A, 6, ["A02", "D02"],
  goal="Staff sign in to the portal with phone or username and password.",
  where={"API": "api/src/app/resources/01-account/01-login/ (login.controller.ts, login.service.ts, login.dto.ts)",
         "Endpoint": "POST /api/account/login · POST /api/account/logout",
         "Copy": "prototype/demo/index.html (login form, Khmer messages)",
         "Rules": "docs/technical-build-plan.md §10 (hashed passwords, rate limits)"},
  flow=["Hash passwords with argon2; never log them.", "Return tokens as decided in D02.", "Wrong password returns errors.auth.invalid."],
  done=["Right password signs in, wrong one returns the Khmer error key", "Passwords are stored hashed"],
  tests=["Unit tests: right, wrong, unknown user, deactivated user"])

T("A08", ACT, 2, "Account | Login | Lock account after 5 wrong passwords; owner unlocks", "API", "Feature", "High", A, 4, ["A07"],
  goal="Meet the agreement: after 5 wrong passwords the account locks until the owner unlocks it (the prototype only pauses for 60 seconds).",
  where={"API": "api/src/app/resources/01-account/01-login/ · 03-setup/04-staff/ (unlock action)",
         "Endpoint": "POST /api/setup/staff/:id/unlock",
         "Rules": "Service Agreement (lockout after 5 wrong passwords)"},
  flow=["Count failed attempts per account; lock on the 5th.", "Locked account refuses even the right password.", "Owner unlock resets the count and writes an audit entry."],
  done=["6th try refused with errors.auth.locked", "Owner can unlock; the audit log shows who unlocked"],
  tests=["Unit tests for the counter, lock and unlock"])

T("A09", ACT, 2, "Account | Session | Access and refresh tokens, expiry, sign out", "API", "Feature", "High", A, 5, ["A07"],
  goal="Sessions expire and can be ended.",
  where={"API": "api/src/app/common/guards/ · resources/01-account/01-login/", "Endpoint": "POST /api/account/refresh"},
  flow=["Implement the D02 design.", "Refresh rotates the refresh token.", "Sign out revokes the session."],
  done=["Expired token refused", "Sign out ends the session on that device"])

T("A10", ACT, 2, "Account | Session | Deactivated user is signed out everywhere", "API", "Feature", "High", A, 2, ["A09"],
  goal="When the owner deactivates someone, they lose access at once.",
  where={"API": "api/src/app/common/guards/ (session check)"},
  flow=["Deactivating a user revokes all their sessions.", "Every request checks the session is still valid."],
  done=["After deactivation the user's next request fails on every device"])

T("A11", ACT, 2, "Account | Till | Register a till device (owner)", "API", "Feature", "High", L, 4, ["A09"],
  goal="Only registered tills can use quick PIN sign-in.",
  where={"API": "api/src/app/resources/01-account/02-till-device/",
         "Endpoint": "POST /api/account/till-device · DELETE /api/account/till-device/:id",
         "Rules": "docs/technical-build-plan.md §10 (PIN login only on registered tills)"},
  flow=["Owner registers this browser as till X of branch Y; store a device key.", "Owner can remove a till."],
  rules=["Only the owner registers or removes tills"],
  done=["Registered till can use PIN sign-in", "Removed till falls back to password sign-in"],
  notin=["PIN sign-in itself (A12)"])

T("A12", ACT, 3, "Account | Till | PIN sign-in: pick your name, then PIN", "API", "Feature", "High", A, 5, ["A11"],
  goal="Two staff with the same PIN stay two different people (the prototype signs in by PIN alone).",
  where={"API": "api/src/app/resources/01-account/02-till-device/",
         "Endpoint": "GET /api/account/till/:deviceKey/staff · POST /api/account/till/pin",
         "Copy": "prototype/demo/index.html (till mode)"},
  flow=["List staff of that till's branch.", "Sign in with person id + PIN; PIN hashed like passwords.", "Same lockout rule as A08."],
  done=["Two people with PIN 111111 sign in as themselves", "PIN sign-in refused on an unregistered device"],
  tests=["Unit tests: right PIN, wrong PIN, other branch's person, unregistered device"])

T("A13", ACT, 1, "Account | Login | Login page (port index.html)", "Web", "Feature", "High", W, 5, ["W01", "W04"],
  goal="Staff sign in on the real web app with the same look as the prototype.",
  where={"Web": "web/src/app/resources/01-account/01-login/", "Page": "/login",
         "Copy": "prototype/demo/index.html (layout, Khmer text, error and lock messages)"},
  flow=["Build the form with the shared UI parts.", "Call the login API through the one API client.", "Show the Khmer message for each error key, including locked."],
  done=["Same look as the demo at 1366x768 and on phone", "Wrong password and locked account show the right Khmer message"])

T("A14", ACT, 3, "Account | Till | Till sign-in screen: staff list + PIN pad", "Web", "Feature", "High", W, 5, ["A12", "W03", "W06"],
  goal="On a registered till, staff tap their name and enter a PIN.",
  where={"Web": "web/src/app/resources/01-account/02-till-device/", "Page": "/till/sign-in",
         "Copy": "prototype/demo/index.html (till mode, PIN pad)"},
  flow=["Show the branch staff list.", "Tap a name → PIN pad (shared PIN box) → sign in.", "Unregistered device → show password sign-in."],
  done=["Works with keyboard and touch at 1366x768", "Wrong PIN shows the Khmer error and the lock after 5 tries"])

T("A15", ACT, 2, "Account | Profile | Header menu: profile, change password/PIN, sign out", "Web", "Feature", "Normal", W, 4, ["A13"],
  goal="Everyone can change their password or PIN and sign out from the header.",
  where={"Web": "web/src/app/resources/01-account/03-profile/ · layout/portal (header)",
         "Endpoint": "PUT /api/account/profile/password · PUT /api/account/profile/pin"},
  flow=["Header avatar menu: profile, change password, change PIN, sign out.", "Changing a PIN asks for the old PIN."],
  done=["Password and PIN change work", "Sign out returns to /login"],
  notin=["The API endpoints for change password/PIN are built by Panhavorn inside A09 if not present; agree in the task chat."])

T("A16", ACT, 2, "Core | Auth | Route guard, token refresh, back to login when expired", "Web", "Feature", "High", W, 4, ["A13", "A09"],
  goal="No page opens without a valid session, and an expired session refreshes quietly or returns to login.",
  where={"Web": "web/src/app/core/auth/ (auth.guard.ts, auth.interceptor.ts)"},
  flow=["Guard all routes except /login and /till/sign-in.", "Interceptor refreshes the token once on 401, then logs out."],
  done=["Opening any page without a session goes to /login", "Expired access token refreshes without the user noticing"])

T("A17", ACT, 3, "Test | Auth | Sign-in, lockout and session tests", "Test", "Task", "High", L, 4, ["A08", "A10", "A12"],
  goal="Prove the sign-in rules before anything is built on them.",
  where={"API tests": "api/test/01-account/auth.e2e-spec.ts", "Demo users": "prototype/demo-accounts.md"},
  flow=["Cases: right/wrong password, 5 wrong then right (locked), owner unlock, deactivated user, PIN on unregistered device, two staff with same PIN."],
  done=["All cases pass in CI", "Walk-through of login and till sign-in on staging noted in the task chat"])

ACT = "T-005"
T("B01", ACT, 1, "Contract | Permissions | permissions.ts from prototype PAGE_PERMS", "Contract", "Feature", "High", L, 4, ["F02"],
  goal="One list of permissions for API and Web, with Khmer names.",
  where={"Files": "contract/permissions.ts",
         "Copy": "prototype/demo/shared/scripts/portal.js (PAGE_PERMS, OWNER_ONLY_PERMS) · data.js (role permission lists)",
         "Rules": "docs/roles-and-access.md"},
  flow=["List every permission used in the prototype once, with name_kh and name_en.", "Mark owner-only permissions."],
  done=["Every permission in the demo is in the list", "Owner-only permissions are marked"])

T("B02", ACT, 1, "Contract | Features | features.ts: till, tables, kitchen, delivery …", "Contract", "Feature", "High", L, 2, ["B01"],
  goal="Feature switches per branch are named once.",
  where={"Files": "contract/features.ts", "Copy": "prototype/demo/admin/locations/locations.html (switches)"},
  flow=["List the switches the prototype has per location (till, tables, kitchen, invoices, delivery, online…)."],
  done=["Same switches as the demo locations page"])

T("B03", ACT, 2, "Access | Engine | Permission guard on every endpoint", "API", "Feature", "High", L, 6, ["B01", "A09"],
  goal="Every endpoint states its permission; one without a guard fails the tests.",
  where={"API": "api/src/app/shared/access/ (can.decorator.ts, permission.guard.ts)",
         "Rules": "docs/technical-build-plan.md §4 (guard per endpoint)"},
  flow=["@Can('perm') decorator + guard that reads the person's role permissions.", "A test lists all routes and fails if one has no @Can or @Public."],
  done=["Endpoint without a guard fails the route test", "Guard returns 403 with errors.access.denied"])

T("B04", ACT, 2, "Access | Engine | Branch scope: person sees only their branches", "API", "Feature", "High", L, 8, ["B03", "E01"],
  goal="Branch A staff can never read or change branch B data.",
  where={"API": "api/src/app/shared/access/ (branch-scope.guard.ts, scoped query helper)",
         "Rules": "docs/roles-and-access.md (scope: own / some / all)"},
  flow=["Resolve the person's branches (own, some, all).", "Guard checks :branchId in routes; query helper filters lists.", "Owner and 'all' roles skip the filter."],
  done=["Branch A user gets 403 for branch B data", "Lists only return the person's branches"])

T("B05", ACT, 2, "Access | Engine | Feature switch check per branch", "API", "Feature", "Normal", L, 3, ["B04"],
  goal="If tables are switched off at a branch, table endpoints refuse.",
  where={"API": "api/src/app/shared/access/ (feature.guard.ts)"},
  flow=["@Feature('tables') decorator checks the branch's switches."],
  done=["Tables off → table endpoints return errors.feature.off"])

T("B06", ACT, 2, "Access | Roles | Seed 6 default roles + 5 optional templates", "API", "Feature", "High", A, 4, ["B01", "A02"],
  goal="A new company starts with 6 roles; 5 more are ready to switch on.",
  where={"API": "api/src/database/seed/roles.seed.ts",
         "Copy": "prototype/demo/shared/scripts/data.js (role definitions, limits)"},
  flow=["Default: Owner, Manager, Cashier, Kitchen, Warehouse, Accountant.", "Templates (off): Area manager, Warehouse staff, Purchaser, Sales, Rider.", "Copy limits (discount, refund, adjust) from the prototype."],
  done=["6 roles active and 5 templates inactive after seed", "Permissions and limits match the prototype"])

T("B07", ACT, 3, "Access | Roles | Safety rules: owner-only powers, always one owner, no self-edit", "API", "Feature", "High", L, 4, ["B06"],
  goal="The owner cannot break the system by accident when editing roles.",
  where={"API": "api/src/app/shared/access/role-rules.ts", "Rules": "OWNER_ONLY_PERMS in prototype portal.js"},
  flow=["Owner-only permissions cannot be added to other roles.", "The last owner cannot be removed or demoted.", "Nobody edits their own role or limits."],
  done=["Each rule returns its own error key", "Unit tests cover the three rules"])

T("B08", ACT, 3, "Access | Roles | Role API: list, create, copy, edit, reset to default", "API", "Feature", "High", A, 6, ["B07"],
  goal="The owner manages roles: switch templates on, copy a role, edit permissions, reset to default.",
  where={"API": "api/src/app/resources/03-setup/05-role/",
         "Endpoint": "GET/POST /api/setup/role · PUT /api/setup/role/:id · POST /api/setup/role/:id/copy · POST /api/setup/role/:id/reset",
         "Rules": "role.manage permission · safety rules from B07"},
  flow=["CRUD + copy + reset, all behind @Can('role.manage').", "Use B07 rules for every change.", "Write an audit entry for every change."],
  done=["All endpoints work on staging as owner", "Every change is in the audit log"],
  tests=["Unit tests for copy and reset"])

T("B09", ACT, 3, "Setup | Role | Role editor screen (port admin/roles)", "Web", "Feature", "High", W, 8, ["B08", "W06"],
  goal="The owner switches a template on, copies a role and ticks permissions.",
  where={"Web": "web/src/app/resources/03-setup/05-role/", "Page": "/setup/role",
         "Copy": "prototype/demo/admin/roles/roles.html · edit-role.html"},
  flow=["List roles (default, template, custom).", "Edit page with permissions grouped like the prototype.", "Show API errors (owner-only, self-edit) in Khmer."],
  done=["Owner turns a template on, copies and edits a role", "Same grouping and text as the prototype"])

T("B10", ACT, 2, "Core | Access | can() and featureOn() in Angular; menus hide what you cannot use", "Web", "Feature", "High", W, 3, ["B01"],
  goal="Menus and buttons appear only when the person can use them.",
  where={"Web": "web/src/app/core/access/ (access.service.ts, *can directive)"},
  flow=["can(perm) and featureOn(feature) read the signed-in person's permissions and branch switches.", "Structural directive *can for buttons."],
  done=["Cashier menu shows only cashier pages"],
  notin=["Security: the API still checks everything (B03, B04)"])

T("B11", ACT, 3, "Test | Access | Role x endpoint permission table test", "Test", "Task", "High", L, 6, ["B04"],
  goal="One table-driven test proves who can call what.",
  where={"API tests": "api/test/access/permission-matrix.e2e-spec.ts"},
  flow=["Table: endpoint × demo role → expected status.", "Runs in CI for every new endpoint."],
  done=["Test runs in CI and covers every endpoint that exists"])

ACT = "T-006"
T("E02", ACT, 2, "Audit | Engine | audit_log table the app cannot update or delete", "API", "Feature", "High", A, 4, ["A02"],
  goal="The audit log cannot be changed, not even by the app.",
  where={"API": "api/src/app/model/audit/ · migration with GRANT INSERT, SELECT only",
         "Rules": "docs/technical-build-plan.md §3 and §10 (append-only)"},
  flow=["Table: who, action, entity, entity_id, before, after, approver, at.", "App database user gets INSERT and SELECT only."],
  done=["UPDATE or DELETE on audit_log fails for the app user"])

T("E03", ACT, 2, "Audit | Engine | audit.write(): who, what, when, before/after, approver", "API", "Feature", "High", A, 5, ["E02"],
  goal="Any module records a change with one call.",
  where={"API": "api/src/app/shared/audit/audit.service.ts"},
  flow=["audit.write({action, entity, before, after, approverId}) inside the caller's transaction."],
  done=["Example call used by the branch API", "Rolled-back transaction leaves no audit row"])

T("E04", ACT, 3, "Audit | Events | Log sign-in, failed sign-in, unlock, role and staff changes", "API", "Feature", "High", A, 4, ["E03", "A08"],
  goal="Security events are traceable.",
  where={"API": "resources/01-account · 03-setup/04-staff · 03-setup/05-role"},
  flow=["Call audit.write for sign-in, failed sign-in, lock, unlock, role change, staff change."],
  done=["Each event appears in the audit list"])

T("E05", ACT, 3, "Control | Audit | Audit list API: filter, paging (audit.view)", "API", "Feature", "Normal", L, 5, ["E03"],
  goal="Owner and accountant can search the audit log.",
  where={"API": "api/src/app/resources/11-control/05-audit/", "Endpoint": "GET /api/control/audit?from&to&person&action&page",
         "Copy": "prototype/demo/admin/audit/audit.html (filters)"},
  flow=["Paged list with filters, newest first.", "@Can('audit.view')."],
  done=["Cashier gets 403", "Filters match the prototype page"])

T("E06", ACT, 3, "Control | Audit | Audit log screen (port admin/audit)", "Web", "Feature", "Normal", Q, 6, ["E05", "W06"],
  goal="Owner reads who changed what, when.",
  where={"Web": "web/src/app/resources/11-control/05-audit/", "Page": "/control/audit", "Copy": "prototype/demo/admin/audit/audit.html"},
  flow=["Table with filters and pager; before/after shown in a side panel."],
  done=["Same filters and columns as the demo"])

ACT = "T-007"
T("E01", ACT, 2, "Setup | Branch | Company, business, branch, warehouse, till tables", "API", "Feature", "High", A, 5, ["A02"],
  goal="The company structure exists in the database.",
  where={"API": "api/src/app/model/03-setup/ (company, business, branch, warehouse, till)",
         "Rules": "docs/database/README.md · technical-build-plan.md §3 (org)"},
  flow=["Entities + migration; seed fills them (A04)."],
  done=["Migration up/down works", "Seed creates the demo company structure"])

T("E07", ACT, 2, "Setup | Branch | Branch API: list, create, edit, deactivate", "API", "Feature", "High", A, 5, ["E01", "B03"],
  goal="The owner manages branches through the API. First full slice the team copies.",
  where={"API": "api/src/app/resources/03-setup/01-branch/ (branch.controller.ts, branch.service.ts, branch.dto.ts, branch.service.spec.ts)",
         "Endpoint": "GET /api/setup/branch · GET /api/setup/branch/:id · POST /api/setup/branch · PUT /api/setup/branch/:id · PUT /api/setup/branch/:id/deactivate",
         "Copy": "prototype/demo/admin/branches/create-branch.html (name, phone, address, number of tills)",
         "Rules": "docs/project-structure-plan.md §5 (03-setup) · technical-build-plan.md §4"},
  flow=["DTOs: CreateBranchDto (name, phone, address, till_count 1-20), UpdateBranchDto.",
        "Every route has @Can('settings.manage') and the branch-scope guard.",
        "Deactivate sets is_active=false; never deletes. Refuse while a shift is open (errors.branch.open_shift).",
        "audit.write for create, edit, deactivate.",
        "Push the DTO first so Web can run pnpm gen:api."],
  rules=["Branch name unique per company (case ignored) → errors.branch.name_taken"],
  done=["All five endpoints work on staging as owner", "Cashier gets 403 on every endpoint", "Each change in the audit log", "Types generated for Web"],
  tests=["Service tests: create, duplicate name, edit, deactivate"])

T("E08", ACT, 2, "Setup | Branch | Branch list and form screen", "Web", "Feature", "High", W, 6, ["E07", "W02"],
  goal="The owner lists, adds, edits and deactivates branches, same look as the prototype.",
  where={"Web": "web/src/app/resources/03-setup/01-branch/ (branch.routes.ts, branch.api.ts, branch-list.component.ts, branch-form.component.ts)",
         "Page": "/setup/branch · /setup/branch/new · /setup/branch/:id",
         "Copy": "prototype/demo/admin/branches/branches.html · create-branch.html · edit-branch.html"},
  flow=["branch.api.ts uses the generated types.", "List: name, phone, tills, status; search; pager.", "Form with till count − / +; Khmer validation.", "Deactivate asks for confirmation."],
  done=["Owner can list, add, edit and deactivate on staging", "Cashier does not see the menu item", "API errors show in Khmer"])

T("E09", ACT, 3, "Setup | Location | Business type and feature switches (API)", "API", "Feature", "Normal", A, 4, ["E07", "B02"],
  goal="Each branch has a business type and its feature switches (till, tables, kitchen…).",
  where={"API": "api/src/app/resources/03-setup/02-location/", "Endpoint": "GET/PUT /api/setup/location/:branchId/features",
         "Copy": "prototype/demo/admin/locations/locations.html"},
  flow=["Read and save switches per branch; online and delivery stay locked (later phase, A1)."],
  rules=["online and delivery cannot be switched on in version 1"],
  done=["Owner turns tables on for one branch only", "Feature guard (B05) reads the new value"])

T("E10", ACT, 3, "Setup | Location | Business type and feature switches (screen)", "Web", "Feature", "Normal", Q, 4, ["E09", "W06"],
  goal="Owner switches features per branch on one page.",
  where={"Web": "web/src/app/resources/03-setup/02-location/", "Page": "/setup/location", "Copy": "prototype/demo/admin/locations/locations.html"},
  flow=["Grid of branches × switches, locked switches shown with the 'later' label."],
  done=["Same look and labels as the demo"])

T("E11", ACT, 3, "Setup | Staff | Staff API: role, branches, limits per person", "API", "Feature", "High", A, 6, ["B08", "E07"],
  goal="The owner adds staff, gives them a role, branches and limits.",
  where={"API": "api/src/app/resources/03-setup/04-staff/", "Endpoint": "GET/POST /api/setup/staff · PUT /api/setup/staff/:id · PUT /api/setup/staff/:id/deactivate",
         "Copy": "prototype/demo/admin/staff/staff.html · view-staff.html"},
  flow=["Fields: name, phone, role, branches, PIN, limits (discount %, refund $, adjust $).", "Deactivate ends all sessions (A10).", "Audit every change."],
  rules=["Limits cannot be higher than the role's limits", "Nobody edits their own role or limits (B07)"],
  done=["Owner adds a cashier to one branch", "Deactivated person is signed out everywhere"])

T("E12", ACT, 3, "Setup | Staff | Staff list and form screen (port admin/staff)", "Web", "Feature", "High", W, 8, ["E11", "W06"],
  goal="Owner manages staff on one screen.",
  where={"Web": "web/src/app/resources/03-setup/04-staff/", "Page": "/setup/staff", "Copy": "prototype/demo/admin/staff/staff.html · view-staff.html"},
  flow=["List with role and branch filters.", "Form: role, branches, limits, set PIN."],
  done=["Owner adds a cashier to one branch on staging", "Same layout as the demo"])

T("E13", ACT, 3, "Core | Scope | Header picker: all → business → branch", "Web", "Feature", "Normal", W, 4, ["E07", "W02"],
  goal="People with several branches choose which one they are looking at.",
  where={"Web": "web/src/app/core/scope/ · layout/portal header", "Copy": "prototype/demo (portal header branch picker)"},
  flow=["Picker lists the person's branches; choice kept per session.", "Pages reload for the chosen branch."],
  done=["Owner switches between all, a business and one branch"])

T("E14", ACT, 3, "Test | Branch & staff | Permission and scope tests", "Test", "Task", "High", L, 4, ["E07", "E11"],
  goal="Only the right people change branches and staff.",
  where={"API tests": "api/test/03-setup/branch-staff.e2e-spec.ts"},
  flow=["Owner, manager of branch A, cashier: every branch and staff endpoint.", "Manager of A cannot edit branch B or its staff."],
  done=["Table-driven test in CI", "Walk-through notes in the task chat"])

ACT = "T-008"
T("W01", ACT, 1, "Web | Style | Tailwind build with demo tokens, Kantumruy Pro, dark mode", "Web", "Feature", "High", W, 6, ["F02"],
  goal="The real app looks like the prototype without loading anything from a CDN.",
  where={"Web": "web/src/styles/ (tailwind.config, custom.css, portal.css from the demo)", "Copy": "prototype/demo/shared/styles/ · ui_rule.md"},
  flow=["Tailwind build step with the demo colour tokens.", "Kantumruy Pro served locally.", "Dark mode as in the demo."],
  done=["No CDN requests in the network tab", "Colours match the demo side by side"])

T("W02", ACT, 1, "Web | Layout | Portal layout: sidebar + header", "Web", "Feature", "High", W, 6, ["W01"],
  goal="Owner and manager pages share one layout.",
  where={"Web": "web/src/app/layout/portal/", "Copy": "prototype/demo/shared/scripts/ui-components.js (sidebar, header)"},
  flow=["Sidebar with menu from W05, header with branch picker slot and profile menu slot."],
  done=["Matches the demo portal at 1366x768 and on phone"])

T("W03", ACT, 2, "Web | Layout | Till layout: full screen for POS and kitchen", "Web", "Feature", "High", Q, 3, ["W01"],
  goal="Till and kitchen screens use the whole screen with large touch targets.",
  where={"Web": "web/src/app/layout/till/", "Copy": "prototype/demo/cashier/terminal/pos-terminal.html (frame only)"},
  flow=["No sidebar; top bar with branch, till, person and sign out."],
  done=["Till pages open in the till layout"])

T("W04", ACT, 1, "Web | Http | One API client: token, branch, Khmer error keys, one-time key", "Web", "Feature", "High", W, 5, ["F02"],
  goal="Every screen calls the API the same way.",
  where={"Web": "web/src/app/core/http/ (api.client.ts, error-map.ts)"},
  flow=["Adds token and selected branch to every call.", "Maps error keys to Khmer text.", "Adds an Idempotency-Key header on create calls."],
  done=["All screens use it; no direct fetch or HttpClient elsewhere (lint rule)"])

T("W05", ACT, 2, "Web | Navigation | Menu lists for each kind of user", "Web", "Feature", "Normal", W, 4, ["W02", "B10"],
  goal="The menu is one list, filtered by permission.",
  where={"Web": "web/src/app/layout/navigation/menu.ts", "Copy": "prototype/demo/shared/scripts/portal.js (menu definitions)"},
  flow=["Copy menu groups and labels from the prototype; each item names its permission."],
  done=["Owner sees 8 menu items like the demo", "Cashier sees only cashier items"])

T("W06", ACT, 2, "Web | UI | Port buttons, inputs, dropdown, date picker", "Web", "Feature", "High", Q, 8, ["W01"],
  goal="Shared form parts behave like the prototype's ui-components.js.",
  where={"Web": "web/src/app/shared/ui/ (button, input, select, date-picker)", "Copy": "prototype/demo/shared/scripts/ui-components.js · ui_rule.md"},
  flow=["Angular standalone components with signals.", "One demo page /dev/ui that shows every part."],
  done=["/dev/ui shows every part in light and dark mode"])

T("W07", ACT, 3, "Web | UI | Port table, pager, tabs, dialog, toast, PIN box", "Web", "Feature", "High", Q, 8, ["W06"],
  goal="Shared list and dialog parts, with the keyboard shortcuts from ui_rule.md.",
  where={"Web": "web/src/app/shared/ui/ (table, pager, tabs, dialog, toast, pin-box)", "Copy": "prototype/demo/shared/scripts/ui-components.js · ui_rule.md"},
  flow=["Build each part; add them to /dev/ui."],
  done=["Keyboard shortcuts work as in ui_rule.md", "PIN box used by A14"])

T("W10", ACT, 3, "Realtime | Gateway | WebSocket gateway: sign-in check, per-branch channels", "API", "Feature", "Normal", L, 2, ["A09"],
  goal="The server can tell open screens that something changed, only to people allowed to see it.",
  where={"API": "api/src/app/realtime/ (realtime.gateway.ts)",
         "Rules": "docs/project-structure-plan.md §6 (WebSocket never carries data, only ids) · technical-build-plan.md §4 (authorise per channel)"},
  flow=["Authenticate on connect with the session token.", "Join the person's branch channels; emit(event, id) helper for modules."],
  done=["Unauthenticated connection refused", "A test event reaches only the right branch"])

T("W08", ACT, 3, "Web | Realtime | One WebSocket connection; reconnect then reload", "Web", "Feature", "Normal", W, 2, ["W04", "W10"],
  goal="Live screens get 'something changed' messages and recover after a disconnect.",
  where={"Web": "web/src/app/core/realtime/",
         "Rules": "docs/project-structure-plan.md §6 (WebSocket never carries data, only ids)"},
  flow=["One connection after sign-in.", "Screens subscribe to an event and reload their data when it arrives.", "On reconnect, the open screen reloads its data."],
  done=["Lost connection shows a banner and recovers"],
  notin=["The server gateway (W10)"])

T("W09", ACT, 3, "Milestone | Check | Sign in → branch page → live message end to end", "Test", "Task", "High", L, 2, ["E08", "W08", "V03"],
  goal="Prove the whole path works on staging before M2 starts.",
  where={"Files": "staging URL · demo accounts"},
  flow=["Sign in as owner on staging, open branches, edit one, see the live update in a second browser."],
  done=["Recorded walk-through on staging attached to the task"])

ACT = "T-009"
T("I01", ACT, 2, "Web | i18n | Khmer text files and translate setup (Khmer default)", "Web", "Feature", "Normal", Q, 4, ["W01"],
  goal="All text comes from language files, Khmer by default.",
  where={"Web": "web/public/i18n/kh.json · en.json · core/i18n/"},
  flow=["Translate pipe and service; lint rule against Khmer text inside components."],
  done=["No Khmer text hard-coded in components"])

T("I02", ACT, 3, "Web | i18n | Move shared strings from prototype i18n.js", "Web", "Feature", "Normal", Q, 6, ["I01"],
  goal="Menus, buttons and errors use the same words as the prototype.",
  where={"Copy": "prototype/demo/shared/scripts/i18n.js", "Web": "web/public/i18n/kh.json · en.json"},
  flow=["Copy keys for menus, buttons, statuses and error messages."],
  done=["Menus, buttons and error messages come from kh.json"])

T("I03", ACT, 4, "Web | i18n | Khmer / English switch in profile", "Web", "Feature", "Low", Q, 3, ["I02", "A15"],
  goal="Each person chooses Khmer or English.",
  where={"Web": "web/src/app/resources/01-account/03-profile/"},
  flow=["Switch in the profile menu; saved on the server with the profile."],
  done=["Choice kept after signing out and in"])

T("I04", ACT, 2, "Web | Format | Money (USD / KHR) and Khmer date pipes", "Web", "Feature", "High", Q, 4, ["A05"],
  goal="Money and dates display the same everywhere.",
  where={"Web": "web/src/app/shared/pipes/ (money.pipe.ts, khmer-date.pipe.ts)"},
  flow=["Use contract/money.ts; Khmer month names and digits as in the prototype."],
  done=["Same rounding and format as the prototype receipts"])

T("I05", ACT, 4, "Test | i18n | Khmer text check at till size", "Test", "Task", "Normal", Q, 3, ["I02"],
  goal="No Khmer text is cut off on the till screen size.",
  where={"Files": "every M1 screen at 1366x768"},
  flow=["Open each screen at 1366x768 and on phone; note cut text with screenshots."],
  done=["List of fixes added as comments; fixed or new tasks created"])

ACT = "T-010"
T("V01", ACT, 1, "DevOps | Local | Docker compose: app + PostgreSQL", "DevOps", "Feature", "High", L, 3, ["F02"],
  goal="A new developer runs everything with one command.",
  where={"Files": "deploy/docker-compose.yml · README.md (Getting started)"},
  flow=["Compose with PostgreSQL and the app; .env.example with every variable."],
  done=["Fresh clone → pnpm i → docker compose up → app on localhost"])

T("V02", ACT, 2, "DevOps | Staging | Staging server, HTTPS, reverse proxy", "DevOps", "Feature", "High", L, 8, ["V01"],
  goal="The team and later the client test on a real server.",
  where={"Files": "deploy/ (nginx, Dockerfile)", "Rules": "docs/technical-build-plan.md §6"},
  flow=["Server, HTTPS certificate, reverse proxy to the app."],
  done=["https://staging… opens the login page"])

T("V03", ACT, 3, "DevOps | Staging | Auto-deploy main to staging", "DevOps", "Feature", "High", L, 6, ["V02"],
  goal="Every merge to main is on staging within minutes.",
  where={"Files": "CI config · deploy/"},
  flow=["CI job: build image, run migrations, restart."],
  done=["Merge to main → staging updated without manual steps"])

T("V04", ACT, 2, "DevOps | Secrets | Secrets in environment; staging and production differ", "DevOps", "Feature", "High", L, 3, ["V02"],
  goal="No secret is in Git, and staging cannot reach production data.",
  where={"Files": "server environment · CI variables · .env.example"},
  flow=["Move DB password, JWT secret, bot token to CI/server variables."],
  done=["git grep finds no secret", "Staging and production use different values"])

T("V05", ACT, 2, "DevOps | Network | Database not reachable from internet; firewall", "DevOps", "Feature", "High", L, 3, ["V02"],
  goal="Only the app talks to the database.",
  where={"Files": "server firewall rules"},
  flow=["Close 5432 to the outside; allow only the app container."],
  done=["Port 5432 closed from outside (checked from another network)"])

ACT = "T-011"
T("X01", ACT, 4, "Data | Import | Excel templates: products, staff, opening stock (Khmer headers)", "API", "Feature", "Normal", A, 3, [],
  goal="The client fills in their real data in a template we can import.",
  where={"Files": "api/src/app/resources/04-catalog/05-import/templates/*.xlsx", "Copy": "prototype/demo/admin/products/import-products.html"},
  flow=["Three templates with Khmer and English headers and one example row each."],
  done=["Templates download from the import page"])

T("X02", ACT, 4, "Data | Import | Import engine: check every row, show errors, all or nothing", "API", "Feature", "Normal", A, 8, ["A02"],
  goal="A bad file changes nothing and says exactly which rows are wrong.",
  where={"API": "api/src/app/shared/import/ (import.service.ts)"},
  flow=["Read the file, validate every row, collect errors with row numbers.", "Save in one transaction only when there are no errors."],
  done=["Bad row → nothing saved, row number and reason shown"],
  tests=["Unit tests: good file, one bad row, wrong headers"])

T("X03", ACT, 4, "Data | Import | Product import", "API", "Feature", "Normal", L, 5, ["X02", "G02"],
  goal="Load the client's products in one go.",
  where={"API": "api/src/app/resources/04-catalog/05-import/", "Endpoint": "POST /api/catalog/import/products"},
  flow=["Map template columns to the product service (G02); reuse its validation."],
  done=["500 products import in one go"])

T("X04", ACT, 5, "Data | Import | Staff and opening stock import", "API", "Feature", "Normal", A, 6, ["X02", "H02", "E11"],
  goal="Load staff and opening stock before go-live.",
  where={"API": "api/src/app/resources/04-catalog/05-import/", "Endpoint": "POST /api/catalog/import/staff · POST /api/catalog/import/opening-stock"},
  flow=["Opening stock goes through the stock ledger as an 'opening' movement."],
  rules=["Opening stock only once per branch and item"],
  done=["Opening stock appears in stock history as opening"])

T("X05", ACT, 5, "Data | Import | Import screen with preview and error list", "Web", "Feature", "Normal", Q, 8, ["X02", "W07"],
  goal="Owner uploads a file, sees a preview and the errors, then confirms.",
  where={"Web": "web/src/app/resources/04-catalog/05-import/", "Page": "/catalog/import", "Copy": "prototype/demo/admin/products/import-products.html"},
  flow=["Upload → preview first rows → error list → confirm."],
  done=["Same look as the prototype import page"])
