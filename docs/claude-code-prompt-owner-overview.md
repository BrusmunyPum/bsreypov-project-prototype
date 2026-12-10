# Task: Owner logs in to an "All businesses" overview first, with the option to view each business or branch

Work in `bsreypov-project-prototype/demo/` on the current feature branch. It's a static demo: `localStorage` only, Khmer UI text, existing helpers (`SESSION`, `ACTIVE_BRANCH_ID`, `switchBranch`, `branchesOf`, `posReadAt`, `can`, `canFor`, `PAGE_PERMS`, the admin dashboard and the header branch switcher in `portal.js`).

Read `shared/scripts/portal.js` (header switcher, `switchBranch`, `homeOf`), `data.js` (session, `storeKey`/`posReadAt`, businesses and branches), `admin/dashboard/dashboard.html`, `index.html` (login redirect) and `apps/home/home.html` first. Show me a short plan, then build it as **one commit**: "Owner company overview".

---

## 1. Login behaviour

- When the **owner** logs in, they **always** land on the **company overview** with the scope **«ទាំងអស់»** (All). Don't restore the last branch for the owner at login.
- During the session, the owner's choice stays as they move between pages, until they change it or log out.
- **Area manager:** lands on **«សាខារបស់ខ្ញុំទាំងអស់»** (all *their* branches) with the same overview, limited to their branches.
- **Branch manager, cashier, warehouse staff, kitchen/bar devices:** no change. They land in their own branch, as now.

## 2. View scope (keep it separate from the active branch)

- Add a session field: `viewScope` = `{ level: 'all' | 'business' | 'branch', businessId?, branchId? }`.
- **Don't** set `ACTIVE_BRANCH_ID` to a fake "ALL" value. Per-branch storage (`storeKey`, `BRANCH_KEYS`) must always use a real branch.
  - `ACTIVE_BRANCH_ID` keeps the last real branch, for branch-only pages.
  - Overview pages read every branch in scope with `posReadAt(key, fallback, branchId)`.
- Helper: `scopeBranchIds()` returns the branch IDs in the current view scope, limited to `branchesOf(me)`.

## 3. Header switcher

Change the switcher in `portal.js` for users with more than one branch (owner, area manager):

```
ទាំងអស់ (3 អាជីវកម្ម · 5 ទីតាំង)        ← top, default for the owner
── ម៉ាត ──────────────── (tap = whole business)
   សាខាកណ្តាល ភ្នំពេញ
   សាខាទួលគោក
   សាខាសែនសុខ
── ភោជនីយដ្ឋាន ─────────
   ភោជនីយដ្ឋាន បឹងកេងកង
── ឃ្លាំងកណ្តាល ─────────
   ឃ្លាំងកណ្តាល ចោមចៅ
```

- The header chip always shows the current scope, for example «ទាំងអស់», «ម៉ាត · 3 សាខា» or «សាខាទួលគោក».
- When the scope isn't All, show a **«← ទាំងអស់»** link next to the chip.

## 4. Three levels of overview (same layout, narrower data)

Use `admin/dashboard/dashboard.html` as the overview page. The content follows `viewScope`.

| Level | Example | Compares |
|---|---|---|
| 1. **All businesses** («ទាំងអស់») | the whole company | Mart vs Restaurant vs Stock center |
| 2. **One business, all its branches** («ម៉ាត · 3 សាខា») | all mart branches together | Branch 1 vs 2 vs 3 (sales, profit, waste, shortage) |
| 3. **One branch** («សាខាទួលគោក») | one mart branch | today vs yesterday and this week |

- The same works for the restaurant (all restaurants → one restaurant).
- The stock center has one site, so tapping it goes straight to level 3.
- The sidebar item «ទិដ្ឋភាពរួម» always opens the overview for the current scope and shows it in its label: «ទិដ្ឋភាពរួម · ទាំងអស់», «ទិដ្ឋភាពរួម · ម៉ាត», «ទិដ្ឋភាពរួម · សាខាទួលគោក».
- Business cards and branch rows are tappable and set the scope. The breadcrumb goes back up.
- **Later (not now):** compare a chosen set of branches (for example Branch 1 + Branch 3). Keep `viewScope` easy to extend with `level: 'custom', branchIds: []`.

**Level: All (company)**
- **Today's totals:** sales, gross profit, bills, average bill, vs yesterday.
- **One card per business** (ម៉ាត, ភោជនីយដ្ឋាន, ឃ្លាំងកណ្តាល):
  - its total, and its branches as rows (sales today, profit, alerts count)
  - the stock center card shows stock value, requests waiting and in transit, not sales
  - tapping a business opens the Business level, and tapping a branch row opens the Branch level
- **«ត្រូវការការយកចិត្តទុកដាក់»** (needs attention), from **all branches in one list**, each with the branch name:
  - approvals waiting
  - review items (manager on till, cash differences)
  - items not counted
  - transfers received short
  - supplier bills not matching
  - stock requests waiting
- **Stock:** low stock by branch, stock in transit, warehouse requests.
- **Comparison:** branches ranked by sales today and by waste/shortage this week.

**Level: Business.** The same sections for one business and its branches.

**Level: Branch.** The same sections for one branch, plus quick links to that branch's pages (stock, shifts, approvals, tables or kitchen for the restaurant).

## 5. Acting from the overview

- Tapping a work item (an approval, review item, stock request, short transfer):
  1. switches to that item's branch automatically (`switchBranch`, which keeps the permission checks)
  2. opens the page for that item
  3. shows a banner **«កំពុងធ្វើការនៅ [branch] · ← ត្រឡប់ទៅទាំងអស់»**
- After the owner approves or rejects, **«← ត្រឡប់ទៅទាំងអស់»** returns to the overview with the scope still set to All.
- **Branch-only pages** (POS, stock count, daily close, stock adjustment, transfers, tables, kitchen):
  - opened from a scope of All or Business → first show a **branch picker** listing only branches where that feature is on (for example tables only for the restaurant)
  - never act on a branch the owner didn't choose
- **Lists that make sense across branches** (approvals, review list, stock requests, transfers, supplier bills, reports): when the scope is All or Business, show all branches in scope with a **branch column/filter**. Actions still use each item's own branch.

## 6. Reports

Reports (sales, profit, stock value, shrinkage, stock by place) open with the current `viewScope` as the filter, and can still be changed to company / business / branch inside the report.

## 7. Permissions

- The All and Business levels need `dashboard.owner`, or the area manager role limited to their branches.
- `switchBranch` and every action keep the existing checks (`canFor(..., { branchId })`). The overview **shows** data across branches but never lets anyone **act** outside their scope.

## 8. Navigation UX (owner and area manager)

**Goal:** the owner always knows where they are, sees problems before switching, and acts in the fewest taps.

1. **Scope card at the top of the sidebar** (it replaces the small header menu for multi-branch users).
   - The card shows an icon + «ទាំងអស់ · 3 អាជីវកម្ម · 5 ទីតាំង» (or the business or branch name).
   - Tapping it opens a **search picker** with these sections:
     - **ថ្មីៗ** (last 3 branches)
     - **ទាំងអស់**
     - each **business** with its branches
     - a **search box**
   - **Red badges** with counts of attention items appear per business and per branch in the picker.
   - Shortcut: **Ctrl/⌘+K** opens the picker.
   - Keyboard: arrows + Enter, Esc closes. Full screen-reader labels.
2. **Breadcrumb** on every owner page: «ទាំងអស់ › ម៉ាត › សាខាទួលគោក». Each part is clickable and sets that scope.
3. **Business type identity** (the same everywhere: picker, breadcrumb, overview cards, branch-work header, strip):
   - mart = blue + cart icon
   - restaurant = orange + bowl icon
   - stock center = grey + box icon
   - Use existing Tailwind colours and iconify icons.
4. **"Working in" strip.** When the scope is a single branch, show a thin coloured strip at the top: «កំពុងធ្វើការនៅ [branch]». Every confirm and PIN popup also shows the branch name.
5. **Sidebar:**
   - **Top section «ម្ចាស់ក្រុមហ៊ុន» (fixed, never reorders):** ទិដ្ឋភាពរួម, សំណើរង់ចាំ/ត្រូវពិនិត្យ (red count badge), របាយការណ៍, ទំនិញ និងកាតាឡុក, អាជីវកម្ម និងសាខា, បុគ្គលិក និងតួនាទី, អ្នកផ្គត់ផ្គង់ និងវិក្កយបត្រ, ការកំណត់. These pages show data for the current scope.
   - **Bottom section, which follows the scope:**
     - **All or a business:** «សាខាថ្មីៗ» shows the 3 recent branches (one tap to enter) and a «ជ្រើសសាខា» button.
     - **One branch:** «ការងារនៅ [branch]» lists only that branch type's tools (feature tags + `can()`):
       - **mart:** stock, stock count, shifts & cash, stock requests
       - **restaurant:** tables, kitchen/bar, daily close, waste, stock requests
       - **stock center:** requests from branches, picking & sending, transfers, purchase orders
6. **Stay on the same page when switching scope** if that page exists at the new scope (for example Reports stays on Reports). Otherwise go to the overview with a short toast that explains why. Keep filters where they still apply.
7. **Act inline from the overview.**
   - **Simple decisions** (approve or reject a discount, void, refund, cash difference, stock request) happen in a popup from the «ត្រូវការការយកចិត្តទុកដាក់» list. The popup shows the branch, the details and the PIN, and there's no page change. The list updates instantly.
   - **Bigger tasks** (stock count, transfers, tables) open the branch page with «← ត្រឡប់ទៅទាំងអស់».
8. **Mobile (under 768px):**
   - **Bottom tab bar:** ទិដ្ឋភាពរួម · សំណើ (badge) · របាយការណ៍ · ច្រើនទៀត.
   - The scope card opens as a top sheet, and overview cards stack in one column.
   - Touch targets are at least 44px.
9. **Managers and staff:** no scope card or breadcrumb. They keep their single-branch layout, as now.

## 9. Tests (report each as pass/fail)

1. The owner logs in and lands on the company overview with the scope «ទាំងអស់», even if they were in a branch last time.
2. The overview totals equal the sum of the branch numbers, and the stock center shows stock value, not sales.
3. Tap Mart → business level with 3 branches. Tap Toul Kork → branch level. «← ទាំងអស់» returns to the company view.
4. Waiting approvals from 2 different branches appear in one list with branch names. Approving one switches to that branch, saves the decision, and returns to All.
5. Opening the POS or stock count from All asks for a branch first. Tables are offered only for the restaurant branch.
6. Switching to a branch page and back keeps the chosen scope during the session. After logout and login it is All again.
7. An area manager with 2 branches sees «សាខារបស់ខ្ញុំទាំងអស់» with only those 2 branches.
8. A branch manager sees no All option, and nothing changes for them.
9. No data is written to a fake "ALL" branch (check `localStorage` keys).
10. The scope picker shows red badges where problems are. Searching «ទួល» finds Toul Kork. Ctrl/⌘+K opens it.
11. The breadcrumb «ទាំងអស់ › ម៉ាត › សាខាទួលគោក» works: tapping «ម៉ាត» goes to the business level.
12. Switching All → Mart → Toul Kork → Restaurant → All: the top sidebar section never changes, and the bottom section matches each branch type (recent branches when All).
13. On Reports, switching Mart → Restaurant stays on Reports with restaurant data.
14. Approving a refund from the overview popup works without leaving the page, and the popup shows the branch name.
15. In a branch, the "working in" strip and the branch name in confirm popups are visible.
16. At phone width: the bottom tab bar shows with the approvals badge, and the scope card opens as a sheet.
17. The three levels: «ទាំងអស់» compares the 3 businesses, «ម៉ាត» compares its 3 branches and its total equals their sum, and «សាខាទួលគោក» shows today vs yesterday. The sidebar label changes to «ទិដ្ឋភាពរួម · [scope]» each time.

Also update `guide/flows/flows.html` (owner scenario) and list every file changed.
