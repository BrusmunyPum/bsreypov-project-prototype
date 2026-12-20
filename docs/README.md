# SPG System (BMS): documentation

Branch: `spg-system-v1`. This folder explains what the system is, how the code is organised and how the main business flows work. It is for developers and the project team who build or present the demo.

| Read | When you need to |
|---|---|
| [architecture.md](architecture.md) | Understand the code: folders, page anatomy, scripts, storage, migrations |
| [roles-and-access.md](roles-and-access.md) | Know who can see and do what: roles, permissions, features per business type, owner navigation |
| [business-flows.md](business-flows.md) | Follow a process end to end: till, approvals, restaurant, stock, purchasing, wholesale invoices, reports |
| [running-and-testing.md](running-and-testing.md) | Run the demo, reset data, check a change |
| [technical-build-plan.md](technical-build-plan.md) | Turn the prototype into the real system: modules, data model, environments, testing, Definition of Done |
| [database/README.md](database/README.md) | See the database design: relation diagram, tables, rules and tests |
| [client-situation.md](client-situation.md) | Know the client's real business (brands, products, sales channels, invoices, delivery) and the gaps against the prototype |
| [../ui_rule.md](../ui_rule.md) | Build or change a page so it looks like the rest (required for people and AI assistants) |
| [../demo-accounts.md](../demo-accounts.md) | Sign in as each role (all passwords and PINs are `111111`) |

## What the system is

**BMS (ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម)** is a business management system for one company that runs several kinds of business. POS (the till) is one module inside it. The UI is entirely in Khmer.

It is sold to **one company**: one owner, many branches. There is no system admin and no subscription. The customer receives the source code, and Rv-Tech Consultant & Solution provides maintenance.

This repository is a **clickable prototype**: static HTML pages, Tailwind from a CDN and `localStorage` as the database. Every rule a real server must enforce (permissions, limits, approvals) is modelled in the browser, so the flows can be shown and tested before the backend is built. Hiding a button here is **not** security. See [architecture.md](architecture.md#what-the-real-backend-must-enforce).

## The demo company

**SP GROUP BUSINESS (main parent company):** one company, 4 businesses, 6 operating branches and 1 central warehouse.

| Business | Type | Sites |
|---|---|---|
| SP GROUP BUSINESS · ផលិតផលសុខភាព និងសម្រស់ | Retail shop (`mart` type) | BR-01 ហាង SP GROUP BUSINESS កណ្តាល, house C42–C43, Phnom Penh (3 tills) · BR-02 ហាង SP GROUP BUSINESS ទួលគោក (2) · BR-03 H4 Shop និងសុខភាព សែនសុខ (1) |
| គ្លីនិក SP Clinic និង SP Prevention | Clinic & wellness (`clinic` type) | BR-07 SP Clinic (`SP-VS`, 1 till) · BR-08 SP Prevention (`SP-PVT`, 1 till) |
| H4 ម្ហូបអាហារ និងកាហ្វេ | Restaurant & café | BR-04 H4 ភោជនីយដ្ឋាន បឹងកេងកង (2 tills, tables, kitchen and bar screens) |
| ឃ្លាំងកណ្តាល SP GROUP BUSINESS | Central warehouse | BR-06 ឃ្លាំងកណ្តាល ចោមចៅ (no till; supplies the branches) |

Since migration v16 the system runs **SP GROUP BUSINESS** as the main parent company alongside its **8 operating sub-brands** (`FENNA`, `SP CLINIC`, `LUMIGLOW`, `NUTRA GLOW`, `THURA`, `VETRA`, `H4 SHOP`, `H4 RESTAURANT` — 9 official brand logos total) and **89 real SKUs** (`SPG-001`–`SPG-089`) from `client-docs/` (including 75% OWS wholesale pricing, 10 box-to-unit unpack mappings, 60-day near-expiry alerts, and $0 gift SKUs). Full alignment details are documented in [client-situation.md](client-situation.md).

## Scope

**Built now:** mart, clinic & wellness, restaurant & café, central warehouse. That covers:
- till and shifts ($0 free gift toggle, A5 sales invoice, discreet box sticker, no-cash-refund policy), approvals and owner review;
- OBM / OCM / OSM page & advisor orders (deposit + COD balance, free delivery override, packing & `ប្រយ័ត្ន បែក & សើម` discreet notes);
- delivery, 3rd-party couriers (`VET`, `J&T`, `Capitol`, `Taxi` with tracking numbers), delivery note (`Complete / Partial / Refused` with auto return restock), and COD settlement;
- tables, kitchen and daily close;
- stock (requests, transfers, counts, adjustments, 60-day near-expiry alerts, 1-click box-to-unit unpack);
- purchasing (PO printout, GRR receiving with QC accepted/rejected split, lot & expiry) and supplier bills;
- multi-brand OWS wholesale invoices (75% / 70% / 100% pricing tiers, `OR-...` official payment receipt, customer credit);
- 1–31 monthly attendance matrix (12 SP Group codes), 4-step staff leave approval (18 days/year quota, handover person), SP Group multi-entity payroll (`SP-HQ`, `SP-VS`, `SP-PVT`, `÷26` / `÷22`, `$1.25/day` lunch, 50% maternity leave, CEO Hold, 4-signature summary, RHB Bank transfer letter);
- CEO OBM executive report, operational cash-out expenses (`05_Cash_Out`), marketing budget tracker (`06_Marketing_Plan`), and the owner's company overview and inbox.

**No area manager:** only branch managers are used (removed 2026-12-14). The owner can create a multi-branch role later under «តួនាទី និងសិទ្ធិ» if needed. Sales, purchaser, finance and rider are seeded roles with demo accounts; the rider works at sites where delivery is switched on (`BR-01`, `BR-07`, `BR-08`).

## Key decisions on this branch

- **Strict approval system:**
  - the owner sets every limit;
  - nobody approves their own work;
  - every approval and rejection needs a PIN, and every rejection a reason;
  - every decision goes to an audit log that cannot be edited.
- **Owner company overview:** the owner works by scope (ទាំងអស់ → business → branch) and has one inbox for everything waiting. There is no role switching.
- **Owner works in two modes that never mix:**
  - **Company mode** (all, or one business): the overview, the inbox and 6 hubs with tab bars.
  - **Managing one site** («ចូលគ្រប់គ្រង»): the sidebar becomes only that site's manager tools. A branch card switches between sites of the same business, and one coloured bar «← ត្រឡប់ទៅក្រុមហ៊ុន» leads back.
- **Owner never uses the POS:** the till pages are blocked for the owner, and shift pages are read-only.
- **Permissions split by job:** for example, `bill.create` (record a supplier bill) is separate from `bill.pay`, which only the owner has.
