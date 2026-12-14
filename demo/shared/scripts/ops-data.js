/* ===== ops-data.js — ម៉ូឌុលបន្ថែមសម្រាប់គំរូបង្ហាញអតិថិជន =====
   ភ្ជាប់ជាមួយគំរូ POS ដើម (data.js · manager-data.js · admin-data.js) ដោយមិនបង្កើតប្រព័ន្ធទីពីរ៖
   ទំនិញ ស្តុក ការលក់ និងការទូទាត់ ប្រើទិន្នន័យតែមួយ។
   - ប្រភេទអាជីវកម្ម និងរបៀបធ្វើការតាមសាខា (ម៉ាត · ភោជនីយដ្ឋាន · អនឡាញ · ឃ្លាំង)
   - តុ ការបញ្ជូនទៅផ្ទះបាយ អេក្រង់ផ្ទះបាយ (KDS) និងម្ហូបខូច
   - ការកម្មង់អនឡាញ (Telegram) ការដឹកជញ្ជូន និងការទទួលប្រាក់ពីអ្នកដឹក (COD)
   - អតិថិជនជំពាក់ វិក្កយបត្រលក់ និងការទូទាត់ជាដំណាក់កាល
   - វិក្កយបត្រអ្នកផ្គត់ផ្គង់ និងការបង់ប្រាក់ (ម្ចាស់ក្រុមហ៊ុន · មានថ្លៃដើម)
   - បិទស្តុកប្រចាំថ្ងៃ (រូបមន្ត ធៀប ការរាប់ពិត)
   - តួនាទី និងសិទ្ធិ · Telegram bot
   ទំព័រទាំងអស់ផ្ទុកឯកសារនេះ បន្ទាប់ពី data.js (និង manager-data.js / admin-data.js) មុន portal.js
   ប្រព័ន្ធពិត៖ Angular + NestJS + PostgreSQL · ម៉ាស៊ីនមេជាអ្នកគណនា និងពិនិត្យសិទ្ធិ */

/* គ្រាប់ចុចដាច់តាមសាខា (storeKey បន្ថែម #BR-NN) */
BRANCH_KEYS.push('pos_ops_tabs', 'pos_ops_tickets', 'pos_ops_online', 'pos_ops_cod', 'pos_ops_closes', 'pos_ops_seed');

const OPS_KEYS = {
    cfg: 'pos_ops_branch_cfg',      // រួមទូទាំងហាង { [branchId]: cfg }
    tabs: 'pos_ops_tabs',
    tickets: 'pos_ops_tickets',
    online: 'pos_ops_online',
    cod: 'pos_ops_cod',
    closes: 'pos_ops_closes',
    seed: 'pos_ops_seed',
    shopSeed: 'pos_ops_shop_seed',
    customers: 'pos_ops_customers',
    invoices: 'pos_ops_invoices',
    bills: 'pos_ops_bills',
    roles: 'pos_ops_roles',
    tg: 'pos_ops_tg',
    tgLog: 'pos_ops_tg_log',
    checkout: 'pos_ops_checkout'     // sessionStorage៖ តុ ឬការកម្មង់ដែលកំពុងទូទាត់នៅបញ្ជរ
};
const OPS_SEED_VERSION = 'v2';

/* ចលនាស្តុកថ្មី (វិក្កយបត្រលក់) និងមូលហេតុម្ហូបខូច */
STOCK_MOVE_TYPE.invoice = { label: 'លក់តាមវិក្កយបត្រ', icon: 'fa-file-invoice', tone: 'slate' };
STOCK_MOVE_TYPE.invoice_cancel = { label: 'លុបវិក្កយបត្រ', icon: 'fa-file-circle-xmark', tone: 'amber' };
STOCK_MOVE_TYPE.delivery_out = { label: 'ចេញដឹកជញ្ជូន', icon: 'fa-motorcycle', tone: 'slate' };
STOCK_MOVE_TYPE.delivery_return = { label: 'ទំនិញត្រឡប់', icon: 'fa-rotate-left', tone: 'amber' };
STOCK_ADJUST_REASONS.kitchen_waste = { label: 'ធ្វើខូចក្នុងផ្ទះបាយ', sign: -1, shrink: true };
STOCK_ADJUST_REASONS.dish_cancel = { label: 'ម្ហូបធ្វើរួច តែភ្ញៀវបោះបង់', sign: -1, shrink: true };
STOCK_ADJUST_REASONS.staff_meal = { label: 'អាហារបុគ្គលិក', sign: -1, shrink: false };
const WASTE_REASON_KEYS = ['kitchen_waste', 'dish_cancel', 'expired', 'damaged', 'staff_meal'];

function opsToday() { return isoDate(new Date()); }
function opsNow() { return isoLocal(new Date()); }
function opsMinutesAgo(m) { return isoLocal(new Date(Date.now() - m * 60000)); }
function opsDaysAgo(d, hhmm) { const x = new Date(); x.setDate(x.getDate() - d); return `${isoDate(x)}T${hhmm || '10:00'}`; }
function opsMinutesSince(at) { return Math.max(0, Math.round((Date.now() - new Date(at).getTime()) / 60000)); }
function opsItemsTotal(items) { return saleTotals((items || []).map(l => ({ sku: l.sku, qty: l.qty, price: l.price }))).gross; }
function opsSig(items) { return (items || []).map(l => `${l.sku}:${l.qty}`).sort().join('|'); }
function opsEsc(t) { return typeof escapeText === 'function' ? escapeText(t) : String(t == null ? '' : t); }
function opsChip(label, tone) {
    const cls = tone === 'amber' ? 'bg-amber-50 text-amber-800 border-amber-200' : tone === 'rose' ? 'bg-rose-50 text-rose-700 border-rose-200'
        : tone === 'green' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-50 text-slate-700 border-slate-200';
    return `<span class="sm-badge inline-flex items-center px-2.5 py-0.5 rounded-full border whitespace-nowrap ${cls}">${label}</span>`;
}

/* ===== ប្រភេទអាជីវកម្ម និងរបៀបធ្វើការតាមសាខា =====
   សាខានីមួយៗជ្រើស៖ ប្រភេទ · ពេលបង់ប្រាក់ (មុន ឬក្រោយញ៉ាំ) · របៀបតាមដានស្តុក · មុខងារដែលបើក
   ប្រព័ន្ធមួយបម្រើម៉ាត ភោជនីយដ្ឋាន និងការលក់អនឡាញ ដោយមិនបាច់មានប្រព័ន្ធពីរ */
const BUSINESS_TYPES = {
    mart: { label: 'ម៉ាត ឬហាងលក់រាយ', icon: 'fa-store' },
    restaurant: { label: 'ភោជនីយដ្ឋាន ឬកាហ្វេ', icon: 'fa-utensils' },
    online: { label: 'លក់អនឡាញ', icon: 'fa-paper-plane' },
    warehouse: { label: 'ឃ្លាំងកណ្តាល', icon: 'fa-warehouse' }
};
const SERVICE_MODES = {
    payFirst: { label: 'បង់ប្រាក់មុន', note: 'កាហ្វេ អាហាររហ័ស ម៉ាត · បង់រួចទើបបញ្ជូនទៅផ្ទះបាយ' },
    payLast: { label: 'ញ៉ាំសិន បង់ពេលក្រោយ', note: 'ភោជនីយដ្ឋានមានតុ · បញ្ជូនម្ហូបច្រើនដង ហើយគិតលុយពេលចេញ' }
};
const STOCK_MODES = {
    perpetual: { label: 'កាត់ស្តុករាល់ការលក់ · រាប់តាមកាលវិភាគ', note: 'ម៉ាត ហាងលក់រាយ ឃ្លាំង' },
    recipeDaily: { label: 'កាត់គ្រឿងផ្សំតាមរូបមន្ត · បិទស្តុករាល់ល្ងាច', note: 'ភោជនីយដ្ឋាន កាហ្វេ' },
    none: { label: 'មិនតាមដានស្តុក', note: 'សេវាកម្ម' }
};
/* មុខងារដែលម្ចាស់ក្រុមហ៊ុនបិទ/បើកតាមសាខា (FEATURE_TAGS ក្នុង data.js) */
const OPS_FEATURES = FEATURE_TAGS;

/* ប្រភេទសាខា = ប្រភេទអាជីវកម្មរបស់វា (ដំណាក់កាលទី 2) · ហាងថ្មីគ្មានអាជីវកម្មកំណត់ → មើលទំនិញ (ម្ហូបតាមរូបមន្ត = ភោជនីយដ្ឋាន) */
function opsBranchType(branchId) {
    const biz = businessOf(branchId || ACTIVE_BRANCH_ID);
    if (BUSINESS_SEED[ACTIVE_SHOP_ID] || (biz && biz.type !== 'mart')) return (biz || {}).type || 'mart';
    return PRODUCTS.some(p => isRecipe(p) && p.category === 'food') ? 'restaurant' : 'mart';
}
/* សាខាដែល Mini App លក់ជំនួស៖ សាខានេះបើកការកម្មង់អនឡាញ → វា · បើមិនដូច្នោះ សាខាទីមួយនៃអាជីវកម្មអនឡាញ */
function miniAppBranch() {
    if (opsBranchCfg().online) return ACTIVE_BRANCH_ID;
    const z = shopBusinesses().find(b => b.type === 'online');
    return (z && businessBranches(z.id)[0] || {}).id || ACTIVE_BRANCH_ID;
}
function opsIsRestaurantShop() { return opsBranchType() === 'restaurant'; }

function opsDefaultCfg(branchId) {
    const type = opsBranchType(branchId);
    const f = featurePreset(branchId);
    const base = { type, service: type === 'restaurant' ? 'payLast' : 'payFirst', stock: f.recipe ? 'recipeDaily' : 'perpetual' };
    return Object.assign(base, f);
}

function opsBranchCfg(branchId) {
    const all = posRead(OPS_KEYS.cfg, {}) || {};
    const id = branchId || ACTIVE_BRANCH_ID;
    // ប្រភេទតាមអាជីវកម្មជានិច្ច (ការកំណត់ចាស់អាចមាន type ខុស)
    return Object.assign(opsDefaultCfg(id), all[id] || {}, branchFeatures(id), { type: opsBranchType(id) });
}

function saveOpsBranchCfg(branchId, patch) {
    const all = posRead(OPS_KEYS.cfg, {}) || {};
    if (patch.stock && patch.recipe === undefined) patch = Object.assign({}, patch, { recipe: patch.stock === 'recipeDaily' });
    if (patch.recipe !== undefined && !patch.stock) patch = Object.assign({}, patch, { stock: patch.recipe ? 'recipeDaily' : 'perpetual' });
    all[branchId] = Object.assign(opsBranchCfg(branchId), patch);
    posWrite(OPS_KEYS.cfg, all);
}

/* កន្លែងស្តុកក្នុងទីតាំង (រចនាសម្ព័ន្ធគោលដៅ · ក្នុងគំរូនេះស្តុកនៅតែរាប់តាមទីតាំង) */
function opsLocations(branchId) {
    const cfg = opsBranchCfg(branchId);
    if (cfg.type === 'restaurant') return [
        { name: 'ផ្ទះបាយ', note: 'សាច់ បន្លែ គ្រឿងផ្សំម្ហូប', till: false },
        { name: 'បារភេសជ្ជៈ', note: 'កាហ្វេ ទឹកដោះគោ តែ', till: true },
        { name: 'បន្ទប់ស្តុកស្ងួត', note: 'អង្ករ មី ប្រេង កែវ', till: false }];
    if (cfg.type === 'warehouse') return [{ name: 'បន្ទប់ស្តុកស្ងួត', note: 'ទទួលពីអ្នកផ្គត់ផ្គង់ ហើយផ្ទេរទៅសាខា', till: false }];
    return [{ name: 'ផ្ទៃលក់', note: 'ធ្នើរ និងទូទឹកកក', till: true }, { name: 'បន្ទប់ស្តុក', note: 'កេសទំនិញ', till: false }];
}

/* ធាតុម៉ឺនុយ ops (portal.js) · បង្ហាញតែពេលសាខាបើកមុខងារនោះ */
function opsNavOn(flag) {
    return featureOn(flag);
}

/* ===== ស្ថានីយផ្ទះបាយ =====
   ទំនិញនីមួយៗទៅស្ថានីយមួយ · សំបុត្រទៅអេក្រង់ ឬម៉ាស៊ីនបោះពុម្ពនៃស្ថានីយនោះ */
const KITCHEN_STATIONS = {
    kitchen: { label: 'ផ្ទះបាយ', icon: 'fa-fire-burner' },
    bar: { label: 'បារភេសជ្ជៈ', icon: 'fa-mug-hot' }
};
/* ស្ថានីយ៖ កំណត់ក្នុងកាតាឡុកភោជនីយដ្ឋាន (p.station) · គ្មាន = ម្ហូប → ផ្ទះបាយ · កាហ្វេ តែ ភេសជ្ជៈដប → បារ */
const STATION_BY_CATEGORY = { food: 'kitchen', coffee: 'bar', tea: 'bar', bottle: 'bar' };
function stationOf(p) {
    if (!p) return '';
    if (p.station !== undefined) return p.station || '';
    return STATION_BY_CATEGORY[p.category] || '';
}

/* ចំណាំម្ហូប (មិនប្តូរតម្លៃ ឬរូបមន្តក្នុងគំរូនេះ · ប្រព័ន្ធពិតអាចបន្ថែមតម្លៃ និងគ្រឿងផ្សំ) */
function opsNoteChoices(p) {
    if (!p) return [];
    if (p.category === 'food') return ['មិនហឹរ', 'ហឹរ', 'គ្មានបន្លែ', 'បន្ថែមពង', 'ខ្ចប់យកទៅ'];
    if (['coffee', 'tea'].includes(p.category)) return ['ស្ករ 50%', 'គ្មានស្ករ', 'ទឹកកកតិច', 'ក្តៅ', 'ខ្ចប់យកទៅ'];
    return [];
}

/* ===== តុ =====
   តុគំរូ (ប្រព័ន្ធពិត៖ ម្ចាស់ក្រុមហ៊ុនគូរប្លង់តុនៅការកំណត់) */
function opsTables() {
    if (!opsBranchCfg().tables) return [];
    const t = [];
    for (let i = 1; i <= 8; i++) t.push({ id: `T${i}`, name: `តុ ${i}`, zone: 'ខាងក្នុង', seats: i <= 4 ? 4 : 2 });
    for (let i = 9; i <= 12; i++) t.push({ id: `T${i}`, name: `តុ ${i}`, zone: 'ខាងក្រៅ', seats: 4 });
    t.push({ id: 'P1', name: 'បន្ទប់ 1', zone: 'បន្ទប់ឯកជន', seats: 10 }, { id: 'P2', name: 'បន្ទប់ 2', zone: 'បន្ទប់ឯកជន', seats: 8 });
    return t;
}
function opsTable(id) { return opsTables().find(t => t.id === id) || null; }

/* វិក្កយបត្របើកលើតុ { id, tableId, guests, openedAt, openedBy, rounds: [{ at, by, items: [{ sku, qty, note, price, cancelled, cancelReason, wasted }] }],
   status: open|billed|paid|cancelled, saleId, paidAt } */
function opsTabs() { return posRead(OPS_KEYS.tabs, []) || []; }
function saveOpsTabs(list) { posWrite(OPS_KEYS.tabs, list); }
function opsTabById(id) { return opsTabs().find(t => t.id === id) || null; }
function opsOpenTabFor(tableId) { return opsTabs().find(t => t.tableId === tableId && (t.status === 'open' || t.status === 'billed')) || null; }

function opsTabLines(tab) {
    return (tab ? tab.rounds : []).flatMap((r, ri) => r.items.map((l, li) => Object.assign({ ri, li, at: r.at }, l)));
}
function opsTabActiveLines(tab) { return opsTabLines(tab).filter(l => !l.cancelled); }
function opsTabTotal(tab) { return opsItemsTotal(opsTabActiveLines(tab)); }
function opsTabCartItems(tab) {
    const by = {};
    opsTabActiveLines(tab).forEach(l => { by[l.sku] = (by[l.sku] || 0) + l.qty; });
    return Object.entries(by).map(([sku, qty]) => ({ sku, qty }));
}

function opsOpenTab(tableId, guests) {
    const list = opsTabs();
    const tab = { id: newId('TAB'), tableId, guests: Number(guests) || 2, openedAt: opsNow(), openedBy: currentActorId(), rounds: [], status: 'open' };
    list.push(tab);
    saveOpsTabs(list);
    return tab;
}

/* ===== កាត់ស្តុកពេលផ្ញើទៅផ្ទះបាយ (Phase 4 A) =====
   ម្ហូបចេញពីស្តុកនៅពេលផ្ញើ មិនមែនពេលបង់ប្រាក់ទេ → តុបើកនៅពេលបិទស្តុកយប់ មិនបង្ហាញខ្វះក្លែងក្លាយ
   ជួរលក់ដែលកាត់រួចមាន deducted:true → saleStockMoves មិនកាត់ម្តងទៀត
   ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេកត់ចលនា kitchen ក្នុងប្រតិបត្តិការតែមួយជាមួយសំបុត្រ ហើយផ្ទៀងផ្ទាត់ deducted ពេលទូទាត់ */
function opsKitchenMoves(items, type, ref, note, at) {
    const sign = type === 'kitchen_return' ? 1 : -1;
    const moves = items.flatMap(l => expandLine(l.sku, l.qty).map(x => stockMove({ type, sku: x.sku, qty: sign * x.qty, at: at || opsNow(), ref, note: note || '', via: x.via })));
    saveStockMoves(moves);
    return moves;
}

/* បញ្ជូនម្ហូបមួយជុំ → សំបុត្រទៅស្ថានីយនីមួយៗ · ស្តុកចេញភ្លាម (kitchen) */
function opsSendRound(tabId, items) {
    const list = opsTabs();
    const tab = list.find(t => t.id === tabId);
    if (!tab || !items.length || opsSplitLocked(tab)) return null;
    if (tab.split && tab.split.mode === 'equal') delete tab.split; // ចំណែកស្មើៗគ្នាចាស់លែងត្រូវ
    const round = { at: opsNow(), by: currentActorId(), items: items.map(l => ({ sku: l.sku, qty: l.qty, note: l.note || '', price: getProduct(l.sku).price, deducted: true })) };
    tab.rounds.push(round);
    if (tab.status === 'billed') tab.status = 'open';
    saveOpsTabs(list);
    const table = opsTable(tab.tableId);
    opsKitchenMoves(round.items, 'kitchen', tab.id, table ? table.name : tab.tableId, round.at);
    opsCreateTickets(round.items, { type: 'table', id: tab.id, label: table ? table.name : tab.tableId });
    return tab;
}

/* លុបម្ហូបមួយជួរក្រោយផ្ញើ (ត្រូវការការអនុម័ត · approvedBy)
   មិនទាន់ធ្វើ → ត្រឡប់ចូលស្តុកវិញ (kitchen_return) · ធ្វើរួច (cooked) → ត្រឡប់ ហើយកត់ជាម្ហូបខូច
   ដូច្នេះរបាយការណ៍បង្ហាញជាការខូចខាត មិនមែនជាការប្រើប្រាស់ · ស្តុកសុទ្ធដូចគ្នា */
function opsCancelTabLine(tabId, ri, li, reason, cooked, approvedBy) {
    const list = opsTabs();
    const tab = list.find(t => t.id === tabId);
    const line = tab && tab.rounds[ri] && tab.rounds[ri].items[li];
    if (!line || line.cancelled || opsSplitLocked(tab)) return;
    delete tab.split; // ផ្នែកដែលមិនទាន់បង់ អាចមានម្ហូបនេះ → បំបែកម្តងទៀត
    Object.assign(line, { cancelled: true, cancelReason: reason, cancelledBy: currentActorId(), cancelledAt: opsNow(), wasted: !!cooked, approvedBy: approvedBy || '' });
    saveOpsTabs(list);
    const label = `${(opsTable(tab.tableId) || {}).name || ''} · ${reason}`;
    if (line.deducted) opsKitchenMoves([line], 'kitchen_return', tabId, label);
    if (cooked) opsRecordWaste(line.sku, line.qty, 'dish_cancel', label);
    opsCancelTicketLine({ type: 'table', id: tabId }, line.sku, line.qty);
}

function opsBillTab(tabId) {
    const list = opsTabs();
    const tab = list.find(t => t.id === tabId);
    if (!tab) return;
    tab.status = 'billed';
    tab.billedAt = opsNow();
    saveOpsTabs(list);
}

function opsCancelTab(tabId, reason) {
    const list = opsTabs();
    const tab = list.find(t => t.id === tabId);
    if (!tab) return;
    Object.assign(tab, { status: 'cancelled', cancelReason: reason, closedAt: opsNow() });
    saveOpsTabs(list);
}

/* ===== បំបែកវិក្កយបត្រ (Phase 4 A) =====
   tab.split = { mode: items|equal, n, parts: [{ no, items: [{ sku, qty }], saleId, paidAt }] }
   តាមមុខម្ហូប៖ ជ្រើសម្ហូបសម្រាប់ផ្នែកនីមួយៗពីអ្វីដែលនៅសល់ · ស្មើៗគ្នា N នាក់៖ ផ្នែកនីមួយៗ = 1/N នៃជួរនីមួយៗ
   ផ្នែកនីមួយៗបង់ជាការលក់ដាច់ដោយឡែកនៅផ្ទាំងគិតលុយ · តុបិទនៅពេលគ្រប់ផ្នែកបានបង់ ហើយគ្មានម្ហូបសល់
   ក្រោយផ្នែកទីមួយបានបង់ មិនអាចបន្ថែម ឬលុបម្ហូបបានទៀតទេ (ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេចាក់សោតុ) */
const SPLIT_MODES = { items: 'តាមមុខម្ហូប', equal: 'ស្មើៗគ្នា' };
function opsSplitPaidCount(tab) { return tab && tab.split ? tab.split.parts.filter(x => x.saleId).length : 0; }
function opsSplitLocked(tab) { return opsSplitPaidCount(tab) > 0; }
function opsSplitRemaining(tab) {
    const left = {};
    opsTabCartItems(tab).forEach(l => { left[l.sku] = l.qty; });
    ((tab.split || {}).parts || []).forEach(pt => pt.items.forEach(l => { left[l.sku] = Math.round(((left[l.sku] || 0) - l.qty) * 10000) / 10000; }));
    return Object.entries(left).filter(([, q]) => q > 0.00005).map(([sku, qty]) => ({ sku, qty }));
}
function opsSplitPartTotal(part) { return opsItemsTotal(part.items); }
function opsPatchTab(tabId, fn) {
    const list = opsTabs();
    const tab = list.find(t => t.id === tabId);
    if (!tab) return null;
    fn(tab);
    saveOpsTabs(list);
    return tab;
}
function opsSplitStart(tabId, mode, n) {
    return opsPatchTab(tabId, tab => {
        if (opsSplitLocked(tab)) return;
        const parts = [];
        if (mode === 'equal') {
            n = Math.max(2, Math.min(20, Math.round(Number(n) || 2)));
            const items = opsTabCartItems(tab);
            for (let i = 0; i < n; i += 1) {
                parts.push({ no: i + 1, items: items.map(l => {
                    const share = Math.round(l.qty / n * 10000) / 10000;
                    return { sku: l.sku, qty: i === n - 1 ? Math.round((l.qty - share * (n - 1)) * 10000) / 10000 : share };
                }) });
            }
        }
        tab.split = { mode, n: mode === 'equal' ? n : 0, parts };
        if (tab.status === 'open') { tab.status = 'billed'; tab.billedAt = opsNow(); }
    });
}
function opsSplitAddPart(tabId, items) {
    return opsPatchTab(tabId, tab => {
        if (!tab.split || tab.split.mode !== 'items') return;
        const left = Object.fromEntries(opsSplitRemaining(tab).map(l => [l.sku, l.qty]));
        const ok = items.filter(l => l.qty > 0 && l.qty <= (left[l.sku] || 0) + 0.00005);
        if (ok.length) tab.split.parts.push({ no: tab.split.parts.length + 1, items: ok.map(l => ({ sku: l.sku, qty: l.qty })) });
    });
}
function opsSplitRemovePart(tabId, no) {
    return opsPatchTab(tabId, tab => {
        if (!tab.split) return;
        tab.split.parts = tab.split.parts.filter(x => x.no !== no || x.saleId);
        if (tab.split.mode === 'equal' && !opsSplitLocked(tab)) delete tab.split;
    });
}
function opsSplitClear(tabId) { return opsPatchTab(tabId, tab => { if (!opsSplitLocked(tab)) delete tab.split; }); }
function opsSplitDone(tab) { return !!tab.split && tab.split.parts.length > 0 && tab.split.parts.every(x => x.saleId) && !opsSplitRemaining(tab).length; }

/* ទូទាត់នៅបញ្ជរ៖ ដាក់ទំនិញក្នុងកន្ត្រកផ្ទាំងគិតលុយ ហើយចងចាំប្រភព (opsAfterSale បិទតុពេលបង់រួច) */
function opsCheckout(source, items, back) {
    saveCart({ items: items.map(l => ({ sku: l.sku, qty: l.qty })), customerId: '' });
    sessWrite(OPS_KEYS.checkout, Object.assign({ sig: opsSig(items), back: back || '' }, source));
}

/* ហៅពីផ្ទាំងគិតលុយ (completeSale) */
function opsAfterSale(sale) {
    const src = sessRead(OPS_KEYS.checkout, null);
    const sameCart = src && src.sig === opsSig(sale.items);
    if (src) sessRemove(OPS_KEYS.checkout);
    if (sameCart && src.type === 'tab') {
        const list = opsTabs();
        const tab = list.find(t => t.id === src.id);
        if (tab && src.part != null && tab.split) {
            // ផ្នែកមួយនៃវិក្កយបត្របំបែក → កត់ផ្នែកនោះ · តុបិទនៅពេលគ្រប់ផ្នែកបានបង់
            const part = tab.split.parts.find(x => x.no === src.part);
            if (part) Object.assign(part, { saleId: sale.id, paidAt: sale.time });
            tab.saleIds = (tab.saleIds || []).concat(sale.id);
            if (opsSplitDone(tab)) Object.assign(tab, { status: 'paid', saleId: sale.id, paidAt: sale.time });
            saveOpsTabs(list);
            if (tab.status === 'paid') opsTicketsDoneFor({ type: 'table', id: tab.id });
            opsMarkSaleDeducted(sale, () => true);
        } else if (tab) {
            Object.assign(tab, { status: 'paid', saleId: sale.id, paidAt: sale.time });
            saveOpsTabs(list);
            opsTicketsDoneFor({ type: 'table', id: tab.id });
            // ម្ហូបលើតុចេញពីស្តុករួចពេលផ្ញើ → វិក្កយបត្រមិនកាត់ម្តងទៀត
            opsMarkSaleDeducted(sale, l => opsTabWasSent(tab));
        }
        return;
    }
    // លក់នៅបញ្ជរ (បង់មុន)៖ ម្ហូប និងភេសជ្ជៈទៅផ្ទះបាយ · ស្តុកចេញពេលផ្ញើ (kitchen) ហើយជួរលក់មិនកាត់ម្តងទៀត
    if (opsBranchCfg().kitchen) {
        const label = `លេខ ${sale.id.slice(-4)}`;
        opsCreateTickets(sale.items, { type: 'counter', id: sale.id, label });
        const sent = sale.items.filter(l => stationOf(getProduct(l.sku)) && !l.deducted);
        if (sent.length) {
            opsKitchenMoves(sent, 'kitchen', sale.id, label, sale.time);
            opsMarkSaleDeducted(sale, l => sent.includes(l));
        }
    }
}
function opsTabWasSent(tab) { return !!tab && tab.rounds.every(r => r.items.every(l => l.cancelled || l.deducted)); }
function opsMarkSaleDeducted(sale, pick) {
    sale.items.forEach(l => { if (pick(l)) l.deducted = true; });
    updateLiveSale(sale.id, { items: sale.items });
}

/* ===== សំបុត្រផ្ទះបាយ (KDS) =====
   { id, no, station, source: { type: table|counter|online, id, label }, at, items: [{ sku, qty, note, cancelled }],
     status: new|cooking|ready|done, startedAt, readyAt, doneAt } */
const TICKET_STATUS = {
    new: { label: 'ថ្មី', next: 'cooking', action: 'ចាប់ផ្តើមធ្វើ' },
    cooking: { label: 'កំពុងធ្វើ', next: 'ready', action: 'រួចរាល់' },
    ready: { label: 'រួចរាល់ · រង់ចាំយក', next: 'done', action: 'បានយកចេញ' },
    done: { label: 'បានយកចេញ', next: '', action: '' }
};
function opsTickets() { return posRead(OPS_KEYS.tickets, []) || []; }
function saveOpsTickets(list) { posWrite(OPS_KEYS.tickets, list); }

function opsCreateTickets(items, source) {
    const byStation = {};
    items.forEach(l => {
        const st = stationOf(getProduct(l.sku));
        if (st) (byStation[st] = byStation[st] || []).push({ sku: l.sku, qty: l.qty, note: l.note || '' });
    });
    const list = opsTickets();
    const today = opsToday();
    let n = list.filter(t => t.at.slice(0, 10) === today).length;
    Object.entries(byStation).forEach(([station, its]) => {
        n += 1;
        list.push({ id: newId('KT'), no: n, station, source, at: opsNow(), items: its, status: 'new' });
    });
    saveOpsTickets(list);
}

function opsBumpTicket(id) {
    const list = opsTickets();
    const t = list.find(x => x.id === id);
    if (!t || !TICKET_STATUS[t.status].next) return;
    t.status = TICKET_STATUS[t.status].next;
    t[{ cooking: 'startedAt', ready: 'readyAt', done: 'doneAt' }[t.status]] = opsNow();
    saveOpsTickets(list);
    if (t.source.type === 'online') opsSyncOnlineFromTickets(t.source.id);
}

function opsRecallTicket(id) {
    const list = opsTickets();
    const t = list.find(x => x.id === id);
    if (!t) return;
    t.status = t.status === 'done' ? 'ready' : 'cooking';
    saveOpsTickets(list);
}

function opsCancelTicketLine(source, sku, qty) {
    const list = opsTickets();
    const t = list.filter(x => x.source.type === source.type && x.source.id === source.id && x.status !== 'done')
        .find(x => x.items.some(l => l.sku === sku && !l.cancelled && l.qty === qty));
    if (!t) return;
    t.items.find(l => l.sku === sku && !l.cancelled && l.qty === qty).cancelled = true;
    saveOpsTickets(list);
}

function opsTicketsDoneFor(source) {
    const list = opsTickets();
    list.filter(x => x.source.type === source.type && x.source.id === source.id && x.status === 'ready').forEach(x => { x.status = 'done'; x.doneAt = opsNow(); });
    saveOpsTickets(list);
}

function opsKitchenQueue(station) {
    return opsTickets().filter(t => t.status !== 'done' && (!station || t.station === station)).sort((a, b) => a.at.localeCompare(b.at));
}
/* កម្រិតយឺតតែមួយ សម្រាប់អេក្រង់ផ្ទះបាយ ទំព័រផ្ទះបាយក្នុងច្រក និងផ្ទាំងតុ៖ លើស 10 នាទី = លឿង · លើស 20 នាទី = ក្រហម */
const KITCHEN_LATE_MIN = 10, KITCHEN_VERY_LATE_MIN = 20;
function opsTicketLateness(t) {
    if (t.status === 'ready' || t.status === 'done') return '';
    const m = opsMinutesSince(t.at);
    return m >= KITCHEN_VERY_LATE_MIN ? 'very-late' : m >= KITCHEN_LATE_MIN ? 'late' : '';
}
function opsKitchenLateCount() { return opsKitchenQueue().filter(t => opsTicketLateness(t)).length; }

/* កាតសំបុត្រផ្ទះបាយ (រួម)៖ អេក្រង់ពេញ cashier/display/kitchen.html និងទំព័រក្នុងច្រក ops/kitchen/kitchen.html
   ប្រើរចនាដូចគ្នា ដើម្បីកុំឱ្យខុសគ្នាទៀត · ទំព័រត្រូវមាន bump(id) និង recall(id)
   opts.showStation = បង្ហាញស្ថានីយ (ពេលមើល «ទាំងអស់») · opts.touch = ប៊ូតុងធំសម្រាប់អេក្រង់ប៉ះ */
const TICKET_SRC_ICON = { table: 'fa-chair', counter: 'fa-cash-register', online: 'fa-paper-plane' };
function opsTicketCardHtml(t, opts = {}) {
    const late = opsTicketLateness(t);
    const st = TICKET_STATUS[t.status];
    const stn = KITCHEN_STATIONS[t.station] || { icon: 'fa-utensils', label: '' };
    const border = { 'very-late': 'border-rose-300 ring-1 ring-rose-200', late: 'border-amber-300', '': 'border-slate-200' }[late];
    const timeCls = { 'very-late': 'text-rose-600 font-semibold', late: 'text-amber-700 font-semibold', '': 'text-slate-400' }[late];
    const btnH = opts.touch ? 'h-11' : 'h-10';
    const actionCls = t.status === 'cooking'
        ? 'bg-blue-600 hover:bg-blue-700 text-white'
        : t.status === 'new'
            ? 'bg-white border border-blue-600 text-blue-700 hover:bg-blue-50'
            : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50';
    return `<div class="bg-white rounded-xl border ${border} overflow-hidden">
        <div class="px-4 py-2.5 flex items-center gap-2 border-b border-slate-100">
            <span class="sm-td-strong text-slate-900 sm-figure">#${t.no}</span>
            <span class="sm-td-sub text-slate-500 truncate"><i class="fas ${TICKET_SRC_ICON[t.source.type] || 'fa-receipt'} mr-1 text-slate-400"></i>${opsEsc(t.source.label)}</span>
            <span class="ml-auto sm-badge sm-figure whitespace-nowrap ${timeCls}">${opsMinutesSince(t.at)} នាទី</span>
        </div>
        ${opts.showStation ? `<p class="px-4 pt-2 sm-td-sub text-slate-400"><i class="fas ${stn.icon} mr-1"></i>${stn.label}</p>` : ''}
        <div class="px-4 py-2 space-y-1.5">${t.items.map(l => {
            const p = getProduct(l.sku) || { name: l.sku };
            return `<div class="${l.cancelled ? 'line-through text-slate-400' : ''}">
                <p class="sm-td ${l.cancelled ? '' : 'text-slate-800'}"><span class="font-bold sm-figure">${l.qty}×</span> ${opsEsc(p.name)}</p>
                ${l.note ? `<p class="sm-td-sub ${l.cancelled ? '' : 'text-amber-700'}">${opsEsc(l.note)}</p>` : ''}</div>`;
        }).join('')}</div>
        <div class="px-3 pb-3 flex gap-2">
            ${st.next ? `<button type="button" onclick="bump('${t.id}')" class="flex-1 ${btnH} rounded-xl sm-badge font-semibold transition ${actionCls}">${st.action}</button>` : ''}
            ${t.status !== 'new' ? `<button type="button" onclick="recall('${t.id}')" class="w-10 ${btnH} rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-500 transition flex-shrink-0" aria-label="ត្រឡប់ទៅស្ថានភាពមុន" title="ត្រឡប់ទៅស្ថានភាពមុន"><i class="fas fa-rotate-left"></i></button>` : ''}
        </div>
    </div>`;
}

/* ===== ម្ហូប និងគ្រឿងផ្សំខូច =====
   ម្ហូប (រូបមន្ត) → កាត់គ្រឿងផ្សំនីមួយៗ · គ្រឿងផ្សំ → កាត់ផ្ទាល់ · ចលនា adjust ដូចការកែតម្រូវស្តុកធម្មតា */
function opsRecordWaste(sku, qty, reason, note) {
    const at = opsNow();
    const p = getProduct(sku);
    const moves = expandLine(sku, qty).map(x => stockMove({ type: 'adjust', sku: x.sku, qty: -Math.abs(x.qty), at, reason, note: isRecipe(p) ? `${p.name} × ${qty}${note ? ` · ${note}` : ''}` : (note || ''), ref: isRecipe(p) ? sku : '', via: isRecipe(p) ? sku : undefined }));
    saveStockMoves(moves);
    return moves;
}

function opsWasteMoves(fromIso) {
    return storedStockMoves().filter(m => m.type === 'adjust' && WASTE_REASON_KEYS.includes(m.reason) && (!fromIso || m.at >= fromIso))
        .sort((a, b) => b.at.localeCompare(a.at));
}

/* ===== ការកម្មង់អនឡាញ =====
   { id, no, channel: telegram|phone|facebook, customer: { name, phone, address, pin }, items: [{ sku, qty, note, price }],
     fulfil: delivery|pickup, fee, pay: paid|cod, payRef, status, at, riderId, saleId, codSettled, timeline: [{ at, status, by, note }] } */
const ONLINE_STATUS = {
    pending: { label: 'ថ្មី · រង់ចាំទទួល', tone: 'amber' },
    accepted: { label: 'បានទទួល', tone: '' },
    preparing: { label: 'កំពុងរៀបចំ', tone: '' },
    ready: { label: 'រង់ចាំចាត់អ្នកដឹក', tone: 'amber' },
    assigned: { label: 'បានចាត់អ្នកដឹក', tone: '' },
    out: { label: 'កំពុងដឹក', tone: '' },
    delivered: { label: 'ដឹកដល់', tone: '' },
    picked: { label: 'ភ្ញៀវមកយករួច', tone: '' },
    rejected: { label: 'បដិសេធ', tone: 'rose' },
    failed: { label: 'ដឹកមិនដល់', tone: 'rose' },
    returned: { label: 'ទំនិញត្រឡប់មកហាង', tone: '' }
};
const ONLINE_CHANNELS = {
    telegram: { label: 'Telegram', icon: 'fa-paper-plane' },
    phone: { label: 'ទូរស័ព្ទ', icon: 'fa-phone' },
    facebook: { label: 'ផេក Facebook', icon: 'fa-comment-dots' },
    counter: { label: 'បញ្ជរ/អ្នកលក់', icon: 'fa-store' }
};
const DELIVERY_FEE = 1;

function opsOnlineOrders() { return (posRead(OPS_KEYS.online, []) || []).slice().sort((a, b) => b.at.localeCompare(a.at)); }
function saveOpsOnline(list) { posWrite(OPS_KEYS.online, list); }
function opsOnlineById(id) { return opsOnlineOrders().find(o => o.id === id) || null; }
function opsOnlineSubtotal(o) { return opsItemsTotal(o.items); }
function opsOnlineTotal(o) { return opsOnlineSubtotal(o) + (o.fulfil === 'delivery' ? Number(o.fee) || 0 : 0); }
function opsOnlinePendingCount() { return opsOnlineOrders().filter(o => o.status === 'pending').length; }
function opsOnlineActive(o) { return ['pending', 'accepted', 'preparing', 'ready', 'assigned', 'out', 'failed'].includes(o.status); }
function opsOnlineNo(o) { return `#${String(o.no).padStart(3, '0')}`; }

function opsPatchOnline(id, fn) {
    const list = posRead(OPS_KEYS.online, []) || [];
    const o = list.find(x => x.id === id);
    if (!o) return null;
    fn(o);
    saveOpsOnline(list);
    return o;
}

function opsTimeline(o, status, note) {
    o.status = status;
    o.timeline = o.timeline || [];
    o.timeline.push({ at: opsNow(), status, by: typeof SESSION !== 'undefined' && SESSION ? SESSION.userId : '', note: note || '' });
}

/* ការកម្មង់ថ្មីពី Telegram mini app (ឬបុគ្គលិកវាយបញ្ចូលពីទូរស័ព្ទ/ផេក) */
function opsCreateOnlineOrder(o) {
    const list = posRead(OPS_KEYS.online, []) || [];
    const today = opsToday();
    const order = Object.assign({ id: newId('ORD'), no: Math.max(0, ...list.filter(x => x.at.slice(0, 10) === today).map(x => x.no || 0)) + 1, at: opsNow(), channel: 'telegram',
        fulfil: 'delivery', fee: DELIVERY_FEE, pay: 'cod', status: 'pending', timeline: [] }, o);
    order.items = order.items.map(l => ({ sku: l.sku, qty: l.qty, note: l.note || '', price: getProduct(l.sku).price }));
    order.timeline.push({ at: order.at, status: 'pending', by: '', note: ONLINE_CHANNELS[order.channel].label });
    list.push(order);
    saveOpsOnline(list);
    opsTg('order_new', `🛎 ការកម្មង់ថ្មី ${opsOnlineNo(order)} · ${order.customer.name} · ${fmtUSD(opsOnlineTotal(order))} · ${order.pay === 'paid' ? 'បង់តាម KHQR រួច' : 'បង់ពេលដឹកដល់'}`, 'branch', order.id);
    return order;
}

function opsAcceptOnline(id) {
    const o = opsPatchOnline(id, x => opsTimeline(x, 'accepted'));
    if (!o) return;
    if (opsBranchCfg().kitchen && o.items.some(l => stationOf(getProduct(l.sku)))) {
        opsCreateTickets(o.items, { type: 'online', id: o.id, label: `អនឡាញ ${opsOnlineNo(o)}` });
        opsPatchOnline(id, x => opsTimeline(x, 'preparing', 'បញ្ជូនទៅផ្ទះបាយ'));
    }
    opsTg('customer', `✅ ${o.customer.name}៖ ហាងបានទទួលការកម្មង់ ${opsOnlineNo(o)} · កំពុងរៀបចំ`, 'customer');
}

function opsRejectOnline(id, reason) {
    const o = opsPatchOnline(id, x => opsTimeline(x, 'rejected', reason));
    if (o) opsTg('customer', `❌ ${o.customer.name}៖ សុំទោស ការកម្មង់ ${opsOnlineNo(o)} មិនអាចទទួលបាន (${reason})${o.pay === 'paid' ? ' · ប្រាក់នឹងបង្វិលជូនវិញ' : ''}`, 'customer');
}

function opsMarkOnlineReady(id) { opsPatchOnline(id, x => opsTimeline(x, 'ready')); }

function opsSyncOnlineFromTickets(orderId) {
    const ts = opsTickets().filter(t => t.source.type === 'online' && t.source.id === orderId);
    const o = opsOnlineById(orderId);
    if (o && ['accepted', 'preparing'].includes(o.status) && ts.length && ts.every(t => t.status === 'ready' || t.status === 'done')) opsMarkOnlineReady(orderId);
}

/* ចាត់អ្នកដឹក = អ្នកគ្រប់គ្រងទីតាំង (delivery.assign) · មិនមែនអ្នកលក់ ឬអ្នកដឹកខ្លួនឯង
   courierCost = ថ្លៃក្រុមហ៊ុនដឹកជញ្ជូនខាងក្រៅ (ចំណាយ · មិនកាត់ពីការលក់) */
function opsAssignRider(id, riderId, opts) {
    const cur = opsOnlineById(id);
    if (!cur || !can('delivery.assign')) return null;
    if (!['ready', 'accepted', 'preparing', 'assigned', 'failed'].includes(cur.status)) return null;
    const courierCost = Math.max(0, Number((opts || {}).courierCost) || 0);
    const o = opsPatchOnline(id, x => { x.riderId = riderId; x.assignedBy = currentActorId(); if (courierCost) x.courierCost = courierCost; opsTimeline(x, 'assigned', opsRider(riderId).name); });
    if (o) opsTg('customer', `🛵 ${o.customer.name}៖ ការកម្មង់ ${opsOnlineNo(o)} · អ្នកដឹក ${opsRider(riderId).name} ${opsRider(riderId).phone}`, 'customer');
    return o;
}

/* អ្នកដឹកចេញដឹក → ទំនិញចេញពីស្តុក (delivery_out) · ជួរដែលកាត់រួច (ផ្ទះបាយ · វិក្កយបត្រលក់ដុំ) មិនកាត់ម្តងទៀត */
function opsStartDelivery(id) {
    const o = opsOnlineById(id);
    if (!o || !opsMayComplete(o)) return { error: 'ការងារនេះមិនមែនរបស់លោកអ្នកទេ' };
    if (o.status === 'out') return { order: o };
    if (o.status !== 'assigned') return { error: 'ការងារនេះមិនទាន់ចាត់អ្នកដឹក ឬបានបញ្ចប់រួចហើយ' };
    const todo = o.items.filter(l => !l.deducted && !opsIsServiceSku(l.sku));
    if (todo.length) saveStockMoves(todo.flatMap(l => expandLine(l.sku, l.qty).map(x => stockMove({ type: 'delivery_out', sku: x.sku, qty: -x.qty, ref: o.id, note: `${opsOnlineNo(o)} · ${o.customer.name}` }))));
    const res = opsPatchOnline(id, x => { x.items.forEach(l => { if (!opsIsServiceSku(l.sku) && !l.deducted) { l.deducted = true; l.outMove = true; } }); x.attempts = (x.attempts || 0) + 1; opsTimeline(x, 'out', opsRider(x.riderId).name); });
    opsTicketsDoneFor({ type: 'online', id });
    return { order: res };
}
function opsIsServiceSku(sku) { const p = getProduct(sku); return sku === DELIVERY_SKU || (p && p.kind === 'service'); }

/* ដឹកដល់ ឬភ្ញៀវមកយក → កត់ត្រាជាការលក់ (ស្តុកកាត់ ហើយរបាយការណ៍ឃើញ) */
/* អ្នកដឹកបញ្ចប់បានតែការកម្មង់ដែលចាត់ឱ្យខ្លួន · អ្នកមានសិទ្ធិ delivery.assign បញ្ចប់បានទាំងអស់ (ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេពិនិត្យ) */
function opsMayComplete(o) {
    if (!o) return false;
    if (can('delivery.assign')) return true;
    const me = personById(sessionUserId());
    return !!(me && me.riderId && o.riderId === me.riderId);
}

/* ដឹកដល់ → កត់ជាការលក់៖ ទំនិញ (កាត់ស្តុករួចពេលចេញដឹក) + ថ្លៃដឹកជាជួរសេវា → សរុបការលក់ = ប្រាក់ COD ត្រូវបាន
   ការដឹកវិក្កយបត្រលក់ដុំ៖ វិក្កយបត្រជាការលក់រួចហើយ · មិនកត់ការលក់ទីពីរ */
function opsCompleteOnline(id) {
    let o = opsOnlineById(id);
    if (!o || o.saleId || ['delivered', 'picked', 'returned'].includes(o.status)) return null;
    if (!opsMayComplete(o)) { showToast('ការកម្មង់នេះមិនមែនរបស់លោកអ្នកទេ', 'error'); return null; }
    if (o.fulfil === 'delivery' && o.status === 'assigned') { const r = opsStartDelivery(id); if (r.error) return null; o = r.order; }
    if (o.invoiceId) {
        opsPatchOnline(id, x => opsTimeline(x, 'delivered'));
        return { id: o.invoiceId, invoice: true };
    }
    const total = opsOnlineTotal(o);
    const bank = (typeof activePayBanks === 'function' && activePayBanks()[0]) ? activePayBanks()[0].id : '';
    const pay = o.pay === 'paid' ? { usdCash: 0, khrCash: 0, khqr: total, bank } : { usdCash: total, khrCash: 0, khqr: 0 };
    const lines = o.items.slice();
    if (o.fulfil === 'delivery' && Number(o.fee) > 0) lines.push({ sku: DELIVERY_SKU, qty: 1, price: Number(o.fee), deducted: true });
    const sale = opsRecordSale(lines, pay, o.channel === 'counter' ? 'delivery' : 'online', o.id);
    opsPatchOnline(id, x => { x.saleId = sale.id; opsTimeline(x, x.fulfil === 'delivery' ? 'delivered' : 'picked'); });
    opsTicketsDoneFor({ type: 'online', id });
    return sale;
}

function opsFailOnline(id, reason) {
    const cur = opsOnlineById(id);
    if (!cur || !opsMayComplete(cur) || !['assigned', 'out'].includes(cur.status)) return null;
    const o = opsPatchOnline(id, x => opsTimeline(x, 'failed', reason));
    if (o) opsTg('owner', `⚠️ ការកម្មង់ ${opsOnlineNo(o)} ដឹកមិនដល់ · ${reason} · ទំនិញត្រូវយកមកហាងវិញ`, 'branch');
    return o;
}
/* ដឹកមិនដល់ → ដឹកម្តងទៀត (អ្នកគ្រប់គ្រង · អ្នកដឹកដដែល ឬប្តូរ) */
function opsRetryDelivery(id, riderId) {
    const o = opsOnlineById(id);
    if (!o || o.status !== 'failed' || !can('delivery.assign')) return null;
    return opsPatchOnline(id, x => { x.riderId = riderId || x.riderId; opsTimeline(x, 'assigned', `ដឹកម្តងទៀត · ${opsRider(x.riderId).name}`); });
}
/* ដឹកមិនដល់ → យកមកហាងវិញ៖ ទំនិញចូលស្តុកវិញ (ទំនិញត្រឡប់) · ម្ហូបចម្អិនរួច = ខូច (មូលហេតុ) · COD = $0 */
function opsReturnDelivery(id, reason) {
    const o = opsOnlineById(id);
    if (!o || o.status !== 'failed' || !can('delivery.assign')) return { error: 'ការងារនេះមិនអាចត្រឡប់បានទេ' };
    if (!String(reason || '').trim()) return { error: 'សូមបញ្ចូលមូលហេតុ' };
    const back = o.items.filter(l => l.outMove);
    const cooked = l => { const p = getProduct(l.sku); return !!p && (isRecipe(p) || !!stationOf(p)); };
    if (back.length) saveStockMoves(back.flatMap(l => expandLine(l.sku, l.qty).map(x => stockMove({ type: 'delivery_return', sku: x.sku, qty: x.qty, ref: o.id, reason, note: `${opsOnlineNo(o)} · ${o.customer.name}` }))));
    const wasted = back.filter(cooked);
    wasted.forEach(l => opsRecordWaste(l.sku, l.qty, 'kitchen_waste', `ដឹកមិនដល់ ${opsOnlineNo(o)} · ${reason}`));
    const res = opsPatchOnline(id, x => { x.returnReason = reason; x.wasted = wasted.map(l => l.sku); opsTimeline(x, 'returned', reason); });
    opsAudit('delivery', `ការដឹក ${opsOnlineNo(o)} ត្រឡប់មកហាង · ${reason}${wasted.length ? ` · ម្ហូបខូច ${wasted.length} មុខ` : ''}`, { target: o.id });
    return { order: res, wasted: wasted.length };
}

/* ===== ការងារដឹកជូនភ្ញៀវ (អ្នកដឹកទទួលការងារដោយខ្លួនឯង) =====
   1. បញ្ជរ/អ្នកលក់/អ្នកគ្រប់គ្រង បង្កើតការងារ (opsCreateDeliveryTask) → ស្ថានភាព «ready» (រួចរាល់) គ្មានអ្នកដឹក
   2. អ្នកដឹកគ្រប់គ្នាក្នុងសាខាឃើញក្នុង «ការងារថ្មី» → ចុច «ទទួលការងារ» (opsClaimDelivery) → «out» (កំពុងដឹក) ជារបស់គាត់
   3. ដឹកដល់ (opsCompleteOnline → កត់ជាការលក់ ស្តុកកាត់) ឬដឹកមិនដល់ (opsFailOnline) → COD ដែលទទួលហើយរង់ចាំប្រគល់ក្នុង «ប្រាក់ត្រូវប្រគល់»
   ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេចាក់សោការទទួល (មនុស្សពីរនាក់ទទួលការងារតែមួយមិនបាន) · អ្នកដឹកឃើញតែការងារនៃសាខាខ្លួន */
function opsMyRiderId() { const me = personById(sessionUserId()); return (me && me.riderId) || ''; }
/* អ្នកដឹកឃើញតែការងាររបស់ខ្លួន៖ ភារកិច្ចថ្មី = បានចាត់ឱ្យខ្ញុំ មិនទាន់ចេញ · ការដឹករបស់ខ្ញុំ = កំពុងដឹក */
function opsDeliveryTasks() { const r = opsMyRiderId(); return r ? opsOnlineOrders().filter(o => o.fulfil === 'delivery' && o.status === 'assigned' && o.riderId === r) : []; }
function opsUnassignedDeliveries() { return opsOnlineOrders().filter(o => o.fulfil === 'delivery' && ['ready', 'accepted', 'preparing'].includes(o.status) && !o.riderId); }
function opsFailedDeliveries() { return opsOnlineOrders().filter(o => o.fulfil === 'delivery' && o.status === 'failed'); }
function opsMyActiveDeliveries() { const r = opsMyRiderId(); return r ? opsOnlineOrders().filter(o => o.status === 'out' && o.riderId === r) : []; }
function opsMyFinishedDeliveries() { const r = opsMyRiderId(); return r ? opsOnlineOrders().filter(o => ['delivered', 'failed', 'returned'].includes(o.status) && o.riderId === r) : []; }
function opsRiderTaskBadge() { return opsDeliveryTasks().length; }
function opsMyDeliveryBadge() { return opsMyActiveDeliveries().length; }
function opsMyCodBadge() { const r = opsMyRiderId(); return r ? opsCodPending(r).length : 0; }

/* បង្កើតការងារដឹក (ពីបញ្ជរ ឬអ្នកលក់) · ទទួលភ្លាម · គ្មានផ្ទះបាយ = រួចរាល់ភ្លាម អ្នកដឹកឃើញ */
function opsCreateDeliveryTask(o) {
    const fee = o.fee != null && !isNaN(Number(o.fee)) ? Math.max(0, Number(o.fee)) : DELIVERY_FEE;
    const order = opsCreateOnlineOrder(Object.assign({ source: 'pos' }, o, { channel: 'counter', fulfil: 'delivery', fee, createdBy: sessionUserId() }));
    opsAcceptOnline(order.id);
    if ((opsOnlineById(order.id) || {}).status === 'accepted') opsMarkOnlineReady(order.id);
    opsTg('order_new', `🛵 ការងារដឹកថ្មី ${opsOnlineNo(order)} · ${order.customer.address || ''} · ${order.pay === 'cod' ? 'ប្រមូលប្រាក់ ' + fmtUSD(opsOnlineTotal(order)) : 'បង់រួច'}`, 'branch');
    return opsOnlineById(order.id);
}

/* អ្នកដឹកទទួលការងារ · បរាជ័យពេលអ្នកដឹកផ្សេងទទួលមុន ឬមិនទាន់រួចរាល់ */
function opsClaimDelivery(id) {
    const rid = opsMyRiderId();
    if (!rid) return { error: 'គណនីនេះមិនមែនអ្នកដឹកទេ' };
    const o = opsOnlineById(id);
    if (!o) return { error: 'រកមិនឃើញការងារនេះ' };
    if (o.riderId && o.riderId !== rid) return { error: `អ្នកដឹក ${opsRider(o.riderId).name} បានទទួលការងារនេះរួចហើយ` };
    if (o.riderId === rid && o.status === 'out') return { order: o };
    if (o.fulfil !== 'delivery' || o.status !== 'ready') return { error: 'ការងារនេះមិនអាចទទួលបានទេ (មិនទាន់រួចរាល់ ឬត្រូវបានលុប)' };
    return { error: 'អ្នកគ្រប់គ្រងទីតាំងជាអ្នកចាត់អ្នកដឹក' };
}

/* ការលក់ដែលមិនឆ្លងកាត់ថតប្រាក់បញ្ជរ (អនឡាញ) · លេខ ONL-MMDD-NNNN */
function opsRecordSale(items, pay, channel, ref) {
    const now = new Date();
    const prefix = `ONL-${pad2(now.getMonth() + 1)}${pad2(now.getDate())}-`;
    const n = liveSales().filter(s => s.id.startsWith(prefix)).length + 1;
    const sale = { id: prefix + String(n).padStart(4, '0'), time: isoLocal(now), shiftId: '', cashierId: currentActorId(), register: 'ONLINE',
        fxRate: fxRate(), items: items.map(l => Object.assign({ sku: l.sku, qty: l.qty, price: l.price != null ? l.price : getProduct(l.sku).price }, l.deducted ? { deducted: true } : {})),
        pay, discountPercent: 0, customerId: '', change: { usd: 0, khr: 0, roundingKHR: 0, mode: 'mixed' }, status: 'completed', channel, ref };
    saveSale(sale);
    return sale;
}

/* ===== អ្នកដឹក និងការទទួលប្រាក់ពីអ្នកដឹក (COD) ===== */
const OPS_RIDERS = [
    { id: 'RD-01', name: 'ស៊ុន វិបុល', phone: '012 640 118', type: 'own', typeLabel: 'អ្នកដឹករបស់ក្រុមហ៊ុន' },
    { id: 'RD-02', name: 'កែវ សំណាង', phone: '096 771 205', type: 'own', typeLabel: 'អ្នកដឹករបស់ក្រុមហ៊ុន' },
    { id: 'RD-03', name: 'ក្រុមហ៊ុនដឹកជញ្ជូនទៅខេត្ត', phone: '023 990 880', type: 'courier', typeLabel: 'ក្រុមហ៊ុនដឹកជញ្ជូន' },
    { id: 'RD-04', name: 'ហ៊ាង រ៉ូហ្សា', phone: '096 525 804', type: 'own', typeLabel: 'អ្នកដឹករបស់ហាងអនឡាញ' }
];
function opsRider(id) { return OPS_RIDERS.find(r => r.id === id) || { id, name: '—', phone: '', typeLabel: '' }; }

function opsCodSettlements() { return (posRead(OPS_KEYS.cod, []) || []).slice().sort((a, b) => b.at.localeCompare(a.at)); }
function opsCodPending(riderId) {
    return opsOnlineOrders().filter(o => o.pay === 'cod' && o.status === 'delivered' && !o.codSettled && (!riderId || o.riderId === riderId));
}
function opsCodPendingCount() { return opsCodPending().length; }

/* ទទួលប្រាក់ COD៖ អ្នកគ្រប់គ្រងទីតាំង ឬហិរញ្ញវត្ថុ (cod.settle) · មិនដែលជាអ្នកដឹកដែលកាន់ប្រាក់
   ខុសក្រោម $1 = ទទួលស្វ័យប្រវត្តិ · ដល់ $10 = «ត្រូវពិនិត្យ» · លើស $10 = ម្ចាស់ក្រុមហ៊ុន · អ្នកទទួលមិនអាចពិនិត្យភាពខុសគ្នារបស់ខ្លួន */
function opsCodSettleBlock(riderId) {
    const me = personById(currentActorId());
    if (!can('cod.settle')) return 'គ្មានសិទ្ធិទទួលប្រាក់ពីអ្នកដឹក';
    if (me && me.riderId && me.riderId === riderId) return 'អ្នកដឹកមិនអាចទទួលប្រាក់ពីខ្លួនឯងបានទេ · ប្រគល់ជូនអ្នកគ្រប់គ្រង ឬហិរញ្ញវត្ថុ';
    return '';
}
function opsSettleCod(riderId, receivedUSD, note) {
    const block = opsCodSettleBlock(riderId);
    if (block) return { error: block };
    const orders = opsCodPending(riderId);
    const expected = orders.reduce((n, o) => n + opsOnlineTotal(o), 0);
    const rec = { id: newId('COD'), riderId, at: opsNow(), by: currentActorId(), orders: orders.map(o => o.id), expected, received: Number(receivedUSD) || 0, note: note || '' };
    rec.diff = rec.received - expected;
    const list = posRead(OPS_KEYS.cod, []) || [];
    list.push(rec);
    posWrite(OPS_KEYS.cod, list);
    const all = posRead(OPS_KEYS.online, []) || [];
    all.forEach(o => { if (rec.orders.includes(o.id)) { o.codSettled = rec.id; } });
    saveOpsOnline(all);
    // វិក្កយបត្រលក់ដុំដែលដឹកជាមួយ COD → កត់ការបង់លើវិក្កយបត្រ
    orders.filter(o => o.invoiceId).forEach(o => opsAddPayment(o.invoiceId, opsOnlineTotal(o), 'cash', `COD ${rec.id}`));
    const ad = Math.abs(rec.diff);
    if (ad > 0.005) {
        const rules = typeof approvalRules === 'function' ? approvalRules() : { cashAutoUSD: 1, cashOwnerUSD: 10 };
        const auto = ad < Number(rules.cashAutoUSD) - 1e-9;
        const needsOwner = ad > Number(rules.cashOwnerUSD) + 1e-9;
        const rv = typeof recordReview === 'function' ? recordReview({ type: 'cod_diff', ref: rec.id, amount: Math.round(ad * 100) / 100,
            reason: `${opsRider(riderId).name} · ត្រូវបាន ${fmtUSD(expected)} · ទទួល ${fmtUSD(rec.received)} (${fmtSigned(rec.diff, fmtUSD)})${note ? ' · ' + note : ''}`,
            riderId, reviewStatus: auto ? 'auto' : 'pending', flags: needsOwner ? ['needs_owner'] : [] }) : null;
        if (rv) { rec.reviewId = rv.id; posWrite(OPS_KEYS.cod, list); }
        opsTg('owner', `⚠️ ប្រាក់ពីអ្នកដឹក ${opsRider(riderId).name} ខុស ${fmtSigned(rec.diff, fmtUSD)} (ត្រូវបាន ${fmtUSD(expected)} · ទទួល ${fmtUSD(rec.received)})`, 'owner');
    }
    return rec;
}

/* ===== អតិថិជន វិក្កយបត្រលក់ និងការទូទាត់ (រួមទូទាំងហាង) ===== */
const PAYMENT_METHODS = {
    cash: { label: 'សាច់ប្រាក់', icon: 'fa-money-bill-wave' },
    bank: { label: 'ផ្ទេរតាមធនាគារ', icon: 'fa-building-columns' },
    khqr: { label: 'KHQR', icon: 'fa-qrcode' }
};

function opsCustomerSeed() {
    if (!IS_DEMO_SHOP) return [];
    return [
        { id: 'CUS-01', name: 'ភោជនីយដ្ឋាន អង្គរថ្មី', type: 'company', phone: '017 332 908', vattin: 'K002-100045678', address: 'ផ្លូវ 271 សង្កាត់ទួលទំពូង ខណ្ឌចំការមន ភ្នំពេញ', terms: 15, creditLimit: 1200, telegram: '@angkorthmey' },
        { id: 'CUS-02', name: 'សាលារៀន ចំណេះដឹងថ្មី', type: 'company', phone: '078 554 110', vattin: '', address: 'សង្កាត់ទឹកថ្លា ខណ្ឌសែនសុខ ភ្នំពេញ', terms: 30, creditLimit: 800, telegram: '' },
        { id: 'CUS-03', name: 'ហាង សុខសប្បាយ', type: 'company', phone: '012 884 221', vattin: '', address: 'ផ្សារដើមថ្កូវ ភ្នំពេញ', terms: 7, creditLimit: 500, telegram: '@soksabay_shop' },
        { id: 'CUS-04', name: 'ក្រុមហ៊ុន សំណង់ មហានគរ', type: 'company', phone: '023 456 789', vattin: 'K003-200056789', address: 'មហាវិថីសហព័ន្ធរុស្ស៊ី ភ្នំពេញ', terms: 30, creditLimit: 2000, telegram: '' },
        { id: 'CUS-05', name: 'លោក ហុង វិសាល', type: 'person', phone: '015 220 341', vattin: '', address: 'បឹងកេងកង ភ្នំពេញ', terms: 7, creditLimit: 200, telegram: '@hong_visal' }
    ];
}
function opsCustomers() { return opsCustomerSeed().concat(posRead(OPS_KEYS.customers, []) || []); }
function opsCustomerById(id) { return opsCustomers().find(c => c.id === id) || null; }
function opsAddCustomer(c) {
    const list = posRead(OPS_KEYS.customers, []) || [];
    const rec = Object.assign({ id: `CUS-${String(opsCustomers().length + 1).padStart(2, '0')}` }, c);
    list.push(rec);
    posWrite(OPS_KEYS.customers, list);
    return rec;
}

/* វិក្កយបត្រ { id, no, customerId, branchId, date, due, items: [{ sku, qty, price }], note, status: draft|confirmed|cancelled,
   payments: [{ id, at, amount, method, ref, by, voided, voidReason }], createdBy, confirmedAt, confirmedBy, cancelReason } */
function opsInvoices() { return (posRead(OPS_KEYS.invoices, []) || []).slice().sort((a, b) => (b.date + b.no).localeCompare(a.date + a.no)); }
function saveOpsInvoices(list) { posWrite(OPS_KEYS.invoices, list); }
function opsInvoiceById(id) { return opsInvoices().find(i => i.id === id) || null; }
/* វិក្កយបត្រដែលខ្ញុំមើលបាន៖ ម្ចាស់ក្រុមហ៊ុន = គ្រប់ទីតាំង · អ្នកគ្រប់គ្រង = ទីតាំងខ្លួន (សមតុល្យអតិថិជននៅតែគិតទូទាំងក្រុមហ៊ុន)
   ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេច្រោះតាមដែនសិទ្ធិ */
function opsMyInvoices() {
    const r = myRole();
    return opsInvoices().filter(i => (r && r.scope === 'all') || (i.branchId || 'BR-01') === ACTIVE_BRANCH_ID);
}
function opsInvoiceTotal(inv) { return opsItemsTotal(inv.items); }
function opsInvoicePaid(inv) { return (inv.payments || []).filter(p => !p.voided).reduce((n, p) => n + p.amount, 0); }
function opsInvoiceBalance(inv) { return inv.status === 'confirmed' ? Math.max(0, opsInvoiceTotal(inv) - opsInvoicePaid(inv)) : 0; }

function opsInvoiceState(inv) {
    if (inv.status === 'draft') return { key: 'draft', label: 'ព្រាង', tone: '' };
    if (inv.status === 'cancelled') return { key: 'cancelled', label: 'បានលុបចោល', tone: '' };
    const bal = opsInvoiceBalance(inv);
    if (bal < 0.005) return { key: 'paid', label: 'បង់គ្រប់', tone: '' };
    if (inv.due < opsToday()) return { key: 'overdue', label: 'ហួសកាលកំណត់', tone: 'rose' };
    if (opsInvoicePaid(inv) > 0.005) return { key: 'partial', label: 'បង់ខ្លះ', tone: 'amber' };
    return { key: 'unpaid', label: 'មិនទាន់បង់', tone: '' };
}

function opsCustomerBalance(customerId) {
    return opsInvoices().filter(i => i.customerId === customerId).reduce((n, i) => n + opsInvoiceBalance(i), 0);
}
/* ជំពាក់ក្រោយបញ្ជាក់វិក្កយបត្រព្រាងនេះ លើសដែនកំណត់របស់អតិថិជន? (វិក្កយបត្របានបញ្ជាក់រួច = មិនពិនិត្យទៀត) */
function opsInvoiceOverCredit(inv) {
    const c = inv && opsCustomerById(inv.customerId);
    if (!c || !c.creditLimit || inv.status !== 'draft') return false;
    return opsCustomerBalance(c.id) + opsInvoiceTotal(inv) > c.creditLimit + 0.005;
}
function opsCreditHoldCount() { return opsInvoices().filter(i => i.status === 'draft' && i.creditHold && opsInvoiceOverCredit(i)).length; }
/* កំណត់ហេតុសវនកម្ម (ដូច adminLog) · ទំព័រអ្នកគ្រប់គ្រងមិនផ្ទុក admin-data.js */
function opsAudit(type, note, extra) {
    const list = posRead('pos_admin_log', []) || [];
    list.unshift(Object.assign({ id: newId('AL'), type, note, at: opsNow(), by: currentActorId() }, extra || {}));
    posWrite('pos_admin_log', list.slice(0, 500));
}
function opsOverdueInvoiceCount() { return opsMyInvoices().filter(i => opsInvoiceState(i).key === 'overdue').length; }

function opsNextInvoiceNo() {
    const d = new Date();
    const prefix = `INV-${String(d.getFullYear()).slice(2)}${pad2(d.getMonth() + 1)}-`;
    const n = opsInvoices().filter(i => i.no.startsWith(prefix)).length + 1;
    return prefix + String(n).padStart(4, '0');
}

function opsSaveInvoice(inv) {
    const list = posRead(OPS_KEYS.invoices, []) || [];
    const i = list.findIndex(x => x.id === inv.id);
    if (i >= 0) list[i] = inv; else list.push(inv);
    saveOpsInvoices(list);
    return inv;
}

/* ចលនាស្តុកទៅទីតាំងជាក់លាក់ (ឧ. ម្ចាស់ក្រុមហ៊ុនអនុម័តវិក្កយបត្រពេលកំពុងមើលសាខាផ្សេង) */
function opsSiteStockMoves(branchId, list) {
    if (!list.length) return;
    if (branchId === ACTIVE_BRANCH_ID) { saveStockMoves(list); return; }
    const key = storeKey(STOCK_KEYS.moves, branchId);
    lsSet(key, (lsGet(key, []) || []).concat(list));
}

/* បញ្ជាក់ → ទំនិញចេញពីស្តុកសាខា (ចលនា invoice) · តម្លៃ និងឈ្មោះថតចម្លងទុកលើវិក្កយបត្រ */
function opsConfirmInvoice(id) {
    const list = posRead(OPS_KEYS.invoices, []) || [];
    const inv = list.find(x => x.id === id);
    if (!inv || inv.status !== 'draft') return null;
    // លើសដែនកំណត់ជំពាក់ = ម្ចាស់ក្រុមហ៊ុនតែប៉ុណ្ណោះ (invoice.overCredit) · ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេគណនាសមតុល្យ ហើយបដិសេធ
    // ទីតាំងរបស់វិក្កយបត្រ = ទីតាំងដែលកាត់ស្តុក · ត្រូវបើក «invoices» · អ្នកគ្រប់គ្រងបញ្ជាក់បានតែទីតាំងខ្លួន
    // ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេពិនិត្យមុខងារទីតាំង និងដែនសិទ្ធិលើរាល់ API
    const site = inv.branchId || ACTIVE_BRANCH_ID;
    if (!featureOn('invoices', site)) return null;
    const over = opsInvoiceOverCredit(inv);
    if (over && !can('invoice.overCredit', { branchId: site })) return null;
    if (!over && !can('invoice.confirm', { branchId: site }) && !can('invoice.overCredit', { branchId: site })) return null;
    Object.assign(inv, { status: 'confirmed', confirmedAt: opsNow(), confirmedBy: currentActorId(), branchId: site });
    if (over) {
        Object.assign(inv, { creditHold: false, creditApprovedBy: currentActorId(), creditApprovedAt: opsNow() });
        opsAudit('invoice', `អនុម័តវិក្កយបត្រ ${inv.no} លើសដែនកំណត់ជំពាក់ (${(opsCustomerById(inv.customerId) || {}).name || ''})`, { target: inv.id });
    }
    inv.items.forEach(l => { const p = getProduct(l.sku); l.name = p ? p.name : l.sku; l.unit = p ? p.unit : ''; });
    saveOpsInvoices(list);
    opsSiteStockMoves(site, inv.items.flatMap(l => expandLine(l.sku, l.qty).map(x => stockMove({ type: 'invoice', sku: x.sku, qty: -x.qty, ref: inv.no, note: (opsCustomerById(inv.customerId) || {}).name || '' }))));
    return inv;
}

/* អនុម័ត ឬបដិសេធវិក្កយបត្រលក់ដុំលើសដែនជំពាក់ (ពីប្រអប់សំណើ ឬទំព័រវិក្កយបត្រ · ប្រើកំណត់ត្រា និងសវនកម្មតែមួយ) */
function opsDecideCreditInvoice(id, approve, note) {
    const list = posRead(OPS_KEYS.invoices, []) || [];
    const inv = list.find(x => x.id === id);
    if (!inv || inv.status !== 'draft' || !inv.creditHold) return { error: 'បានសម្រេចរួចហើយ' };
    const me = currentActorId();
    const site = inv.branchId || ACTIVE_BRANCH_ID;
    if (!isOwnerId(me) && !canFor(me, 'invoice.overCredit', { branchId: site })) return { error: 'ត្រូវការម្ចាស់ក្រុមហ៊ុន' };
    if (!pinProofFresh(me)) return { error: 'ត្រូវការបញ្ជាក់លេខសម្ងាត់ PIN' };
    if (!approve && !String(note || '').trim()) return { error: 'សូមបញ្ចូលមូលហេតុបដិសេធ' };
    if (approve) {
        const res = opsConfirmInvoice(id);
        if (!res) return { error: 'មិនអាចអនុម័តវិក្កយបត្រនេះបានទេ' };
        approvalAudit({ id: inv.id, type: 'credit_limit', ref: inv.no || inv.id, amount: opsInvoiceTotal(inv), reason: note || '', branchId: site }, 'អនុម័តវិក្កយបត្រលើសដែនជំពាក់', me);
        return res;
    }
    Object.assign(inv, { creditHold: false, creditRejectedBy: me, creditRejectedAt: opsNow(), creditRejectReason: note || '' });
    saveOpsInvoices(list);
    approvalAudit({ id: inv.id, type: 'credit_limit', ref: inv.no || inv.id, amount: opsInvoiceTotal(inv), reason: note || '', branchId: site }, 'បដិសេធវិក្កយបត្រលើសដែនជំពាក់', me);
    return inv;
}

function opsCancelInvoice(id, reason) {
    const list = posRead(OPS_KEYS.invoices, []) || [];
    const inv = list.find(x => x.id === id);
    // លុបចោលវិក្កយបត្របានបញ្ជាក់ = ម្ចាស់ក្រុមហ៊ុន · ត្រូវមានមូលហេតុ · ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេពិនិត្យ
    if (!inv || inv.status !== 'confirmed' || opsInvoicePaid(inv) > 0.005 || !can('invoice.cancel') || !String(reason || '').trim()) return null;
    opsAudit('invoice', `លុបចោលវិក្កយបត្រ ${inv.no} · ${reason}`, { target: inv.id });
    Object.assign(inv, { status: 'cancelled', cancelReason: reason, cancelledAt: opsNow(), cancelledBy: currentActorId() });
    saveOpsInvoices(list);
    if (!inv.seeded) opsSiteStockMoves(inv.branchId || ACTIVE_BRANCH_ID, inv.items.filter(l => !opsIsServiceSku(l.sku)).flatMap(l => expandLine(l.sku, l.qty).map(x => stockMove({ type: 'invoice_cancel', sku: x.sku, qty: x.qty, ref: inv.no, reason }))));
    return inv;
}

/* អ្នកលក់ស្នើលុបចោលវិក្កយបត្របានបញ្ជាក់ (មូលហេតុ) → ប្រអប់សំណើ «លក់ដុំ» · ម្ចាស់ក្រុមហ៊ុនសម្រេច (PIN) */
function opsRequestInvoiceCancel(id, reason) {
    const list = posRead(OPS_KEYS.invoices, []) || [];
    const inv = list.find(x => x.id === id);
    if (!inv || inv.status !== 'confirmed') return { error: 'វិក្កយបត្រនេះមិនអាចលុបចោលបានទេ' };
    if (inv.cancelRequest && inv.cancelRequest.status === 'pending') return { error: 'បានស្នើរួចហើយ · រង់ចាំម្ចាស់ក្រុមហ៊ុន' };
    if (opsInvoicePaid(inv) > 0.005) return { error: 'វិក្កយបត្រមានការបង់ប្រាក់ហើយ · សូមឱ្យម្ចាស់ក្រុមហ៊ុនលុបការបង់ជាមុន' };
    if (!String(reason || '').trim()) return { error: 'សូមបញ្ចូលមូលហេតុ' };
    inv.cancelRequest = { status: 'pending', by: currentActorId(), at: opsNow(), reason };
    saveOpsInvoices(list);
    opsAudit('invoice', `ស្នើលុបចោលវិក្កយបត្រ ${inv.no} · ${reason}`, { target: inv.id });
    return { invoice: inv };
}
function opsDecideInvoiceCancel(id, approve, note) {
    const list = posRead(OPS_KEYS.invoices, []) || [];
    const inv = list.find(x => x.id === id);
    const req = inv && inv.cancelRequest;
    if (!req || req.status !== 'pending') return { error: 'បានសម្រេចរួចហើយ' };
    const me = currentActorId();
    if (!isOwnerId(me)) return { error: 'ត្រូវការម្ចាស់ក្រុមហ៊ុន' };
    if (!pinProofFresh(me)) return { error: 'ត្រូវការបញ្ជាក់លេខសម្ងាត់ PIN' };
    if (!approve && !String(note || '').trim()) return { error: 'សូមបញ្ចូលមូលហេតុបដិសេធ' };
    const audit = { id: inv.id, type: 'invoice_cancel', ref: inv.no, amount: opsInvoiceTotal(inv), reason: note || req.reason, branchId: inv.branchId || ACTIVE_BRANCH_ID };
    if (approve) {
        const res = opsCancelInvoice(id, `${req.reason}${note ? ' · ' + note : ''}`);
        if (!res) return { error: 'មិនអាចលុបចោលវិក្កយបត្រនេះបានទេ' };
        const after = posRead(OPS_KEYS.invoices, []) || [];
        const x = after.find(v => v.id === id);
        Object.assign(x.cancelRequest, { status: 'approved', decidedBy: me, decidedAt: opsNow(), note: note || '' });
        saveOpsInvoices(after);
        approvalAudit(audit, 'អនុម័តការលុបចោលវិក្កយបត្រលក់ដុំ', me);
        return x;
    }
    Object.assign(req, { status: 'rejected', decidedBy: me, decidedAt: opsNow(), note });
    saveOpsInvoices(list);
    approvalAudit(audit, 'បដិសេធការលុបចោលវិក្កយបត្រលក់ដុំ', me);
    return inv;
}
/* ផ្ញើវិក្កយបត្រលក់ដុំជាមួយការដឹក៖ ថ្លៃដឹក = ជួរសេវាលើវិក្កយបត្រ · ទំនិញកាត់ស្តុករួចពេលបញ្ជាក់ (deducted)
   collect = ប្រមូលប្រាក់ពេលដឹក (COD = សរុបវិក្កយបត្រ) · មិនប្រមូល = ជំពាក់តាមលក្ខខណ្ឌ */
function opsCreateInvoiceDelivery(invId, f) {
    const list = posRead(OPS_KEYS.invoices, []) || [];
    const inv = list.find(x => x.id === invId);
    if (!inv || inv.status !== 'confirmed') return { error: 'ត្រូវបញ្ជាក់វិក្កយបត្រជាមុន' };
    const site = inv.branchId || ACTIVE_BRANCH_ID;
    if (!featureOn('delivery', site)) return { error: 'មុខងារដឹកជញ្ជូនមិនបានបើកនៅទីតាំងនេះទេ' };
    if (!can('delivery.create', { branchId: site })) return { error: 'គ្មានសិទ្ធិបង្កើតការដឹក' };
    if (opsOnlineOrders().some(o => o.invoiceId === invId && o.status !== 'returned')) return { error: 'វិក្កយបត្រនេះមានការដឹករួចហើយ' };
    const fee = Math.max(0, Number(f.fee) || 0);
    if (fee > 0) { inv.items.push({ sku: DELIVERY_SKU, qty: 1, price: fee, name: 'សេវាដឹកជញ្ជូន', unit: 'ដង' }); saveOpsInvoices(list); }
    const cust = opsCustomerById(inv.customerId) || {};
    const order = opsCreateOnlineOrder({ channel: 'counter', source: 'invoice', invoiceId: inv.id, fulfil: 'delivery', fee: 0, pay: f.collect ? 'cod' : 'paid', createdBy: sessionUserId(),
        customer: { name: cust.name || '', phone: f.phone || cust.phone || '', address: f.address || cust.address || '' }, note: f.note || `វិក្កយបត្រ ${inv.no}`,
        items: inv.items.map(l => ({ sku: l.sku, qty: l.qty })) });
    // តម្លៃតាមវិក្កយបត្រ · ទំនិញចេញរួច (deducted) · ថ្លៃដឹកនៅក្នុងជួរវិក្កយបត្រ → សរុប = វិក្កយបត្រ
    opsPatchOnline(order.id, x => { x.items = inv.items.map(l => ({ sku: l.sku, qty: l.qty, price: l.price, deducted: true })); opsTimeline(x, 'ready', `វិក្កយបត្រ ${inv.no}`); });
    return { order: opsOnlineById(order.id) };
}

function opsAddPayment(id, amount, method, ref) {
    const list = posRead(OPS_KEYS.invoices, []) || [];
    const inv = list.find(x => x.id === id);
    if (!inv || inv.status !== 'confirmed') return null;
    const pay = { id: newId('PAY'), at: opsNow(), amount: Math.round(Number(amount) * 100) / 100, method, ref: ref || '', by: currentActorId() };
    inv.payments = (inv.payments || []).concat(pay);
    saveOpsInvoices(list);
    return pay;
}

function opsVoidPayment(id, payId, reason) {
    const list = posRead(OPS_KEYS.invoices, []) || [];
    const inv = list.find(x => x.id === id);
    const p = inv && (inv.payments || []).find(x => x.id === payId);
    // លុបការបង់ = ម្ចាស់ក្រុមហ៊ុន · ត្រូវមានមូលហេតុ · កត់ក្នុងសវនកម្ម · ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេពិនិត្យ
    if (!p || p.voided || !can('payment.void') || !String(reason || '').trim()) return null;
    opsAudit('payment', `លុបការបង់ ${fmtUSD(p.amount)} លើ ${inv.no} · ${reason}`, { target: inv.id });
    Object.assign(p, { voided: true, voidReason: reason, voidedBy: currentActorId(), voidedAt: opsNow() });
    saveOpsInvoices(list);
    return p;
}

/* ===== វិក្កយបត្រអ្នកផ្គត់ផ្គង់ (ម្ចាស់ក្រុមហ៊ុន · មានថ្លៃដើម) =====
   { id, supplierId, supplierName, poId, supplierInvoice, date, due, lines: [{ sku, qty, cost }], payments, status: open|cancelled } */
function opsBills() { return (posRead(OPS_KEYS.bills, []) || []).slice().sort((a, b) => b.date.localeCompare(a.date)); }
function opsBillById(id) { return opsBills().find(b => b.id === id) || null; }
function opsBillTotal(b) { return b.lines.reduce((n, l) => n + l.qty * l.cost, 0); }
function opsBillPaid(b) { return (b.payments || []).filter(p => !p.voided).reduce((n, p) => n + p.amount, 0); }
function opsBillBalance(b) { return b.status === 'cancelled' ? 0 : Math.max(0, opsBillTotal(b) - opsBillPaid(b)); }
/* ===== ពិនិត្យវិក្កយបត្រធៀបការបញ្ជាទិញ (Phase 4 C) =====
   ចំនួនគិត > ចំនួនទទួល · តម្លៃ > តម្លៃព្រមព្រៀងលើការបញ្ជាទិញ · ទំនិញមិនមានលើការបញ្ជាទិញ → ដាក់ទង់
   វិក្កយបត្រមានទង់ ត្រូវហិរញ្ញវត្ថុ ឬម្ចាស់ក្រុមហ៊ុនអនុម័តមុនបង់ (មិនមែនអ្នកដែលកត់វិក្កយបត្រ)
   ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេគណនាទង់ពីការបញ្ជាទិញ និងការទទួលដោយខ្លួនឯង ហើយបដិសេធការបង់ដែលមិនទាន់អនុម័ត */
const BILL_FLAG = { qty: 'គិតច្រើនជាងទទួល', qtyLess: 'ចំនួនមិនស្មើនឹងទំនិញទទួល', price: 'តម្លៃលើសការបញ្ជាទិញ', extra: 'មិនមានលើការបញ្ជាទិញ' };
function opsBillFlags(bill) {
    const po = bill.poId && typeof poById === 'function' ? poById(bill.poId) : null;
    if (!po) return [];
    const out = [];
    bill.lines.forEach(l => {
        const pl = po.lines.find(x => x.sku === l.sku);
        if (!pl) { out.push({ sku: l.sku, kind: 'extra', billed: l.qty, expected: 0 }); return; }
        if (l.qty > (pl.received || 0)) out.push({ sku: l.sku, kind: 'qty', billed: l.qty, expected: pl.received || 0 });
        if (pl.price != null && l.cost > pl.price + 0.00005) out.push({ sku: l.sku, kind: 'price', billed: l.cost, expected: pl.price, extra: (l.cost - pl.price) * Math.min(l.qty, pl.received || l.qty) });
    });
    return out;
}
function opsBillNeedsApproval(b) { return !!(b && b.check && b.check.status === 'pending'); }
/* ច្បាប់តឹងរ៉ឹង៖ វិក្កយបត្រខុសពីការបញ្ជាទិញ = ម្ចាស់ក្រុមហ៊ុនតែប៉ុណ្ណោះអនុម័ត · បង់អ្នកផ្គត់ផ្គង់ = ម្ចាស់ក្រុមហ៊ុន (bill.pay) */
function opsCanApproveBill(b, personId) {
    const me = personId || currentActorId();
    return isOwnerId(me);
}
function opsDecideBill(id, ok, note) {
    const list = posRead(OPS_KEYS.bills, []) || [];
    const b = list.find(x => x.id === id);
    if (!b || !opsBillNeedsApproval(b)) return { error: 'បានសម្រេចរួចហើយ' };
    if (!opsCanApproveBill(b)) return null;
    if (!ok && !String(note || '').trim()) return null;
    if (!pinProofFresh(currentActorId())) return null; // គ្រប់ការអនុម័តត្រូវការ PIN
    Object.assign(b.check, { status: ok ? 'approved' : 'rejected', by: currentActorId(), at: opsNow(), note: note || '' });
    posWrite(OPS_KEYS.bills, list);
    approvalAudit({ id: b.id, type: 'bill', ref: `${b.supplierName || ''} ${b.supplierInvoice || ''}`.trim(), amount: opsBillTotal(b), reason: note || '', branchId: b.branchId || warehouseBranchId() }, ok ? 'អនុម័តវិក្កយបត្រអ្នកផ្គត់ផ្គង់' : 'បដិសេធវិក្កយបត្រអ្នកផ្គត់ផ្គង់', currentActorId());
    return b;
}
function opsBillCheckCount() { return opsBills().filter(b => b.status !== 'cancelled' && opsBillNeedsApproval(b)).length; }

function opsBillState(b) {
    if (b.status === 'cancelled') return { key: 'cancelled', label: 'បានលុបចោល', tone: '' };
    if (opsBillNeedsApproval(b)) return { key: 'check', label: 'ត្រូវអនុម័ត · ខុសពីការបញ្ជាទិញ', tone: 'amber' };
    if (b.check && b.check.status === 'rejected') return { key: 'rejected', label: 'បដិសេធ · សុំវិក្កយបត្រកែ', tone: 'rose' };
    const bal = opsBillBalance(b);
    if (bal < 0.005) return { key: 'paid', label: 'បង់គ្រប់', tone: '' };
    if (b.due < opsToday()) return { key: 'overdue', label: 'ហួសកាលកំណត់', tone: 'rose' };
    if (opsBillPaid(b) > 0.005) return { key: 'partial', label: 'បង់ខ្លះ', tone: 'amber' };
    return { key: 'unpaid', label: 'មិនទាន់បង់', tone: '' };
}
function opsSaveBill(bill) {
    const list = posRead(OPS_KEYS.bills, []) || [];
    if (!list.some(x => x.id === bill.id)) {
        const flags = opsBillFlags(bill);
        // ត្រូវនឹងការបញ្ជាទិញ និងទំនិញដែលទទួល (ចំនួន និងតម្លៃ) → ទទួលដោយស្វ័យប្រវត្តិ · ខុស → រង់ចាំម្ចាស់ក្រុមហ៊ុន
        if (!flags.length && bill.poId) bill.check = { status: 'auto', flags: [], at: opsNow() };
        bill.lines.forEach(l => { const pl = bill.poId && typeof poById === 'function' && poById(bill.poId) ? poById(bill.poId).lines.find(x => x.sku === l.sku) : null;
            if (pl && l.qty < (pl.received || 0)) flags.push({ sku: l.sku, kind: 'qtyLess', billed: l.qty, expected: pl.received || 0 }); });
        if (flags.length) {
            bill.check = { status: 'pending', flags, at: opsNow() };
            opsTg('owner', `⚠️ វិក្កយបត្រ ${bill.supplierName} ${bill.supplierInvoice} ខុសពីការបញ្ជាទិញ ${bill.poId}៖ ${flags.slice(0, 3).map(f => `${getProduct(f.sku).name} (${BILL_FLAG[f.kind]})`).join(', ')} · ត្រូវអនុម័តមុនបង់`, 'owner', bill.id);
        }
    }
    const i = list.findIndex(x => x.id === bill.id);
    if (i >= 0) list[i] = bill; else list.push(bill);
    posWrite(OPS_KEYS.bills, list);
    return bill;
}
function opsBillDueCount() { return opsBills().filter(b => ['overdue', 'check'].includes(opsBillState(b).key)).length; }

/* ការបញ្ជាទិញដែលទទួលទំនិញហើយ តែមិនទាន់មានវិក្កយបត្រអ្នកផ្គត់ផ្គង់ */
function opsPOsWithoutBill() {
    if (typeof purchaseOrders !== 'function') return [];
    const billed = new Set(opsBills().map(b => b.poId).filter(Boolean));
    return purchaseOrders().filter(po => (po.receipts || []).length && !billed.has(po.id));
}

/* ===== បិទស្តុកប្រចាំថ្ងៃ (ភោជនីយដ្ឋាន) =====
   ស្តុកបើក + ទទួលចូល ± ផ្ទេរ − ប្រើតាមរូបមន្ត − ខូច = ត្រូវនៅសល់ · រាប់ពិត − ត្រូវនៅសល់ = ខុសគ្នា
   { id, date, at, by, lines: [{ sku, opening, received, used, waste, other, expected, counted, diff }] } */
function opsCloses() { return (posRead(OPS_KEYS.closes, []) || []).slice().sort((a, b) => b.date.localeCompare(a.date)); }
function opsCloseItems() { return stockItems().filter(p => p.ingredient); }
function opsTodayClosed() { return opsCloses().some(c => c.date === opsToday()); }

function opsCloseBreakdown(date) {
    const from = `${date}T00:00`;
    const opening = onHandLevelsAt(`${addDaysIso(-1, date)}T23:59`);
    const now = onHandLevels();
    const moves = liveStockMoves().filter(m => m.at >= from && m.at.slice(0, 10) === date);
    return opsCloseItems().map(p => {
        const mine = moves.filter(m => m.sku === p.sku);
        const sum = f => mine.filter(f).reduce((n, m) => n + m.qty, 0);
        const received = sum(m => m.type === 'stock_in' || m.type === 'transfer_in');
        // ប្រើ = លក់ + ផ្ញើទៅផ្ទះបាយ (ដកម្ហូបលុបមុនធ្វើ) · តុបើកក៏រាប់ចូលរួចហើយ
        const USED = ['sale', 'invoice', 'void', 'return', 'kitchen', 'kitchen_return'];
        const used = -sum(m => USED.includes(m.type));
        const waste = -sum(m => m.type === 'adjust' && (STOCK_ADJUST_REASONS[m.reason] || {}).sign === -1);
        const other = sum(m => !['stock_in', 'transfer_in'].concat(USED).includes(m.type) && !(m.type === 'adjust' && (STOCK_ADJUST_REASONS[m.reason] || {}).sign === -1));
        return { sku: p.sku, opening: opening[p.sku] || 0, received, used, waste, other, expected: now[p.sku] || 0 };
    });
}

function opsSaveClose(lines) {
    const id = newId('DC');
    const at = opsNow();
    const rec = { id, date: opsToday(), at, by: currentActorId(), lines };
    const list = posRead(OPS_KEYS.closes, []) || [];
    list.push(rec);
    posWrite(OPS_KEYS.closes, list);
    saveStockMoves(lines.filter(l => Math.abs(l.diff) > 0).map(l => stockMove({ type: 'count', sku: l.sku, qty: l.diff, at, ref: id, reason: 'បិទស្តុកប្រចាំថ្ងៃ', note: `រាប់ ${l.counted} · ត្រូវនៅ ${l.expected}` })));
    const off = lines.filter(l => l.diff < 0).length;
    const skipped = lines.filter(l => l.notCounted);
    const skipTxt = skipped.length ? ` · ⚠️ មិនបានរាប់ ${skipped.length} មុខ (${skipped.slice(0, 3).map(l => getProduct(l.sku).name).join(', ')}${skipped.length > 3 ? '…' : ''})` : '';
    opsTg('owner', `🌙 បិទស្តុក ${fmtDate(rec.date)}៖ រាប់ ${lines.length - skipped.length} មុខ · ខ្វះ ${off} មុខ${skipTxt} · មើលតម្លៃខាតក្នុងរបាយការណ៍`, 'owner');
    countReviewCheck(id, lines, 'បិទស្តុកប្រចាំថ្ងៃ');
    return rec;
}

/* ===== តួនាទី និងសិទ្ធិ =====
   ប្រភពតែមួយនៅ data.js (PERMISSIONS · roles() · can()) · ឈ្មោះខាងក្រោមរក្សាទុកសម្រាប់ទំព័រចាស់ */
const OPS_PERMISSIONS = PERMISSIONS;
const OPS_ALL_PERMS = ALL_PERMS;
const OPS_SCOPES = ROLE_SCOPES;
function opsRoles() { return roles(); }
function opsRoleById(id) { return roleById(id); }
function opsSaveRole(role) { saveRole(role); }
function opsRoleStaffCount(role) { return roleStaffCount(role); }

/* ===== Telegram =====
   ប្រព័ន្ធពិត៖ bot token នៅម៉ាស៊ីនមេតែប៉ុណ្ណោះ · ផ្ទៀងផ្ទាត់ initData របស់ mini app (HMAC) · ភ្ជាប់គណនីបុគ្គលិកដោយលេខកូដម្តង
   ក្រុមជជែក៖ មិនផ្ញើថ្លៃដើម ប្រាក់ចំណេញ ឬព័ត៌មានផ្ទាល់ខ្លួន */
const TG_RULES = {
    order_new: { label: 'ការកម្មង់អនឡាញថ្មី', to: 'branch', note: 'ក្រុមបុគ្គលិកសាខា' },
    approval: { label: 'សំណើរង់ចាំអនុម័ត', to: 'manager', note: 'អ្នកគ្រប់គ្រងម្នាក់ៗ · អនុម័តត្រូវវាយលេខសម្ងាត់' },
    low_stock: { label: 'ស្តុកជិតអស់', to: 'manager', note: 'អ្នកគ្រប់គ្រង និងអ្នកទិញ · ម្តងក្នុងមួយថ្ងៃ' },
    daily: { label: 'សង្ខេបប្រចាំថ្ងៃ', to: 'owner', note: 'ម្ចាស់ក្រុមហ៊ុន · ម៉ោង 22:00' },
    close: { label: 'បិទស្តុក និងស្តុកខ្វះ', to: 'owner', note: 'ម្ចាស់ក្រុមហ៊ុន · ពេលបិទស្តុក' },
    cod: { label: 'ប្រាក់ពីអ្នកដឹកខុស', to: 'owner', note: 'ម្ចាស់ក្រុមហ៊ុន' },
    customer: { label: 'ស្ថានភាពការកម្មង់ទៅភ្ញៀវ', to: 'customer', note: 'ភ្ញៀវដែលកម្មង់' },
    po: { label: 'ការបញ្ជាទិញទៅអ្នកផ្គត់ផ្គង់', to: 'supplier', note: 'អ្នកផ្គត់ផ្គង់ដែលមាន Telegram' }
};
const TG_AUDIENCE = { branch: 'ក្រុមបុគ្គលិកសាខា', manager: 'អ្នកគ្រប់គ្រង', owner: 'ម្ចាស់ក្រុមហ៊ុន', customer: 'ភ្ញៀវ', supplier: 'អ្នកផ្គត់ផ្គង់' };

function opsTgConfig() {
    const def = {
        bot: IS_DEMO_SHOP ? '@DigitechMartBot' : '@SokuntheaFoodBot', connected: true,
        rules: Object.fromEntries(Object.keys(TG_RULES).map(k => [k, true])),
        links: [], codes: []
    };
    return Object.assign(def, posRead(OPS_KEYS.tg, {}) || {});
}
function saveOpsTgConfig(patch) { posWrite(OPS_KEYS.tg, Object.assign(opsTgConfig(), patch)); }
function opsTgLog() { return (posRead(OPS_KEYS.tgLog, []) || []).slice().sort((a, b) => b.at.localeCompare(a.at)); }
function opsTg(kind, text, to, ref) {
    const ruleKey = kind === 'owner' ? 'daily' : kind;
    if (TG_RULES[ruleKey] && opsTgConfig().rules[ruleKey] === false) return;
    const list = posRead(OPS_KEYS.tgLog, []) || [];
    list.push({ id: newId('TG'), at: opsNow(), kind, to: to || 'branch', text, branchId: ACTIVE_BRANCH_ID, ref: ref || '' });
    posWrite(OPS_KEYS.tgLog, list.slice(-150));
}

/* ===== ទិន្នន័យគំរូ (ម្តងក្នុងមួយហាង/សាខា ដែលមានទិន្នន័យគំរូ) ===== */
(function ensureOpsSeed() {
    if (!IS_DEMO_DATA) return;
    if (posRead(OPS_KEYS.seed, '') !== OPS_SEED_VERSION) {
        posWrite(OPS_KEYS.seed, OPS_SEED_VERSION);
        seedOpsBranch();
    }
    if (posRead(OPS_KEYS.shopSeed, '') !== OPS_SEED_VERSION && ACTIVE_BRANCH_ID === 'BR-01') {
        posWrite(OPS_KEYS.shopSeed, OPS_SEED_VERSION);
        seedOpsShop();
    }
    // ធ្វើឲ្យទាន់សម័យ (Phase 4 A)៖ តុបើកពីមុន ដែលម្ហូបមិនទាន់កាត់ពេលផ្ញើ → កាត់ឥឡូវម្តង (មិនកាត់ម្តងទៀតព្រោះ deducted)
    const tabs = opsTabs();
    let changed = false;
    tabs.filter(t => t.status === 'open' || t.status === 'billed').forEach(t => t.rounds.forEach(r => {
        const todo = r.items.filter(l => !l.cancelled && !l.deducted);
        if (!todo.length) return;
        todo.forEach(l => { l.deducted = true; });
        opsKitchenMoves(todo, 'kitchen', t.id, (opsTable(t.tableId) || {}).name || t.tableId, r.at);
        changed = true;
    }));
    if (changed) saveOpsTabs(tabs);
})();

function seedOpsBranch() {
    const resto = opsIsRestaurantShop();
    const type = opsBranchType();
    // ទិន្នន័យគំរូនៅសាខាទីមួយនៃអាជីវកម្មនីមួយៗ (ម៉ាត BR-01 · ភោជនីយដ្ឋាន BR-04)
    const here = (businessBranches(ACTIVE_BUSINESS_ID)[0] || {}).id === ACTIVE_BRANCH_ID;
    const R = sku => restoSku(ACTIVE_SHOP_ID, sku);
    const mk = (min, status, o) => Object.assign({ id: newId('ORD'), at: opsMinutesAgo(min), channel: 'telegram', fulfil: 'delivery', fee: DELIVERY_FEE, pay: 'cod', status, timeline: [{ at: opsMinutesAgo(min), status: 'pending', by: '', note: 'Telegram' }] }, o);
    const it = (sku, qty, note) => ({ sku: R(sku), qty, note: note || '', price: (getProduct(R(sku)) || {}).price || 0 });
    let orders = [];
    if (type === 'online' && here) {
        orders = [
            mk(5, 'pending', { no: 12, customer: { name: 'សុខ ស្រីល័ក្ខ', phone: '093 221 845', address: 'ផ្លូវ 155 ទួលទំពូង', pin: '11.5402, 104.9180' }, items: [it('8900102', 2), it('8890002', 1)] }),
            mk(18, 'accepted', { no: 11, pay: 'paid', payRef: 'ABA 9901223', customer: { name: 'ម៉េង ហួរ', phone: '017 554 302', address: 'បុរីប៉េងហួត ផ្ទះ C7', pin: '' }, items: [it('8890007', 1)] }),
            mk(45, 'out', { no: 10, customer: { name: 'ចាន់ ដាវី', phone: '012 660 913', address: 'ផ្សារទួលគោក', pin: '' }, items: [it('8900101', 1), it('8900103', 1)], riderId: 'RD-04' }),
            mk(160, 'delivered', { no: 8, customer: { name: 'វិច្ឆិកា', phone: '096 880 417', address: 'ផ្លូវ 2004', pin: '' }, items: [it('8890005', 1), it('8890009', 2)], riderId: 'RD-04', seeded: true })
        ];
    } else if (resto && here) {
        orders = [
            mk(4, 'pending', { no: 7, customer: { name: 'ស្រី នីតា', phone: '093 551 207', address: 'ផ្ទះ 23 ផ្លូវ 360 បឹងកេងកង', pin: '11.5512, 104.9285' }, items: [it('1402', 1), it('1004', 2, 'ស្ករ 50%')], pay: 'paid', payRef: 'ABA 8841207' }),
            mk(11, 'preparing', { no: 6, customer: { name: 'វណ្ណៈ', phone: '012 337 664', address: 'អគារ ស៊ីធី ជាន់ទី 5 ផ្លូវ 51', pin: '' }, items: [it('1401', 2), it('1403', 1, 'មិនហឹរ'), it('1001', 3)] }),
            mk(26, 'out', { no: 5, customer: { name: 'លោក ដារ៉ា', phone: '017 908 112', address: 'ផ្លូវ 63 ទួលស្វាយព្រៃ', pin: '11.5490, 104.9230' }, items: [it('1406', 1), it('1405', 2)], riderId: 'RD-01' }),
            mk(95, 'delivered', { no: 3, customer: { name: 'ម៉ារី', phone: '096 223 450', address: 'ផ្លូវ 294', pin: '' }, items: [it('1401', 1), it('1101', 1)], riderId: 'RD-01', seeded: true }),
            mk(130, 'picked', { no: 2, fulfil: 'pickup', fee: 0, pay: 'paid', payRef: 'ACLEDA 220934', customer: { name: 'សុភ័ក្រ', phone: '070 118 554', address: '', pin: '' }, items: [it('1004', 4)], seeded: true })
        ];
    } else if (type === 'mart' && ACTIVE_BRANCH_ID === 'BR-01') {
        orders = [
            mk(6, 'pending', { no: 9, customer: { name: 'ចាន់ ស្រីនាង', phone: '092 446 810', address: 'បុរីពិភពថ្មី ផ្ទះ B12 សែនសុខ', pin: '11.5880, 104.8800' }, items: [it('8850001', 24), it('8850005', 12)] }),
            mk(14, 'pending', { no: 8, channel: 'facebook', fulfil: 'pickup', fee: 0, pay: 'paid', payRef: 'ABA 7731025', customer: { name: 'ហេង ពិសី', phone: '011 873 220', address: '', pin: '' }, items: [it('8850004', 2), it('8860001', 3)] }),
            mk(40, 'accepted', { no: 7, channel: 'phone', customer: { name: 'ហាងកាហ្វេ ដើមឈើ', phone: '085 664 902', address: 'ផ្លូវ 155 ទួលទំពូង', pin: '' }, items: [it('8850002', 24), it('8850003', 6)] }),
            mk(70, 'out', { no: 6, customer: { name: 'សុខ ម៉េង', phone: '016 772 093', address: 'ខេត្តកំពង់ចាម · ដឹកតាមក្រុមហ៊ុន', pin: '' }, items: [it('8890004', 1), it('8880003', 2)], riderId: 'RD-03', fee: 2 }),
            mk(150, 'delivered', { no: 4, customer: { name: 'លី ម៉ូនីកា', phone: '097 400 118', address: 'ផ្លូវ 2004 ទឹកថ្លា', pin: '' }, items: [it('8850001', 12), it('8870002', 2)], riderId: 'RD-02', seeded: true }),
            mk(190, 'delivered', { no: 3, customer: { name: 'ពៅ ដាវីត', phone: '012 908 337', address: 'ផ្សារទួលគោក', pin: '' }, items: [it('8850006', 24)], riderId: 'RD-02', seeded: true })
        ];
    }
    orders.forEach(o => {
        if (o.status !== 'pending') o.timeline.push({ at: o.at, status: o.status, by: '', note: o.riderId ? opsRider(o.riderId).name : '' });
        if (o.seeded) o.saleId = 'គំរូ';
    });
    saveOpsOnline(orders);

    if (resto && here) {
        const by = 'CAS-16';
        const tabs = [
            { id: newId('TAB'), tableId: 'T2', guests: 4, openedAt: opsMinutesAgo(38), openedBy: by, status: 'open', rounds: [
                { at: opsMinutesAgo(36), by, items: [it('1402', 2), it('1401', 1, 'មិនហឹរ'), it('1001', 2)] },
                { at: opsMinutesAgo(9), by, items: [it('1404', 1), it('1301', 2)] }] },
            { id: newId('TAB'), tableId: 'T5', guests: 2, openedAt: opsMinutesAgo(55), openedBy: by, status: 'billed', billedAt: opsMinutesAgo(3), rounds: [
                { at: opsMinutesAgo(52), by, items: [it('1403', 2), it('1102', 2)] }] },
            { id: newId('TAB'), tableId: 'P1', guests: 8, openedAt: opsMinutesAgo(18), openedBy: by, status: 'open', rounds: [
                { at: opsMinutesAgo(16), by, items: [it('1406', 2), it('1402', 3), it('1405', 2), it('1302', 6)] }] },
            { id: newId('TAB'), tableId: 'T9', guests: 3, openedAt: opsMinutesAgo(4), openedBy: by, status: 'open', rounds: [
                { at: opsMinutesAgo(3), by, items: [it('1004', 2, 'ទឹកកកតិច'), it('1103', 1)] }] }
        ];
        // តុគំរូ៖ ម្ហូបចេញពីស្តុករួចពេលផ្ញើ (ដូចការផ្ញើពិត)
        tabs.forEach(t => t.rounds.forEach(r => { r.items.forEach(l => { l.deducted = true; }); opsKitchenMoves(r.items, 'kitchen', t.id, (opsTable(t.tableId) || {}).name || t.tableId, r.at); }));
        saveOpsTabs(tabs);
        const tickets = [];
        let no = 0;
        const tk = (src, station, at, items, status) => tickets.push({ id: newId('KT'), no: ++no, station, source: src, at, items, status, startedAt: status !== 'new' ? at : undefined });
        tk({ type: 'table', id: tabs[0].id, label: 'តុ 2' }, 'kitchen', tabs[0].rounds[0].at, [it('1402', 2), it('1401', 1, 'មិនហឹរ')], 'done');
        tk({ type: 'table', id: tabs[0].id, label: 'តុ 2' }, 'bar', tabs[0].rounds[0].at, [it('1001', 2)], 'done');
        tk({ type: 'table', id: tabs[1].id, label: 'តុ 5' }, 'kitchen', tabs[1].rounds[0].at, [it('1403', 2)], 'done');
        tk({ type: 'table', id: tabs[1].id, label: 'តុ 5' }, 'bar', tabs[1].rounds[0].at, [it('1102', 2)], 'done');
        tk({ type: 'online', id: orders[1].id, label: 'ដឹកជូន #006' }, 'kitchen', orders[1].at, [it('1401', 2), it('1403', 1, 'មិនហឹរ')], 'cooking');
        tk({ type: 'online', id: orders[1].id, label: 'ដឹកជូន #006' }, 'bar', orders[1].at, [it('1001', 3)], 'ready');
        tk({ type: 'table', id: tabs[2].id, label: 'បន្ទប់ 1' }, 'kitchen', tabs[2].rounds[0].at, [it('1406', 2), it('1402', 3), it('1405', 2)], 'cooking');
        tk({ type: 'table', id: tabs[0].id, label: 'តុ 2' }, 'kitchen', tabs[0].rounds[1].at, [it('1404', 1)], 'new');
        tk({ type: 'table', id: tabs[3].id, label: 'តុ 9' }, 'bar', tabs[3].rounds[0].at, [it('1004', 2, 'ទឹកកកតិច'), it('1103', 1)], 'new');
        saveOpsTickets(tickets.map(t => Object.assign(t, { items: t.items.map(l => ({ sku: l.sku, qty: l.qty, note: l.note })) })));

        // បិទស្តុកប្រចាំថ្ងៃ 6 ថ្ងៃមុន (ប្រវត្តិគំរូ)
        const rng = typeof rngFor === 'function' ? rngFor('ops-close') : Math.random;
        const closes = [];
        for (let d = 6; d >= 1; d--) {
            const lines = opsCloseItems().map(p => {
                const used = Math.round((p.seedMin || 100) * (0.25 + rng() * 0.2));
                const opening = Math.round((p.seedMin || 100) * (1.6 + rng()));
                const received = rng() < 0.3 ? Math.round((p.seedMin || 100) * 0.8) : 0;
                const waste = rng() < 0.25 ? Math.round(used * 0.03) : 0;
                const expected = opening + received - used - waste;
                const diff = rng() < 0.35 ? -Math.max(1, Math.round(used * (0.02 + rng() * 0.06))) : 0;
                return { sku: p.sku, opening, received, used, waste, other: 0, expected, counted: expected + diff, diff };
            });
            closes.push({ id: newId('DC'), date: addDaysIso(-d), at: opsDaysAgo(d, '21:40'), by: 'MGR-07', lines, seeded: true });
        }
        posWrite(OPS_KEYS.closes, closes);
    }

    const log = [];
    const push = (min, kind, to, text, ref) => log.push({ id: newId('TG'), at: opsMinutesAgo(min), kind, to, text, branchId: ACTIVE_BRANCH_ID, ref: ref || '' });
    orders.forEach(o => push(Math.max(1, opsMinutesSince(o.at)), 'order_new', 'branch', `🛎 ការកម្មង់ថ្មី ${opsOnlineNo(o)} · ${o.customer.name} · ${fmtUSD(opsOnlineTotal(o))} · ${o.pay === 'paid' ? 'បង់តាម KHQR រួច' : 'បង់ពេលដឹកដល់'}`, o.id));
    push(60 * 12, 'daily', 'owner', `📊 សង្ខេបម្សិលមិញ៖ លក់ ${resto ? '$412.50 · 138 វិក្កយបត្រ' : '$1,286.40 · 402 វិក្កយបត្រ'} · ប្រាក់ខុសក្នុងថត $0.00 · ការកម្មង់អនឡាញ ${resto ? 9 : 14}`);
    push(60 * 9, 'low_stock', 'manager', resto ? '📦 គ្រឿងផ្សំជិតអស់៖ សាច់គោ · ទឹកដោះគោស្រស់ · គុជ · ចុចដើម្បីបញ្ជាទិញ' : '📦 ទំនិញជិតអស់ 3 មុខ៖ ទឹកដោះគោ ដាច់ឡាក់ · នំសាំងវិច · កាសស្តាប់ · ចុចដើម្បីបញ្ជាទិញ');
    if (resto) push(60 * 13, 'close', 'owner', '🌙 បិទស្តុកម្សិលមិញ៖ រាប់ 23 មុខ · ខ្វះ 4 មុខ (សាច់គោ −120 ក្រាម) · មើលក្នុងរបាយការណ៍');
    posWrite(OPS_KEYS.tgLog, log);
}

function seedOpsShop() {
    if (!IS_DEMO_SHOP) return;
    const it = (sku, qty) => ({ sku, qty, price: getProduct(sku).price, name: getProduct(sku).name, unit: getProduct(sku).unit });
    const inv = (n, cust, daysAgo, terms, items, payments, status) => ({
        id: newId('INV'), no: `INV-${String(new Date().getFullYear()).slice(2)}${pad2(new Date().getMonth() + 1)}-${String(n).padStart(4, '0')}`, customerId: cust,
        branchId: 'BR-01', date: addDaysIso(-daysAgo), due: addDaysIso(-daysAgo + terms), items, note: '', status: status || 'confirmed',
        payments: payments || [], createdBy: 'MGR-01', confirmedBy: status === 'draft' ? '' : 'MGR-01', confirmedAt: opsDaysAgo(daysAgo, '09:30'), seeded: true
    });
    const pay = (daysAgo, amount, method, ref) => ({ id: newId('PAY'), at: opsDaysAgo(daysAgo, '15:10'), amount, method, ref: ref || '', by: 'MGR-01' });
    saveOpsInvoices([
        inv(1, 'CUS-01', 24, 15, [it('8850001', 96), it('8850005', 48), it('8850007', 24)], [pay(10, 50, 'bank', 'ABA 1180442')]),
        inv(2, 'CUS-02', 12, 30, [it('8880001', 40), it('8880002', 20), it('8850001', 48)], [pay(5, 40, 'cash')]),
        inv(3, 'CUS-03', 6, 7, [it('8850002', 48), it('8850006', 48)], [pay(1, 103.2, 'khqr', 'KHQR 55210')]),
        inv(4, 'CUS-04', 3, 30, [it('8850001', 240), it('8850010', 48)]),
        inv(5, 'CUS-01', 0, 15, [it('8850003', 12), it('8850009', 48)], [], 'draft')
    ]);
    {
        const SUP_NAMES = { 'SUP-01': 'ក្រុមហ៊ុន ភេសជ្ជៈកម្ពុជា', 'SUP-02': 'ក្រុមហ៊ុន ទឹកសុទ្ធ វីតាល់', 'SUP-03': 'ក្រុមហ៊ុន ចែកចាយអាហារសម្រន់ ភ្នំពេញ' };
        const sup = id => SUP_NAMES[id] || '';
        const costs = { '8850001': 0.28, '8850005': 0.42, '8850002': 0.8, '8860001': 0.9, '8870002': 1.6 };
        const bl = (id, sid, inv, daysAgo, terms, lines, payments) => ({ id, supplierId: sid, supplierName: sup(sid), poId: '', supplierInvoice: inv, date: addDaysIso(-daysAgo), due: addDaysIso(-daysAgo + terms), lines, payments: payments || [], status: 'open', seeded: true });
        posWrite(OPS_KEYS.bills, [
            bl('BILL-01', 'SUP-02', 'VT-55120', 20, 14, [{ sku: '8850001', qty: 480, cost: costs['8850001'] }], [{ id: newId('PAY'), at: opsDaysAgo(9, '10:00'), amount: 134.4, method: 'bank', ref: 'ABA 9921', by: 'ADM-01' }]),
            bl('BILL-02', 'SUP-01', 'KB-20871', 9, 7, [{ sku: '8850005', qty: 240, cost: costs['8850005'] }, { sku: '8850002', qty: 96, cost: costs['8850002'] }], [{ id: newId('PAY'), at: opsDaysAgo(4, '10:00'), amount: 100, method: 'bank', ref: 'ABA 9988', by: 'ADM-01' }]),
            bl('BILL-03', 'SUP-03', 'SN-3307', 2, 15, [{ sku: '8860001', qty: 60, cost: costs['8860001'] }])
        ]);
    }
}

/* ផ្លាកលេខម៉ឺនុយ */
function opsOnlineBadge() { return opsOnlinePendingCount(); }
function opsKitchenBadge() { return opsKitchenQueue().filter(t => t.status === 'new').length; }
function opsTablesBadge() { return opsTabs().filter(t => t.status === 'billed').length; }
function opsDeliveryBadge() { return opsCodPendingCount(); }
function opsCloseBadge() { return opsBranchCfg().stock === 'recipeDaily' && !opsTodayClosed() && new Date().getHours() >= 17 ? 1 : 0; }

/* ទំព័ររួម ops/* (ការកម្មង់អនឡាញ ដឹកជញ្ជូន)៖ សិទ្ធិពិនិត្យរួចក្នុង guardPage (data.js) · នៅទីនេះកំណត់តែរបារចំហៀងតាមតួនាទីអ្នកចូល */
(function opsSharedPage() {
    if (!/\/ops\//.test(location.pathname) || typeof SESSION === 'undefined' || !SESSION || !PAGE_ALLOWED) return;
    const role = roleOf(SESSION.userId);
    if (document.body) document.body.id = roleConfig(role).portal || 'posPortal';
    // ផ្ទុកទិន្នន័យសមស្របតាមតួនាទីសម្រាប់ផ្លាក និងការជូនដំណឹង · គ្មាន cost.view មិនផ្ទុក admin-data.js ទេ
    if (['manager', 'admin', 'sales', 'purchaser', 'finance', 'storekeeper'].includes(role) && typeof mgrAllSales !== 'function') {
        document.write('<script src="../../shared/scripts/manager-data.js"><' + '/script>');
    }
    if (can('cost.view') && typeof unconfirmedStockInCount !== 'function') {
        document.write('<script src="../../shared/scripts/admin-data.js"><' + '/script>');
    }
})();

/* សមាសភាគតូចៗ (ទំព័រអ្នកគិតលុយមិនផ្ទុក manager-data.js) */
function opsEmpty(icon, title, note, action) {
    return `<div class="py-14 px-6 text-center">
        <div class="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3"><i class="fas ${icon} text-2xl"></i></div>
        <h3 class="sm-card-title text-slate-700">${title}</h3>
        <p class="sm-card-sub text-slate-500 mt-1">${note || ''}</p>
        ${action || ''}
    </div>`;
}
function opsKpi(label, value, sub, tone, href) {
    if (!/rose|red|amber/.test(tone || '')) tone = '';
    const tag = href ? `a href="${href}"` : 'div';
    return `<${tag} class="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm min-w-0 ${href ? 'block group hover:border-slate-300 transition' : ''}">
        <span class="sm-kpi-label text-slate-500 flex items-center justify-between gap-2">${label}${href ? '<i class="fas fa-arrow-right text-[10px] text-slate-300 group-hover:text-slate-600 transition"></i>' : ''}</span>
        <h3 class="sm-kpi-value ${tone || 'text-slate-800'} mt-1 sm-figure">${value}</h3>
        <p class="sm-kpi-sub text-slate-500 mt-1">${sub || ''}</p>
    </${href ? 'a' : 'div'}>`;
}
function opsDots(mid) {
    return `<button onclick="toggleRowActionMenu(event, '${mid}')" type="button" aria-label="សកម្មភាព" class="w-9 h-9 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 inline-flex items-center justify-center"><i class="fas fa-ellipsis-vertical text-sm"></i></button>`;
}
function opsMenuItem(icon, label, act, danger) {
    return `<button type="button" onclick="closeAllFloatingDropdowns(); ${act}" class="sm-row-menu-item w-full flex items-center gap-3 px-3 py-2.5 rounded-lg ${danger ? 'text-rose-700 hover:bg-rose-50' : 'text-slate-700 hover:bg-slate-50'}"><i class="fas ${icon} w-4 text-center text-[13px] ${danger ? 'text-rose-400' : 'text-slate-400'}"></i>${label}</button>`;
}
function opsMenu(mid, items) {
    return `<div id="${mid}" class="hidden bg-white rounded-xl shadow-2xl border border-slate-200 p-1.5 text-left min-w-[230px]">${items.join('')}</div>`;
}
function opsTabsBar(tabs, active, fn) {
    return `<div class="flex flex-wrap gap-1.5">${tabs.map(t => `<button type="button" onclick="${fn}('${t.id}')" class="sm-badge h-9 px-3.5 rounded-xl border transition inline-flex items-center gap-2 ${active === t.id ? 'bg-blue-600 border-blue-600 text-white font-semibold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}">${t.label}${t.count ? `<span class="sm-figure ${active === t.id ? 'text-white/80' : t.warn ? 'text-amber-700 font-semibold' : 'text-slate-400'}">${t.count}</span>` : ''}</button>`).join('')}</div>`;
}
function opsPersonName(id) { return id ? ((typeof personName === 'function' && personName(id)) || id) : '—'; }

/* សិទ្ធិរបស់អ្នកចូលប្រើ៖ ឈ្មោះចាស់ → can() ក្នុង data.js · ប្រព័ន្ធពិតពិនិត្យនៅម៉ាស៊ីនមេ */
function opsMyRole() { return myRole(); }
function opsCan(perm, opts) { return can(perm, opts); }
function opsPermLabel(perm) { return permLabel(perm); }

/* បង់វិក្កយបត្រអ្នកផ្គត់ផ្គង់
   ម្ចាស់ក្រុមហ៊ុន (bill.pay) = គ្មានដែន · ហិរញ្ញវត្ថុ (supplier.pay) = ដល់ $500 ម្នាក់ឯង · លើសដែន → សំណើទៅម្ចាស់ក្រុមហ៊ុន «ការទិញ»
   មិនដែលបង់វិក្កយបត្រដែលខ្លួនកត់ ហើយអនុម័តខ្លួនឯង · ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេពិនិត្យដូចគ្នា */
function opsSupplierPayLimit() { return Number((typeof approvalRules === 'function' ? approvalRules() : {}).supplierPayUSD) || 500; }
function opsBillPayBlock(b, amount, personId) {
    const me = personId || currentActorId();
    if (!b || b.status === 'cancelled') return 'វិក្កយបត្រនេះបានលុបចោល';
    if (opsBillNeedsApproval(b)) return 'វិក្កយបត្រខុសពីការបញ្ជាទិញ · ត្រូវម្ចាស់ក្រុមហ៊ុនអនុម័តជាមុន';
    if (b.check && b.check.status === 'rejected') return 'វិក្កយបត្រត្រូវបានបដិសេធ · សុំវិក្កយបត្រកែ';
    if (canFor(me, 'bill.pay')) return '';
    if (!canFor(me, 'supplier.pay')) return 'គ្មានសិទ្ធិកត់ការទូទាត់អ្នកផ្គត់ផ្គង់';
    if (b.createdBy === me && b.check && b.check.by === me) return 'លោកអ្នកបានកត់ និងអនុម័តវិក្កយបត្រនេះ · មិនអាចបង់ដោយខ្លួនឯងបានទេ';
    return '';
}
function opsPayBill(id, amount, method, ref) {
    const list = posRead(OPS_KEYS.bills, []) || [];
    const b = list.find(x => x.id === id);
    const amt = Math.round(Number(amount) * 100) / 100;
    if (!(amt > 0) || opsBillPayBlock(b, amt)) return null;
    const me = currentActorId();
    if (!canFor(me, 'bill.pay') && amt > opsSupplierPayLimit() + 1e-9) {
        // លើសដែន → រង់ចាំម្ចាស់ក្រុមហ៊ុន · មិនទាន់កត់ការបង់
        const req = { id: newId('SPR'), at: opsNow(), amount: amt, method, ref: ref || '', by: me, status: 'pending' };
        b.payRequests = (b.payRequests || []).concat(req);
        posWrite(OPS_KEYS.bills, list);
        opsAudit('payment', `ស្នើទូទាត់ ${fmtUSD(amt)} ទៅ ${b.supplierName || ''} (លើសដែន ${fmtUSD(opsSupplierPayLimit())})`, { target: b.id });
        return { pending: true, request: req };
    }
    const pay = { id: newId('PAY'), at: opsNow(), amount: amt, method, ref: ref || '', by: me };
    b.payments = (b.payments || []).concat(pay);
    posWrite(OPS_KEYS.bills, list);
    opsAudit('payment', `ទូទាត់ ${fmtUSD(amt)} ទៅ ${b.supplierName || ''}`, { target: b.id });
    return pay;
}
function opsPendingSupplierPays() {
    return opsBills().flatMap(b => (b.payRequests || []).filter(r => r.status === 'pending').map(r => ({ bill: b, req: r })));
}
function opsDecideSupplierPay(billId, reqId, approve, note) {
    const list = posRead(OPS_KEYS.bills, []) || [];
    const b = list.find(x => x.id === billId);
    const r = b && (b.payRequests || []).find(x => x.id === reqId);
    if (!r || r.status !== 'pending') return { error: 'បានសម្រេចរួចហើយ' };
    const me = currentActorId();
    if (!isOwnerId(me)) return { error: 'ត្រូវការម្ចាស់ក្រុមហ៊ុន' };
    if (!pinProofFresh(me)) return { error: 'ត្រូវការបញ្ជាក់លេខសម្ងាត់ PIN' };
    if (!approve && !String(note || '').trim()) return { error: 'សូមបញ្ចូលមូលហេតុបដិសេធ' };
    if (approve && r.amount > opsBillBalance(b) + 0.005) return { error: `លើសចំនួនជំពាក់ ${fmtUSD(opsBillBalance(b))}` };
    Object.assign(r, { status: approve ? 'approved' : 'rejected', decidedBy: me, decidedAt: opsNow(), note: note || '' });
    if (approve) b.payments = (b.payments || []).concat({ id: newId('PAY'), at: opsNow(), amount: r.amount, method: r.method, ref: r.ref, by: r.by, approvedBy: me, requestId: r.id });
    posWrite(OPS_KEYS.bills, list);
    approvalAudit({ id: r.id, type: 'supplier_pay', ref: `${b.supplierName || ''} ${b.supplierInvoice || ''}`.trim(), amount: r.amount, reason: note || '', branchId: b.branchId || warehouseBranchId() },
        approve ? 'អនុម័តការទូទាត់អ្នកផ្គត់ផ្គង់' : 'បដិសេធការទូទាត់អ្នកផ្គត់ផ្គង់', me);
    return b;
}
/* លុបការទូទាត់អ្នកផ្គត់ផ្គង់ = ម្ចាស់ក្រុមហ៊ុនតែប៉ុណ្ណោះ (payment.void) · មូលហេតុ · សវនកម្ម */
function opsVoidBillPayment(billId, payId, reason) {
    const list = posRead(OPS_KEYS.bills, []) || [];
    const b = list.find(x => x.id === billId);
    const p = b && (b.payments || []).find(x => x.id === payId);
    if (!p || p.voided) return { error: 'រកមិនឃើញការទូទាត់' };
    if (!can('payment.void')) return { error: 'លុបការទូទាត់ = ម្ចាស់ក្រុមហ៊ុនតែប៉ុណ្ណោះ' };
    if (!String(reason || '').trim()) return { error: 'សូមបញ្ចូលមូលហេតុ' };
    Object.assign(p, { voided: true, voidReason: reason, voidedBy: currentActorId(), voidedAt: opsNow() });
    posWrite(OPS_KEYS.bills, list);
    opsAudit('payment', `លុបការទូទាត់ ${fmtUSD(p.amount)} ទៅ ${b.supplierName || ''} · ${reason}`, { target: b.id });
    approvalAudit({ id: p.id, type: 'payment_void', ref: `${b.supplierName || ''} ${b.supplierInvoice || ''}`.trim(), amount: p.amount, reason, branchId: b.branchId || warehouseBranchId() }, 'លុបការទូទាត់អ្នកផ្គត់ផ្គង់', currentActorId());
    return { payment: p };
}
function opsQty(p, n) { return `${Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })} ${(p && p.unit) || ''}`.trim(); }

/* អ្នកដឹកជញ្ជូនដែលអាចចាត់បាននៅសាខាជាក់លាក់ (តែអ្នកដឹកដែលស្ថិតក្នុងសាខានោះ ឬក្រុមហ៊ុនដឹកជញ្ជូនខាងក្រៅ) */
function opsRidersForBranch(branchId) {
    const bid = branchId || ACTIVE_BRANCH_ID;
    return OPS_RIDERS.filter(r => {
        if (r.type === 'courier') return true;
        const staff = (typeof SHOP_STAFF !== 'undefined' ? SHOP_STAFF : []).find(p => p.active !== false && p.riderId === r.id);
        if (!staff) return false;
        const bs = typeof branchesOf === 'function' ? branchesOf(staff) : [staff.branchId];
        return bs.includes(bid);
    });
}

/* បិទ/បើកមុខម្ហូប «អស់» (Sold Out) ពីអេក្រង់ផ្ទះបាយ ឬបារ · បិទការលក់នៅ POS និងតុ រហូតដល់បើកវិញ */
function opsOpenSoldOutModal(stationFilter, onChange) {
    const existing = document.getElementById('opsSoldOutModal');
    if (existing) existing.remove();
    const wrap = document.createElement('div');
    wrap.id = 'opsSoldOutModal';
    wrap.className = 'fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4';
    wrap.onclick = e => { if (e.target === wrap) wrap.remove(); };
    const st = stationFilter || '';
    const renderList = () => {
        const q = (wrap.querySelector('#soSearch') ? wrap.querySelector('#soSearch').value : '').trim().toLowerCase();
        const items = sellableProducts().filter(p => (!st || (p.station || 'kitchen') === st) && (!q || p.name.toLowerCase().includes(q) || String(p.sku).includes(q)));
        const outCount = items.filter(p => p.soldOut).length;
        const countEl = wrap.querySelector('#soCount');
        if (countEl) countEl.textContent = outCount ? `កំពុងបិទ «អស់» ${outCount} មុខ` : 'មុខម្ហូបទាំងអស់កំពុងមាន';
        const listEl = wrap.querySelector('#soList');
        if (!listEl) return;
        listEl.innerHTML = items.map(p => `<div class="px-4 py-3 flex items-center justify-between gap-3 border-b border-slate-100 last:border-0">
            <div class="min-w-0 flex items-center gap-3">${productThumb(p, 'w-9 h-9')}<div class="min-w-0"><p class="sm-td font-medium text-slate-800 truncate">${escapeText(p.name)}</p><p class="sm-td-sub text-slate-500">${p.station === 'bar' ? 'បារភេសជ្ជៈ' : 'ផ្ទះបាយ'} · ${fmtUSD(p.price)}</p></div></div>
            <button type="button" data-so-sku="${escapeText(p.sku)}" class="sm-badge h-9 px-3.5 rounded-xl border font-semibold whitespace-nowrap transition ${p.soldOut ? 'bg-rose-600 border-rose-600 text-white hover:bg-rose-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}">
                <i class="fas ${p.soldOut ? 'fa-ban' : 'fa-check'} mr-1.5 text-xs"></i>${p.soldOut ? 'អស់ · បើកវិញ' : 'មាន · បិទអស់'}
            </button>
        </div>`).join('') || '<p class="p-6 text-center sm-td-sub text-slate-400">រកមិនឃើញមុខម្ហូប</p>';
        listEl.querySelectorAll('[data-so-sku]').forEach(btn => {
            btn.onclick = () => {
                const sku = btn.getAttribute('data-so-sku');
                const cur = getProduct(sku);
                if (!cur) return;
                const next = !cur.soldOut;
                updateBranchItem(ACTIVE_BRANCH_ID, sku, { soldOut: next ? true : null });
                showToast(next ? `បានសម្គាល់ «${cur.name}» ថាអស់ · បិទនៅផ្ទាំងគិតលុយ` : `បានបើក «${cur.name}» លក់វិញ`, next ? 'warning' : 'success');
                renderList();
                if (typeof onChange === 'function') onChange();
            };
        });
    };
    wrap.innerHTML = `<div class="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
            <div><h3 class="sm-card-title text-slate-900">គ្រប់គ្រងមុខម្ហូបអស់</h3><p id="soCount" class="sm-card-sub text-slate-500"></p></div>
            <button type="button" id="soClose" class="w-9 h-9 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 flex items-center justify-center" aria-label="បិទ"><i class="fas fa-xmark"></i></button>
        </div>
        <div class="px-4 py-3 border-b border-slate-100"><input id="soSearch" type="search" placeholder="ស្វែងរកមុខម្ហូប ឬភេសជ្ជៈ…" class="f-input w-full h-11 px-3.5 rounded-xl border border-slate-200 text-[15px]"></div>
        <div id="soList" class="flex-1 overflow-y-auto"></div>
    </div>`;
    document.body.appendChild(wrap);
    wrap.querySelector('#soClose').onclick = () => wrap.remove();
    wrap.querySelector('#soSearch').oninput = renderList;
    renderList();
}
