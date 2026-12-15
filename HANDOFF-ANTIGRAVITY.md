# Handoff: get the prototype meeting-ready (for Antigravity or any AI agent)

Paste the **"Prompt to paste"** section below into the agent as the first message. The rest is reference it can read from the repo.

---

## Prompt to paste

```
You are helping finish a clickable BMS/POS prototype for a Cambodian client (SP GROUP BUSINESS). Work in this repo.

READ FIRST, in order:
1. AGENTS.md and ui_rule.md  (mandatory UI rules for anything under demo/)
2. docs/README.md, docs/client-situation.md (the client's real situation and what is already done), docs/architecture.md
3. demo-accounts.md (logins; password and PIN are 111111)
4. HANDOFF-ANTIGRAVITY.md (this file), section "Meeting-ready checklist"

Stack: static HTML + Tailwind CDN + localStorage as the database. No build step, no backend, no new UI libraries or styles.
Run it:  cd demo ; python -m http.server 8765   then open http://localhost:8765
All UI text is Khmer. Use the shared dialogs (showOptionDialog, showFormDialog, showToast), never alert/confirm/prompt.
Every action ends with a toast that includes the record id. Money via fmtUSD, dates via fmtDate.
If you change seeded data shape, add a SCHEMA_MIGRATIONS[n] entry in demo/shared/scripts/data.js (current version 17) and update docs/architecture.md.

TASK: work through the "Meeting-ready checklist" in HANDOFF-ANTIGRAVITY.md. For each item: open the page in a browser, look for JS console errors and broken layout, fix them with the smallest edit, and tick the item. Do not redesign pages. Do not touch client-docs/ (private, git-ignored). Do not commit unless I ask. At the end, list what you fixed and what you could not.
```

---

## Where things are

| What | Where |
|---|---|
| Demo app | `demo/` (pages by role: `admin/`, `manager/`, `cashier/`, `ops/`, `guide/`) |
| Shared logic and seed data | `demo/shared/scripts/` (`data.js`, `admin-data.js`, `manager-data.js`, `ops-data.js`) |
| UI rules | `ui_rule.md` |
| Client's real situation and gap status | `docs/client-situation.md` (all 17 gaps marked done in the demo) |
| Business flows, roles, architecture | `docs/business-flows.md`, `docs/roles-and-access.md`, `docs/architecture.md` |
| Database design | `docs/database/` (PostgreSQL schema, 100 tables) |
| WMS task plan | `docs/wms-task-draft.md`, `docs/wms-task-draft.csv`, `docs/wms-import/` |
| Client's original files | `client-docs/` (local only, git-ignored, contains real names, salaries and bank details: never publish) |

Reset demo data any time: open `guide/flows/flows.html` and click **ទិន្នន័យថ្មី**.

## Meeting-ready checklist

Test each page logged in as the role shown. Tick when it loads with no console errors and looks right at desktop width (and 390px for the cashier and ops pages).

**Owner (`chantha`)**
- [x] Dashboard loads, numbers look believable for a small shop (about 30–50 sales a day, not hundreds)
- [x] Products list, create product, import products (CSV)
- [x] Payroll: entity tabs (SP HQ / SP Clinic / SP Prevention), payslip, approval printout, RHB letter, CSV export
- [x] Record leave and an advance from the row menu, then check the net pay changes
- [x] OBM executive report (`admin/reports/obm-report.html`)
- [x] Staff view page (tax/NSSF row shows)

**Manager (`vanna`)**
- [x] Roster: 1–31 monthly matrix, leave codes, 4-step leave form, print
- [x] Create invoice (wholesale 75%/70%/100% tiers, $0 gift line), view and print A5 invoice *(tested as `sales` / `chantha` per `v13` role separation: wholesale invoices belong to Sales & Owner)*
- [x] Purchase order create, view, goods received with accepted/rejected quantity, lot and expiry
- [x] Stock page: near-expiry tab, box-to-unit unpack
- [x] Approvals inbox

**Cashier (`makara`)**
- [x] Open shift (needs a manager first), then POS terminal sale, $0 gift toggle, receipt print
- [x] Receipts page

**Ops (`sales`, delivery roles)**
- [x] Online order create (deposit + COD balance, free delivery override)
- [x] Delivery: third-party courier with tracking number, box sticker print, Complete/Partial/Refused outcome

**Whole app**
- [x] Dark mode and the KH | EN toggle on the pages above
- [x] Known harmless 404s: avatars for MGR-07, CAS-16, CAS-17, KIT-02, MGR-09, STK-01 (add placeholder images if time allows)
- [x] `demo/guide/flows/flows.html` still describes the flows correctly

## Suggested 10-minute demo script for the meeting

1. Owner dashboard: one main company (`SP GROUP BUSINESS`), 9 brands, 4 businesses.
2. Products: show real SPG SKUs, wholesale price, expiry, unpack a box.
3. Cashier: sell with a free gift line, print receipt.
4. Online order: deposit + COD, courier, box sticker.
5. Wholesale invoice with price tier, payment receipt.
6. Purchase: PO, goods received with a rejected item.
7. HR: roster, leave form, payroll per company, CEO approval printout, RHB letter.
8. OBM report for the CEO.

## Still open (needs the client, not code)

- Final real unit costs (the master file had placeholder $5/$10) and confirm SKU `SPG-089` is Veltor Gel.
- H4 Restaurant & Café menu prices and recipes (sample dishes are in `BR-04`).
- Real tax/NSSF amounts per person (demo uses $9 placeholders).
- Real branch list and addresses beyond C42–C43 HQ.

## Questions to ask the client in the meeting

- Do wholesale price tiers (75% / 70% / 100%) match how they quote today?
- Who approves what, and at which dollar limits (demo: refund $50, void $100, PO $1,000)?
- Is payroll approved per company by the CEO every month, and is the RHB letter the only bank file needed?
- Which one flow should we build for real first?
