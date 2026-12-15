# The client's real situation (from `client-docs/`)

What SP GROUP BUSINESS's 51 client documents show and how the BMS prototype (`demo/`, migration `v18`) and PostgreSQL schema (`docs/database/schema.sql`) now cover every operational workflow. Source files in `client-docs/` hold real customer names, phone numbers, and HR records, so `client-docs/` remains gitignored.

## Who the client is

**SP GROUP BUSINESS** is the main parent company operating across health care, feminine care, beauty, nutrition, herbal wellness, clinical fertility/prevention services, and H4 retail & food. Vision **3V** (Business Ecosystem, Better Life, Natural Flow), mission **3MP** (Quality, Effectiveness, Safety), values **3S** (Save Time, Save Money, Stay Safe).

| Brand ID | Brand / Entity | Role under SP GROUP BUSINESS | Official Logo Asset |
|---|---|---|---|
| `spg` | **SP GROUP BUSINESS** (Main Company) | Main parent company, group headquarters (`SP-HQ`), corporate forms, multi-brand OWS | `demo/shared/assets/brands/sp-group.png` |
| `fenna` | FENNA ("Life & Love") | Intimate hygiene & SP supplements (Hormonal Care, Fertility Care, Fertile Max, Kalara Max, Oysterra…) | `demo/shared/assets/brands/fenna.png` |
| `sp_clinic` | SP Clinic & SP Prevention | Clinical consultations, fertility care (`SP-VS`), and health prevention (`SP-PVT`) | `demo/shared/assets/brands/sp-clinic.png` |
| `lumiglow` | LUMIGLOW | Skincare: serums, creams, cleansing gels, masks, foundations | `demo/shared/assets/brands/lumiglow.png` |
| `nutraglow` | NUTRAGLOW | Hair care, shampoos, conditioners, and baby wash | `demo/shared/assets/brands/nutraglow.png` |
| `thura` | THURA | Herbal balms, Thosral tea, steam packs, essential oils | `demo/shared/assets/brands/thura.png` |
| `vetra` | VETRA | Luna Blend sleep & wellness powder | `demo/shared/assets/brands/vetra.png` |
| `h4_shop` | H4 Shop | Health & wellness retail branches | `demo/shared/assets/brands/h4-shop.png` |
| `h4_restaurant` | H4 Restaurant & Café | Healthy food & beverages ("Cooking for you") | `demo/shared/assets/brands/h4-restaurant.png` |

## What the demo implements now (Migration v18)

1. **Full 89-SKU SP Group Catalog (`SPG-001` … `SPG-089`):**
   - All **89 real SKUs** (88 company items + `SPG-063` local item, including `SPG-089` Veltor Gel and `$0` promotional gift SKUs `SPG-084`, `SPG-085`, `SPG-086`) are seeded with official `brandId`, retail `price`, **75% `wholesalePrice`**, batch `expiryDate` (including near-expiry alerts ≤60 days), and **`unpackTo` box-to-sub-unit conversion** across 10 multi-unit parent boxes.
   - Unit costs remain strictly isolated inside `COST_SEED` (`admin-data.js`) so cashiers and branch managers never see cost or margin.
   - **Smart Excel/CSV Importer (`admin/products/import-products.html`):** directly auto-maps columns, categories, and dates pasted or uploaded from `SP GROUP B PRODUCT 3.xlsx` and `01_Product_Master`.
2. **4 Lines of Business & 7 Sites under `SP GROUP BUSINESS` (`SHOP-01`):**
   - `BIZ-MART`: `SP GROUP BUSINESS · ផលិតផលសុខភាព និងសម្រស់` (`BR-01` HQ C42–C43 Srah Chak / Daun Penh, `BR-02` Toul Kork, `BR-03` H4 Shop Sen Sok).
   - `BIZ-CLINIC`: `គ្លីនិក SP Clinic និង SP Prevention` (`BR-07` SP Clinic `SP-VS`, `BR-08` SP Prevention `SP-PVT`).
   - `BIZ-REST`: `H4 ម្ហូបអាហារ និងកាហ្វេ` (`BR-04` Boeung Keng Kang).
   - `BIZ-WH`: `ឃ្លាំងកណ្តាល SP GROUP BUSINESS` (`BR-06` Chom Chao Central Warehouse).
3. **Consultative OBM / OCM / OSM Orders & POS Free Gifts:**
   - `online` feature unlocked across Mart and Clinic branches (`ops/online/create-order.html`, `online-orders.html`, `view-order.html`).
   - Captures Channel (`OCM`, `OBM`, `OSM`, `Facebook`, `TikTok`, `Telegram`, `Phone`), Brand, Advisor, 3rd-party Carrier (`VET`, `J&T`, `Capitol`, `Taxi`, `Own Rider`, `Other`), Free Delivery toggle, `Paid / Deposit (កក់មុន) / COD / 100% Free Gift`, `$0` per-line promotional gifts, and discreet handling note (`ប្រយ័ត្ន បែក & សើម`).
   - POS terminal (`cashier/terminal/pos-terminal.html`) includes a 1-tap `ថែមជូន $0` gift toggle, and receipts/returns enforce SP Group's **No-Cash-Refund policy (`រាល់ការទិញផលិតផលហើយមិនអាចប្តូរយកលុយបានទេ` — product exchange/damage only)**.
4. **3rd-Party Couriers, Official Delivery Note & Box Delivery Sticker:**
   - `ops/delivery/delivery.html` separates external courier shipments (`VET / J&T / Capitol / Taxi` with `Tracking No.`, no internal rider COD debt) from internal company riders, supports line-level **`Complete / Partial / Refused`** verification (auto-restocking unaccepted units via `delivery_return`), and prints both the **9-brand Delivery Note** and **Box Delivery Sticker**.
5. **PO, GRR Lot/Expiry & QC Inspection, Supplier Bills, and OWS Multi-Brand Wholesale:**
   - **PO & GRR (`manager/purchase/view-order.html`):** prints official 9-brand `PURCHASE ORDER` and `GOODS RECEIVED RECEIPT (GRR)` with per-line `Lot/Batch`, `Expiry Date`, `Received`, `Accepted`, and `Rejected` QC quantities (only `Accepted` increments sellable stock).
   - **Supplier Bills (`admin/bills/`):** captures Brand, Supplier TIN, GRR Ref, Tax, `ABA / ACLEDA / Canadia / Cash` payments, and prints official 9-brand `SUPPLIER INVOICE VOUCHER`.
   - **Wholesale OWS (`manager/invoices/`):** defaults to **`75%` wholesale pricing (`wholesalePriceOf`)** with `75% / 70% / 100%` tier selector, `$0` gift lines, and 3 official printouts: **OWS Multi-Brand Wholesale Invoice**, **Official Payment Receipt (`OR-...`)** with true monetary columns, and **Box Delivery Sticker**.
6. **1–31 Monthly All-Staff Roster, 4-Step Leave Form, Multi-Company Payroll & RHB Bank Letter:**
   - **Monthly 1–31 Roster (`manager/roster/roster.html`):** accessible at every site (including Warehouse/HQ), covering all staff roles with SP Group's 12 codes (`W, OFF, OT, AL, R, SL, ML, PL, CL, UL, V, H`), Handover Person, Daily Manpower totals, 4-step Leave Request approval (`Employee → Line Manager → HR → CEO`), 18-day Annual Leave quota tracking, and printable A4 Landscape Roster + 4-signature Leave Form.
   - **Multi-Company Payroll (`admin/reports/payroll.html`):** groups staff by **`SP GROUP BUSINESS` (`SP-HQ`)**, **`SP Clinic` (`SP-VS`)**, and **`SP Prevention` (`SP-PVT`)**; supports **`÷26` and `÷22`** workday divisors, **`$1.25 × actualWorkingDays`** lunch allowance, **`50%` Maternity Leave (`ML`)** with `$0` lunch, join-date proration, separate `Allowance` & `Good Performance`, full deduction subtraction, CEO `Approve / Hold (ពន្យារ) / Reject`, 4-signature Summary Sheet, per-bank CSV export, and formal English **RHB Bank Debit Authorization Letter** issued by **SP GROUP BUSINESS**.
7. **CEO & OBM Executive Report, Cash-Out Expenses & Marketing Plan (`admin/reports/obm-report.html`):**
   - Daily / Weekly / Monthly executive KPIs (`Sales Total`, `Cash In`, `Approved Cash Out`, `Net Cash`, `Outstanding AR`, `Marketing Spend`, `Near-Expiry / Low Stock`, `Stock Value`), operational closing checklists, CEO PIN-approved `05_Cash_Out` expense vouchers, and `06_Marketing_Plan` campaign budget vs. actual approved spend.
8. **SP Clinic & SP Prevention Service SKUs, Clinical Consultation Notes & `v18` Spec-Freeze Alignment:**
   - **5 Non-Stock Clinical Service SKUs (`CLINIC_SERVICE_SEED`, `kind: 'service'`, `brandId: 'sp_clinic'`, category `'clinic_service'` / `សេវាពិគ្រោះ និងពិនិត្យ`, unit `'ដង'`):** active on `BIZ-CLINIC` (`BR-07` SP Clinic, `BR-08` SP Prevention) across POS, consultative OBM online orders, and OWS invoices without tracking or deducting physical stock (mapped to `item.kind = 'service'` in `docs/database/schema.sql`):
     - `SVC-CLN-01`: `ពិគ្រោះសុខភាពបន្តពូជ និងអរម៉ូន (SP Clinic)` — `$15.00` retail / `$11.25` wholesale
     - `SVC-CLN-02`: `ពិនិត្យ និងតាមដានសុខភាពស្ត្រី` — `$20.00` retail / `$15.00` wholesale
     - `SVC-CLN-03`: `ពិគ្រោះការពារសុខភាពមូលដ្ឋាន (SP Prevention)` — `$15.00` retail / `$11.25` wholesale
     - `SVC-CLN-04`: `ពិនិត្យសន្ទស្សន៍សុខភាព និងអាហារូបត្ថម្ភ` — `$25.00` retail / `$18.75` wholesale
     - `SVC-CLN-05`: `តាមដានលទ្ធផលក្រោយប្រើផលិតផល` — `$0.00` free post-regimen follow-up
   - **Optional Clinical Consultation & Follow-Up Metadata (`clinicalNote` & `followUpDate`):** captured and displayed on `BIZ-CLINIC` consultative online orders (`ops/online/create-order.html`, `view-order.html`, A5 order/delivery printouts) and customer records (`manager/customers/view-customer.html` via `opsUpdateCustomerClinical`), mapping 1:1 to `clinical_note` and `follow_up_date` columns on `customer`, `sale`, and `delivery_order` in `docs/database/schema.sql`.
   - **`v18` Prototype ↔ PostgreSQL Spec-Alignment Fixes:** 16-char 2-digit year receipt IDs (`RCP-RR-YYMMDD-NNNN`, keeping legacy 14-char seeded receipt lookup); restaurant void `already_made` vs `unmade` recipe ingredient stock rule (`askVoidRecipeOutcome` / `recordApprovalStock`); cumulative PO over-billing check across supplier bills (`opsBilledQtyForPo` / `opsBillFlags`); `safeBalance()` & `manager/cash/cash.html` reconciliation for settled Rider COD handovers and direct wholesale cash receipts (`OR-...`); `$1`/order delivery fee service line (`DELIVERY_SKU`) on completed online sales; and standalone-screen `KH | EN` language toggle parity (`telegram/order`, `telegram/staff`, `kitchen`, `customer-display`, `guide/flows`).

## Status of all 17 previously identified gaps

| # | Client need | Current status in `demo/` (v18) |
|---|---|---|
| 1 | Separate **wholesale price** per product (75% of retail) | **Done** (`wholesalePrice` on all 89 SKUs + 75%/70%/100% tier picker on OWS invoices) |
| 2 | **3rd-party Carrier** (`VET`, `J&T`, `Capitol`, `Taxi`, `Own`, `Other`) | **Done** (courier dispatch with tracking No., isolated from internal rider COD) |
| 3 | **Box Delivery Sticker** print | **Done** (`spgPrintBoxSticker` on OBM orders, POS receipts, delivery board, and OWS invoices) |
| 4 | **Seller / Advisor** on sales & wholesale | **Done** (`SPG_ADVISORS` captured & printed on receipts, A5 invoices, and OWS invoices) |
| 5 | **Free Gift lines at $0** | **Done** (1-tap `$0` gift toggle on POS cart, OBM/OCM orders, and OWS invoices; deducts stock) |
| 6 | **Expiry dates** per product & batch + 60-day alert | **Done** (`expiryDate` on catalog + GRR batch expiry + `ជិតផុតកំណត់` stock tab) |
| 7 | **Multi-unit box unpacking** (`Box → Bottle / Pack / Sachet`) | **Done** (`unpackTo` across 10 parent boxes + 1-click `បំបែកប្រអប់ទៅរាយ` in `stock.html`) |
| 8 | **Recalibrated approval limits** for $25–$85 basket sizes | **Done** (Discount 30%, Void $100, Refund $50, Stock/Count/Transfer $100, PO $1,000, Supplier Pay $1,000) |
| 9 | **Cost isolation & confirmation** | **Done** (all 89 SKUs seeded in `COST_SEED`; owner confirms real incoming costs in `stock-in.html`) |
| 10 | **SP Clinic / SP Prevention & official C42–C43 HQ** | **Done** (`BIZ-CLINIC` with `BR-07` & `BR-08`, 5 non-stock service SKUs `SVC-CLN-01`–`SVC-CLN-05`, optional `clinicalNote` & `followUpDate`, plus official `BR-01` C42–C43 address) |
| 11 | **Official 9-brand bilingual printouts** (A5 Invoice, PO, GRR, Supplier Bill, OWS Invoice, Payment Receipt, Delivery Note) | **Done** (all 9 brand logos in `demo/shared/assets/brands/` + dedicated print generators) |
| 12 | **Lot and expiry** captured on GRR & Delivery Note | **Done** (captured per line at PO receiving and printed on GRR & Delivery Note) |
| 13 | **Accepted / Rejected QC quantities** & **Complete / Partial / Refused delivery** | **Done** (only accepted GRR qty enters stock; partial/refused deliveries auto-restock returns) |
| 14 | **Exact SP Group Payroll rules** (`÷26`/`÷22`, `$1.25/day` lunch, `50%` ML, Allowance + Good Performance, full deductions) | **Done** (`calculateStaffPayroll` in `admin-data.js` + `payroll.html`) |
| 15 | **1–31 Monthly Roster & 4-Step Leave Form** (`18 days/year` AL quota, Handover, 4 signatures) | **Done** (`roster.html` + `spgPrintMonthlyRoster` + `spgPrintLeaveForm`) |
| 16 | **Multi-company Payroll** (`SP HQ`, `SP Clinic`, `SP Prevention`) + CEO `Approve / Hold / Reject` | **Done** (`payroll.html` entity tabs + printable `PAYROLL REQUEST FOR APPROVAL`) |
| 17 | **Payout channel per employee** (`RHB`, `ABA`, `Cash`) + CSV + **RHB Bank Letter** | **Done** (`spgExportPayrollCsv` + formal English `spgPrintRhbBankLetter`) |

## Remaining client data confirmations for go-live

- Confirm final production unit costs (`01_Product_Master` had placeholder $5/$10 values) and confirm SKU code `SPG-089` assigned to *Veltor Gel*.
- Obtain the H4 Restaurant & Café food/drink menu prices and recipes from the H4 kitchen lead to replace the sample café dishes on `BR-04`.
