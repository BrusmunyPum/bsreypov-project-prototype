# Task: One approval and review inbox («សំណើ និងការពិនិត្យ»)

Work in `bsreypov-project-prototype/demo/` on the current feature branch. It's a static demo: `localStorage` only, Khmer UI text, existing helpers (`can`, `canFor`, `approverMayDecide`, `decideApproval`, `mgrDecide`, `decideMarkdown`, `decideStockRequest`, `viewScope` / `scopeBranchIds()` if the owner overview is already built, the PIN pad and popups in `ui-components.js`).

First read:
- `manager/approvals/approvals.html` and `view-request.html`
- `manager/reviews/reviews.html`
- `manager/discounts/*`
- `admin/bills/*`
- the stock request and transfer pages
- `shared/scripts/portal.js` (sidebar and header badges)
- `data.js`, `manager-data.js`

Show me a short plan, then build it as **one commit**: "One approval and review inbox".

---

## 1. One page, one sidebar item

- Replace the two sidebar items **«សំណើរង់ចាំអនុម័ត»** and **«ធ្វើដោយអ្នកគ្រប់គ្រងនៅបញ្ជរ»** with **one** item: **«សំណើ និងការពិនិត្យ»**.
  - It has **one red badge** = pending approvals + items to review.
  - Use the same count on the header approval icon.
- The new page collects **every** item the current user can decide, from **all branches in the current `viewScope`** (owner), the chosen branches (area manager), or their own branch (branch manager).
- **Old URLs** (`manager/approvals/approvals.html`, `manager/reviews/reviews.html`) redirect to the new page with the right tab, so existing links keep working.

## 2. Two main tabs

| Main tab | What it holds | Actions |
|---|---|---|
| **ត្រូវអនុម័ត** (needs approval) | Gate requests that **haven't happened yet** | **អនុម័ត** / **បដិសេធ** (PIN in a popup; reason required to reject) |
| **ត្រូវពិនិត្យ** (needs review) | Things **already done** (manager on till, cash differences, owner actions) | **បានពិនិត្យ** / **សួរមូលហេតុ**, plus **«ពិនិត្យទាំងអស់ថ្ងៃនេះ»** |

**Type tabs inside «ត្រូវអនុម័ត»:**
- **ទាំងអស់**
- **ការលក់:** discount, void, refund, dish cancel
- **សាច់ប្រាក់:** paid-out over the limit
- **ស្តុក:** adjustments, count/daily close differences, transfer variance, items not counted
- **ការទិញ:** purchase orders over the limit, supplier bills that don't match the PO or goods received
- **តម្លៃ:** markdowns over 30%, price changes
- **លក់ដុំ:** over the credit limit, invoice cancel, payment void

**Filters inside «ត្រូវពិនិត្យ»** (keep the current review tabs as filters): **ត្រូវពិនិត្យ** · **បានសួរមូលហេតុ** · **បានពិនិត្យ** · **ទទួលដោយស្វ័យប្រវត្តិ** · **ម្ចាស់ក្រុមហ៊ុនធ្វើ**. Cash differences from closed shifts belong here, since shift close is never blocked.

## 3. Each row

- **Type** icon and label.
- **Branch**, coloured by business type (mart blue, restaurant orange, stock center grey).
- **Who asked** (or who did it), **amount**, **reason**, and **how long it has waited** (for example «រង់ចាំ 2 ម៉ោង», «រង់ចាំ 3 ថ្ងៃ»).
- **Big buttons.** Deciding happens in a **popup with the PIN pad** and doesn't leave the page. The list and the badge update instantly.
- Tapping the row opens the full detail (the existing detail page) for complex items such as bills, transfers and counts.

## 4. Sorting and filters

- Default sort: **biggest amount first, then oldest first**.
- Filters: **branch**, **type**, **date range**. Filters and the tab are kept in the URL.

## 5. Who sees what

- **Owner:** everything in the current `viewScope`, both tabs.
- **Area manager:** both tabs for their chosen branches. In «ត្រូវពិនិត្យ», only **other** managers' items, never their own.
- **Branch manager:**
  - **ត្រូវអនុម័ត** shows requests from their own cashiers and staff, within their limits. Items over their limit are visible but greyed, with «ត្រូវការម្ចាស់ក្រុមហ៊ុន».
  - **ត្រូវពិនិត្យ** is **hidden**. A manager never sees or clears their own review items.
- **Self-approval is always blocked**, and items you asked for show «សំណើរបស់អ្នក · រង់ចាំអ្នកផ្សេង».

## 6. Keep existing pages working

- Manager approvals, the discounts/markdown page, supplier bills, stock requests and transfer variance pages keep working.
- Every item that appears in those pages also appears in the inbox, and the reverse.
- **Deciding in either place updates both** (the same record, the same decide function, the same audit log entry). No duplicate decisions: the second place shows «បានសម្រេចរួចហើយ».

## 7. Links from elsewhere

- **Owner overview:** «ត្រូវការការយកចិត្តទុកដាក់» shows the **top 5** (using the same sorting), with **«មើលទាំងអស់»** linking to this page and keeping the scope.
- **Phone:** the **«សំណើ»** bottom tab opens this page.
- **The red badges** on the scope picker (per business and branch) use the same counts.

## 8. Fix this bug

`manager/reviews/reviews.html` puts a **function's source code** into the URL (`?tab=() => {…`).
- Use plain keys only: `?tab=approve|review&type=all|sale|cash|stock|purchase|price|wholesale&filter=todo|asked|done|auto|owner`.
- Validate unknown values back to the default.

## 9. Tests (report each as pass/fail)

1. Create **one request of each type** in **different branches** (mart branches, restaurant, stock center). All of them appear in the owner inbox under the right tab, with the right branch name and colour.
2. **Approving from the inbox** and **approving the same kind of item from its original page** give the same result: the same record and audit entry, and the badge updates in both places.
3. Deciding an item in one place shows «បានសម្រេចរួចហើយ» in the other, and it can't be decided twice.
4. A **manager-on-till refund** appears **only** in the owner's «ត្រូវពិនិត្យ», not in that manager's inbox.
5. A **cashier's discount request** appears in the manager's and the owner's «ត្រូវអនុម័ត». A 15% request is greyed for the manager («ត្រូវការម្ចាស់ក្រុមហ៊ុន»).
6. «ពិនិត្យទាំងអស់ថ្ងៃនេះ» marks all of today's review items as done, with one audit entry per item.
7. Sorting puts the biggest amount first, then the oldest. The branch, type and date filters work and stay in the URL.
8. The owner overview shows the top 5 with «មើលទាំងអស់», and the phone «សំណើ» tab opens the page.
9. The URL never contains code, and old URLs redirect to the right tab.
10. The sidebar shows one item, «សំណើ និងការពិនិត្យ», and its badge equals approvals + reviews.

List every file changed, and update `guide/flows/flows.html` (approval scenario).
