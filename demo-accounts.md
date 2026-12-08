# Demo login accounts — ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម (BMS)

These are the accounts for the static demo (`demo/`). They are fake demo data, not real people or real passwords.

- **Run the demo:** in `demo/` run `python -m http.server 8765`, then open http://localhost:8765
- **Sign in (normal BMS flow):** type a **username, email or phone number** plus the **password**. After login, BMS checks the user's role (`ROLE_REGISTRY`) and redirects straight to that role's dashboard (POS is one module inside BMS):
  1. **Owner (`ម្ចាស់អាជីវកម្ម`)** → Owner dashboard (`admin/dashboard/dashboard.html`)
  2. **System Admin (`អ្នកគ្រប់គ្រងប្រព័ន្ធ`)** → System Admin dashboard (`control/dashboard/dashboard.html`)
  3. **Manager (`អ្នកគ្រប់គ្រង`)** → Manager dashboard (`manager/dashboard/dashboard.html`)
  4. **Cashier (`អ្នកគិតលុយ`)** → POS system (`cashier/terminal/pos-terminal.html`)
  5. **Sales (`អ្នកលក់`)** → Sales dashboard (`manager/invoices/invoices.html` + Customers, Online Orders, Delivery, Stock view, Sales Report)
  6. **Purchaser (`អ្នកបញ្ជាទិញ`)** → Purchasing dashboard (`manager/purchase/purchase-orders.html` + Suppliers, Stock Receive)
  7. **Finance (`ហិរញ្ញវត្ថុ`)** → Finance & Payments dashboard (`admin/bills/bills.html` + Sales Invoices / Void Payments, COD Settlement, Cash Safe, Cost Confirmation, Financial Reports, Audit)
  8. **Kitchen (`ផ្ទះបាយ`)** → Kitchen dashboard (`cashier/display/kitchen.html`)
  9. **Delivery (`អ្នកដឹកជញ្ជូន`)** → Delivery dashboard (`ops/delivery/delivery.html`)
  10. **More roles** (e.g., `waiter`, `storekeeper`) automatically follow the same `ROLE_REGISTRY` flow.
- **Optional POS till / PIN mode:** By default the login page opens in normal BMS web mode (no till lock; every role can sign in). To test fast 6-digit PIN login on a POS register, open "ព័ត៌មានសម្រាប់គំរូសាកល្បង" on the login page and pick a till (e.g., `POS-01`).

## Rules to know before you sign in

| Rule | What it means in the demo |
|---|---|
| Normal BMS web login (default) | Any role (Owner, System Admin, Manager, Cashier, Kitchen, Delivery) can sign in directly with username/email/phone + password and go straight to their role dashboard. |
| Optional POS till mode | If you bind the browser to a till in the demo panel, PIN login is enabled for staff of that shop/branch and open-drawer locks are enforced on that till. |
| Multi-app switcher | Multi-module roles (Owner, Manager, Cashier, Sales) keep an optional **កម្មវិធី (Apps)** button in the header (`apps/home/home.html`). Dedicated roles (Kitchen, Delivery, System Admin) stay focused in their own dashboard. |
| Wrong password 5 times | The form locks for 60 seconds. |

## Shop 1: DIGITECHKH (mini-mart, 3 branches)

Tills: សាខាកណ្តាល ភ្នំពេញ POS-01 to POS-03 · សាខាទួលគោក POS-04 and POS-05 · សាខាសែនសុខ POS-06

### Owner

| Name | Username | Email | Phone | Password | PIN | Branch |
|---|---|---|---|---|---|---|
| ហេង ចាន់ថា | `chantha` | chantha@digitechkh.com | 012 999 000 | `chantha2026` | `999999` | All branches |

### Managers

| Name | Username | Email | Phone | Password | PIN | Branch |
|---|---|---|---|---|---|---|
| សុខ វណ្ណា | `vanna` | vanna@digitechkh.com | 077 222 333 | `vanna2026` | `246810` | សាខាកណ្តាល ភ្នំពេញ |
| ម៉ៅ ស្រីនាង | `sreynang` | sreynang@digitechkh.com | 089 444 555 | `sreynang2026` | `135791` | សាខាកណ្តាល ភ្នំពេញ |
| នួន សុខលី | `sokly` | sokly@digitechkh.com | 011 606 275 | `sokly2026` | `864201` | សាខាកណ្តាល ភ្នំពេញ |
| ហ៊ុន សុផល | `sophal` | sophal@digitechkh.com | 012 470 118 | `sophal2026` | `242424` | សាខាទួលគោក |
| កែវ ចិន្តា | `chenda` | chenda@digitechkh.com | 017 845 209 | `chenda2026` | `252525` | សាខាសែនសុខ |

### Cashiers

| Name | Username | Email | Phone | Password | PIN | Branch |
|---|---|---|---|---|---|---|
| ចន្ទ មករា | `makara` | makara@digitechkh.com | 012 345 678 | `makara2026` | `111111` | សាខាកណ្តាល ភ្នំពេញ |
| សុខ ដារ៉ា | `dara` | dara@digitechkh.com | 098 765 432 | `dara2026` | `222222` | សាខាកណ្តាល ភ្នំពេញ |
| លី សុភា | `sophea` | sophea@digitechkh.com | 015 888 999 | `sophea2026` | `333333` | សាខាកណ្តាល ភ្នំពេញ |
| ពេជ្រ សុវណ្ណារី | `sovannary` | sovannary@digitechkh.com | 016 727 340 | `sovannary2026` | `444444` | សាខាកណ្តាល ភ្នំពេញ |
| គឹម វិសាល | `visal` | visal@digitechkh.com | 070 515 662 | `visal2026` | `555555` | សាខាកណ្តាល ភ្នំពេញ |
| ឈឹម រតនា | `ratana` | ratana@digitechkh.com | 096 330 184 | `ratana2026` | `666666` | សាខាកណ្តាល ភ្នំពេញ |
| ស៊ាង ស្រីល័ក្ខ | `sreyleak` | sreyleak@digitechkh.com | 093 210 447 | `sreyleak2026` | `121212` | សាខាទួលគោក |
| ម៉ី ច័ន្ទរ៉ា | `chanra` | chanra@digitechkh.com | 097 556 120 | `chanra2026` | `131313` | សាខាទួលគោក |
| ឡុង សុខា | `sokha` | sokha@digitechkh.com | 010 338 905 | `sokha2026` | `141414` | សាខាទួលគោក |
| ទូច បញ្ញា | `panha` | panha@digitechkh.com | 086 702 331 | `panha2026` | `151515` | សាខាទួលគោក |
| ផល ស្រីនិច | `sreynich` | sreynich@digitechkh.com | 088 913 274 | `sreynich2026` | `161616` | សាខាសែនសុខ |
| រស់ វិចិត្រ | `vichet` | vichet@digitechkh.com | 069 420 583 | `vichet2026` | `171717` | សាខាសែនសុខ |

### Sales, Purchasing & Finance

| Role | Name | Username | Email | Phone | Password | PIN | Scope |
|---|---|---|---|---|---|---|---|
| Sales | លឹម ស្រីមុំ | `sales` | sales@digitechkh.com | 012 710 225 | `sales2026` | `515151` | សាខាកណ្តាល ភ្នំពេញ |
| Purchaser | គង់ ប៊ុនធឿន | `purchaser` | purchaser@digitechkh.com | 017 620 334 | `purchaser2026` | `616161` | All branches |
| Finance | សុខ សុវណ្ណា | `finance` | finance@digitechkh.com | 011 830 445 | `finance2026` | `717171` | All branches |

### Delivery

| Name | Username | Email | Phone | Password | PIN | Branch |
|---|---|---|---|---|---|---|
| ស៊ុន វិបុល | `vibol` | vibol@digitechkh.com | 012 640 118 | `vibol2026` | `313131` | សាខាកណ្តាល ភ្នំពេញ |
| កែវ សំណាង | `samnang` | samnang@digitechkh.com | 096 771 205 | `samnang2026` | `323232` | សាខាកណ្តាល ភ្នំពេញ |

## Shop 2: ភោជនីយដ្ឋាន និងកាហ្វេ សុគន្ធា (restaurant and café, 1 branch)

Branch សាខាបឹងកេងកង ភ្នំពេញ · tills POS-01 to POS-03 · tables, kitchen screen, recipes, daily stock close

| Role | Name | Username | Email | Phone | Password | PIN |
|---|---|---|---|---|---|---|
| Owner | លឹម សុគន្ធា | `sokunthea` | sokunthea@gmail.com | 012 888 111 | `sokunthea2026` | `777777` |
| Manager | ចាន់ សុភ័ក្ត្រ | `sopheak.coffee` | sopheak.coffee@gmail.com | 092 635 018 | `sopheak2026` | `262626` |
| Cashier / waiter | អ៊ុំ ស្រីពេជ្រ | `sreypich.coffee` | sreypich.coffee@gmail.com | 096 184 552 | `sreypich2026` | `181818` |
| Cashier | សេង ពិសិដ្ឋ | `piseth.coffee` | piseth.coffee@gmail.com | 070 291 846 | `piseth2026` | `191919` |
| Cashier | ណុប ម៉ានិត | `manith.coffee` | manith.coffee@gmail.com | 081 557 903 | `manith2026` | `202020` |
| Kitchen | សោម ភារម្យ | `kitchen.coffee` | kitchen.coffee@gmail.com | 016 512 889 | `kitchen2026` | `414141` |
| Delivery | ប៉ែន ពិសាល | `delivery.coffee` | delivery.coffee@gmail.com | 097 823 441 | `delivery2026` | `424242` |

All Shop 2 roles can sign in directly from the default BMS login screen.

## System administrator (DIGITECHKH team)

| Name | Username | Email | Phone | Password | PIN |
|---|---|---|---|---|---|
| ស៊ាន វិចិត្រ | `admin` | admin@digitechkh.com | 010 888 777 | `control2026` | none |

This account manages subscribed shops, plans and billing. It can only sign in on a computer that is not a till.

## Quick picks for a client meeting

| Role / Destination | Sign in as | Lands on |
|---|---|---|
| 1. Owner (`ម្ចាស់អាជីវកម្ម`) | `chantha` / `chantha2026` (or `sokunthea` / `sokunthea2026`) | Owner Dashboard (`admin/dashboard/dashboard.html`) |
| 2. System Admin (`អ្នកគ្រប់គ្រងប្រព័ន្ធ`) | `admin` / `control2026` | System Admin Dashboard (`control/dashboard/dashboard.html`) |
| 3. Manager (`អ្នកគ្រប់គ្រង`) | `vanna` / `vanna2026` (or `sopheak.coffee` / `sopheak2026`) | Manager Dashboard (`manager/dashboard/dashboard.html`) |
| 4. Cashier (`អ្នកគិតលុយ`) | `makara` / `makara2026` (or `sreypich.coffee` / `sreypich2026`) | POS System (`cashier/terminal/pos-terminal.html`) |
| 5. Sales (`អ្នកលក់`) | `sales` / `sales2026` | Sales Dashboard (`manager/invoices/invoices.html`) |
| 6. Purchaser (`អ្នកបញ្ជាទិញ`) | `purchaser` / `purchaser2026` | Purchasing Dashboard (`manager/purchase/purchase-orders.html`) |
| 7. Finance (`ហិរញ្ញវត្ថុ`) | `finance` / `finance2026` | Finance Dashboard (`admin/bills/bills.html`) |
| 8. Kitchen (`ផ្ទះបាយ`) | `kitchen.coffee` / `kitchen2026` | Kitchen Dashboard (`cashier/display/kitchen.html`) |
| 9. Delivery (`អ្នកដឹកជញ្ជូន`) | `vibol` / `vibol2026` (or `delivery.coffee` / `delivery2026`) | Delivery Dashboard (`ops/delivery/delivery.html`) |

If the owner or a staff member changes a password or PIN inside the demo, the new value is used. To get back to the values above, click "ទិន្នន័យថ្មី" (reset data) on the guide page.
