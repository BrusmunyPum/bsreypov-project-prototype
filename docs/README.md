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
| [../ui_rule.md](../ui_rule.md) | Build or change a page so it looks like the rest (required for people and AI assistants) |
| [../demo-accounts.md](../demo-accounts.md) | Sign in as each role (all passwords and PINs are `111111`) |

## What the system is

**BMS (ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម)** is a business management system for one company that runs several kinds of business. POS (the till) is one module inside it. The UI is entirely in Khmer.

It is sold to **one company**: one owner, many branches. There is no system admin and no subscription. The customer receives the source code, and Rv-Tech Consultant & Solution provides maintenance.

This repository is a **clickable prototype**: static HTML pages, Tailwind from a CDN and `localStorage` as the database. Every rule a real server must enforce (permissions, limits, approvals) is modelled in the browser, so the flows can be shown and tested before the backend is built. Hiding a button here is **not** security. See [architecture.md](architecture.md#what-the-real-backend-must-enforce).

## The demo company

**SP Group:** one company, 3 businesses, 4 branches and 1 central warehouse.

| Business | Type | Sites |
|---|---|---|
| SP Group ម៉ាត | Mini-mart | BR-01 សាខាកណ្តាល ភ្នំពេញ (3 tills) · BR-02 សាខាទួលគោក (2) · BR-03 សាខាសែនសុខ (1) |
| ភោជនីយដ្ឋាន និងកាហ្វេ SP Group | Restaurant & café | BR-04 ភោជនីយដ្ឋាន បឹងកេងកង (2 tills, tables, kitchen and bar screens) |
| ឃ្លាំងកណ្តាល SP Group | Central warehouse | BR-06 ឃ្លាំងកណ្តាល ចោមចៅ (no till; supplies the branches) |

## Scope

**Built now:** mart, restaurant & café, central warehouse. That covers:
- till and shifts, approvals and owner review;
- tables, kitchen and daily close;
- stock (requests, transfers, counts, adjustments);
- purchasing and supplier bills;
- wholesale invoices with customer credit;
- reports, payroll and the Telegram summary;
- the owner's company overview and inbox.

**Delivery and cash on delivery (COD):** the owner can switch `delivery` on per site in Locations. In the demo it is on at BR-01 (សាខាកណ្តាល ភ្នំពេញ), where the rider works.

**Later (code kept, switched off for every site):** the online shop (Telegram Mini App). The `online` feature is locked "later" in Locations, so its menus and pages stay hidden.

**Template role (in the data, not in active use):** area manager. It is not in the login quick-pick. The owner can assign it later from the staff page. Sales, purchaser, finance and rider are seeded roles with demo accounts; the rider works at sites where delivery is switched on (BR-01 in the demo).

## Key decisions on this branch

- **Strict approval system:**
  - the owner sets every limit;
  - nobody approves their own work;
  - every approval and rejection needs a PIN, and every rejection a reason;
  - every decision goes to an audit log that cannot be edited.
- **Owner company overview:** the owner works by scope (ទាំងអស់ → business → branch) and has one inbox for everything waiting. There is no role switching.
- **Owner sidebar:** 8 fixed items (overview, inbox and 6 hubs with tab bars). The section «ការងារនៅ [branch]» gives the owner every tool that the branch's manager has.
- **Owner never uses the POS:** the till pages are blocked for the owner, and shift pages are read-only.
- **Permissions split by job:** for example, `bill.create` (record a supplier bill) is separate from `bill.pay`, which only the owner has.
