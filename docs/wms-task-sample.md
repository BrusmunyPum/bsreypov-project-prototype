# How SPC-BMS tasks will look in WMS (sample for approval)

**Status:** sample for review, 13 Dec 2026. Nothing is created yet. Internal: do not send to the client.

When you approve this format, every M0-M2 task is written the same way and loaded into the new SPC-BMS project.

## 1. Structure in WMS

```
Milestone (ដំណាក់កាល)   M1 · Foundation                         14 Dec 2026 – 14 Jan 2027
  Activity (សកម្មភាព)    T-007 · Branches and staff               owner: THA WInner
    Task                  Setup | Branch | Branch API            [API]   Winner
    Task                  Setup | Branch | Branch list and form  [Web]   Winner
    Task                  Setup | Branch | Permission and scope tests  [Test]  Sovannara
```

| WMS level | What it holds | Example |
|---|---|---|
| **Milestone** | One phase of the contract plan, with dates | M2 · Products, stock, purchasing, warehouse |
| **Activity** | One feature from the Google Sheet (T-0xx) | T-013 · Stock ledger |
| **Task** | One piece of work for one person, 1-10 hours | Stock \| Ledger \| Weighted average cost |

**Every task has:**

- **Title** `Area | Screen | What`, the same style as your PMS project.
- **One tag for the layer:** `API`, `Web`, `Test`, `DevOps`, `Contract`, `Decision`, `Prototype` or `Client`. A task never mixes API and Web any more; a feature that needs both gets two tasks.
- **Type:** Feature, Improvement, Bug or Task (as set up in WMS).
- **Owner, priority and due date** (end of its planned week).
- **A checklist:** the "done when" points. The developer ticks them; the reviewer checks them.
- **A description** in the format below.

M3-M8 are created as milestones and activities with dates only. Their tasks are written about two weeks before each starts.

Already finished work (repo, lint, CI: T-001 and T-002) is **not** created again. It stays marked Done in the Google Sheet.

## 2. Description format

```
GOAL
One or two sentences: what the user can do when this is finished, and why.

WHERE
API      api/src/app/resources/<area>/<feature>/   (controller, service, dto, spec)
Web      web/src/app/resources/<area>/<feature>/
Endpoint METHOD /api/<area>/<feature>
Page     /<area>/<feature>
Copy     demo/<prototype page>  (layout, fields and Khmer text)
Rules    docs/<file> section …

FLOW
1. Step by step, in the order the developer builds it.

RULES
- Business rules and permissions the code must enforce.

DONE WHEN   (same as the checklist)
- Observable results.

TESTS
- What the automated tests must prove.

DEPENDS ON
SPC-BMS-0xx  title   (must be finished first)

NOT IN THIS TASK
- What belongs to another task, so nobody builds it twice.
```

## 3. Three sample tasks (one feature, three layers)

### Sample A: `Setup | Branch | Branch API: list, create, edit, deactivate`

Tag `API` · Type Feature · Priority High · Owner **THA WInner** · Week 2 (due 24 Dec) · Activity T-007

```
GOAL
The owner can manage branches through the API: list, create, edit and
deactivate. This is the first full slice (Angular → NestJS → PostgreSQL)
the rest of the team copies.

WHERE
API      api/src/app/resources/03-setup/01-branch/
         branch.controller.ts · branch.service.ts · branch.dto.ts · branch.service.spec.ts
Endpoint GET    /api/setup/branch            (list, paged, search by name)
         GET    /api/setup/branch/:id
         POST   /api/setup/branch
         PUT    /api/setup/branch/:id
         PUT    /api/setup/branch/:id/deactivate
Copy     demo/admin/branches/create-branch.html (fields: name, phone, address, number of tills)
Rules    docs/project-structure-plan.md §5 (03-setup) · technical-build-plan.md §4

FLOW
1. DTOs: CreateBranchDto (name, phone, address, till_count 1-20), UpdateBranchDto.
2. Service uses the branch table from SPC-BMS-0xx (base entity: company_id,
   created_by, updated_by).
3. Every route has @Can('settings.manage') and the branch-scope guard.
4. Deactivate: sets is_active=false; never deletes. A branch with an open
   shift cannot be deactivated (return error key errors.branch.open_shift).
5. Write an audit entry for create, edit and deactivate (audit.write()).
6. Push the DTO first so Web can run `pnpm gen:api` and start the screen.

RULES
- Only owner and roles with settings.manage may call it.
- Branch name is unique per company (case ignored).
- Errors return a stable code + Khmer message key, never raw text.

DONE WHEN
- All five endpoints work on staging with the owner demo account.
- Cashier account gets 403 on every endpoint.
- Duplicate name returns errors.branch.name_taken.
- Each change appears in the audit log with before/after.
- OpenAPI types generated; Web can import them.

TESTS
- Service unit tests: create, duplicate name, edit, deactivate with open shift.
- Guard test: cashier, manager of another branch, owner.

DEPENDS ON
SPC-BMS-0xx  Setup | Branch | Company, business, branch, warehouse, till tables
SPC-BMS-0xx  Access | Engine | Permission guard on every endpoint

NOT IN THIS TASK
- The screen (SPC-BMS-0xx, Web).
- Business type and feature switches (T-007 location task).
```

Checklist: the five "Done when" lines, plus **Reviewed by Panhavorn or Brusmuny** (a frontend developer's API work is always reviewed).

### Sample B: `Setup | Branch | Branch list and form screen`

Tag `Web` · Type Feature · Priority High · Owner **THA WInner** · Week 2 (due 24 Dec) · Activity T-007

```
GOAL
The owner sees all branches, adds a new one and edits or deactivates it,
with the same look as the prototype.

WHERE
Web      web/src/app/resources/03-setup/01-branch/
         branch.routes.ts · branch.api.ts · branch-list.component.ts ·
         branch-form.component.ts
Page     /setup/branch  and  /setup/branch/new  and  /setup/branch/:id
Copy     demo/admin/branches/branches.html · create-branch.html · edit-branch.html
Rules    ui_rule.md (look, tabs, shortcuts) · web/core/http (one API client)

FLOW
1. branch.api.ts calls the endpoints using the generated types only.
2. List: table with name, phone, tills, status; search; pager (shared UI).
3. Form: name, phone, address, till count with − / + (like the prototype),
   Khmer validation messages from kh.json.
4. Deactivate asks for confirmation in the shared dialog.
5. Menu entry shows only when can('settings.manage').

RULES
- No business rule in the screen: the API decides; the screen shows its error.
- Works at 1366x768 and in dark mode.

DONE WHEN
- Owner can list, add, edit and deactivate a branch on staging.
- Cashier does not see the menu item, and the page URL sends them away.
- API error keys show the Khmer message.
- Layout matches the prototype pages side by side.

TESTS
- Component test for the form validation.

DEPENDS ON
SPC-BMS-0xx  Setup | Branch | Branch API  (or its DTO pushed with sample data)
SPC-BMS-0xx  Web | Layout | Portal layout: sidebar + header
SPC-BMS-0xx  Web | UI | Port table, pager, tabs, dialog, toast, PIN box

NOT IN THIS TASK
- The header branch picker (T-007, Sovannara).
```

### Sample C: `Setup | Branch | Permission and scope tests`

Tag `Test` · Type Task · Priority High · Owner **PHOUNG Sovannara** · Week 3 (due 31 Dec) · Activity T-007

```
GOAL
Prove that only the right people can change branches, before more
features are built on top.

WHERE
API tests  api/test/03-setup/branch.e2e-spec.ts
Demo users docs/demo-accounts.md (owner, manager, cashier)

FLOW
1. Seed: two branches, owner, manager of branch A, cashier of branch A.
2. For each endpoint × each user, call it and check the status code.
3. Walk the screen with the owner and the cashier on staging.

DONE WHEN
- Table-driven test covers 5 endpoints × 3 users and runs in CI.
- Manager of branch A cannot edit branch B.
- Walk-through notes added as a comment on this task.

DEPENDS ON
SPC-BMS-0xx  Setup | Branch | Branch API
SPC-BMS-0xx  Setup | Branch | Branch list and form screen
```

## 4. Telegram

- **Each developer** gets a Telegram message (and a WMS bell) for every task assigned to them, as WMS does today.
- **The team group's SPC-BMS topic** gets **one summary per person** after the import, instead of about 120 separate messages. Example:

```
📋 SPC-BMS tasks for THA WInner (M0-M2)
29 tasks · about 172 hours · first due 17 Dec
Week 1: login page, layout, styles, API client
Week 2: branch API + screen, header menu, route guard …
Open your list: WMS → SPC-BMS → ការងារ → filter by your name
```

## 5. What you do before the import

1. Archive (or delete) the old SPC-BMS project in WMS.
2. Create a new project with short name **SPC-BMS** and add Brusmuny, Panhavorn, Winner and Sovannara.
3. In the project's tag settings, switch on (or create) these tags: **API, Web, Test, DevOps, Contract, Decision, Prototype, Client**.
4. Ask each developer to link Telegram in their WMS profile, so the alerts reach them.
5. Send me the new project link.
