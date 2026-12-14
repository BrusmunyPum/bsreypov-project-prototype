# Running and testing

## Run the demo

```sh
cd demo
python3 -m http.server 8765
```

Open http://localhost:8765. The pages need an internet connection for Tailwind, fonts, icons and ECharts (all loaded from CDNs).

Sign in with any account in [../demo-accounts.md](../demo-accounts.md). Every password and PIN is `111111`.

| Role | Sign in as |
|---|---|
| Owner | `chantha` |
| Mart manager | `vanna` |
| Restaurant manager | `resto.manager` |
| Warehouse | `wh.manager` |
| Cashier | `makara`, `resto.cashier1` |
| Kitchen | `resto.kitchen` |

**Till PIN mode:** on the login page, open «ព័ត៌មានសម្រាប់គំរូសាកល្បង» and pick a till (e.g. `POS-01`). The browser then acts as that register, with 6-digit PIN sign-in and drawer locks.

## Reset the data

All data lives in the browser's `localStorage`.

- **Reset:** click **ទិន្នន័យថ្មី** on the guide page (`guide/flows/flows.html`). This brings back the seeded data and the default passwords.
- **Full reset by hand:** clear the site's storage in the browser developer tools.
- **Data saved by an older version** is upgraded on load by the schema migrations (see [architecture.md](architecture.md#schema-migrations)).

## Check a change by hand

Before you call a change done:

1. Open the page as **every role that can reach it**, especially:
   - the owner at **ទាំងអស់** and at one branch;
   - a mart manager and a restaurant manager.
2. Test at **1400 px** and **390 px** wide, and in **dark mode** (moon button in the header).
3. The browser console shows **no errors**.
4. Access: the page is hidden from the menu for roles without permission, **and** typing its URL sends them home with a Khmer message.
5. Anything that waits for an approval shows up in the inbox and the header count, and disappears once decided.
6. Compare the look with the reference pages listed in [../ui_rule.md](../ui_rule.md).
7. If the flow or access changed, update [../demo-accounts.md](../demo-accounts.md), the in-app guide and these docs.

## Automated checks

Browser tests (Playwright) were run during development against a local server. They covered:

- **Owner overview (18 checks):** scope, totals, attention list.
- **Approval inbox (11):** tabs, sorting, filters in the URL, review tab.
- **Approval rules (33):** limits, no self-approval, PIN, expiry, owner blocked from the till.
- **Owner sidebar (28):** every manager page reachable by the owner, old owner pages in ≤2 clicks, hub bars, collapsed groups, «បើកកម្មវិធី», read-only shifts.
- **Restaurant, stock and purchasing flows (65 + 34 + 22).**

These scripts are **not yet in the repository**. Add them under a `tests/` folder (with a small README and `npm` script) if the team wants to run them in CI.
