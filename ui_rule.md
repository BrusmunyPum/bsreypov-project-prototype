# UI rules for the BMS demo (read before changing any page)

These rules keep every new or changed page looking and behaving like the pages that exist now. They apply to people and to AI assistants. When unsure, **open an existing page that does the same kind of job and copy its markup**. Do not invent a new style.

Reference pages to copy from:

| Kind of page | Copy from |
|---|---|
| List with tabs, filters, table + phone cards | `demo/manager/shifts/shifts.html` |
| Detail / view page with actions | `demo/manager/shifts/view-shift.html` |
| Create / edit form | `demo/admin/bills/create-bill.html`, `demo/manager/stock/create-adjustment.html` |
| Dashboard (KPIs, cards, chart, attention list) | `demo/admin/dashboard/dashboard.html` |
| Inbox with main tabs + sub-tabs + filters | `demo/manager/approvals/inbox.html` |

General principles behind these rules:
- The main action is the most visible thing; destructive actions look different and sit apart.
- Text contrast is at least 4.5:1.
- Pick, don't type: search, dropdowns and recent items instead of typing ids or SKUs.
- Block invalid input before submit.
- Every flow has a visible way out (Cancel / Back).
- Tab order follows the screen, with a visible focus outline.

---

## 1. Stack: do not add new libraries

- Static HTML + Tailwind CDN + `localStorage`. No build step, no framework, no new CSS or JS library.
- Every page has the same `<head>`: Tailwind CDN, the **same `tailwind.config` block** (copy it from an existing page, never edit it on one page only), Kantumruy Pro font, Font Awesome 6.4, iconify-icon, then `shared/styles/custom.css` and `shared/styles/portal.css`.
- Shared code lives in `demo/shared/scripts/` (`data.js`, `ui-components.js`, `portal.js`, …). Reuse a helper before writing a new one; if two pages need the same thing, put it in the shared file.
- Body: `<body id="managerPortal|adminPortal|posPortal" data-role-root="../.." data-active="<nav id>" class="bg-slate-50 font-sans text-gray-800 text-[16px] flex h-screen overflow-hidden">`, then `#sidebarHost`, then `#headerHost` with `data-title` / `data-subtitle`, then `<main class="flex-1 w-full overflow-x-hidden overflow-y-auto px-4 md:px-6 py-5">`. The sidebar and header are drawn by `portal.js`. Never hand-write a sidebar or header.

## 2. Colour

- **Brand colour is green.** The Tailwind config remaps `blue-*` to emerald, so `bg-blue-600` renders `#047857`. Use `blue-*` classes for primary/brand (that is what every page does). Do not use `emerald-*` for buttons and do not add a real blue.
- Neutrals are `slate-*` (remapped to neutral grey). Page background `bg-slate-50`, cards `bg-white`.
- Colour carries meaning only:
  - `amber` = needs attention / waiting
  - `rose` = urgent, over limit, error, destructive
  - green (`blue-*`/`emerald-*`) = success / primary
  - normal numbers stay `text-slate-800/900`. **Do not colour ordinary KPI numbers green or blue**: `kpiCard()` ignores any tone except amber/rose on purpose.
- Business identity colours come only from `BIZ_IDENTITY` / `bizIdentityOf()` in `data.js`: mart = sky, restaurant = orange, warehouse = slate, all = emerald. Fields are `bg, text, border, strip, dot, pill`. There is **no** `badge` or `color` field. Branch pills use `idn.pill`.
- Never rely on colour alone: every coloured chip also has a word.
- Red count badges (`sb-count-urgent`) are only for things someone must act on.

## 3. Type scale: use the `sm-*` classes

Font sizes are set by classes in `portal.css` (scoped to `[id$="Portal"]`). Use them instead of `text-xs`/`text-sm`/raw pixel sizes:

| Use | Class |
|---|---|
| Card title / card subtitle | `sm-card-title` / `sm-card-sub` |
| KPI label / value / sub-line | `sm-kpi-label` / `sm-kpi-value` / `sm-kpi-sub` |
| Table header / cell / bold cell / small second line | `sm-th` / `sm-td` / `sm-td-strong` / `sm-td-sub` |
| Field label / value in a detail grid | `sm-label` / `sm-value` |
| Buttons, chips, tabs | `sm-badge` |
| Any money or count | add `sm-figure` (tabular digits) |

Khmer needs room: do not shrink text below these sizes, do not use `uppercase` or tight `leading-*` on Khmer text, and allow wrapping (avoid `truncate` on anything the user must read in full, like reasons).

## 4. Building blocks (copy these exactly)

**Card:** `bg-white rounded-2xl border border-slate-200/80 shadow-sm` (+ `overflow-hidden` when it holds a table). Card header: `px-5 py-4 border-b border-slate-100` with `sm-card-title` + `sm-card-sub`.

**KPI row:** use `kpiCard(label, value, sub, tone, href)` inside `grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 kpi-2up`. KPI cards have **no icons**. A card with `href` opens its list or report; its → arrow (`.kpi-go`) is hidden until hover, so linked and plain cards look the same at rest. Never add an always-visible arrow to only some cards.

**Tab bar** (the one tab style for the whole app):
- Container: `bg-white rounded-2xl p-2 border border-slate-200/80 shadow-sm`
- Tab: `sm-badge h-9 px-3.5 rounded-xl transition inline-flex items-center`
  - active: `bg-blue-600 text-white font-semibold shadow-sm`
  - inactive: `text-slate-600 hover:bg-slate-100 font-medium`
- Count inside a tab: `ml-1 text-[12px]` + `text-blue-100` (active) / `text-slate-400` (inactive)
- On phones, long tab rows scroll horizontally; they do not wrap into many lines.

**Buttons:**
- Primary: `sm-badge h-9 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold inline-flex items-center gap-2` (form submit: `h-12`, full width on phone)
- Secondary: same shape with `bg-white border border-slate-200 hover:bg-slate-50 text-slate-700`
- Destructive: `bg-rose-600 hover:bg-rose-700 text-white`, placed apart from the primary button
- One primary button per area. Icons are Font Awesome (`fas fa-…`) in buttons.

**Product thumbnail:** wherever a product (or stock item) appears as a row in a list or table, show `productThumb(p)` (40 px; `productThumb(p, 'w-9 h-9')` for dense rows) in front of the name, inside `<span class="flex items-center gap-3">`. Items with no photo get a coloured name tile automatically.

**Status chip:** `statusChip({ label, cls })`. **Person:** `personChip(id)`. **Branch pill:** `bmsPopupBranchPillHtml(bid)` (shared), or `bizIdentityOf(bid).pill` on a `sm-badge rounded-full border` span. **Empty list:** `emptyState(icon, title, note, action)`.

**Info line** (explains the page or a count, not a banner): `<p class="sm-td-sub text-slate-500"><i class="fas fa-circle-info mr-1.5"></i>…</p>`. Use an amber box (`bg-amber-50 border-amber-200 text-amber-800 rounded-2xl p-4`) only when something is blocked or waiting.

**Tables:** desktop `<table>` inside `<div class="hidden md:!block">` with `thead class="bg-slate-50 text-slate-500 border-b border-slate-100"`, `th class="sm-th py-2.5 px-4"`, money columns `text-right`. Row actions go in the `…` menu (`toggleRowActionMenu`). **Every table also has a phone card list** (`md:hidden`, `divide-y`, one `<a class="block p-4">` per row). Long lists use the pager (`pagerSlice(key, list)` → `.html`).

**Forms:** inputs use `f-input` (48 px tall), errors `f-err` under the field, form card `form-card` (not `bg-white`, see §8). Long forms number their steps with `sm-step`. Disable Submit until required fields are valid.

**Selects and dates:** use the shared components, never a native `<select>` or `<input type="date">` in page UI:
- dropdown: `<div id="x" data-bms-select data-onchange="fn()">` + `bmsSetSelectOptions / bmsSetSelect / bmsGetSelect`
- date range: `<div id="dateRange">` + `renderDateRangePicker('dateRange')` + `window.onDateRangeApplied`
- single date: `initSingleDatePicker` (markup: copy the date field from `demo/manager/stock/create-stock-in.html`; wrap it in a `<div>`, **not** a `<label>`, or a click inside the calendar re-opens it)
- pick a customer / supplier / user on a form: `partyPicker(hostId, opts)` (in `ui-components.js`) into an empty `<section class="form-card rounded-2xl border border-slate-200/80 shadow-sm">`. It looks like the product list (search box + card grid, selected row with «ប្តូរ»). Do not use a dashed button + `showOptionDialog` for this. Examples: `demo/manager/invoices/create-invoice.html`, `demo/admin/bills/create-bill.html`.
- dropdown inside a table that is redrawn: render `<div id="…" data-bms-select data-options='…' data-value="…" data-onchange="…">` and call `initBmsSelects()` after setting the HTML (see `bsel()` in `demo/ops/catalog/catalog.html`). `host.disabled = true` makes it read-only.

**Charts (ECharts via `posChart`, helpers in `charts.js`):** use a chart only when it shows a **trend over time** (days, hours) or compares two measures over time. Everything else (shares, rankings, by category / reason / person / product) is a **table or list**: the numbers are easier to read and compare.
- Over time → area line: `chartAreaSeries(...)` (see the owner dashboard, the manager's hourly sales, and the sales report by day / by hour).
- Two measures over time (sales vs margin) → bar + line (see `admin/reports/profit-report.html`).
- Do not add pie, donut or ranking-bar charts. A page that has no chart must not load `echarts` or `charts.js`.

**Icons:** iconify `mdi:*` in the sidebar, nav and app tiles (via `getIconHtml`); Font Awesome `fas fa-*` inside page content and buttons. Do not mix both in one control.

## 5. Dialogs, feedback, loading

- Never use `alert()`, `confirm()` or `prompt()`. Use:
  - `showCustomConfirm`: yes/no
  - `showReasonPrompt` / `showReasonPicker`: a reason is required
  - `showOptionDialog`: choose one
  - `showFormDialog`: small form
  - `showPinConfirm` / `verifyPin`: money and approvals
  - `askReturnOutcome`: restock vs damaged
- Every action ends with `showToast(message, 'success'|'warning'|'error'|'info')` saying what happened, with the record id (e.g. `បានអនុម័តសំណើស្តុក SR-…`). Before a redirect use `flashToast(...)` so the next page shows it.
- Destructive or financial actions (void, cancel, pay, reject) always confirm first, and ask for a reason when the audit log needs one.
- **Nothing may look frozen or blank.** Anything that takes time or loads from a CDN (charts, branch summaries) shows a skeleton (`animate-pulse` grey blocks) or a spinner line (`<i class="fas fa-spinner fa-spin">` + `កំពុងគណនា… / កំពុងផ្ទុក…`) in its place, then draws when ready. If it fails, say so in Khmer with what to do. See `renderChart` in the dashboard.
- Error text says what went wrong and how to fix it (e.g. `បរិមាណលើសស្តុក (នៅសល់ 12)`), never a code or `undefined`.

## 6. Language and wording

- All UI text is **Khmer**. Code comments in shared files are Khmer as well; match the file you edit.
- Use business words, not technical ones: `ទីតាំង` (location: a branch or the warehouse), `សាខា` (branch only), `ឃ្លាំងកណ្តាល` (central warehouse), `ម្ចាស់ក្រុមហ៊ុន` (owner), `អ្នកគ្រប់គ្រងសាខា` (branch manager).
- Use `·` (middle dot) to join short facts: `3 អាជីវកម្ម · 5 ទីតាំង`.
- Money: `fmtUSD()` / `fmtKHR()`. Dates and times: `fmtDate()` / `fmtTime()` / `fmtKhDate()`. Never print raw ISO dates or `toFixed` money.
- Labels must say what the thing *does or holds* (a list called «សាខាថ្មីៗ» was renamed to «ចូលគ្រប់គ្រងទីតាំង» for this reason).

## 7. Navigation, roles and access

- Sidebars are built in `portal.js` from config, not in pages. To add a page to navigation, add it to the right config (manager nav, owner hubs in `ownerHubs()`, or the owner branch section) **and** to `PAGE_PERMS` / `PAGE_FEATURES` in `data.js`.
- Visibility = `featureOn(feature, branchId)` + `canFor(me, perm, { branchId })` + `canOpenPathFor(me, path, branchId)`. Do not hide things with a role-name check in a page.
- Owner:
  - Sees a company overview with a scope card (ទាំងអស់ → business → branch).
  - Has no role switching.
  - **Never uses the POS:** till pages are blocked for the owner (`OWNER_BLOCKED_PATHS`) and shift pages are read-only.
- Owner hub pages get the shared tab bar automatically (`ownerHubBarHtml`). Do not add a second tab bar for the same pages.
- One control per job: do not repeat the scope switcher, a "back to all" button and a breadcrumb that all do the same thing.
- Owner modes never mix:
  - **Company mode** shows the hubs.
  - **Managing one site** shows only that site's tools. Its single way out is the coloured bar «← ត្រឡប់ទៅក្រុមហ៊ុន», and the branch card switches only between sites of the same business.
  - Do not add company hubs to the branch sidebar, and do not add a second back button.
- Two owner controls, two jobs (never mix them):
  - **Filter button** in the page header («🏢 ទាំងអស់ ▾»): a small dropdown (`#hdScopeMenu`, same style as other header menus, ✓ on the current choice, no red badges). It narrows the data to all sites, one business or one branch (`level: 'custom'` with one site). The owner menu never changes. It shows only on overview, requests, reports, staff, and suppliers & bills (`ownerFilterPage()`); products, businesses and settings are company-wide. It is remembered across pages. Owner pages must not add their own site dropdown on top of it.
  - **Sidebar card** «ទិដ្ឋភាពម្ចាស់ក្រុមហ៊ុន» (`openScopePicker()`, the big search window with logos and red badges) and the «ចូលគ្រប់គ្រងទីតាំង» shortcuts: the only ways into managing one site. In that window a business with several sites (mart, clinic) is a row with «មើលទាំងអស់ ›»: it returns to the owner view filtered to that business (owner menu, `level: 'business'`). A one-site business stays a heading. Each site row opens manage mode.
  - The two must look different so the owner never mistakes filtering for switching site.
- There is no area manager role in the demo data (only branch managers). The multi-branch code stays so the owner can create such a role later. Sales, purchaser, finance and rider are normal seeded roles.
- **No keyboard shortcuts or shortcut hints yet** (no Ctrl/⌘+K, no `Esc`/`↑↓` hints in the UI). Focus outlines must stay visible.

## 8. Responsive and dark mode

- Design for phone first: 390 px wide must work. Tables → cards, filter rows collapse behind a «តម្រង» toggle on phone, buttons in action bars go full width in a 2-column grid.
- Touch targets ≥ 32 px (`portal.css` enforces this for coarse pointers); checkboxes ≥ 20 px.
- **`.hidden` gotcha:** `custom.css` sets `.hidden { display:none !important }`, so `hidden sm:flex` never shows. Use `max-sm:hidden flex` (or `hidden md:!block` with `!`).
- **`.bg-white` gotcha:** `custom.css` makes every button full width on phone inside a `.bg-white` box that has a submit button. Use `form-card` for form containers.
- Dark mode exists (`html.dark`, toggle in the header). Use the standard classes above; they already have dark styles. If you add a custom colour in CSS, add its `html.dark` rule too. Every tinted chip/tile colour (`bg-sky-50`, `bg-orange-50`…) and every `hover:bg-…` variant used on a row or card needs a dark rule in `custom.css` (a missing `hover:bg-slate-50/70` turned inbox rows light grey under the mouse). Check each new page in dark mode with the mouse over its rows.

## 9. Before you finish

1. Open the page as each role that can see it (accounts in `demo-accounts.md`, password and PIN `111111`): owner `chantha`, mart manager `vanna`, restaurant manager `resto.manager`, warehouse `wh.manager`, a cashier.
2. Check 1400 px and 390 px widths, and dark mode.
3. Browser console has no errors.
4. Compare side by side with the reference page of the same kind (table at the top). If yours looks different, change yours.
5. Update `demo-accounts.md` / `demo/guide/flows/flows.html` if a flow or a role's access changed.
