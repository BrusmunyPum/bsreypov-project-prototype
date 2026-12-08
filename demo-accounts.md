# Demo login accounts

These are the accounts for the static demo (`demo/`). They are fake demo data, not real people or real passwords.

- **Run the demo:** in `demo/` run `python -m http.server 8765`, then open http://localhost:8765
- **Sign in:** type a **username, email or phone number** plus the **password**. Every login, by password or PIN, opens the app launcher. It shows only the apps that the person's role allows.
- **PIN:** a 6-digit code. It only works on a computer registered as a till. On the login page, click "ចូលប្រើដោយលេខកូដ PIN" (sign in with PIN).

## Rules to know before you sign in

| Rule | What it means in the demo |
|---|---|
| Cashiers sign in only on a registered till | On a personal computer, a cashier is refused. Owners and managers can sign in anywhere. |
| A till belongs to one shop and branch | On a till, only staff of that shop and branch (or the shop owner) can sign in. |
| Open drawer rule | If a cashier has an open cash drawer on a till, only that cashier can sign in on that till. Use another free till. |
| Switch the device | On the login page, open "ព័ត៌មានសម្រាប់គំរូសាកល្បង" (demo info). Pick a till, or "no till" to act as a personal computer. |
| Wrong password 5 times | The form locks for 60 seconds. |

At first load this browser is the till **POS-01**, DIGITECHKH, សាខាកណ្តាល ភ្នំពេញ.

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

## Shop 2: ភោជនីយដ្ឋាន និងកាហ្វេ សុគន្ធា (restaurant and café, 1 branch)

Branch សាខាបឹងកេងកង ភ្នំពេញ · tills POS-01 to POS-03 · tables, kitchen screen, recipes, daily stock close

| Role | Name | Username | Email | Phone | Password | PIN |
|---|---|---|---|---|---|---|
| Owner | លឹម សុគន្ធា | `sokunthea` | sokunthea@gmail.com | 012 888 111 | `sokunthea2026` | `777777` |
| Manager | ចាន់ សុភ័ក្ត្រ | `sopheak.coffee` | sopheak.coffee@gmail.com | 092 635 018 | `sopheak2026` | `262626` |
| Cashier / waiter | អ៊ុំ ស្រីពេជ្រ | `sreypich.coffee` | sreypich.coffee@gmail.com | 096 184 552 | `sreypich2026` | `181818` |
| Cashier | សេង ពិសិដ្ឋ | `piseth.coffee` | piseth.coffee@gmail.com | 070 291 846 | `piseth2026` | `191919` |
| Cashier | ណុប ម៉ានិត | `manith.coffee` | manith.coffee@gmail.com | 081 557 903 | `manith2026` | `202020` |

To sign in as a Shop 2 cashier, first set this browser to a Shop 2 till in the demo panel.

## System administrator (DIGITECHKH team)

| Name | Username | Email | Phone | Password | PIN |
|---|---|---|---|---|---|
| ស៊ាន វិចិត្រ | `admin` | admin@digitechkh.com | 010 888 777 | `control2026` | none |

This account manages subscribed shops, plans and billing. It can only sign in on a computer that is not a till.

## Quick picks for a client meeting

| Show this | Sign in as | Device |
|---|---|---|
| Owner, all apps (mart) | `chantha` / `chantha2026` | Any |
| Owner, restaurant apps | `sokunthea` / `sokunthea2026` | No till |
| Manager, daily work and approvals | `vanna` / `vanna2026` | No till, or a free till |
| Manager, restaurant (kitchen, daily close) | `sopheak.coffee` / `sopheak2026` | No till |
| Cashier at the till (POS) | `makara` / `makara2026`, or PIN `111111` | Till POS-01, or another free Shop 1 till |
| Restaurant waiter (tables) | `sreypich.coffee` / `sreypich2026`, or PIN `181818` | A Shop 2 till |

If the owner or a staff member changes a password or PIN inside the demo, the new value is used. To get back to the values above, click "ទិន្នន័យថ្មី" (reset data) on the guide page.
