# Project Review and Recommendations

> **Confirmed on 2026-12-11:** the web app is **Angular** (Vue 3 was considered and rejected for long-term maintenance).

**Date:** 2026-12-08
**Scope of this review:** planning and prototype only (as your note says)

## 0. What I read

- `firstopinion.txt` and `url.txt` in this folder.
- **POS repo** (`pos-digitechkh`, branch `pos-v2`, commit `8757c71`): README, CLAUDE.md, docs index,
  `planning/stock-management.md`, `planning/production-build-plan.md`, `standards/02-cross-role-workflows.md`,
  and the full list of pages in `src/`.
- **BMS repo** (`bms_protoype_v1`): BUSINESS_REQUIREMENTS, ARCHITECTURE, SYSTEM_REBUILD_PLAN, DATA_MODEL,
  DECISION_LOG, and the full list of pages in `frontend/`.
- **Not read line by line:** the PDF and slide decks, every HTML page, and specs 01–04 in full. The findings below
  come from the docs and the page lists, not from clicking through every screen.

---

## 1. The 5 most important findings (read these first)

### 1.1 The system is large, so agree the scope phase by phase

The POS repo's own plan (`production-build-plan.md`) says **7–8 months with 2–3 developers, for the POS alone.**
Your client's scope is bigger than that:

> POS + sales/purchase invoices (BMS) + restaurant kitchen + delivery + Telegram bot + Telegram mini app +
> many warehouses + 200+ users with many roles + business types that work differently.

The budget is not set yet, so this review leaves cost out. What matters now is to **agree the scope before
building**:

1. Use the static demo (`demo/`, see §14) to walk the client through every flow and get each screen signed off.
2. Agree which phase comes first (§12) and which branch pilots it.
3. Quote and build **one phase at a time**, after sign-off.

This protects you more than any technical decision.

### 1.2 You have two prototypes that disagree with each other

| Topic                          | POS prototype                     | BMS prototype                                  | Decision for the new system                                       |
| ------------------------------ | --------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------- |
| Backend planned                | Angular + NestJS + PostgreSQL     | Angular + Spring Boot + PostgreSQL             | **Angular + NestJS + PostgreSQL** (decided)                       |
| Language                       | Khmer only                        | English first, Khmer-ready                     | Khmer first, English switch (D12)                                 |
| Hosting                        | Online (Vercel now, cloud later)  | Server in the office, local network only       | **Company server, reached by all branches over the internet** (§10) |
| Currency                       | USD + KHR with daily rate         | One base currency                              | USD + KHR (POS rules)                                             |
| Locations                      | Shop → branches, stock transfer   | Multiple warehouses excluded                   | Branches → locations (§5.1)                                       |
| POS                            | Yes (the whole point)             | Excluded                                       | Yes                                                               |
| Online payment gateway         | KHQR planned                      | Excluded                                       | KHQR at tills, PayWay online (D7)                                 |
| Roles                          | Cashier / manager / owner (fixed) | Admin / Sales / Purchasing / Finance           | Permission-based roles (§5.2)                                     |
| Customers on credit, invoices, supplier bills | No                 | Yes (sales invoices, purchase bills, payments) | Yes, as operations only (no accounting)                           |

**Your question: who records payments — a Finance role, or the cashier and sales staff?**
Both, because it is decided by **permissions, not by the role name** (§5.2):

| Permission                                 | Cashier | Sales | Branch manager | Finance | Owner |
| ------------------------------------------ | :-----: | :---: | :------------: | :-----: | :---: |
| `payment.receive`: record money received   |   Yes   |  Yes  |      Yes       |   Yes   |  Yes  |
| `payment.void`: undo a wrong payment       |    —    |   —   |       —        |   Yes   |  Yes  |
| `invoice.confirm`: confirm / cancel invoice |    —    |   —   |      Yes       |   Yes   |  Yes  |
| `bill.pay`: pay supplier bills              |    —    |   —   |       —        |   Yes   |  Yes  |

- A customer who pays at the till: the cashier records it, and the cash is counted with that cashier's shift.
- A bank or KHQR transfer: whoever sees it records it **with the bank reference**, so it cannot be recorded twice.
- A payment is never deleted. Only Finance or the owner can void one, with a reason, and it stays in the history.
- Finance checks the bank statement against recorded payments every day.

The demo shows this: *Roles and permissions* has the full matrix, and a manager on an invoice can receive money
but has no void button.

The BMS documents were written for a different job (replacing two Microsoft Access databases for one office).
Many of their "excluded" items are exactly what your client now asks for. **Do not use the BMS documents as the
baseline as they are.** Re-use their good rules (draft → confirmed → cancelled, never delete, snapshots on lines,
idempotent confirm, payment allocation) inside one new combined plan.

### 1.3 The POS prototype is already strong; reuse it

It already has: shifts and cash control, KHQR screen (simulated), dual currency and Riel change, voids/returns
with manager approval, a stock ledger, stock in, adjustments, blind stock counts, branches and stock transfers,
suppliers and purchase orders, **recipes and ingredients** (coffee shop), product variants, case sizes,
daily ABC counts, shrinkage and stock-value reports, an audit log and a SaaS super-admin console.

**Main gaps against your client's needs:**

- Restaurant: tables, kitchen display/printer, modifiers (size, extra shot, no sugar), pay-after-eating.
- Delivery and cash-on-delivery (COD) settlement.
- Online orders (Telegram mini app) arriving in the POS.
- Telegram bot.
- Customers who pay later (sales invoice, partial payment, balance owed) — this is in BMS, not POS.
- Warehouses that are not shops (a central store with no till).
- Flexible roles for 200+ users (the prototype has 3 fixed roles).
- Real payment confirmation (PayWay / Bakong).

### 1.4 Build one system, one backend, one database

Not "POS system + BMS system". One product with:

- one catalogue, one stock ledger, one customer list, one payment table;
- different **screens** for different jobs (POS till, kitchen screen, back office, Telegram).

Two systems means syncing stock between them, which is the exact problem your client has today.

### 1.5 "Online" changes the security and reliability work a lot

An office NAS behind a router and a public online system are very different risks. Section 9 lists what an
online system needs. Also: if the internet goes down, an online-only till stops selling (see §10).

---

## 2. Your question: when to use POS, and when to use an invoice?

**Short answer:** underneath, both are the same thing — an **order** that moves stock and records payment.
POS and invoice are just two different screens and two different payment timings.

| Situation                                                                                                                    | Use                                                               | Why                                                                    |
| ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Walk-in customer, pays now, takes goods or food now                                                                          | **POS receipt**                                                   | Fast; no customer name needed; tied to a cashier shift and cash drawer |
| Restaurant table, customer pays at the end                                                                                   | **POS – table order (open bill)**                                 | Order is sent to the kitchen first, paid later                         |
| Customer orders online / Telegram, pays before                                                                               | **Online order → appears in POS order queue**                     | Cashier/sales accepts it, kitchen or packing prepares it               |
| Customer orders online, pays on delivery (COD)                                                                               | **Online order, payment = COD**                                   | Money is collected by the rider; settled later                         |
| Known customer (company, wholesale, reseller) who pays later, pays in parts, or needs a formal invoice with name and VAT TIN | **Sales invoice**                                                 | Tracks how much they still owe and the due date                        |
| Customer wants a price first                                                                                                 | **Quote → sales invoice**                                         | (Phase 3+; not urgent unless the client sells B2B)                     |
| Buying from a supplier                                                                                                       | **Purchase order → receive goods → purchase bill → pay supplier** | Stock goes in at "receive"; money owed at "bill"                       |

**Simple rule for staff:**

> If the customer pays **at the moment of sale** → POS.
> If the customer pays **later or in parts**, or needs an invoice **with their company name** → sales invoice.

Both write the **same stock movements** and the **same payment records**, so every report sees one truth.

---

## 3. Business flows — checked and improved

### 3.1 Restaurant — there are two different flows, not one

Your flow is _order → cashier → confirm + payment → kitchen → done → delivery_. That is right for a café or
fast food counter, but **wrong for table service**, where people eat first and pay last. Make payment timing a
setting per branch / per order type:

**A. Pay first** (café, fast food, take-away, online):

```
Order (counter / Telegram) → Confirm + pay → Send to kitchen/bar → Ready → Picked up or Delivered → Done
```

**B. Pay last** (dine-in table service):

```
Open table → Add items → Send to kitchen/bar (can repeat: more rounds) → Served
           → Print bill → Pay (can split bill) → Close table → Done
```

**Kitchen:**

- Each product goes to a **station** (kitchen, drinks bar, dessert). Tickets go to a kitchen screen (KDS) or a
  kitchen printer per station.
- **When to cut ingredient stock:** at **"send to kitchen"**, not at payment. Food is made even if the customer
  later cancels.
- **Cancel after cooking = waste**, not "back to stock". Record it with a reason (customer changed mind, wrong
  order, burnt). This is important for your client's stock accuracy.

### 3.2 Mart / shop

Your flow is fine. Add:

```
Scan items → Pay (cash / KHQR) → Receipt → Customer leaves
                                         ↘ or: Delivery order → Pack → Hand to rider → Delivered / Failed
Return: receipt lookup → manager approval → refund → item back to stock OR damaged
```

### 3.3 Retail / online selling

```
Order (Telegram mini app / phone / Facebook page entered by sales staff)
  → Pending (waiting for staff to accept; auto-cancel if no answer in N minutes)
  → Accepted (stock reserved)
  → Paid (KHQR / PayWay)  or  COD
  → Packing → Handed to rider/courier → Delivered → Done
                                      ↘ Failed delivery → Returned to stock
```

### 3.4 One shared list of order states (use the same words everywhere)

| State                         | Meaning                                           |
| ----------------------------- | ------------------------------------------------- |
| Draft                         | Being created, not sent                           |
| Pending                       | Online order waiting for staff to accept          |
| Confirmed                     | Accepted; stock reserved                          |
| Preparing                     | In kitchen / being packed                         |
| Ready                         | Ready for pick-up or rider                        |
| Out for delivery              | With rider/courier                                |
| Completed                     | Done                                              |
| **Cancelled**                 | Stopped **before** payment and before cooking     |
| **Voided**                    | Mistake in the same shift; needs manager approval |
| **Refunded** (full / partial) | Money returned **after** payment                  |
| **Returned**                  | Goods came back → restock **or** mark damaged     |

Your note said "done or refund". Separating cancel / void / refund / return matters: they have different
permissions, different stock effects and different reports.

### 3.5 Flows missing from your note (the client will need them)

1. **Purchase:** purchase order → receive (part deliveries allowed) → supplier bill → pay supplier.
2. **Stock transfer** between warehouses/branches (send → in transit → receive; shortages need a reason).
3. **Stock count** (blind count, recount, variance approved by manager).
4. **Daily close:** cash close per shift **and** stock close per restaurant branch (see §4).
5. **COD settlement:** riders bring back the cash → cashier checks it against the rider's delivery list →
   differences are flagged.
6. **Online order rejected / timed out / customer not reachable.**
7. **Waste / staff meals / free items** (restaurants lose a lot here).

---

## 4. Restaurant stock — the client's main pain, explained

What the client described ("input what we currently have at closing and calculate automatically") is a
well-known method: **compare what the recipes say you used with what you really used.**

**Every day, per branch, per key ingredient:**

```
  Opening stock (yesterday's count)
+ Received today (purchases)
+ Transferred in
− Transferred out
− Theoretical use   (= each dish sold × its recipe)
− Recorded waste
= Expected closing stock

Counted closing stock (staff enter what is really there)

Variance = Counted − Expected   → shown in quantity AND in $
```

A big negative variance means: over-portioning, unrecorded waste, theft, or a wrong recipe.
This report is the real value of the system for a restaurant owner.

**What the recipe model needs (beyond the current prototype):**

| Need                             | Example                                                          |
| -------------------------------- | ---------------------------------------------------------------- |
| Unit conversion                  | Buy rice by 50 kg sack, recipe uses grams; buy milk by box of 12 |
| Yield / loss                     | 1 kg raw chicken → 0.75 kg usable                                |
| Sub-recipes (prep items)         | Sauce or syrup made in a batch, then used in many dishes         |
| Modifiers that change the recipe | Large size = 1.5×, extra shot, no sugar, add egg                 |
| Waste log                        | With reason and staff name                                       |
| Count only what matters daily    | Top 20–30 ingredients by value daily; the rest weekly            |

The POS prototype already has recipes and daily ABC counts. Extend it with the table above and the variance
report.

**Mart / retail:** keep it simple, as the client said — normal "perpetual" stock (every sale and purchase moves
stock), barcode, low-stock reorder list, cycle counts weekly or monthly. Optional later: expiry dates for food
and drinks.

**Make it a setting per branch**, so one system serves all business types:

| Stock mode                 | Used by                |
| -------------------------- | ---------------------- |
| Recipe + daily count       | Restaurant, café       |
| Perpetual + periodic count | Mart, shop, warehouse  |
| Not tracked                | Services, delivery fee |

---

## 5. Many places, many business types, 200+ users

### 5.1 Structure

```
Company (client group)
 └─ Business unit / brand   (e.g. Restaurant A, Mart B, Online shop C)
     └─ Branch              (a physical place with tills)
         └─ Location        (where stock sits: front shop, kitchen store, bar, back room)
 └─ Central warehouse        = a location with no till
```

**Stock always lives in a location.** This solves "many places and warehouses" cleanly. The prototype ties stock
to a branch; add the location level under it.

### 5.2 Roles and permissions

Three fixed roles will not work for 200+ users. Build:

- **Permissions** (small actions: `sale.void.approve`, `stock.adjust`, `cost.view`, `invoice.confirm` …).
- **Roles** = a named group of permissions. The owner can create custom roles.
- **Scope** per user: all branches / chosen branches / one location.
- **Limits** per role: max discount %, max adjustment value, max refund.

Example roles: Owner, Area manager, Branch manager, Shift supervisor, Cashier, Waiter, Kitchen, Storekeeper,
Purchaser, Sales (B2B), Rider, Accountant (read-only reports), Support/IT.

Keep the prototype's best rule: **cost and profit are only sent to users who have `cost.view`** — enforced by the
server, not by hiding the screen.

---

## 6. Payments

| Method                                 | Confirms automatically?                         | Notes                                                                                                                                    |
| -------------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Cash (USD + KHR)                       | n/a                                             | Already in prototype; change in Riel rounded to 100                                                                                      |
| **Static bank KHQR** (printed sticker) | **No**                                          | Cashier must check the phone. **Fake payment screenshots** are a known fraud. Use only with manager confirmation + bank reference number |
| **Dynamic KHQR via Bakong**            | Yes (server checks the transaction by its hash) | Needs Bakong merchant registration; works with all KHQR bank apps                                                                        |
| **ABA PayWay**                         | Yes (PayWay notifies your server)               | Needs ABA merchant account; supports KHQR and cards; has fees; good for online/Telegram orders                                           |
| COD                                    | n/a                                             | Settled when the rider returns (see §3.5)                                                                                                |
| Bank transfer for invoices             | Manual                                          | Record with reference number; partial payments allowed                                                                                   |

**Recommendation:** dynamic KHQR (Bakong) **or** PayWay for automatic confirmation; static KHQR only as a
fallback. **Start the merchant paperwork now** — it is slow and it blocks the payment phase.

**Payment rules:**

- Never mark paid from a screenshot.
- The server checks: correct amount, correct currency, not already used, signature/hash is valid.
- One payment can never be recorded twice (idempotency).
- Daily reconciliation report: system KHQR/PayWay totals vs bank settlement.
- Refunds are recorded as their own payment records (method, amount, who approved), never by editing.

---

## 7. Delivery

Decide which types the client uses (probably all three):

1. **Own riders** (restaurant, mart in the city).
2. **Third-party delivery apps** — orders usually come in on the app's tablet; at minimum record them in POS as
   an order type so stock and sales are right.
3. **Courier companies** for provinces (online retail, often COD).

**Data per delivery:** customer name, phone, address, map pin (Telegram can share location), zone, delivery fee,
rider/courier, status, COD amount, proof (photo/signature optional).

---

## 8. Telegram bot + Telegram mini app

Telegram is the right choice for Cambodia. Keep the **mini app small**; do not rebuild the whole POS inside it.

**Customer side (mini app):** menu/catalogue → cart → order → pay (KHQR/PayWay) or COD → order status messages →
re-order.

**Staff side:**

- **Bot messages:** new online order to the branch group, low stock, approval requests, late purchase orders,
  daily close summary to the owner each night, purchase order message to suppliers (the prototype already writes
  this text).
- **Staff mini app:** stock count on the phone, approvals (with PIN), today's dashboard.

**Telegram security (important):**

- Verify the mini app's `initData` **on the server** (HMAC with the bot token) and reject old `auth_date`.
  Never trust the user ID sent from the browser.
- Link a Telegram account to a staff account with a **one-time code**, not by phone number alone.
- Approvals from Telegram need the staff PIN, not just a button tap.
- **Group chats:** everyone in the group sees every message — never send cost, profit or personal data to groups.
- Bot token lives only on the server; set a webhook secret.
- Prices in a customer's order are always recalculated by the server.

---

## 9. Security checklist for an online system

1. HTTPS everywhere; database never reachable from the internet.
2. Every API call checks permission **and** branch scope on the server. Hiding a menu is not security.
3. Every table carries `company_id` (and `branch_id` where needed); consider PostgreSQL row-level security so one
   company or branch can never read another's data by mistake.
4. Passwords and PINs hashed (argon2/bcrypt); login rate limits and lockouts.
5. **Two-factor login for owners and admins** (Telegram code or authenticator app).
6. Tills are registered devices; PIN login only on a registered till.
7. Sessions expire; logout everywhere when a user is deactivated.
8. Totals, prices, discounts, stock and payment status computed on the server only.
9. Idempotency keys on every sale, payment, confirm and receive.
10. Payment callbacks (PayWay/Bakong) verified by signature; Telegram `initData` verified.
11. Append-only audit log (who, what, when, before/after, approver) that the app cannot edit or delete.
12. Daily automatic backups, **tested restore**, copies stored off the server.
13. Monitoring and alerts (errors, downtime, failed backups).
14. Secrets (DB password, bot token, payment keys) in a secrets store, never in Git or the frontend.
15. File uploads checked for type and size.
16. Penetration test of role boundaries before go-live (can a cashier read cost? can branch A read branch B?).

---

## 10. Technology recommendation

- **One stack, not two.** Pick NestJS **or** Spring Boot — never both.
  My recommendation is **Angular + NestJS + PostgreSQL** (TypeScript everywhere: shared types and calculations
  between screens and server, good Telegram libraries, and the POS plan already chose it).
- **Modular monolith** (the BMS architecture doc is right about this): one application with clear modules —
  identity, catalogue, inventory, orders/POS, kitchen, purchasing, invoicing, payments, delivery, Telegram,
  reporting, audit. No microservices.
- **Hosting: a server at the company's head office, reached by all branches over the internet.** This works,
  but it needs the following, or every branch stops when the office has a problem:
  - **A way in from outside:** a static IP, or a tunnel (for example Cloudflare Tunnel) or a VPN (WireGuard,
    Tailscale). Telegram webhooks and PayWay callbacks need a public HTTPS address, so a tunnel or static IP is
    required, not optional.
  - **HTTPS** with a real certificate, and a firewall that only opens port 443. The database is never reachable
    from outside.
  - **Power:** a UPS, and the server set to start again by itself after a power cut.
  - **Head-office internet is a single point of failure for every branch.** Use two internet lines, or a 4G
    backup router at the office. Branches keep the paper fallback (D13).
  - **Backups off the server:** encrypted daily backups to another place (cloud storage or a second site), and a
    restore tested every month. A backup only on the same machine is lost with the machine.
  - **Server hardware:** mirrored disks (RAID 1), enough memory, and a named person who installs updates and
    watches alerts (disk full, backup failed, server down).
  - A rented cloud server avoids most of this list. Show the client both options so they decide knowingly.
- **Real-time:** WebSocket for the kitchen screen, order queue, approvals and customer display.
- **Printing:** a web page cannot print silently to receipt and kitchen printers by itself. Plan a small local
  print agent (for example QZ Tray) on each till PC. Kitchen tickets are essential for restaurants.
- **Offline:** an offline till is a large piece of work. For version 1, use a 4G backup router at each branch plus
  a written paper fallback. Add offline mode in a later phase.
- **Web app only + Telegram mini app** (no native mobile app) is a good, cheaper choice. Make the back office
  responsive so managers can use it on a phone.

---

## 11. My recommendation: what to leave out of version 1

You said "no accounting or finance". Then also remove these from version 1:

| Leave out                                                | Why                                                                   |
| -------------------------------------------------------- | --------------------------------------------------------------------- |
| General ledger, journals, tax filing                     | Agreed: accounting                                                    |
| **Payroll** (the POS prototype has it)                   | HR/finance; large and law-dependent                                   |
| SaaS super-admin billing console (prototype `control/*`) | **Decided:** removed. Sold to one business with source code + maintenance |
| Offline mode                                             | Phase 4                                                               |
| Loyalty points, CRM, customer website                    | Later                                                                 |
| Quotes                                                   | Only if the client sells B2B                                          |

**Keep:** payments received/paid and how much each customer/supplier still owes. That is operations, not
accounting.

Note: if any of the client's businesses are VAT-registered, have an accountant check that receipts and invoices
meet the current tax office (GDT) rules. That is not building accounting, just getting the printout right.

---

## 12. Suggested phases

| Phase                                        | Content                                                                                                                                                                                                                      | Done when                                                                        |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| **0. Planning + prototype**                  | Decisions in §13 answered; one merged prototype that shows all three flows (`demo/`); data model; phase quote                                                                                                                | Client signs off the prototype and the phase-1 quote                             |
| **1. Core + mart/café POS**                  | Login, roles, scopes, audit; catalogue; locations; stock ledger; purchase → receive; transfers; counts; POS pay-first; cash + automatic KHQR; sales invoice + payments; basic reports; Telegram notifications to staff/owner | One mart branch runs a week in parallel with the old method and stock matches    |
| **2. Restaurant**                            | Tables, pay-last, kitchen screen/printer per station, modifiers, recipes with units/yield/sub-recipes, waste, **daily stock close + variance report**                                                                        | One restaurant branch runs a week; daily variance report is trusted by the owner |
| **3. Online + delivery**                     | Telegram mini app ordering, PayWay online, delivery board, riders, COD settlement, courier orders                                                                                                                            | Online orders flow end to end in one branch                                      |
| **4. Extras**                                | Offline till, quotes, loyalty, expiry/batch, more reports                                                                                                                                                                    | As needed                                                                        |

**Pilot one branch of each business type before rolling out to all branches.**

---

## 13. Decisions to get from the client (before building)

| #   | Question                                                                                | My suggested default                                                 |
| --- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| D1  | Which phase is built first, and which branch pilots it?                                 | Phase 1 (mart/café) in one branch; quote each phase after sign-off   |
| D2  | One client company only, or will you sell this to other companies (SaaS)?               | Build with `company_id` everywhere, launch for one client            |
| D3  | How many companies, brands, branches, warehouses, tills, kitchen stations?              | Need real numbers                                                    |
| D4  | Which branches are restaurant, mart, online? Dine-in pay-last or pay-first?             | Setting per branch                                                   |
| D5  | When is restaurant stock cut?                                                           | At "send to kitchen"                                                 |
| D6  | Can staff sell when the system shows 0 stock?                                           | Restaurant: yes, flag it; mart: yes, flag it; warehouse transfer: no |
| D7  | Payment provider: Bakong KHQR, ABA PayWay, or both? Which banks?                        | Dynamic KHQR for tills, PayWay for online                            |
| D8  | Delivery: own riders, third-party apps, couriers? COD?                                  | Collect real examples                                                |
| D9  | Which roles exist today, and who approves what (void, discount, refund, adjustment)?    | Use §5.2 list as a starting point                                    |
| D10 | Customers on credit (pay later)? Wholesale prices?                                      | Sales invoice with partial payments                                  |
| D11 | Is any business VAT-registered? Receipt/invoice format?                                 | Ask their accountant                                                 |
| D12 | Language: Khmer only, or Khmer + English?                                               | Khmer + English switch                                               |
| D13 | Internet reliability at branches? Is offline needed in v1?                              | No; 4G backup router + paper fallback                                |
| D14 | Hardware: till PC/tablet, receipt printer, kitchen printer/screen, scanner, cash drawer | Buy one test set early                                               |
| D15 | Existing data to import (products, recipes, customers, opening stock)?                  | Excel import templates                                               |
| D16 | Costing method for stock value                                                          | Weighted average                                                     |

### 13.1 Decisions taken for the demo (multi-business v2)

These answers are now built into the static demo. They are still open to change with the client.

| #   | Decision | What the demo does |
| --- | -------- | ------------------ |
| A1  | Scope of this version | Build mart, restaurant & café, and the central stock center now. Online shop, delivery and COD are **later**: code kept, `online` and `delivery` switched off for every branch, menus/tiles/pages hidden, switches locked and labelled "later". |
| A2  | When is restaurant stock cut? (D5) | At **send to kitchen** (tables and counter pay-first). Sale lines are marked `deducted`, so payment never cuts twice. An open table at the nightly close shows no false shortage. |
| A3  | Cancelling a dish after it was sent | Needs a manager's approval. Not cooked → ingredients go back to stock. Cooked → recorded as waste. |
| A4  | Split bill | By items, or equally by N people. Each part is a separate sale paid at the till; the table closes when every part is paid. After the first part is paid the table is locked (no new dishes, no cancels). |
| A5  | Daily close: item left empty | Stored as **not counted**. Stock is not changed and it is not treated as "no difference". Shown in the close, in the variance report and in the owner's Telegram message. |
| A6  | Purchase price control | Each PO line has an **agreed unit price**, visible only with `cost.view` or `po.create`. A bill made from a PO is compared on quantity (billed vs received) and price (bill vs PO). Any difference is flagged; the bill cannot be paid until the owner, or a finance user who did not record it, approves it. |
| A7  | Transfer cost (D16) | A transfer carries the **sender's weighted average cost** per branch at the moment it is sent. |
| A8  | Transfer received with a difference | `sent → in transit → received` or `received with difference`. A reason is required for each differing line. The sender's stock does not change automatically; the sender confirms the variance, then the shortage is booked as *lost in transit* (or the overage as a correction). The driver's name is recorded. |
| A9  | Stock requests to the central stock center | requested → approved (each line approved, reduced or rejected) → picking → in transit → received. Suggested quantity = max − on hand − already coming, rounded up to the pack. Buy-direct items (fresh produce) are excluded. Sending creates the transfer. The stock center can also push stock without a request. |
| A10 | Selling or sending more than stock (D6) | Transfers and stock requests can **never exceed available stock** (warehouse available = on hand − already approved for other requests). Tills may still sell below zero and flag it. |
| A11 | Who approves stock requests | `stock.request` for branch and restaurant managers; `stock.request.approve` for the warehouse manager only (company-wide, not tied to the user's branch). Warehouse staff can pick and send but not approve. |
| A12 | Branch settings per item | `maxStock` (used for request suggestions) and `buyDirect` (bought locally, not requested from the warehouse). |

**What a real backend must enforce** (the demo only checks in the browser): permissions and branch scope on every
API call; stock deduction at send-to-kitchen in the same transaction as the kitchen ticket; the `deducted` flag at
payment; split-bill totals and the table lock; bill flags computed on the server from the PO and the receipts, and
payment refused until approved; the transfer cost taken from the server's average cost; available-stock checks for
transfers and requests inside a transaction (two managers approving at once must not oversell the warehouse).

---

## 14. Notes on the prototypes themselves

- **POS README is out of date** compared with its CLAUDE.md (README: 4-digit PINs, one shop; CLAUDE.md: 6-digit
  PINs, email/password login, many shops and branches). Pick one source of truth before showing it to the client.
- BMS states "English first"; POS is 100% Khmer. With 200+ users, support both.
- BMS "one base currency" does not fit Cambodia; keep the POS dual-currency rules.
- **The missing screens are now in the static demo (`demo/`).** It is a copy of the POS prototype (pos-v2,
  `8757c71`) with these screens added in the same style:
  - Restaurant: table map, table order with rounds and notes, kitchen display (kitchen and bar), waste, daily
    stock close, and the owner's daily variance report in dollars.
  - Online (*later* — kept in the code but switched off in v2): Telegram customer mini app, staff bot chat, online
    order queue, phone/Facebook order entry, delivery board and rider cash (COD) settlement.
  - Central stock center (v2): stock requests from branches, approve/reduce/reject per line, picking list, sending
    creates the transfer, receiving with differences, and stock-by-place reports.
  - Wholesale: customers with credit terms and limits, sales invoices with partial payments, and supplier bills
    with a three-way check against the purchase order.
  - Settings: business type and modes per branch (the menu changes with it), roles and permissions editor, and
    Telegram settings.
  - App launcher after login (`apps/home/home.html`): nobody is dropped straight into POS. Each person sees a grid
    of apps and picks one. The grid is filtered by role (cashier: POS, tables, kitchen, online; manager: daily
    work, stock, purchase, invoices; owner: business, finance, settings, audit) and by the branch's enabled
    features. Tiles show pending counts, and every page has an "apps" button to come back.
  - The second demo shop is now a restaurant-café with recipes. Paid tables and online orders become normal sales,
    so stock and reports already include them.
- How to run it: in `demo/` run `python -m http.server 8765` and open `http://localhost:8765`. The guide page
  (`guide/flows/flows.html`, linked from the login page) lists demo accounts, six walkthroughs, what is simulated,
  and the questions to ask the client.
- The prototype runs on browser storage only; that is fine for a prototype, but tell the client clearly that it is
  a demonstration, not a working system yet.
