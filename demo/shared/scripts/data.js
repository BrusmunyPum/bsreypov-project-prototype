/* ឫសគម្រោង យកពីទីតាំង data.js ផ្ទាល់ — ដំណើរការទោះទំព័រភ្លេចដាក់ data-role-root */
const DATA_SCRIPT_ROOT = (() => {
    const s = document.currentScript && document.currentScript.src;
    return s ? s.replace(/\/shared\/scripts\/data\.js(\?.*)?$/, '') : '';
})();

/* ច្រកគិតលុយលក់រាយ (POS) — ឃ្លាំងទិន្នន័យរួមសម្រាប់តួនាទីទាំងពីរ

   ⚠️ គោលការណ៍សុវត្ថិភាព
   • ឯកសារនេះផ្ទុកតែវេនដែលកំពុងដំណើរការលើម៉ាស៊ីននេះ (ទិន្នន័យរស់ក្នុង localStorage)។
     ប្រវត្តិវេនមុនៗ និងបញ្ជរផ្សេង មាននៅក្នុង manager-data.js ដែលផ្ទុកតែលើទំព័រអ្នកគ្រប់គ្រងប៉ុណ្ណោះ
     ដូច្នេះទំព័រអ្នកគិតលុយមិនដែលទទួលបានទិន្នន័យវេនផ្សេងឡើយ (ឯកសាររចនាលេខ 02 ផ្នែក 7.1)។
   • គ្មានថ្លៃដើមទិញនៅទីនេះទេ — ទាំងអ្នកគិតលុយ និងអ្នកគ្រប់គ្រងមិនមានសិទ្ធិមើល។
   • ពេលវេលាទាំងអស់គណនាធៀបនឹងម៉ោងពិត មិនប្រើកាលបរិច្ឆេទថេរឡើយ (បញ្ជីពិនិត្យលេខ 06 ផ្នែក ឃ)។ */

const BMS_TODAY = new Date();

const MONTHS_KH = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];

/* ===== ទ្រង់ទ្រាយ ===== */

function pad2(n) {
    return String(n).padStart(2, '0');
}

function isoLocal(d) {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function isDateObj(d) {
    return d instanceof Date || (d != null && typeof d === 'object' && typeof d.getTime === 'function' && typeof d.getFullYear === 'function');
}

function isoDate(d) {
    if (!d) return '';
    if (typeof d === 'string') return d.slice(0, 10);
    if (isDateObj(d)) {
        if (isNaN(d.getTime())) return '';
        return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    }
    return '';
}

function toIsoDateStr(d) {
    if (!d) return '';
    if (isDateObj(d)) {
        if (isNaN(d.getTime())) return '';
        return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    }
    if (typeof d === 'string') {
        if (/^\d{4}-\d{2}-\d{2}/.test(d)) return d.slice(0, 10);
        const parsed = new Date(d);
        if (!isNaN(parsed.getTime())) {
            return `${parsed.getFullYear()}-${pad2(parsed.getMonth() + 1)}-${pad2(parsed.getDate())}`;
        }
        return d;
    }
    return '';
}

function fmtUSD(amount) {
    return '$' + Number(amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtKHR(amount) {
    return Number(Math.round(amount || 0)).toLocaleString('en-US') + ' ៛';
}

/* លេខមានសញ្ញា — ប្រើសម្រាប់ភាពខុសគ្នា */
function fmtSigned(n, fmt, eps) {
    if (Math.abs(n) <= (eps || 0.005)) return fmt(0);
    return (n > 0 ? '+' : '−') + fmt(Math.abs(n));
}

function fmtKhDate(iso) {
    const d = new Date(iso);
    return `${d.getDate()} ${MONTHS_KH[d.getMonth()]} ${d.getFullYear()}`;
}

/* DD/MM/YYYY (ឯកសារស្តង់ដារលេខ 05 ផ្នែក 6) */
function fmtDate(iso) {
    if (!iso) return '—';
    if (isDateObj(iso)) {
        if (isNaN(iso.getTime())) return '—';
        return `${pad2(iso.getDate())}/${pad2(iso.getMonth() + 1)}/${iso.getFullYear()}`;
    }
    const str = String(iso);
    if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
        const parts = str.slice(0, 10).split('-');
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
}

function fmtTime(iso) {
    const d = new Date(iso);
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function fmtDuration(ms) {
    const total = Math.max(Math.floor(ms / 60000), 0);
    const h = Math.floor(total / 60);
    const m = total % 60;
    return h ? `${h} ម៉ោង ${m} នាទី` : `${m} នាទី`;
}

function escapeText(t) {
    return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* ===== ការផ្ទុក =====
   ទិន្នន័យដែលតួនាទីទាំងពីរត្រូវឃើញ ស្ថិតក្នុង localStorage (sessionStorage មួយផ្ទាំងមួយ
   ដូច្នេះផ្ទាំងអ្នកគ្រប់គ្រងមិនដែលឃើញការលក់ — ផែនការកែលម្អ C8)។
   មានតែកន្ត្រកបច្ចុប្បន្ន និងការទូទាត់ KHQR ដែលកំពុងរង់ចាំទេ ដែលនៅក្នុង sessionStorage។ */

const POS_KEYS = {
    seed: 'pos_seed_v3',
    settings: 'pos_settings',
    shifts: 'pos_shifts',
    sales: 'pos_shift_sales',
    held: 'pos_held_sales',
    approvals: 'pos_approvals',
    movements: 'pos_cash_movements',
    events: 'pos_events',
    lock: 'pos_terminal_lock',
    cart: 'pos_cart',
    pending: 'pos_pending_khqr'
};

/* ===== ទិន្នន័យដាច់ដោយឡែកតាមហាង =====
   ហាងនីមួយៗមានការលក់ វេន ទំនិញ ស្តុក ការកំណត់ និងកំណត់ហេតុរបស់ខ្លួន (គ្រាប់ចុច pos_xxx@SHOP-NN)។
   ហាងគំរូ SHOP-01 ប្រើគ្រាប់ចុចដើម (pos_xxx) ដូច្នេះទិន្នន័យគំរូនៅដដែល · ហាងផ្សេងចាប់ផ្តើមទទេ (គ្មានទិន្នន័យគំរូ)។
   ទិន្នន័យរួមទូទាំងប្រព័ន្ធ (មិនបែងចែក)៖ គណនីមនុស្ស ពាក្យសម្ងាត់ លេខកូដ PIN វគ្គចូលប្រើ ឧបករណ៍ ហាង និងច្រកអ្នកគ្រប់គ្រងប្រព័ន្ធ។
   ហាងដែលកំពុងប្រើ = វគ្គចូលប្រើ → ឧបករណ៍បញ្ជរ → SHOP-01 (អានផ្ទាល់ ព្រោះ posRead ខ្លួនឯងត្រូវការវា)
   ប្រព័ន្ធពិត៖ ជួរ tenant_id លើគ្រប់តារាង */
const ACTIVE_SHOP_ID = (() => {
    try {
        const s = JSON.parse(localStorage.getItem('pos_session') || 'null');
        if (s && s.shopId) return s.shopId;
        const id = JSON.parse(localStorage.getItem('pos_device') || 'null');
        const dev = (JSON.parse(localStorage.getItem('pos_devices') || '[]') || []).find(d => d.id === id);
        return dev ? dev.shopId : 'SHOP-01';
    } catch (e) {
        return 'SHOP-01';
    }
})();
const IS_DEMO_SHOP = ACTIVE_SHOP_ID === 'SHOP-01';

/* សាខា៖ ក្រុមហ៊ុនមួយមានសាខាច្រើន (BR-01 = សាខាដំបូង)។ ទំនិញក្រុមហ៊ុន ការកំណត់ បុគ្គលិក និងកំណត់ហេតុម្ចាស់ក្រុមហ៊ុនរួមគ្នាទូទាំងក្រុមហ៊ុន · តម្លៃ ស្តុក វេន ការលក់ និងសាច់ប្រាក់ដាច់តាមសាខា
   វេន ការលក់ បញ្ជរ ស្តុក ចលនាសាច់ប្រាក់ និងសំណើ ដាច់តាមសាខា (គ្រាប់ចុច pos_xxx@SHOP-NN#BR-NN · សាខាដំបូងគ្មាន #)
   សាខាដែលកំពុងប្រើ = វគ្គចូលប្រើ → ឧបករណ៍បញ្ជរ → BR-01 */
const ACTIVE_BRANCH_ID = (() => {
    try {
        // សង្ខេបសាខា (iframe លាក់នៅផ្ទាំងម្ចាស់ក្រុមហ៊ុន)៖ អានសាខាផ្សេងដោយមិនប្តូរវគ្គចូលប្រើ
        const q = new URLSearchParams(location.search).get('summaryBranch');
        if (q && /\/admin\/branches\/branch-summary\.html$/.test(location.pathname)) return q;
        // Telegram Mini App៖ តំណបូតនាំសាខាមកជាមួយ (?branch=BR-05) · ភ្ញៀវមិនមានវគ្គចូលប្រើ
        const tb = new URLSearchParams(location.search).get('branch');
        if (tb && /\/telegram\/order\/order\.html$/.test(location.pathname)) return tb;
        const s = JSON.parse(localStorage.getItem('pos_session') || 'null');
        // ម្ចាស់ក្រុមហ៊ុន (មានទិដ្ឋភាពច្រើនសាខា)៖ មើល អនុម័ត ឬបង្កើតការបញ្ចុះតម្លៃនៅសាខាណាមួយ (?branch=BR-02) ដោយមិនប្តូរវិសាលភាព
        if (tb && s && s.viewScope && /\/manager\/discounts\/(view|create)-discount\.html$/.test(location.pathname)) return tb;
        if (s && s.branchId && String(s.branchId).toUpperCase() !== 'ALL') {
            const path = location.pathname;
            const search = new URLSearchParams(location.search);
            const isDailyVar = /\/admin\/reports\/daily-variance\.html$/.test(path) && (!s.viewScope || s.viewScope.level !== 'branch');
            const isRecipePage = /\/admin\/products\/edit-recipe\.html$/.test(path)
                || (/\/admin\/products\/products\.html$/.test(path) && search.get('cat') === 'recipe');
            if ((isDailyVar || isRecipePage) && ACTIVE_SHOP_ID === 'SHOP-01') {
                const brs = JSON.parse(localStorage.getItem('pos_branches') || 'null') || [];
                const bzs = JSON.parse(localStorage.getItem('pos_businesses') || 'null') || [];
                const hasRec = bid => {
                    const b = brs.find(x => x.id === bid);
                    const z = b ? bzs.find(x => x.id === b.businessId) : null;
                    if (b && b.features && b.features.recipe !== undefined) return !!b.features.recipe;
                    if (z) return z.features && z.features.recipe !== undefined ? !!z.features.recipe : (z.type === 'restaurant' || z.type === 'cafe');
                    return bid === 'BR-04';
                };
                if (!hasRec(s.branchId)) {
                    const alt = brs.map(x => x.id).concat(['BR-04']).find(hasRec);
                    if (alt) return alt;
                }
            }
            return s.branchId;
        }
        const id = JSON.parse(localStorage.getItem('pos_device') || 'null');
        const dev = (JSON.parse(localStorage.getItem('pos_devices') || '[]') || []).find(d => d.id === id);
        return dev && dev.shopId === ACTIVE_SHOP_ID && dev.branchId ? dev.branchId : 'BR-01';
    } catch (e) {
        return 'BR-01';
    }
})();
/* ទិន្នន័យគំរូ (ប្រវត្តិ 14 ថ្ងៃ វេនបើក ការលក់)៖ សាខាទាំងបីនៃ DIGITECHKH និងហាងកាហ្វេ
   តម្លៃ = ទំហំការលក់ និងស្តុកធៀបនឹងសាខាកណ្តាល · ហាង ឬសាខាផ្សេងទៀតចាប់ផ្តើមទទេ */
const DEMO_SCOPES = {
    'SHOP-01|BR-01': 0.62, 'SHOP-01|BR-02': 0.45, 'SHOP-01|BR-03': 0.34,
    'SHOP-01|BR-04': 0.35, 'SHOP-01|BR-06': 1, 'SHOP-01|BR-07': 0.52,
    'SHOP-01|BR-08': 0.38, 'SHOP-01|BR-09': 0.40, 'SHOP-01|BR-10': 0.36,
    'SHOP-01|BR-11': 0.32
};
const DEMO_SCALE = DEMO_SCOPES[`${ACTIVE_SHOP_ID}|${ACTIVE_BRANCH_ID}`] || 0;
const IS_DEMO_DATA = DEMO_SCALE > 0;
// គ្រាប់ពូជចៃដន្យដាច់តាមសាខា (សាខាកណ្តាលរក្សាប្រវត្តិដដែល)
const DEMO_SALT = ACTIVE_SHOP_ID === 'SHOP-01' && ACTIVE_BRANCH_ID === 'BR-01' ? '' : `|${ACTIVE_SHOP_ID}|${ACTIVE_BRANCH_ID}`;
const BRANCH_KEYS = ['pos_shifts', 'pos_shift_sales', 'pos_held_sales', 'pos_approvals', 'pos_cash_movements', 'pos_events',
    'pos_terminal_lock', 'pos_roster', 'pos_stock_opening', 'pos_stock_moves', 'pos_stock_counts', 'pos_stock_costs',
    'pos_overlay', 'pos_seed_v3', 'pos_mgr_seed_v2', 'pos_cfd', 'pos_new_shift_notice', 'pos_purchase_orders', 'pos_markdowns'];
const GLOBAL_KEYS = ['pos_session', 'pos_devices', 'pos_device', 'pos_bms_login_v1', 'pos_login_guard', 'pos_last_login', 'pos_last_shop', 'pos_last_branch', 'pos_recent_branches',
    'pos_staff', 'pos_pins', 'pos_passwords', 'pos_shop_profile', 'pos_shop_setup', 'pos_shops', 'pos_schema_version'];

function storeKey(key, branchId, shopId) {
    if (!key.startsWith('pos_') || GLOBAL_KEYS.includes(key)) return key;
    const shop = shopId || ACTIVE_SHOP_ID;
    const rawB = branchId && String(branchId).toUpperCase() !== 'ALL' ? branchId : ACTIVE_BRANCH_ID;
    const b = rawB && String(rawB).toUpperCase() !== 'ALL' ? rawB : 'BR-01';
    return key + (shop === 'SHOP-01' ? '' : `@${shop}`) + (BRANCH_KEYS.includes(key) && b !== 'BR-01' ? `#${b}` : '');
}

/* អានទិន្នន័យសាខាផ្សេង (ផ្ទាំងម្ចាស់ក្រុមហ៊ុនប្រៀបធៀបសាខា) ឬហាងផ្សេង (ច្រកអ្នកគ្រប់គ្រងប្រព័ន្ធ រាប់ការប្រើប្រាស់) */
function posReadAt(key, fallback, branchId, shopId) {
    try {
        const raw = localStorage.getItem(storeKey(key, branchId, shopId));
        return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
        return fallback;
    }
}

/* សរសេរទិន្នន័យទៅសាខាជាក់លាក់ (តែសាខាពិតប៉ុណ្ណោះ · មិនដែលសរសេរទៅ ALL) */
function posWriteAt(key, value, branchId, shopId) {
    if (!branchId || String(branchId).toUpperCase() === 'ALL') return;
    try {
        localStorage.setItem(storeKey(key, branchId, shopId), JSON.stringify(value));
    } catch (e) {
        // ការផ្ទុកត្រូវបានបិទ
    }
}

function posRead(key, fallback) {
    try {
        const raw = localStorage.getItem(storeKey(key));
        return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
        return fallback;
    }
}

function posWrite(key, value) {
    try {
        localStorage.setItem(storeKey(key), JSON.stringify(value));
    } catch (e) {
        // ការផ្ទុកត្រូវបានបិទ — ទិន្នន័យនៅរស់ត្រឹមទំព័របច្ចុប្បន្ន
    }
}

function sessRead(key, fallback) {
    try {
        const raw = sessionStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
        return fallback;
    }
}

function sessWrite(key, value) {
    try {
        sessionStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
        // មិនអាចរក្សាទុក
    }
}

function sessRemove(key) {
    try {
        sessionStorage.removeItem(key);
    } catch (e) {
        // មិនអាចសម្អាត
    }
}

function newId(prefix) {
    return `${prefix}-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
}

function upsertById(key, record) {
    const list = posRead(key, []);
    const i = list.findIndex(x => x.id === record.id);
    if (i >= 0) list[i] = record; else list.push(record);
    posWrite(key, list);
    return record;
}

function patchById(key, id, patch) {
    const list = posRead(key, []);
    const i = list.findIndex(x => x.id === id);
    if (i < 0) return null;
    list[i] = Object.assign({}, list[i], patch);
    posWrite(key, list);
    return list[i];
}

/* ផ្ទាំងរុករកផ្សេង (ឧ. អ្នកគ្រប់គ្រងអនុម័តសំណើ) កែទិន្នន័យ → ជូនដំណឹងទៅ portal.js
   ដើម្បីធ្វើបច្ចុប្បន្នភាពផ្លាកលេខ និងទំព័រ ដោយមិនចាំបាច់ផ្ទុកឡើងវិញ (បញ្ជីពិនិត្យលេខ 06 ផ្នែក ឆ) */
window.addEventListener('storage', e => {
    if (e.key && !e.key.startsWith('pos_')) return;
    window.dispatchEvent(new CustomEvent('bms-store-changed', { detail: { key: e.key } }));
});

/* ===== ហាង មនុស្ស និងបញ្ជរ ===== */

/* ព័ត៌មានក្រុមហ៊ុន (ហាងគំរូសម្រាប់បង្ហាញ) — ហាងពិតកែតែនៅទីនេះ (ឈ្មោះ សាខា ឡូហ្គោ)
   nameKh បង្ហាញលើអេក្រង់ វិក្កយបត្រ និងរបាយការណ៍ · name (អក្សរឡាតាំង) សម្រាប់ KHQR តាមស្តង់ដារធនាគារ
   Rv-Tech Consultant & Solution = ក្រុមអ្នកអភិវឌ្ឍប្រព័ន្ធ មិនមែនក្រុមហ៊ុនអតិថិជនទេ (បង្ហាញតែជា «អភិវឌ្ឍដោយ») */
const MERCHANT = {
    nameKh: 'SP GROUP BUSINESS',
    name: 'SP GROUP BUSINESS',
    logo: 'shared/assets/spg-logo-mark.png',   // SP GROUP BUSINESS (ក្រុមហ៊ុនមេ) · សញ្ញាបេះដូង (កាត់ពី spg-logo.PNG) · ឡូហ្គោពេញ = spg-logo-512.png
    branch: 'សាខា FENNA (ហ្វេនណា)',
    tin: 'K001-901234567',
    phone: '098 263 330',   // លេខលើវិក្កយបត្រ និងស្ទីគ័រដឹកជញ្ជូនរបស់អតិថិជន
    account: 'spgroup@aclb',
    city: 'PHNOM PENH'
};

/* ===== ហាងច្រើនក្នុងប្រព័ន្ធតែមួយ (លក់ឱ្យហាងច្រើន) =====
   ប្រព័ន្ធពិត៖ pos_control រក្សាមនុស្ស (គណនីមួយក្នុងម្នាក់ · អ៊ីមែល និងលេខទូរស័ព្ទមិនជាន់គ្នាទូទាំងប្រព័ន្ធ)
   ដែលនីមួយៗជារបស់ហាងតែមួយ។ ម្ចាស់មានទីតាំងច្រើន = សាខាក្នុងហាងតែមួយ មិនមែនហាងទីពីរ។
   គំរូនេះមានទិន្នន័យតែមួយឈុត៖ ហាងទីពីរប្រើវេន ការលក់ និងស្តុកដូចហាងទីមួយ (ខុសតែឈ្មោះ និងសាខា)
   MERCHANT ប្តូរទៅជាហាងដែលកំពុងប្រើ (មើល CURRENT_SHOP_ID ខាងក្រោម) */
const SHOPS = [
    Object.assign({ id: 'SHOP-01' }, MERCHANT)
    // v3៖ ក្រុមហ៊ុនគំរូតែមួយ (DIGITECHKH) · ភោជនីយដ្ឋានជាអាជីវកម្មក្នុង DIGITECHKH មិនមែនក្រុមហ៊ុនទីពីរ · កូដហាងច្រើននៅតែដំណើរការ
];

function shopById(id) {
    return SHOPS.find(s => s.id === id) || null;
}

/* ឡូហ្គោក្រុមហ៊ុន៖ រូបដែលម្ចាស់ក្រុមហ៊ុនផ្ទុកឡើង (data:… ក្នុង pos_shop_profile) · ឯកសារក្នុង shared/assets (ហាងគំរូ)
   · បើគ្មាន → អក្សរកាត់ពីឈ្មោះ KHQR លើផ្ទៃបៃតង ដូច្នេះហាងនីមួយៗមានរូបសម្គាល់ខ្លួនឯងជានិច្ច
   root = ផ្លូវទៅ src/ (data-role-root) */
function shopLogoSrc(shop, root) {
    shop = shop || {};
    if (shop.logo && shop.logo.startsWith('data:')) return shop.logo;
    if (shop.logo) return `${root || (document.body && document.body.dataset.roleRoot) || '.'}/${shop.logo}`;
    const latin = /[A-Za-z]/.test(shop.name || '');
    const words = String((latin && shop.name) || shop.nameKh || shop.name || '?').trim().split(/\s+/);
    // ឈ្មោះខ្មែរ៖ ពាក្យដំបូងច្រើនតែជាប្រភេទហាង (ហាង ឱសថស្ថាន កាហ្វេ) · យកអក្សរដំបូងនៃពាក្យចុងក្រោយ (ឈ្មោះក្រុមហ៊ុនពិត)
    const letters = !latin ? words[words.length - 1][0] : (words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)).toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#047857"/><text x="32" y="${latin ? 41 : 43}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="${latin ? 24 : 32}" font-weight="700" fill="#fff">${letters.replace(/[<&>]/g, '')}</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

/* អានឡូហ្គោដែលម្ចាស់ក្រុមហ៊ុនជ្រើស → រូបការ៉េ 160px (រក្សាសមាមាត្រ ផ្ទៃថ្លា) ជា data URL តូច
   ប្រព័ន្ធពិត៖ ផ្ញើទៅសេវាឯកសារ (file service) ហើយរក្សាតែតំណ */
function readLogoFile(file) {
    return new Promise((resolve, reject) => {
        if (!file || !/^image\/(png|jpe?g|webp|svg\+xml)$/.test(file.type)) return reject('សូមជ្រើសឯកសាររូបភាព');
        if (file.size > 3 * 1024 * 1024) return reject('រូបភាពធំពេក · សូមជ្រើសរូបតូចជាង 3 មេកាបៃ');
        const reader = new FileReader();
        reader.onerror = () => reject('អានរូបភាពមិនបាន');
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject('អានរូបភាពមិនបាន');
            img.onload = () => {
                const S = 160, c = document.createElement('canvas');
                c.width = S; c.height = S;
                const k = Math.min(S / img.width, S / img.height);
                const w = img.width * k, h = img.height * k;
                c.getContext('2d').drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
                resolve(c.toDataURL('image/png'));
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

/* ព័ត៌មានក្រុមហ៊ុនដែលម្ចាស់ក្រុមហ៊ុនបញ្ចូលនៅការរៀបចំក្រុមហ៊ុន (pos_shop_profile) ឈ្នះលើតម្លៃគំរូ */
(function applyShopProfiles() {
    const prof = posRead('pos_shop_profile', {}) || {};
    SHOPS.forEach(sh => Object.assign(sh, prof[sh.id] || {}));
})();

function saveShopProfile(shopId, patch) {
    const all = posRead('pos_shop_profile', {}) || {};
    all[shopId] = Object.assign({}, all[shopId] || {}, patch);
    posWrite('pos_shop_profile', all);
}

/* ===== ការរៀបចំក្រុមហ៊ុនលើកដំបូង (admin/setup/setup.html) =====
   ម្ចាស់ក្រុមហ៊ុននៃហាងថ្មីចូលលើកដំបូង → ជំនួយការរៀបចំ 3 ជំហាន (ហាង · ទទួលប្រាក់ · បញ្ជរ និងវេន)
   ទំព័រម្ចាស់ក្រុមហ៊ុនផ្សេងទៀតបញ្ជូនមកទីនេះ រហូតដល់រួចរាល់ ឬជ្រើស «ធ្វើពេលក្រោយ» (ចងចាំក្នុងផ្ទាំងកម្មវិធីរុករកនេះ)
   ហាងគំរូ SHOP-01 រៀបចំរួចហើយ · ក្រុមហ៊ុនថ្មីចាប់ផ្តើមពីអ្នកជំនួយរៀបចំ */
const SETUP_SEED = { 'SHOP-01': { done: true } };

function shopSetup(shopId) {
    return (posRead('pos_shop_setup', {}) || {})[shopId] || SETUP_SEED[shopId] || { done: false };
}

function saveShopSetup(shopId, patch) {
    const all = posRead('pos_shop_setup', {}) || {};
    all[shopId] = Object.assign({}, shopSetup(shopId), patch);
    posWrite('pos_shop_setup', all);
}

/* ===== ចាប់ផ្តើមប្រើ (ម្ចាស់ក្រុមហ៊ុន) =====
   ជំហានដែលហាងថ្មី ឬសាខាថ្មីត្រូវធ្វើមុនលក់បាន · ពិនិត្យដោយស្វ័យប្រវត្តិ (មិនមែនធីកដោយដៃ)
   href ទាក់ទងពីទំព័រក្នុង admin/* · លាក់បានក្រោយរួចរាល់ទាំងអស់ */
function startChecklist() {
    const dev = deviceList().some(d => d.shopId === ACTIVE_SHOP_ID && (d.branchId || 'BR-01') === ACTIVE_BRANCH_ID);
    return [
        { done: shopSetup(ACTIVE_SHOP_ID).done, icon: 'fa-store', title: 'ព័ត៌មានក្រុមហ៊ុន', note: 'ឈ្មោះ ឡូហ្គោ គណនី KHQR និងម៉ោងបើក', href: '../setup/setup.html', action: 'រៀបចំក្រុមហ៊ុន' },
        { done: PRODUCTS.length > 0, icon: 'fa-tags', title: 'បន្ថែមទំនិញ', note: 'ទំនិញបញ្ចូលម្តងសម្រាប់ក្រុមហ៊ុន · តម្លៃកំណត់តាមអាជីវកម្ម និងសាខា', href: '../products/create-product.html', action: 'បន្ថែមទំនិញ' },
        { done: stockTracked(), icon: 'fa-boxes-stacked', title: 'ទទួលស្តុក', note: `ចំនួនទំនិញក្នុង${shopBranches().length > 1 ? ` ${branchName(ACTIVE_BRANCH_ID)}` : 'ក្រុមហ៊ុន'}`, href: '../../manager/stock/create-stock-in.html', action: 'ទទួលស្តុក' },
    ].concat(typeof featureOn === 'function' && !featureOn('till') ? [
        // សាខាគ្មានបញ្ជរ (ឃ្លាំងកណ្តាល)៖ គ្មានអ្នកគិតលុយ កុំព្យូទ័របញ្ជរ ឬការលក់ · ជំហានជាបុគ្គលិកឃ្លាំង និងការផ្ទេរដំបូង
        { done: BRANCH_STAFF.some(p => p.active && p.role !== 'admin'), icon: 'fa-user-plus', title: 'បន្ថែមបុគ្គលិកឃ្លាំង', note: 'អ្នកគ្រប់គ្រងឃ្លាំង (អនុម័តសំណើ) និងបុគ្គលិក (រៀបចំ និងផ្ញើ)', href: '../staff/staff.html', action: 'បន្ថែមបុគ្គលិក' },
        { done: (posRead(TRANSFERS_KEY, []) || []).some(t => t.from === ACTIVE_BRANCH_ID), icon: 'fa-truck-fast', title: 'ផ្ញើស្តុកលើកដំបូង', note: 'អនុម័តសំណើស្តុកពីសាខា ឬផ្ញើទៅសាខាដោយគ្មានសំណើ', href: '../../manager/warehouse/requests.html', action: 'មើលសំណើស្តុក' }
    ] : [
        { done: CASHIERS.length > 0, icon: 'fa-user-plus', title: 'បន្ថែមអ្នកគិតលុយ', note: 'ម្នាក់មានលេខកូដ PIN ផ្ទាល់ខ្លួន', href: '../staff/staff.html', action: 'បន្ថែមបុគ្គលិក' },
        { done: dev, icon: 'fa-cash-register', title: 'ចុះឈ្មោះកុំព្យូទ័របញ្ជរ', note: 'ធ្វើលើកុំព្យូទ័រនៅបញ្ជរ · អ្នកគិតលុយចូលដោយ PIN', href: '../settings/settings.html?s=devices', action: 'ចុះឈ្មោះបញ្ជរ' },
        { done: liveSales().length > 0, icon: 'fa-receipt', title: 'លក់លើកដំបូង', note: 'អ្នកគិតលុយចូលដោយ PIN លើបញ្ជរ បើកវេន ហើយលក់', href: '', action: '' }
    ]);
}

function checklistHidden() {
    return !!(posRead('pos_checklist_hidden', {}) || {})[ACTIVE_BRANCH_ID];
}

function hideChecklist() {
    const m = posRead('pos_checklist_hidden', {}) || {};
    m[ACTIVE_BRANCH_ID] = true;
    posWrite('pos_checklist_hidden', m);
}

function setupLater() {
    try { return sessionStorage.getItem('pos_setup_later') === '1'; } catch (e) { return false; }
}

/* ថ្ងៃខែ៖ បន្ថែមថ្ងៃ (YYYY-MM-DD) · ចំនួនថ្ងៃរហូតដល់កាលបរិច្ឆេទ */
function addDaysIso(n, from) {
    const d = from ? new Date(from + 'T12:00') : new Date();
    d.setDate(d.getDate() + n);
    return isoDate(d);
}

function daysUntil(dateStr) {
    return Math.round((new Date(dateStr + 'T12:00') - new Date(isoDate(new Date()) + 'T12:00')) / 86400000);
}

/* បុគ្គលិក៖ តួនាទី 3 — ម្ចាស់ក្រុមហ៊ុន (admin) · អ្នកគ្រប់គ្រង (manager) · អ្នកគិតលុយ (cashier)
   លេខសម្ងាត់សម្រាប់គំរូសាកល្បងប៉ុណ្ណោះ — ប្រព័ន្ធពិតរក្សាទុកជាសញ្ញាកូដនៅម៉ាស៊ីនមេ។
   ម្ចាស់ក្រុមហ៊ុនបន្ថែមបុគ្គលិក ប្តូរតួនាទី ឬផ្អាកគណនីនៅទំព័រ «បុគ្គលិក» (រក្សាក្នុង pos_staff)។
   គណនីដែលផ្អាកមិនអាចចូលប្រើបាន ប៉ុន្តែឈ្មោះនៅតែបង្ហាញក្នុងប្រវត្តិ (personById រកឃើញជានិច្ច)។ */
/* គណនីចូលប្រើ៖ អ៊ីមែល ឬលេខទូរស័ព្ទ + ពាក្យសម្ងាត់ (ទំព័រចូលប្រើ) · pin = លេខកូដ 6 ខ្ទង់សម្រាប់អនុម័ត និងដោះសោផ្ទាំងគិតលុយ */
const STAFF_SEED = [
    { id: 'CAS-01', name: 'ចន្ទ មករា', initials: 'ចម', pin: '111111', phone: '012 345 678', email: 'makara@digitechkh.com', password: '111111', role: 'cashier' },
    { id: 'CAS-02', name: 'សុខ ដារ៉ា', initials: 'សដ', pin: '111111', phone: '098 765 432', email: 'dara@digitechkh.com', password: '111111', role: 'cashier' },
    { id: 'CAS-03', name: 'លី សុភា', initials: 'លស', pin: '111111', phone: '015 888 999', email: 'sophea@digitechkh.com', password: '111111', role: 'cashier' },
    { id: 'CAS-04', name: 'ពេជ្រ សុវណ្ណារី', initials: 'ពស', pin: '111111', phone: '016 727 340', email: 'sovannary@digitechkh.com', password: '111111', role: 'cashier' },
    { id: 'CAS-05', name: 'គឹម វិសាល', initials: 'គវ', pin: '111111', phone: '070 515 662', email: 'visal@digitechkh.com', password: '111111', role: 'cashier' },
    { id: 'CAS-06', name: 'ឈឹម រតនា', initials: 'ឈរ', pin: '111111', phone: '096 330 184', email: 'ratana@digitechkh.com', password: '111111', role: 'cashier' },
    { id: 'MGR-01', name: 'សុខ វណ្ណា', initials: 'សវ', pin: '111111', phone: '077 222 333', email: 'vanna@digitechkh.com', password: '111111', role: 'manager' },
    { id: 'MGR-02', name: 'ម៉ៅ ស្រីនាង', initials: 'មស', pin: '111111', phone: '089 444 555', email: 'sreynang@digitechkh.com', password: '111111', role: 'manager' },
    { id: 'MGR-03', name: 'នួន សុខលី', initials: 'នស', pin: '111111', phone: '011 606 275', email: 'sokly@digitechkh.com', password: '111111', role: 'manager' },
    { id: 'ADM-01', name: 'ហេង ចាន់ថា', initials: 'ហច', pin: '111111', phone: '012 999 000', email: 'chantha@digitechkh.com', password: '111111', role: 'admin' },
    { id: 'SLS-01', name: 'លឹម ស្រីមុំ', initials: 'លស', pin: '111111', phone: '012 710 225', email: 'sales@digitechkh.com', password: '111111', role: 'sales', branchIds: ['BR-01', 'BR-02', 'BR-09', 'BR-10', 'BR-11', 'BR-03'] },
    // ម្ចាស់ក្រុមហ៊ុនទីពីរ · ម្ចាស់ម្នាក់ = ហាងមួយ · ទីតាំងច្រើន = សាខា
    // DIGITECHKH សាខាទួលគោក (BR-02) និងសាខាសែនសុខ (BR-03)
    { id: 'MGR-04', name: 'ហ៊ុន សុផល', initials: 'ហស', pin: '111111', phone: '012 470 118', email: 'sophal@digitechkh.com', password: '111111', role: 'manager', branchId: 'BR-02' },
    { id: 'CAS-07', name: 'ស៊ាង ស្រីល័ក្ខ', initials: 'សស', pin: '111111', phone: '093 210 447', email: 'sreyleak@digitechkh.com', password: '111111', role: 'cashier', branchId: 'BR-02' },
    { id: 'CAS-08', name: 'ម៉ី ច័ន្ទរ៉ា', initials: 'មច', pin: '111111', phone: '097 556 120', email: 'chanra@digitechkh.com', password: '111111', role: 'cashier', branchId: 'BR-02' },
    { id: 'CAS-09', name: 'ឡុង សុខា', initials: 'ឡស', pin: '111111', phone: '010 338 905', email: 'sokha@digitechkh.com', password: '111111', role: 'cashier', branchId: 'BR-02' },
    { id: 'CAS-10', name: 'ទូច បញ្ញា', initials: 'ទប', pin: '111111', phone: '086 702 331', email: 'panha@digitechkh.com', password: '111111', role: 'cashier', branchId: 'BR-02' },
    { id: 'MGR-05', name: 'កែវ ចិន្តា', initials: 'កច', pin: '111111', phone: '017 845 209', email: 'chenda@digitechkh.com', password: '111111', role: 'manager', branchId: 'BR-03' },
    { id: 'CAS-11', name: 'ផល ស្រីនិច', initials: 'ផស', pin: '111111', phone: '088 913 274', email: 'sreynich@digitechkh.com', password: '111111', role: 'cashier', branchId: 'BR-03' },
    { id: 'CAS-12', name: 'រស់ វិចិត្រ', initials: 'រវ', pin: '111111', phone: '069 420 583', email: 'vichet@digitechkh.com', password: '111111', role: 'cashier', branchId: 'BR-03' },
    // អាជីវកម្មថ្មីរបស់ DIGITECHKH (ដំណាក់កាលទី 2)៖ ភោជនីយដ្ឋាន BR-04 · ឃ្លាំងកណ្តាល BR-06
    // v3៖ គណនីគំរូមានតែតួនាទីដែលប្រើពិត · តួនាទីគំរូ (អ្នកបញ្ជាទិញ ហិរញ្ញវត្ថុ អ្នកគ្រប់គ្រងតំបន់ អ្នករត់តុ អ្នកដឹកជញ្ជូន) នៅតែមាន ម្ចាស់បន្ថែមបុគ្គលិកពេលត្រូវការ
    { id: 'MGR-07', name: 'ទេព សុជាតា', initials: 'ទស', pin: '111111', phone: '012 515 707', email: 'resto.manager@digitechkh.com', password: '111111', role: 'manager', branchId: 'BR-04' },
    { id: 'CAS-16', name: 'យឹម សុខណា', initials: 'យស', pin: '111111', phone: '093 515 716', email: 'resto.cashier1@digitechkh.com', password: '111111', role: 'cashier', branchId: 'BR-04' },
    { id: 'CAS-17', name: 'ខៀវ ពិសី', initials: 'ខព', pin: '111111', phone: '093 515 717', email: 'resto.cashier2@digitechkh.com', password: '111111', role: 'cashier', branchId: 'BR-04' },
    { id: 'KIT-02', name: 'មាស វុទ្ធី', initials: 'មវ', pin: '111111', phone: '016 515 702', email: 'resto.kitchen@digitechkh.com', password: '111111', role: 'kitchen', branchId: 'BR-04' },
    { id: 'MGR-09', name: 'ជា វិរៈ', initials: 'ជវ', pin: '111111', phone: '012 535 909', email: 'wh.manager@digitechkh.com', password: '111111', roleId: 'warehouse_manager', branchId: 'BR-06' },
    { id: 'STK-01', name: 'ប៊ុន សារ៉េត', initials: 'បស', pin: '111111', phone: '017 535 901', email: 'wh.store@digitechkh.com', password: '111111', roleId: 'warehouse_staff', branchId: 'BR-06' },
    // v9៖ អ្នកបញ្ជាទិញ ហិរញ្ញវត្ថុ អ្នកដឹកជញ្ជូន (អ្នកលក់ SLS-01 ខាងលើ) · អ្នកដឹកជញ្ជូនប្រើបានពេលម្ចាស់បើកមុខងារ «delivery» (ឥឡូវ «ពេលក្រោយ»)
    { id: 'PUR-01', name: 'គង់ ប៊ុនធឿន', initials: 'គប', pin: '111111', phone: '017 620 334', email: 'purchaser@digitechkh.com', password: '111111', roleId: 'purchaser' },
    { id: 'FIN-01', name: 'សុខ សុវណ្ណា', initials: 'សស', pin: '111111', phone: '011 830 445', email: 'finance@digitechkh.com', password: '111111', roleId: 'finance' },
    { id: 'DEL-01', name: 'ស៊ុន វិបុល', initials: 'សវ', pin: '111111', phone: '012 640 118', email: 'vibol@digitechkh.com', password: '111111', roleId: 'rider', branchId: 'BR-01', branches: ['BR-01', 'BR-04'], riderId: 'RD-01' },
    { id: 'DEL-02', name: 'កែវ សំណាង', initials: 'កស', pin: '111111', phone: '096 771 205', email: 'samnang@digitechkh.com', password: '111111', roleId: 'rider', branchId: 'BR-01', riderId: 'RD-02' },
    // គ្លីនិក SP Clinic (BR-07 · SP-VS) និង មណ្ឌលការពារសុខភាព SP Prevention (BR-08 · SP-PVT)
    { id: 'MGR-08', name: 'វេជ្ជ. សុខ ចាន់នី', initials: 'សច', pin: '111111', phone: '012 889 701', email: 'clinic.manager@digitechkh.com', password: '111111', role: 'manager', branchId: 'BR-07' },
    { id: 'CAS-18', name: 'ហេង ស្រីពេជ្រ', initials: 'ហស', pin: '111111', phone: '093 889 702', email: 'clinic.cashier@digitechkh.com', password: '111111', role: 'cashier', branchId: 'BR-07' },
    { id: 'CAS-19', name: 'លី ម៉ូនីកា', initials: 'លម', pin: '111111', phone: '096 889 703', email: 'prev.cashier@digitechkh.com', password: '111111', role: 'cashier', branchId: 'BR-08' },
    // សាខាម៉ាកក្រោមចំណុះក្រុមហ៊ុនមេ SP GROUP BUSINESS (NUTRA GLOW · THURA · VETRA)
    { id: 'MGR-10', name: 'ឈុន សុខហៀង', initials: 'ឈស', pin: '111111', phone: '012 889 710', email: 'sokheang@digitechkh.com', password: '111111', role: 'manager', branchId: 'BR-09' },
    { id: 'CAS-13', name: 'សុខ មុន្នី', initials: 'សម', pin: '111111', phone: '093 889 713', email: 'mony@digitechkh.com', password: '111111', role: 'cashier', branchId: 'BR-09' },
    { id: 'MGR-11', name: 'ប្រាក់ សម្ផស្ស', initials: 'បស', pin: '111111', phone: '012 889 711', email: 'samphors@digitechkh.com', password: '111111', role: 'manager', branchId: 'BR-10' },
    { id: 'CAS-14', name: 'ចាន់ ណាវី', initials: 'ចណ', pin: '111111', phone: '093 889 714', email: 'navy@digitechkh.com', password: '111111', role: 'cashier', branchId: 'BR-10' },
    { id: 'MGR-12', name: 'សេង សាន់នី', initials: 'សស', pin: '111111', phone: '012 889 712', email: 'sunny@digitechkh.com', password: '111111', role: 'manager', branchId: 'BR-11' },
    { id: 'CAS-15', name: 'កែវ សុភី', initials: 'កស', pin: '111111', phone: '093 889 715', email: 'sophy@digitechkh.com', password: '111111', role: 'cashier', branchId: 'BR-11' },
];
const STAFF_KEY = 'pos_staff';

function staffStore() {
    return posRead(STAFF_KEY, { added: [], changes: {} });
}

/* ហាងរបស់មនុស្សម្នាក់៖ គណនីមួយ = ហាងមួយ (p.shopId · គំរូ = SHOP-01) · ហាងមានទីតាំងច្រើន = សាខា មិនមែនហាងទីពីរ */
function personShopIds(p) {
    return [p.shopId || 'SHOP-01'];
}

/* បញ្ជីមនុស្សទាំងអស់ក្នុងប្រព័ន្ធ (ចូលប្រើ · លេខទូរស័ព្ទ និងអ៊ីមែលមិនជាន់គ្នា) */
function loadAllPeople() {
    const st = staffStore();
    const cache = {};
    return STAFF_SEED.concat(st.added || []).map(p => {
        const x = Object.assign({ active: true }, p, (st.changes || {})[p.id] || {});
        // បុគ្គលិកដែលបន្ថែមមុនពេលប្តូរទៅ 6 ខ្ទង់៖ បន្ថែមខ្ទង់ពីរដំបូងនៅខាងចុង (4821 → 482148)
        if (x.pin && !/^\d{6}$/.test(x.pin)) x.pin = (x.pin + x.pin).slice(0, 6);
        // តួនាទី៖ roleId (ថ្មី) ឬ role ចាស់ → roleId · p.role = ប្រភេទតួនាទី (admin manager cashier …) សម្រាប់រូបរាង និងបៀវត្សរ៍
        // តួនាទីដែលរកមិនឃើញ → role '' (គ្មានសិទ្ធិ · មិនធ្លាក់ទៅជាអ្នកគិតលុយ)
        x.roleId = x.roleId || LEGACY_ROLE_IDS[x.role] || '';
        const shop = x.shopId || 'SHOP-01';
        const list = cache[shop] || (cache[shop] = rolesOf(shop));
        const r = list.find(y => y.id === x.roleId);
        x.role = r ? normalizeRole(r.base) : '';
        return x;
    });
}

/* បុគ្គលិករបស់ហាងដែលកំពុងប្រើ (ទំព័របុគ្គលិក ប្រាក់បៀវត្សរ៍ កាលវិភាគ) */
function loadStaff() {
    return loadAllPeople().filter(p => personShopIds(p).includes(ACTIVE_SHOP_ID));
}

/* ===== សាខា (pos_branches ក្នុងហាង) =====
   { id, name, address, phone, registers } · registers = ចំនួនបញ្ជរនៃសាខា
   លេខបញ្ជររត់ជាប់គ្នាទូទាំងហាង (សាខាទី 1 POS-01..03 · សាខាទី 2 POS-04..) ដូច្នេះលេខវិក្កយបត្រមិនជាន់គ្នារវាងសាខា
   មុនពេលម្ចាស់ក្រុមហ៊ុនបន្ថែមសាខា មានតែសាខាដំបូងដែលយកពីព័ត៌មានក្រុមហ៊ុន */
const BRANCHES_KEY = 'pos_branches';

function shopBranches(shopId) {
    const shop = shopId || ACTIVE_SHOP_ID;
    const list = shop === ACTIVE_SHOP_ID ? posRead(BRANCHES_KEY, null) : posReadAt(BRANCHES_KEY, null, 'BR-01', shop);
    if (list && list.length) return list;
    const sh = shopById(shop) || {};
    // សាខាម៉ាកទាំង 8 ក្រោមចំណុះក្រុមហ៊ុនមេ SP GROUP BUSINESS (+ ឃ្លាំងកណ្តាល)
    if (shop === 'SHOP-01') {
        const legacyNames = ['ហាង SP GROUP BUSINESS កណ្តាល', 'ហាង SP GROUP BUSINESS កណ្តាល (OBM/OCM)'];
        const br01Name = (sh.branch && !legacyNames.includes(sh.branch)) ? sh.branch : 'សាខា FENNA (ហ្វេនណា)';
        return [
            { id: 'BR-01', brandId: 'fenna', sortOrder: 1, name: br01Name, address: 'ផ្លូវបេតុង ផ្ទះលេខ C42-C43 សង្កាត់ស្រះចក ខណ្ឌដូនពេញ រាជធានីភ្នំពេញ', phone: sh.phone || '098 263 330', registers: 3 },
            { id: 'BR-02', brandId: 'lumiglow', sortOrder: 2, name: 'សាខា LUMIGLOW (លូមីក្លូ)', address: 'ផ្លូវ 516 សង្កាត់បឹងកក់ 1 ខណ្ឌទួលគោក រាជធានីភ្នំពេញ', phone: '023 999 777', registers: 2, shiftCodes: ['A', 'B'] },
            { id: 'BR-03', brandId: 'h4_shop', sortOrder: 6, name: 'H4 Shop និងសុខភាព សែនសុខ', address: 'ផ្លូវ 1986 សង្កាត់ភ្នំពេញថ្មី ខណ្ឌសែនសុខ រាជធានីភ្នំពេញ', phone: '023 999 666', registers: 1, shiftCodes: ['A', 'B'], businessId: 'BIZ-MART' }
        ].map(b => Object.assign({ businessId: 'BIZ-MART' }, b)).concat(EXTRA_BRANCH_SEED.map(b => Object.assign({}, b)));
    }
    return [{ id: 'BR-01', name: sh.branch || 'សាខាទី 1', address: '', phone: sh.phone || '', businessId: shopBusinesses(shop)[0].id,
        registers: shop === 'SHOP-01' ? 3 : Math.max(1, shopSetup(shop).registers || 1) }];
}

function saveBranches(list) {
    posWrite(BRANCHES_KEY, list);
}

function branchById(id) {
    return shopBranches().find(b => b.id === id) || null;
}

function branchName(id) {
    return (branchById(id || 'BR-01') || {}).name || '—';
}

function currentBranch() {
    return branchById(ACTIVE_BRANCH_ID) || shopBranches()[0];
}

/* បញ្ជរដែលធ្លាប់ប្រើក្នុងហាង (ដើម្បីកុំឱ្យលេខបញ្ជរសាខាថ្មីជាន់លេខចាស់) · សាខាគ្មានបញ្ជរ (till: false) = គ្មាន */
function branchRegisters(branchId) {
    const list = shopBranches();
    let offset = 0;
    for (const b of list) {
        const n = b.till === false ? 0 : Math.max(1, Number(b.registers) || 1);
        if (b.id === branchId) return Array.from({ length: n }, (_, i) => `POS-${String(offset + i + 1).padStart(2, '0')}`);
        offset += n;
    }
    return ['POS-01'];
}

/* ===== ក្រុមហ៊ុន → អាជីវកម្ម → សាខា → ទីតាំង (ដំណាក់កាលទី 2) =====
   ហាង (SHOP-NN) = ក្រុមហ៊ុន៖ ម្ចាស់មួយ បុគ្គលិកមួយឈុត ទំនិញក្រុមហ៊ុនមួយបញ្ជី អ្នកផ្គត់ផ្គង់មួយបញ្ជី
   អាជីវកម្ម = ម៉ាត · ភោជនីយដ្ឋាន · អនឡាញ · ឃ្លាំង (កាតាឡុក តម្លៃ ប្រភេទ និងមុខងារផ្ទាល់ខ្លួន) · ដឹកជញ្ជូនជាមុខងារ មិនមែនប្រភេទ
   សាខា = ទីតាំងមួយនៃអាជីវកម្មមួយ (មាន ឬគ្មានបញ្ជរ) · ទីតាំងក្នុងសាខា (ធ្នើរ ផ្ទះបាយ បារ) មានតែរចនាសម្ព័ន្ធ · ស្តុកនៅតែរាប់តាមសាខា
   ហាងតូច (ក្រុមហ៊ុនថ្មី) = ក្រុមហ៊ុនមួយ អាជីវកម្មមួយ
   ប្រព័ន្ធពិត៖ តារាង companies · businesses · branches · locations (tenant_id លើគ្រប់តារាង) */
const BUSINESSES_KEY = 'pos_businesses';
const BUSINESS_SEED = {
    'SHOP-01': [
        { id: 'BIZ-MART', name: 'SP GROUP BUSINESS · ផលិតផលសុខភាព និងសម្រស់', type: 'mart', delivery: true },
        { id: 'BIZ-CLINIC', name: 'គ្លីនិក SP Clinic និង SP Prevention', type: 'clinic', delivery: true },
        { id: 'BIZ-REST', name: 'H4 ម្ហូបអាហារ និងកាហ្វេ', type: 'restaurant', delivery: true },
        { id: 'BIZ-WH', name: 'ឃ្លាំងកណ្តាល SP GROUP BUSINESS', type: 'warehouse', delivery: false }
    ]
};
/* សាខាបន្ថែមរបស់អាជីវកម្ម SP Group (គ្លីនិក · H4 ភោជនីយដ្ឋាន · ឃ្លាំងកណ្តាល) */
const EXTRA_BRANCH_SEED = [
    { id: 'BR-04', brandId: 'h4_rest', sortOrder: 1, name: 'H4 ភោជនីយដ្ឋាន បឹងកេងកង', address: 'ផ្លូវ 57 សង្កាត់បឹងកេងកង 1 ខណ្ឌបឹងកេងកង រាជធានីភ្នំពេញ', phone: '023 999 555', registers: 2, shiftCodes: ['A', 'B'], businessId: 'BIZ-REST',
        locations: [{ id: 'kitchen', name: 'ផ្ទះបាយ' }, { id: 'bar', name: 'បារភេសជ្ជៈ' }, { id: 'dry', name: 'បន្ទប់ស្តុកស្ងួត' }] },
    { id: 'BR-06', brandId: 'spg', sortOrder: 1, name: 'ឃ្លាំងកណ្តាល ចោមចៅ', address: 'ផ្លូវជាតិលេខ 4 សង្កាត់ចោមចៅ ខណ្ឌពោធិ៍សែនជ័យ រាជធានីភ្នំពេញ', phone: '023 999 333', registers: 0, till: false, businessId: 'BIZ-WH',
        locations: [{ id: 'main', name: 'បន្ទប់ស្តុកស្ងួត' }, { id: 'cold', name: 'បន្ទប់ត្រជាក់' }] },
    { id: 'BR-07', brandId: 'sp_clinic', sortOrder: 1, name: 'គ្លីនិក SP Clinic (SP-VS)', address: 'មហាវិថីសហព័ន្ធរុស្ស៊ី រាជធានីភ្នំពេញ', phone: '070 567 719', registers: 1, shiftCodes: ['A', 'B'], businessId: 'BIZ-CLINIC',
        locations: [{ id: 'dispensary', name: 'បន្ទប់ឱសថស្ថាន និងផ្តល់ថ្នាំ' }, { id: 'store', name: 'បន្ទប់ស្តុកគ្លីនិក' }] },
    { id: 'BR-08', brandId: 'sp_clinic', sortOrder: 2, name: 'មណ្ឌលការពារសុខភាព SP Prevention (SP-PVT)', address: 'សង្កាត់ទួលគោក រាជធានីភ្នំពេញ', phone: '086 882 920', registers: 1, shiftCodes: ['A', 'B'], businessId: 'BIZ-CLINIC',
        locations: [{ id: 'dispensary', name: 'ផ្នែកប្រឹក្សា និងឱសថ' }, { id: 'store', name: 'បន្ទប់ស្តុក' }] },
    { id: 'BR-09', brandId: 'nutraglow', sortOrder: 3, name: 'សាខា NUTRA GLOW (នូត្រាក្លូ)', address: 'មហាវិថីព្រះមុនីវង្ស សង្កាត់បឹងរាំង ខណ្ឌដូនពេញ រាជធានីភ្នំពេញ', phone: '089 551 467', registers: 1, shiftCodes: ['A', 'B'], businessId: 'BIZ-MART' },
    { id: 'BR-10', brandId: 'thura', sortOrder: 4, name: 'សាខា THURA (ធូរ៉ា)', address: 'ផ្លូវ 271 សង្កាត់ទំនប់ទឹក ខណ្ឌបឹងកេងកង រាជធានីភ្នំពេញ', phone: '023 999 810', registers: 1, shiftCodes: ['A', 'B'], businessId: 'BIZ-MART' },
    { id: 'BR-11', brandId: 'vetra', sortOrder: 5, name: 'សាខា VETRA (វេត្រា)', address: 'ផ្លូវ 310 សង្កាត់បឹងកេងកង 2 ខណ្ឌបឹងកេងកង រាជធានីភ្នំពេញ', phone: '023 999 811', registers: 1, shiftCodes: ['A', 'B'], businessId: 'BIZ-MART' }
];

function shopBusinesses(shopId) {
    const shop = shopId || ACTIVE_SHOP_ID;
    const list = shop === ACTIVE_SHOP_ID ? posRead(BUSINESSES_KEY, null) : posReadAt(BUSINESSES_KEY, null, 'BR-01', shop);
    if (list && list.length) return list;
    return BUSINESS_SEED[shop] || [{ id: 'BIZ-01', name: (shopById(shop) || {}).nameKh || 'អាជីវកម្ម', type: 'mart', delivery: false }];
}
function saveBusinesses(list) { posWrite(BUSINESSES_KEY, list); }
function businessById(id, shopId) { return shopBusinesses(shopId).find(b => b.id === id) || null; }
/* សាខាគ្មាន businessId (ទិន្នន័យចាស់ ឬហាងតូច) = អាជីវកម្មទីមួយ */
function branchBusinessId(branch, shopId) {
    const list = shopBusinesses(shopId);
    return branch && branch.businessId && list.some(b => b.id === branch.businessId) ? branch.businessId : list[0].id;
}
function businessOf(branchId, shopId) {
    const b = shopBranches(shopId).find(x => x.id === (branchId || ACTIVE_BRANCH_ID));
    return businessById(branchBusinessId(b, shopId), shopId) || shopBusinesses(shopId)[0];
}
function businessBranches(bizId, shopId) {
    return shopBranches(shopId)
        .filter(b => branchBusinessId(b, shopId) === bizId)
        .sort((a, b) => (a.sortOrder || 999) - (b.sortOrder || 999));
}
function businessName(id) { return (businessById(id) || {}).name || '—'; }
function branchHasTill(branchOrId) {
    const b = typeof branchOrId === 'string' ? shopBranches().find(x => x.id === branchOrId) : branchOrId;
    return !(b && b.till === false);
}
function siteCountText(list) {
    const arr = Array.isArray(list) ? list : shopBranches();
    const wh = arr.filter(b => b && (typeof branchTypeOf === 'function' ? branchTypeOf(b.id) === 'warehouse' : b.till === false)).length;
    const br = arr.length - wh;
    return [br ? `${br} សាខា` : '', wh ? `${wh} ឃ្លាំង` : ''].filter(Boolean).join(' · ') || '0 សាខា';
}

/* ===== តួនាទី និងសិទ្ធិ — ប្រភពតែមួយ (ដំណាក់កាលទី 1) =====
   សិទ្ធិតូចៗ (PERMISSIONS) → តួនាទី (roles(): id · name · perms · scope · limits · home · multiApp · base)
   បុគ្គលិករក្សា roleId (និង branchIds ពេលវិសាលភាព = សាខាដែលបានចាត់)។ ការបើកទំព័រ ប៊ូតុង ម៉ឺនុយ និងផ្ទាំងកម្មវិធី
   ពិនិត្យតាម can(perm, { branchId }) តែមួយ។ ROLE_REGISTRY នៅសល់ត្រឹមព័ត៌មានរូបរាង (រូបតំណាង ច្រក ផ្ទាំងដើមលំនាំដើម)
   តាម «ប្រភេទ» (base) នៃតួនាទីគំរូ។
   ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេពិនិត្យសិទ្ធិ វិសាលភាពសាខា និងដែនកំណត់គ្រប់សំណើ API — ការលាក់ប៊ូតុងនៅទីនេះមិនមែនជាសុវត្ថិភាពទេ */
const PERMISSIONS = [
    { group: 'លក់នៅបញ្ជរ', items: [['sale.sell', 'លក់ និងទទួលប្រាក់នៅបញ្ជរ'], ['sale.request', 'ស្នើលុបចោល ឬប្រគល់ទំនិញវិញ'], ['sale.approve', 'អនុម័តសំណើ (លុបចោល ប្រគល់ប្រាក់ កែស្តុក)'], ['sale.negativeStock', 'លក់ពេលស្តុកបង្ហាញ 0'], ['discount.manage', 'ស្នើការបញ្ចុះតម្លៃទំនិញ (ម្ចាស់ក្រុមហ៊ុនអនុម័ត)'], ['shift.review', 'ពិនិត្យ និងបិទវេនអ្នកគិតលុយ'], ['review.mark', 'ពិនិត្យការងារអ្នកគ្រប់គ្រងនៅបញ្ជរ (ម្ចាស់ក្រុមហ៊ុន)'], ['cash.manage', 'ចលនាសាច់ប្រាក់ និងទូដែក']] },
    { group: 'តុ និងផ្ទះបាយ', items: [['table.serve', 'បើកតុ និងបញ្ជូនម្ហូប'], ['table.cancel', 'លុបម្ហូបដែលបានបញ្ជូនទៅផ្ទះបាយ'], ['kitchen.view', 'មើលអេក្រង់ផ្ទះបាយ'], ['kitchen.waste', 'កត់ត្រាម្ហូប និងគ្រឿងផ្សំខូច']] },
    { group: 'អនឡាញ និងដឹកជញ្ជូន', items: [['online.view', 'មើលការកម្មង់ពីផេក ទូរស័ព្ទ និងអ្នកផ្តល់ប្រឹក្សា (OBM/OCM/OSM)'], ['online.accept', 'បញ្ចូល និងទទួលការកម្មង់ OBM/OCM/OSM'], ['delivery.create', 'បង្កើតការដឹកជូនភ្ញៀវ (ពីបញ្ជរ ឬអ្នកលក់)'], ['delivery.assign', 'ចាត់អ្នកដឹក'], ['delivery.deliver', 'ដឹកការងារដែលចាត់ឱ្យខ្លួន និងប្រមូលប្រាក់ពីភ្ញៀវ'], ['cod.settle', 'ទទួលប្រាក់ពីអ្នកដឹក']] },
    // វិក្កយបត្រលក់ដុំ៖ អ្នកលក់ធ្វើ (ទីតាំងដែលបានចាត់ · មុខងារ invoices) · អ្នកគ្រប់គ្រងលែងធ្វើលក់ដុំ (v13) · អនុម័តលើសដែន លុបចោលវិក្កយបត្របានបញ្ជាក់ និងលុបការបង់ = ម្ចាស់ក្រុមហ៊ុនតែប៉ុណ្ណោះ
    { group: 'វិក្កយបត្រ និងការទូទាត់', items: [['invoice.create', 'បង្កើតវិក្កយបត្រលក់ដុំ'], ['invoice.confirm', 'បញ្ជាក់វិក្កយបត្រ (ក្នុងដែនកំណត់ជំពាក់)'], ['customer.manage', 'បន្ថែម និងកែអតិថិជន'], ['payment.receive', 'ទទួលប្រាក់ពីអតិថិជន'], ['invoice.overCredit', 'អនុម័តវិក្កយបត្រលើសដែនកំណត់ជំពាក់ (ម្ចាស់ក្រុមហ៊ុន)'], ['invoice.cancel', 'លុបចោលវិក្កយបត្រដែលបានបញ្ជាក់ (ម្ចាស់ក្រុមហ៊ុន)'], ['payment.void', 'លុបការទូទាត់ដែលកត់ខុស (ម្ចាស់ក្រុមហ៊ុន)'], ['bill.create', 'កត់វិក្កយបត្រអ្នកផ្គត់ផ្គង់'], ['supplier.pay', 'កត់ការទូទាត់អ្នកផ្គត់ផ្គង់ (ក្នុងដែនកំណត់ · លើសដែន = ម្ចាស់ក្រុមហ៊ុន)'], ['bill.pay', 'អនុម័ត និងបង់វិក្កយបត្រអ្នកផ្គត់ផ្គង់ (ម្ចាស់ក្រុមហ៊ុន)']] },
    { group: 'ស្តុក និងការទិញ', items: [['stock.view', 'មើលចំនួនស្តុក'], ['stock.receive', 'ទទួលទំនិញ'], ['stock.adjust', 'កែតម្រូវស្តុក'], ['stock.count', 'រាប់ស្តុក និងបិទស្តុកប្រចាំថ្ងៃ'], ['stock.transfer', 'ផ្ទេរស្តុករវាងទីតាំង'], ['stock.request', 'ស្នើសុំស្តុកពីឃ្លាំងកណ្តាល'], ['stock.request.approve', 'អនុម័ត រៀបចំ និងផ្ញើសំណើស្តុក (ឃ្លាំងកណ្តាល)'], ['po.create', 'បញ្ជាទិញពីអ្នកផ្គត់ផ្គង់'], ['cost.view', 'មើលថ្លៃដើម និងប្រាក់ចំណេញ']] },
    { group: 'ទំនិញ និងតម្លៃ', items: [['product.manage', 'កែទំនិញ កាតាឡុក និងតម្លៃ'], ['price.override', 'ប្តូរតម្លៃនៅសាខា (ម្ចាស់ក្រុមហ៊ុន)']] },
    { group: 'គ្រប់គ្រងប្រព័ន្ធ', items: [['dashboard.branch', 'ផ្ទាំងគ្រប់គ្រងសាខា'], ['dashboard.owner', 'ទិដ្ឋភាពរួមអាជីវកម្ម'], ['report.sales', 'របាយការណ៍លក់'], ['roster.manage', 'កាលវិភាគវេន'], ['branch.settings', 'ការកំណត់សាខា (អត្រាប្តូរប្រាក់ ដែនសាច់ប្រាក់)'], ['staff.manage', 'បន្ថែម និងកែបុគ្គលិក'], ['role.manage', 'កំណត់តួនាទី និងសិទ្ធិ'], ['settings.manage', 'ការកំណត់ក្រុមហ៊ុន និងសាខា'], ['payroll.view', 'ម៉ោងការងារ និងប្រាក់បៀវត្សរ៍'], ['payroll.request', 'ស្នើបើកប្រាក់ខែ (ហិរញ្ញវត្ថុ · ម្ចាស់ក្រុមហ៊ុនអនុម័ត)'], ['payroll.pay', 'បើកប្រាក់ខែ និងអនុម័តសំណើបើកប្រាក់ខែ (ម្ចាស់ក្រុមហ៊ុន)'], ['audit.view', 'កំណត់ហេតុសវនកម្ម'], ['telegram.manage', 'ការកំណត់ Telegram']] }
];
const ALL_PERMS = PERMISSIONS.flatMap(g => g.items.map(i => i[0]));
/* សិទ្ធិសម្រាប់តែម្ចាស់ក្រុមហ៊ុន៖ តួនាទីផ្សេងមិនអាចមានបានទេ ទោះបីម្ចាស់ធីកក្នុងតួនាទីក៏ដោយ
   ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេពិនិត្យ role = owner រាល់សំណើ (អនុម័តលើសដែនជំពាក់ · លុបចោលវិក្កយបត្របានបញ្ជាក់ · លុបការបង់) */
// ច្បាប់អនុម័តតឹងរ៉ឹង៖ បង់អ្នកផ្គត់ផ្គង់ ប្តូរតម្លៃលក់ បុគ្គលិក តួនាទី និងការកំណត់ក្រុមហ៊ុន = ម្ចាស់ក្រុមហ៊ុនតែប៉ុណ្ណោះ
const OWNER_ONLY_PERMS = ['invoice.overCredit', 'invoice.cancel', 'payment.void', 'bill.pay', 'payroll.pay', 'product.manage', 'price.override', 'staff.manage', 'role.manage', 'settings.manage'];
const ROLE_SCOPES = { all: 'គ្រប់ទីតាំង', some: 'ទីតាំងដែលបានចាត់', own: 'តែទីតាំងរបស់ខ្លួន' };
const ROLES_KEY = 'pos_ops_roles';
const SCHEMA_KEY = 'pos_schema_version';

/* ព័ត៌មានរូបរាងតាមប្រភេទតួនាទី (base) · មិនកំណត់សិទ្ធិទៀតទេ */
const ROLE_REGISTRY = {
    admin: { label: 'ម្ចាស់ក្រុមហ៊ុន', home: 'admin/dashboard/dashboard.html', dest: 'ផ្ទាំងម្ចាស់ក្រុមហ៊ុន', portal: 'adminPortal', order: 1, prefix: 'ADM', icon: 'fa-crown', desc: 'ប្រាក់ចំណេញ បុគ្គលិក តម្លៃទំនិញ សាខា និងច្បាប់ក្រុមហ៊ុន' },
    manager: { label: 'អ្នកគ្រប់គ្រងសាខា', home: 'manager/dashboard/dashboard.html', dest: 'ផ្ទាំងអ្នកគ្រប់គ្រងសាខា', portal: 'managerPortal', order: 2, prefix: 'MGR', icon: 'fa-user-shield', desc: 'អនុម័ត ត្រួតពិនិត្យវេន ស្តុក កាលវិភាគ និងអត្រាប្តូរប្រាក់' },
    cashier: { label: 'អ្នកគិតលុយ', home: 'cashier/terminal/pos-terminal.html', dest: 'ប្រព័ន្ធគិតលុយ (POS)', portal: 'posPortal', order: 3, prefix: 'CAS', icon: 'fa-cash-register', desc: 'លក់ ទទួលប្រាក់ បើក និងបិទវេននៅប្រព័ន្ធ POS' },
    sales: { label: 'អ្នកលក់', home: 'manager/invoices/invoices.html', dest: 'ផ្ទាំងការលក់', portal: 'salesPortal', order: 4, prefix: 'SLS', icon: 'fa-briefcase', desc: 'វិក្កយបត្រលក់ដុំ អតិថិជន ទទួលប្រាក់ពីអតិថិជន និងពិនិត្យស្តុក' },
    purchaser: { label: 'អ្នកបញ្ជាទិញ', home: 'manager/purchase/purchase-orders.html', dest: 'ផ្ទាំងបញ្ជាទិញ', portal: 'purchaserPortal', order: 5, prefix: 'PUR', icon: 'fa-cart-arrow-down', desc: 'អ្នកផ្គត់ផ្គង់ ការបញ្ជាទិញតាមតម្លៃព្រមព្រៀង និងប្រៀបធៀបតម្លៃទិញ' },
    finance: { label: 'ហិរញ្ញវត្ថុ', home: 'admin/bills/bills.html', dest: 'ផ្ទាំងហិរញ្ញវត្ថុ', portal: 'financePortal', order: 6, prefix: 'FIN', icon: 'fa-file-invoice-dollar', desc: 'ពិនិត្យវិក្កយបត្រអ្នកផ្គត់ផ្គង់ កត់ការទូទាត់ ទទួលប្រាក់ COD និងរបាយការណ៍ចំណេញ' },
    kitchen: { label: 'អេក្រង់ផ្ទះបាយ', home: 'cashier/display/kitchen.html', dest: 'អេក្រង់ផ្ទះបាយ', portal: 'kitchenPortal', order: 7, prefix: 'KIT', icon: 'fa-fire-burner', desc: 'ទទួលសំបុត្រម្ហូប កត់ម្ហូបខូច និងរាប់ស្តុកពេលបិទថ្ងៃ' },
    delivery: { label: 'អ្នកដឹកជញ្ជូន', home: 'ops/delivery/tasks.html', dest: 'ផ្ទាំងដឹកជញ្ជូន', portal: 'deliveryPortal', order: 8, prefix: 'DEL', icon: 'fa-motorcycle', desc: 'ដឹកតែការងារដែលចាត់ឱ្យខ្លួន កត់ដឹកដល់ ឬដឹកមិនដល់ និងប្រគល់ប្រាក់ COD' },
    waiter: { label: 'អ្នករត់តុ', home: 'cashier/tables/tables.html', dest: 'ផ្ទាំងតុអាហារ', portal: 'posPortal', order: 9, prefix: 'WTR', icon: 'fa-utensils', desc: 'បើកតុ កត់ម្ហូប និងបញ្ជូនទៅផ្ទះបាយ' },
    storekeeper: { label: 'អ្នកថែស្តុក', home: 'manager/stock/stock.html', dest: 'ផ្ទាំងស្តុកទំនិញ', portal: 'stockPortal', order: 10, prefix: 'STK', icon: 'fa-boxes-stacked', desc: 'ទទួលទំនិញ រាប់ស្តុក និងផ្ទេរស្តុករវាងទីតាំង' }
};
// តួនាទីមិនស្គាល់ = គ្មានសិទ្ធិអ្វីទាំងអស់ (បិទជានិច្ច · មិនធ្លាក់ទៅជាអ្នកគិតលុយទៀតទេ)
const NO_ROLE = { label: 'គ្មានតួនាទី', home: 'index.html', dest: 'ទំព័រចូលប្រើ', portal: '', order: 99, prefix: 'USR', icon: 'fa-user-slash', desc: '' };
// តួនាទីចាស់ (p.role) → លេខសម្គាល់តួនាទីថ្មី (p.roleId) · ប្រើពេលផ្ទេរទិន្នន័យ និងបុគ្គលិកគំរូ
const LEGACY_ROLE_IDS = { admin: 'owner', owner: 'owner', manager: 'branch_manager', cashier: 'cashier', sales: 'sales', purchaser: 'purchaser', finance: 'finance', kitchen: 'kitchen', delivery: 'rider', waiter: 'waiter', storekeeper: 'storekeeper' };

/* តួនាទីគំរូ · limits៖ null = គ្មានដែនកំណត់ · 0 = មិនអនុញ្ញាត · ចំនួន = អតិបរមា
   discount = % បញ្ចុះលើវិក្កយបត្រ · refund = $ ប្រគល់ប្រាក់ដែលអាចអនុម័ត · adjust = $ តម្លៃកែស្តុកក្នុងមួយដង */
const DELIVERY_ROLE_PERMS = { branch_manager: 'online.view online.accept delivery.create delivery.assign cod.settle', cashier: 'online.view online.accept delivery.create', sales: 'online.view online.accept delivery.create', finance: 'cod.settle' };
/* English role names for the KH | EN toggle (i18n.js). Khmer stays in `name`. */
const ROLE_NAME_EN = {
    owner: 'Owner', branch_manager: 'Branch manager', warehouse_manager: 'Central warehouse manager',
    warehouse_staff: 'Central warehouse staff', cashier: 'Cashier', kitchen: 'Cook',
    sales: 'Sales', purchaser: 'Purchaser', finance: 'Finance', rider: 'Rider',
};
function roleSeed() {
    const P = s => s.split(' ');
    const R = (id, name, base, scope, perms, limits, extra) => Object.assign({ id, name, nameEn: ROLE_NAME_EN[id], base, scope, perms, limits, home: ROLE_REGISTRY[base].home, multiApp: true }, extra || {});
    const list = [
        R('owner', 'ម្ចាស់ក្រុមហ៊ុន', 'admin', 'all', ALL_PERMS.slice(), { refund: null, adjust: null }, { system: true }),
        R('branch_manager', 'អ្នកគ្រប់គ្រងសាខា', 'manager', 'own', P('sale.sell sale.request sale.approve sale.negativeStock discount.manage shift.review cash.manage table.serve table.cancel kitchen.view kitchen.waste delivery.assign cod.settle stock.view stock.receive stock.adjust stock.count stock.transfer stock.request po.create dashboard.branch report.sales roster.manage branch.settings'), { refund: 100, adjust: 50 }),
        // ឃ្លាំងកណ្តាល៖ អនុម័តសំណើស្តុក បញ្ជាទិញសម្រាប់ឃ្លាំង បញ្ជាក់ភាពខុសគ្នាពេលផ្ទេរ · បុគ្គលិកឃ្លាំង៖ ទទួល រៀបចំ វេចខ្ចប់ រាប់
        R('warehouse_manager', 'អ្នកគ្រប់គ្រងឃ្លាំងកណ្តាល', 'manager', 'own', P('stock.view stock.receive stock.adjust stock.count stock.transfer stock.request.approve po.create cost.view dashboard.branch roster.manage branch.settings'), { refund: 0, adjust: 200 }),
        R('warehouse_staff', 'បុគ្គលិកឃ្លាំងកណ្តាល', 'storekeeper', 'own', P('stock.view stock.receive stock.count stock.transfer'), { refund: 0, adjust: 20 }, { multiApp: false }),
        R('cashier', 'អ្នកគិតលុយ', 'cashier', 'own', P('sale.sell sale.request table.serve kitchen.view payment.receive'), { refund: 0, adjust: 0 }),
        R('kitchen', 'ចុងភៅ', 'kitchen', 'own', P('kitchen.view kitchen.waste stock.view stock.count'), { refund: 0, adjust: 0 }, { multiApp: false }),
        // អ្នកលក់ = លក់ដុំ (ទីតាំងជ្រើសតាមបុគ្គលិក · តែទីតាំងបើក invoices) · មិនមានអនឡាញ មិនចាត់អ្នកដឹក
        R('sales', 'អ្នកលក់', 'sales', 'some', P('invoice.create invoice.confirm customer.manage payment.receive stock.view report.sales'), { refund: 0, adjust: 0 }),
        // v9៖ អ្នកលក់ អ្នកបញ្ជាទិញ ហិរញ្ញវត្ថុ អ្នកដឹកជញ្ជូន ជាតួនាទីគំរូប្រើពិត (មានគណនីគំរូ) · សិទ្ធិម្ចាស់ក្រុមហ៊ុនតែមួយ (bill.pay payment.void …) មិនផ្តល់ឱ្យទេ
        R('purchaser', 'អ្នកបញ្ជាទិញ', 'purchaser', 'all', P('stock.view po.create'), { refund: 0, adjust: 0 }),
        // ប្រាក់ខែ៖ ហិរញ្ញវត្ថុមើល និងស្នើបើកបាន (payroll.request) · ម្ចាស់ក្រុមហ៊ុនអនុម័ត និងបើកក្នុង «សំណើ និងការពិនិត្យ» (payroll.pay)
        R('finance', 'ហិរញ្ញវត្ថុ', 'finance', 'all', P('payment.receive bill.create supplier.pay cost.view report.sales audit.view cash.manage payroll.view payroll.request'), { refund: 0, adjust: 0 }),
        R('rider', 'អ្នកដឹកជញ្ជូន', 'delivery', 'own', P('delivery.deliver'), { refund: 0, adjust: 0 }, { multiApp: false })
        // v3៖ តួនាទីគំរូដែលមិនទាន់ប្រើ (អ្នកគ្រប់គ្រងតំបន់ អ្នករត់តុ អ្នកឆុងភេសជ្ជៈ អ្នកថែស្តុក អ្នកបញ្ជាទិញ អ្នកដឹកជញ្ជូន ហិរញ្ញវត្ថុ) ត្រូវបានដកចេញ
        // ម្ចាស់ក្រុមហ៊ុនបង្កើតវិញនៅ «តួនាទី និងសិទ្ធិ» ពេលត្រូវការ (ប្រភេទមូលដ្ឋាននៅ ROLE_REGISTRY នៅតែមាន)
    ];
    // v11៖ បញ្ជរ អ្នកលក់ អ្នកគ្រប់គ្រង បង្កើតការងារដឹក · អ្នកគ្រប់គ្រង/អ្នកលក់ឃើញក្តារដឹក · អ្នកគ្រប់គ្រង/ហិរញ្ញវត្ថុទទួលប្រាក់ COD
    Object.entries(DELIVERY_ROLE_PERMS).forEach(([id, add]) => { const r = list.find(x => x.id === id); if (r) add.split(' ').forEach(p => { if (!r.perms.includes(p)) r.perms.push(p); }); });
    return list;
}

/* ===== ការផ្ទេរទិន្នន័យចាស់ (pos_schema_version) =====
   ទិន្នន័យដែលមានស្រាប់ក្នុង localStorage ត្រូវតែផ្ទុកបាន · រត់ម្តង តាមលំដាប់កំណែ · «ទិន្នន័យថ្មី» លុបលេខកំណែ ហើយចាប់ផ្តើមស្អាត
   ប្រព័ន្ធពិត៖ migration នៃមូលដ្ឋានទិន្នន័យ (ឧ. TypeORM/Prisma) នៅម៉ាស៊ីនមេ */
const SCHEMA_MIGRATIONS = [];
function lsGet(k, fb) { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; } }
/* រក្សាទុកមិនបាន (ឧ. ទំហំ localStorage ពេញ) → ប្រាប់អ្នកប្រើម្តង (កុំបាត់ទិន្នន័យដោយស្ងាត់) · ត្រឡប់ true/false */
let LS_FAIL_NOTIFIED = false;
function lsSet(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch (e) {
        console.error('lsSet', k, e);
        if (!LS_FAIL_NOTIFIED && typeof showToast === 'function') {
            LS_FAIL_NOTIFIED = true;
            showToast('រក្សាទុកទិន្នន័យមិនបាន · ទំហំផ្ទុកក្នុងកម្មវិធីរុករកអស់ · សូមចុច «ទិន្នន័យថ្មី» នៅទំព័រណែនាំ', 'error');
        }
        return false;
    }
}
function schemaShops() {
    const ids = new Set(['SHOP-01']);
    try { Object.keys(localStorage).forEach(k => { const m = k.match(/@(SHOP-[^#]+)/); if (m) ids.add(m[1]); }); } catch (e) { /* */ }
    return [...ids];
}
// v1៖ p.role → p.roleId · ដែនកំណត់ម្ចាស់ 0 → null · អ្នកបញ្ជាទិញលែងទទួលទំនិញ · សិទ្ធិថ្មីបន្ថែមលើតួនាទីគំរូដែលបានកែ
SCHEMA_MIGRATIONS[1] = function migrateRolesV1() {
    const st = lsGet('pos_staff', null);
    if (st) {
        Object.values(st.changes || {}).forEach(c => { if (c.role && !c.roleId) { c.roleId = LEGACY_ROLE_IDS[c.role] || ''; delete c.role; } });
        (st.added || []).forEach(p => { if (!p.roleId) p.roleId = LEGACY_ROLE_IDS[p.role] || ''; });
        lsSet('pos_staff', st);
    }
    const NEW_V1 = ['sale.negativeStock', 'cash.manage', 'online.view', 'product.manage', 'price.override', 'dashboard.branch', 'dashboard.owner', 'roster.manage', 'branch.settings', 'payroll.view'];
    const seed = roleSeed();
    schemaShops().forEach(shop => {
        const key = storeKey(ROLES_KEY, 'BR-01', shop);
        const list = lsGet(key, null);
        if (!list) return;
        list.forEach(r => {
            const s = seed.find(x => x.id === r.id);
            if (s) {
                ['base', 'home', 'multiApp'].forEach(f => { if (r[f] == null) r[f] = s[f]; });
                r.perms = [...new Set((r.perms || []).concat(s.perms.filter(p => NEW_V1.includes(p))))];
            } else {
                r.base = r.base || 'manager';
                r.home = r.home || ROLE_REGISTRY[r.base].home;
                if (r.multiApp == null) r.multiApp = true;
            }
            if (r.id === 'owner') { r.perms = ALL_PERMS.slice(); r.limits = { discount: null, refund: null, adjust: null }; }
            if (r.id === 'purchaser') r.perms = r.perms.filter(p => p !== 'stock.receive');
            delete r.staffRole;
        });
        lsSet(key, list);
    });
};
/* v2៖ ទំនិញបីស្រទាប់ · pos_catalog (កែតម្លៃ ផ្អាក ដែនស្តុក កេស រូបមន្ត) និង pos_products (ទំនិញបន្ថែម) ក្នុងហាង
   → ទំនិញក្រុមហ៊ុន (pos_items) · កាតាឡុកអាជីវកម្មទីមួយ (pos_biz_catalog) · ការកំណត់សាខា (pos_branch_items)
   សាខាដែលរក្សាទុក → businessId · DIGITECHKH បន្ថែមសាខាភោជនីយដ្ឋាន អនឡាញ និងឃ្លាំង */
const ITEMS_KEY = 'pos_items';
const BIZ_CATALOG_KEY = 'pos_biz_catalog';
const BRANCH_ITEMS_KEY = 'pos_branch_items';
SCHEMA_MIGRATIONS[2] = function migrateCatalogV2() {
    const pickKeys = (o, keys) => { const r = {}; keys.forEach(k => { if (o[k] !== undefined) r[k] = o[k]; }); return Object.keys(r).length ? r : null; };
    schemaShops().forEach(shop => {
        const k = key => storeKey(key, 'BR-01', shop);
        const first = (BUSINESS_SEED[shop] || [{ id: 'BIZ-01' }])[0].id;
        const branches = lsGet(k('pos_branches'), null);
        if (branches) {
            branches.forEach(b => { if (!b.businessId) b.businessId = first; });
            if (shop === 'SHOP-01') EXTRA_BRANCH_SEED.forEach(nb => { if (!branches.some(b => b.id === nb.id)) branches.push(Object.assign({}, nb)); });
            lsSet(k('pos_branches'), branches);
        }
        const firstBranches = (branches || [{ id: 'BR-01' }, ...(shop === 'SHOP-01' ? [{ id: 'BR-02' }, { id: 'BR-03' }] : [])])
            .filter(b => (b.businessId || first) === first).map(b => b.id);
        const edits = lsGet(k('pos_catalog'), null);
        const added = lsGet(k('pos_products'), null);
        if (!edits && !added) return;
        const items = lsGet(k(ITEMS_KEY), null) || { edits: {}, added: [] };
        const cat = lsGet(k(BIZ_CATALOG_KEY), null) || {};
        const br = lsGet(k(BRANCH_ITEMS_KEY), null) || {};
        const bz = cat[first] = cat[first] || { items: {} };
        bz.items = bz.items || {};
        (added || []).forEach(p => {
            const kind = p.ingredient ? 'ingredient' : (Array.isArray(p.recipe) && p.recipe.length ? 'recipe' : 'goods');
            if (!items.added.some(x => x.sku === p.sku)) items.added.push(Object.assign({}, p, { kind }));
            bz.items[p.sku] = Object.assign({ price: Number(p.price) || 0, seedPrice: Number(p.price) || 0, category: p.category || '' }, bz.items[p.sku] || {});
        });
        Object.entries(edits || {}).forEach(([sku, e]) => {
            const ip = pickKeys(e, ['recipe', 'packQty', 'packUnit']);
            if (ip) {
                if (ip.recipe) ip.kind = ip.recipe.length ? 'recipe' : 'goods';
                items.edits[sku] = Object.assign(items.edits[sku] || {}, ip);
            }
            const bp = pickKeys(e, ['price', 'active']);
            if (bp) bz.items[sku] = Object.assign(bz.items[sku] || {}, bp);
            const sp = pickKeys(e, ['minStock', 'reorderQty']);
            if (sp) firstBranches.forEach(id => { br[id] = br[id] || {}; br[id][sku] = Object.assign(br[id][sku] || {}, sp); });
        });
        lsSet(k(ITEMS_KEY), items);
        lsSet(k(BIZ_CATALOG_KEY), cat);
        lsSet(k(BRANCH_ITEMS_KEY), br);
        try { localStorage.removeItem(k('pos_catalog')); localStorage.removeItem(k('pos_products')); } catch (e) { /* */ }
    });
};
/* v3 (ដំណាក់កាលទី 3–4)៖ ហាងអនឡាញ = ពេលក្រោយ (ដក BR-05 / BIZ-ONLINE ចេញពីទិន្នន័យគំរូ)
   តួនាទីឃ្លាំងកណ្តាលថ្មី · សិទ្ធិ stock.request (អ្នកគ្រប់គ្រងសាខា) */
SCHEMA_MIGRATIONS[3] = function migrateV3() {
    const seed = roleSeed();
    schemaShops().forEach(shop => {
        const k = key => storeKey(key, 'BR-01', shop);
        const roles = lsGet(k(ROLES_KEY), null);
        if (roles) {
            seed.filter(r => !roles.some(x => x.id === r.id)).forEach(r => roles.push(r));
            roles.forEach(r => { if (['branch_manager', 'area_manager'].includes(r.id) && !r.perms.includes('stock.request')) r.perms.push('stock.request'); });
            lsSet(k(ROLES_KEY), roles);
        }
        if (shop !== 'SHOP-01') return;
        const branches = lsGet(k('pos_branches'), null);
        if (branches) lsSet(k('pos_branches'), branches.filter(b => !(b.id === 'BR-05' && b.businessId === 'BIZ-ONLINE')));
        const biz = lsGet(k(BUSINESSES_KEY), null);
        if (biz) lsSet(k(BUSINESSES_KEY), biz.filter(z => z.id !== 'BIZ-ONLINE'));
    });
};
/* v4៖ ដកតួនាទីគំរូដែលមិនប្រើចេញពីទិន្នន័យដែលបានរក្សាទុក · រក្សាទុកតួនាទីដែលបុគ្គលិកនៅប្រើ (ម្ចាស់បានចាត់) */
const REMOVED_ROLE_IDS = ['area_manager', 'waiter', 'barista', 'storekeeper', 'purchaser', 'rider', 'finance'];
SCHEMA_MIGRATIONS[4] = function migrateV4() {
    const st = lsGet('pos_staff', { added: [], changes: {} });
    const used = new Set((st.added || []).map(p => p.roleId).concat(Object.values(st.changes || {}).map(c => c.roleId)));
    schemaShops().forEach(shop => {
        const key = storeKey(ROLES_KEY, 'BR-01', shop);
        const roles = lsGet(key, null);
        if (roles) lsSet(key, roles.filter(r => !REMOVED_ROLE_IDS.includes(r.id) || used.has(r.id)));
    });
};
/* v5៖ ក្រុមហ៊ុនគំរូទីពីរ (SHOP-02 «សុគន្ធា») ត្រូវបានដកចេញ · ភោជនីយដ្ឋានជារបស់ DIGITECHKH
   លុបទិន្នន័យរបស់វាពី localStorage · ឧបករណ៍ ឬវគ្គចូលប្រើដែលជាប់នឹង SHOP-02 ត្រូវចេញ */
SCHEMA_MIGRATIONS[5] = function migrateV5() {
    try { Object.keys(localStorage).filter(k => /@SHOP-02/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (e) { /* */ }
    ['pos_session', 'pos_device'].forEach(k => { const v = lsGet(k, null); if (v && v.shopId === 'SHOP-02') localStorage.removeItem(k); });
    const st = lsGet('pos_staff', null);
    if (st && st.added) { st.added = st.added.filter(p => p.shopId !== 'SHOP-02'); lsSet('pos_staff', st); }
};
/* v6៖ វិក្កយបត្រលក់ដុំ = អ្នកគ្រប់គ្រងសាខា · អ្នកលក់ = តួនាទីគំរូ · សិទ្ធិថ្មី (customer.manage និងសិទ្ធិម្ចាស់) */
SCHEMA_MIGRATIONS[6] = function migrateV6() {
    schemaShops().forEach(shop => {
        const key = storeKey(ROLES_KEY, 'BR-01', shop);
        const roles = lsGet(key, null);
        if (!roles) return;
        roles.forEach(r => {
            if (r.id === 'owner') r.perms = ALL_PERMS.slice();
            if (r.id === 'branch_manager') ['invoice.create', 'invoice.confirm', 'customer.manage', 'payment.receive'].forEach(x => { if (!r.perms.includes(x)) r.perms.push(x); });
            if (r.id === 'sales') { r.template = true; if (!r.perms.includes('customer.manage')) r.perms.push('customer.manage'); }
            if (r.id !== 'owner') r.perms = r.perms.filter(x => !OWNER_ONLY_PERMS.includes(x));
        });
        lsSet(key, roles);
    });
};
/* v7៖ វិក្កយបត្រលក់ដុំ = តាមទីតាំង · ម៉ាតបើកជាលំនាំដើម (មុននេះបិទ) · អ្នកគ្រប់គ្រងឃ្លាំងកណ្តាលទទួលសិទ្ធិវិក្កយបត្រ
   (ប្រើបានតែពេលម្ចាស់ក្រុមហ៊ុនបើក «invoices» នៅឃ្លាំងកណ្តាល) */
const INVOICE_PERMS = ['invoice.create', 'invoice.confirm', 'customer.manage', 'payment.receive'];
SCHEMA_MIGRATIONS[7] = function migrateV7() {
    schemaShops().forEach(shop => {
        const key = storeKey(ROLES_KEY, 'BR-01', shop);
        const roles = lsGet(key, null);
        if (roles) {
            // v13៖ លក់ដុំ = អ្នកលក់តែប៉ុណ្ណោះ · លែងផ្តល់សិទ្ធិវិក្កយបត្រឱ្យអ្នកគ្រប់គ្រងឃ្លាំងទៀតហើយ
            lsSet(key, roles);
        }
        // ការកំណត់ចាស់រក្សាទុក invoices:false ពីលំនាំដើមចាស់ → ម៉ាតត្រឡប់ទៅលំនាំដើមថ្មី (បើក)
        const ck = storeKey(BRANCH_CFG_KEY, 'BR-01', shop);
        const cfg = lsGet(ck, null);
        if (cfg) {
            Object.keys(cfg).forEach(bid => { if (cfg[bid] && cfg[bid].invoices === false && (businessOf(bid, shop) || {}).type === 'mart') cfg[bid].invoices = true; });
            lsSet(ck, cfg);
        }
    });
};
/* v8៖ ច្បាប់អនុម័តតឹងរ៉ឹង · ម្ចាស់ក្រុមហ៊ុន = សិទ្ធិទាំងអស់ (review.mark) · បន្ថែមតួនាទីគំរូ «អ្នកគ្រប់គ្រងតំបន់» · ដកសិទ្ធិម្ចាស់ក្រុមហ៊ុនពីតួនាទីផ្សេង */
SCHEMA_MIGRATIONS[8] = function migrateV8() {
    schemaShops().forEach(shop => {
        const key = storeKey(ROLES_KEY, 'BR-01', shop);
        const roles = lsGet(key, null);
        if (!roles) return;
        roles.forEach(r => {
            if (r.id === 'owner') r.perms = ALL_PERMS.slice();
            else {
                // bill.pay ធ្លាប់មានន័យ «កត់ និងបង់» · ឥឡូវបំបែក៖ រក្សាការកត់ (bill.create) · ការបង់ = ម្ចាស់ក្រុមហ៊ុន
                if (r.perms.includes('bill.pay') && !r.perms.includes('bill.create')) r.perms.push('bill.create');
                r.perms = r.perms.filter(x => !OWNER_ONLY_PERMS.includes(x));
            }
        });
        lsSet(key, roles);
    });
};
/* v9៖ បន្ថែមតួនាទី អ្នកបញ្ជាទិញ ហិរញ្ញវត្ថុ អ្នកដឹកជញ្ជូន ដែល v4 បានដកចេញ · «អ្នកលក់» លែងជាគំរូ · ទិន្នន័យដែលម្ចាស់កែរួច មិនត្រូវបានសរសេរជាន់ */
SCHEMA_MIGRATIONS[9] = function migrateV9() {
    const seed = roleSeed();
    schemaShops().forEach(shop => {
        const key = storeKey(ROLES_KEY, 'BR-01', shop);
        const roles = lsGet(key, null);
        if (!roles) return;
        ['purchaser', 'finance', 'rider'].forEach(id => {
            if (!roles.some(r => r.id === id)) roles.push(seed.find(r => r.id === id));
        });
        roles.forEach(r => { if (r.id === 'sales') delete r.template; });
        lsSet(key, roles);
    });
};
/* v10៖ ដឹកជញ្ជូន + COD បើកបាន (លែងជា «ពេលក្រោយ») · គំរូ៖ បើកនៅ BR-01 សម្រាប់អ្នកដឹកជញ្ជូន · ម្ចាស់ក្រុមហ៊ុនប្តូរបានក្នុង «ប្រភេទអាជីវកម្ម និងទីតាំង» */
SCHEMA_MIGRATIONS[10] = function migrateV10() {
    const key = storeKey(BRANCH_CFG_KEY, 'BR-01', 'SHOP-01');
    const cfg = lsGet(key, {}) || {};
    cfg['BR-01'] = Object.assign({}, cfg['BR-01'] || {});
    if (cfg['BR-01'].delivery === undefined) cfg['BR-01'].delivery = true;
    cfg['BR-04'] = Object.assign({}, cfg['BR-04'] || {});
    if (cfg['BR-04'].delivery === undefined) cfg['BR-04'].delivery = true;
    lsSet(key, cfg);
};
/* v11៖ សិទ្ធិថ្មី delivery.create + ការចែកសិទ្ធិដឹកជូនទៅតួនាទីដែលបានរក្សាទុក · អ្នកដឹកលែងមាន online.view */
SCHEMA_MIGRATIONS[11] = function migrateV11() {
    schemaShops().forEach(shop => {
        const key = storeKey(ROLES_KEY, 'BR-01', shop);
        const roles = lsGet(key, null);
        if (!roles) return;
        roles.forEach(r => {
            if (r.id === 'owner') r.perms = ALL_PERMS.slice();
            const add = DELIVERY_ROLE_PERMS[r.id];
            if (add) add.split(' ').forEach(p => { if (!r.perms.includes(p)) r.perms.push(p); });
            if (r.id === 'rider') r.perms = r.perms.filter(p => p !== 'online.view');
            if (r.id === 'rider' && (!r.home || r.home === 'ops/delivery/delivery.html')) r.home = 'ops/delivery/tasks.html';
        });
        lsSet(key, roles);
    });
};
/* v12៖ ស្នើបើកប្រាក់ខែ — ហិរញ្ញវត្ថុ: payroll.view + payroll.request · ម្ចាស់ក្រុមហ៊ុន: សិទ្ធិទាំងអស់ (រួម payroll.pay) · តួនាទីផ្សេងដក payroll.pay */
SCHEMA_MIGRATIONS[12] = function migrateV12() {
    schemaShops().forEach(shop => {
        const key = storeKey(ROLES_KEY, 'BR-01', shop);
        const roles = lsGet(key, null);
        if (!roles) return;
        roles.forEach(r => {
            if (r.id === 'owner') r.perms = ALL_PERMS.slice();
            else r.perms = (r.perms || []).filter(p => p !== 'payroll.pay');
            if (r.id === 'finance') ['payroll.view', 'payroll.request'].forEach(p => { if (!r.perms.includes(p)) r.perms.push(p); });
        });
        lsSet(key, roles);
    });
};
/* v13៖ លក់ដុំ = អ្នកលក់ · អ្នកគ្រប់គ្រងសាខា/ឃ្លាំង/តំបន់ លែងមានសិទ្ធិវិក្កយបត្រ · អនឡាញ «ពេលក្រោយ» → គ្មានតួនាទីសកម្មមាន online.*
   អ្នកលក់៖ invoice.confirm · គ្មាន delivery.assign · ហិរញ្ញវត្ថុ៖ supplier.pay (ក្នុងដែន $500) · គ្មាន invoice.confirm */
const ONLINE_PERMS = ['online.view', 'online.accept'];
SCHEMA_MIGRATIONS[13] = function migrateV13() {
    schemaShops().forEach(shop => {
        const key = storeKey(ROLES_KEY, 'BR-01', shop);
        const roles = lsGet(key, null);
        if (!roles) return;
        roles.forEach(r => {
            if (r.id === 'owner') { r.perms = ALL_PERMS.slice(); return; }
            if (['branch_manager', 'warehouse_manager', 'area_manager'].includes(r.id)) r.perms = r.perms.filter(p => !INVOICE_PERMS.includes(p));
            r.perms = r.perms.filter(p => !ONLINE_PERMS.includes(p));
            if (r.id === 'sales') {
                r.perms = r.perms.filter(p => p !== 'delivery.assign');
                INVOICE_PERMS.concat(['stock.view']).forEach(p => { if (!r.perms.includes(p)) r.perms.push(p); });
            }
            if (r.id === 'finance') {
                r.perms = r.perms.filter(p => p !== 'invoice.confirm');
                if (!r.perms.includes('supplier.pay')) r.perms.push('supplier.pay');
            }
        });
        lsSet(key, roles);
    });
};
/* v14៖ ទិន្នន័យគំរូ = ផលិតផលពិតរបស់ SP Group (client-docs) · ទំនិញម៉ាតគំរូ (885xxxx) → លេខកូដ SPG-xxx · ប្តូរឈ្មោះអាជីវកម្ម និងសាខា
   ការលក់ ស្តុក វិក្កយបត្រ និងការអនុម័តចាស់ទាំងអស់យោងទំនិញដែលលែងមាន → លុបទិន្នន័យគំរូ ហើយបង្កើតឡើងវិញ
   រក្សាវគ្គចូលប្រើ ឧបករណ៍បញ្ជរ និងការកែបុគ្គលិក/លេខសម្ងាត់ */
const V14_KEEP = ['pos_session', 'pos_devices', 'pos_device', 'pos_bms_login_v1', 'pos_login_guard', 'pos_last_login', 'pos_last_shop', 'pos_last_branch',
    'pos_recent_branches', 'pos_staff', 'pos_pins', 'pos_passwords', SCHEMA_KEY];
SCHEMA_MIGRATIONS[14] = function migrateV14() {
    Object.keys(localStorage).filter(k => k.startsWith('pos_') && !V14_KEEP.includes(k)).forEach(k => localStorage.removeItem(k));
};
/* v15៖ បំពេញផលិតផល SP Group ទាំង 89 មុខ (SPG-001…SPG-089) · គ្លីនិក SP Clinic/SP Prevention · បើកលំហូរកម្មង់ OBM/OCM/OSM · ក្រុមហ៊ុនដឹកជញ្ជូន · ដែនកំណត់អនុម័ត និងរូបមន្តប្រាក់ខែពិត */
SCHEMA_MIGRATIONS[15] = function migrateV15() {
    Object.keys(localStorage).filter(k => k.startsWith('pos_') && !V14_KEEP.includes(k)).forEach(k => localStorage.removeItem(k));
};
/* v16៖ ធ្វើឱ្យឈ្មោះក្រុមហ៊ុនមេផ្លូវការ «SP GROUP BUSINESS» និង brandId មេ «spg» ស៊ីសង្វាក់គ្នាគ្រប់ទីតាំង */
SCHEMA_MIGRATIONS[16] = function migrateV16() {
    const prof = lsGet('pos_shop_profile', null);
    if (prof && prof['SHOP-01']) {
        if (!prof['SHOP-01'].nameKh || prof['SHOP-01'].nameKh === 'SP Group Business' || prof['SHOP-01'].nameKh === 'SP Group') prof['SHOP-01'].nameKh = 'SP GROUP BUSINESS';
        if (!prof['SHOP-01'].name || prof['SHOP-01'].name === 'SP Group') prof['SHOP-01'].name = 'SP GROUP BUSINESS';
        lsSet('pos_shop_profile', prof);
    }
    localStorage.removeItem('pos_businesses');
    localStorage.removeItem('pos_branches');
};
/* v17៖ កែតម្រូវបរិមាណលក់គំរូប្រចាំថ្ងៃឱ្យសមស្របទំហំហាងពិត (~35–48 វិក្កយបត្រ/ថ្ងៃ ទូទាំងក្រុមហ៊ុន) និងបើកទិន្នន័យគំរូនៅគ្លីនិក BR-07/BR-08 */
SCHEMA_MIGRATIONS[17] = function migrateV17() {
    Object.keys(localStorage).filter(k => /^(pos_seed_v3|pos_mgr_seed_v2|pos_shifts|pos_shift_sales|pos_approvals|pos_cash_movements|pos_events)($|#|@)/.test(k)).forEach(k => localStorage.removeItem(k));
};
const CLINIC_SERVICE_CATEGORY = { id: 'clinic_service', label: 'សេវាពិគ្រោះ និងពិនិត្យ', icon: 'fa-stethoscope' };
const CLINIC_SERVICE_SEED = [
    { sku: 'SVC-CLN-01', barcode: 'SVC-CLN-01', name: 'ពិគ្រោះសុខភាពបន្តពូជ និងអរម៉ូន (SP Clinic)', kind: 'service', brandId: 'sp_clinic', category: 'clinic_service', price: 15.00, wholesalePrice: 11.25, unit: 'ដង', opening: 0, icon: 'fa-stethoscope', tone: 'emerald' },
    { sku: 'SVC-CLN-02', barcode: 'SVC-CLN-02', name: 'ពិនិត្យ និងតាមដានសុខភាពស្ត្រី', kind: 'service', brandId: 'sp_clinic', category: 'clinic_service', price: 20.00, wholesalePrice: 15.00, unit: 'ដង', opening: 0, icon: 'fa-stethoscope', tone: 'emerald' },
    { sku: 'SVC-CLN-03', barcode: 'SVC-CLN-03', name: 'ពិគ្រោះការពារសុខភាពមូលដ្ឋាន (SP Prevention)', kind: 'service', brandId: 'sp_clinic', category: 'clinic_service', price: 15.00, wholesalePrice: 11.25, unit: 'ដង', opening: 0, icon: 'fa-stethoscope', tone: 'emerald' },
    { sku: 'SVC-CLN-04', barcode: 'SVC-CLN-04', name: 'ពិនិត្យសន្ទស្សន៍សុខភាព និងអាហារូបត្ថម្ភ', kind: 'service', brandId: 'sp_clinic', category: 'clinic_service', price: 25.00, wholesalePrice: 18.75, unit: 'ដង', opening: 0, icon: 'fa-stethoscope', tone: 'emerald' },
    { sku: 'SVC-CLN-05', barcode: 'SVC-CLN-05', name: 'តាមដានលទ្ធផលក្រោយប្រើផលិតផល', kind: 'service', brandId: 'sp_clinic', category: 'clinic_service', price: 0.00, wholesalePrice: 0.00, unit: 'ដង', opening: 0, icon: 'fa-stethoscope', tone: 'emerald' }
];
/* v18៖ បន្ថែមប្រភេទ «សេវាពិគ្រោះ និងពិនិត្យ» និងសេវាគ្លីនិកមិនកាត់ស្តុកទាំង 5 មុខ (SVC-CLN-01…SVC-CLN-05) ចូលកាតាឡុក BIZ-CLINIC ដោយមិនលុបទិន្នន័យចាស់ */
SCHEMA_MIGRATIONS[18] = function migrateV18() {
    schemaShops().forEach(shop => {
        if (shop !== 'SHOP-01') return;
        const itemKey = storeKey(ITEMS_KEY, 'BR-01', shop);
        const st = lsGet(itemKey, null);
        if (st) {
            const seedSkus = new Set(CLINIC_SERVICE_SEED.map(p => p.sku));
            if (Array.isArray(st.added)) {
                st.added = st.added.filter(x => {
                    if (!x || !seedSkus.has(x.sku)) return true;
                    st.edits = st.edits || {};
                    st.edits[x.sku] = Object.assign({}, x, st.edits[x.sku] || {}, { kind: 'service' });
                    return false;
                });
            }
            lsSet(itemKey, st);
        }
        const catKey = storeKey(BIZ_CATALOG_KEY, 'BR-01', shop);
        const allCat = lsGet(catKey, null) || {};
        const clinicCat = allCat['BIZ-CLINIC'] = Object.assign({ items: {} }, allCat['BIZ-CLINIC'] || {});
        clinicCat.items = Object.assign({}, clinicCat.items || {});
        if (Array.isArray(clinicCat.categories) && !clinicCat.categories.some(c => c && c.id === CLINIC_SERVICE_CATEGORY.id)) {
            clinicCat.categories = [Object.assign({}, CLINIC_SERVICE_CATEGORY)].concat(clinicCat.categories);
        }
        CLINIC_SERVICE_SEED.forEach(p => {
            if (!clinicCat.items[p.sku]) {
                clinicCat.items[p.sku] = { price: p.price, seedPrice: p.price, category: 'clinic_service', opening: 0 };
            } else if (!clinicCat.items[p.sku].category) {
                clinicCat.items[p.sku].category = 'clinic_service';
            }
        });
        lsSet(catKey, allCat);
    });
};
/* v19៖ ការបញ្ចុះតម្លៃ (សម្រេច 2026-12-14)៖ លែងមានការបញ្ចុះលើវិក្កយបត្រនៅបញ្ជរ · ការបញ្ចុះរបស់អ្នកគ្រប់គ្រងទាំងអស់ត្រូវម្ចាស់ក្រុមហ៊ុនអនុម័តមុន
   ដកសិទ្ធិ sale.discount ពីតួនាទីដែលបានកែ · ដែនកំណត់អ្នកគ្រប់គ្រង = 0% · ការបញ្ចុះតម្លៃគំរូបង្កើតឡើងវិញតាមច្បាប់ថ្មី */
SCHEMA_MIGRATIONS[19] = function migrateV19() {
    Object.keys(localStorage).forEach(k => {
        if (/^pos_ops_roles($|@)/.test(k)) {
            const list = lsGet(k, null);
            if (Array.isArray(list)) lsSet(k, list.map(r => Object.assign(r, { perms: (r.perms || []).filter(x => x !== 'sale.discount') })));
        } else if (/^pos_settings($|@|#)/.test(k)) {
            const st = lsGet(k, null);
            if (st && st.values) {
                st.values.managerDiscountLimit = 0;
                if (st.values.approvalRules) st.values.approvalRules.markdownPct = 0;
                lsSet(k, st);
            }
        } else if (/^pos_markdowns($|@|#)/.test(k)) localStorage.removeItem(k);
    });
};
/* v20៖ តម្លៃសាខា = ម្ចាស់ក្រុមហ៊ុនតែប៉ុណ្ណោះ (សម្រេច 2026-12-14) · ដក price.override ពីតួនាទីផ្សេងទាំងអស់ដែលបានកែ */
SCHEMA_MIGRATIONS[20] = function migrateV20() {
    Object.keys(localStorage).filter(k => /^pos_ops_roles($|@)/.test(k)).forEach(k => {
        const list = lsGet(k, null);
        if (Array.isArray(list)) lsSet(k, list.map(r => r.id === 'owner' ? r : Object.assign(r, { perms: (r.perms || []).filter(x => x !== 'price.override') })));
    });
};
/* v21៖ ប្រើតែអ្នកគ្រប់គ្រងសាខា (សម្រេច 2026-12-14) · ដកតួនាទីគំរូ «អ្នកគ្រប់គ្រងតំបន់» និងគណនី MGR-06 ចេញពីទិន្នន័យគំរូ
   ម្ចាស់ក្រុមហ៊ុនបង្កើតតួនាទីនេះវិញបាននៅ «តួនាទី និងសិទ្ធិ» ពេលត្រូវការ · ដកដែនកំណត់ discount ដែលលែងប្រើពីគ្រប់តួនាទី
   បុគ្គលិកដែលបានបន្ថែមជាអ្នកគ្រប់គ្រងតំបន់ → អ្នកគ្រប់គ្រងសាខា (កុំឱ្យបាត់សិទ្ធិចូលប្រើ) */
SCHEMA_MIGRATIONS[21] = function migrateV21() {
    Object.keys(localStorage).filter(k => /^pos_ops_roles($|@)/.test(k)).forEach(k => {
        const list = lsGet(k, null);
        if (!Array.isArray(list)) return;
        lsSet(k, list.filter(r => r.id !== 'area_manager').map(r => {
            const limits = Object.assign({}, r.limits || {});
            delete limits.discount;
            return Object.assign(r, { limits });
        }));
    });
    Object.keys(localStorage).filter(k => /^pos_staff($|@)/.test(k)).forEach(k => {
        const st = lsGet(k, null);
        if (!st) return;
        (st.added || []).forEach(p => { if (p.roleId === 'area_manager') p.roleId = 'branch_manager'; });
        Object.keys(st.changes || {}).forEach(id => { if (st.changes[id].roleId === 'area_manager') st.changes[id].roleId = 'branch_manager'; });
        if (st.changes) delete st.changes['MGR-06'];
        lsSet(k, st);
    });
};
/* v22៖ រៀបចំសាខាម៉ាកទាំង 8 ក្រោមចំណុះក្រុមហ៊ុនមេ SP GROUP BUSINESS (FENNA · LUMIGLOW · NUTRA GLOW · THURA · VETRA · H4 Shop · H4 Restaurant · SP Clinic/Prevention + ឃ្លាំងកណ្តាល) ព្រមទាំងវេនលំនាំដើម (staffDefaults) សម្រាប់បុគ្គលិកសាខាម៉ាកថ្មី */
SCHEMA_MIGRATIONS[22] = function migrateV22() {
    const prof = lsGet('pos_shop_profile', null);
    if (prof && prof['SHOP-01']) {
        prof['SHOP-01'].nameKh = 'SP GROUP BUSINESS';
        prof['SHOP-01'].name = 'SP GROUP BUSINESS';
        if (['ហាង SP GROUP BUSINESS កណ្តាល', 'ហាង SP GROUP BUSINESS កណ្តាល (OBM/OCM)'].includes(prof['SHOP-01'].branch)) {
            prof['SHOP-01'].branch = 'សាខា FENNA (ហ្វេនណា)';
        }
        lsSet('pos_shop_profile', prof);
    }
    localStorage.removeItem('pos_businesses');
    localStorage.removeItem('pos_branches');
    Object.keys(localStorage).filter(k => /^(pos_seed_v3|pos_mgr_seed_v2|pos_shifts|pos_shift_sales|pos_approvals|pos_cash_movements|pos_events)($|#|@)/.test(k)).forEach(k => localStorage.removeItem(k));
};
function runSchemaMigrations() {
    const from = Number(lsGet(SCHEMA_KEY, 0)) || 0;
    /* បរាជ័យ → ឈប់ត្រង់នោះ ហើយរក្សាកំណែចុងក្រោយដែលជោគជ័យ (migration ដែលខូចនឹងរត់ម្តងទៀតពេលផ្ទុកលើកក្រោយ) */
    let done = from;
    for (let v = from + 1; v < SCHEMA_MIGRATIONS.length; v++) {
        try { if (SCHEMA_MIGRATIONS[v]) SCHEMA_MIGRATIONS[v](); } catch (e) { console.error('migration', v, e); break; }
        done = v;
    }
    if (done > from) lsSet(SCHEMA_KEY, done);
}

/* តួនាទីរបស់ហាងមួយ (ម្ចាស់ក្រុមហ៊ុនកែ ឬបង្កើតថ្មីនៅ «តួនាទី និងសិទ្ធិ») */
function rolesOf(shopId) {
    const shop = shopId || ACTIVE_SHOP_ID;
    const list = shop === ACTIVE_SHOP_ID ? posRead(ROLES_KEY, null) : posReadAt(ROLES_KEY, null, 'BR-01', shop);
    return list && list.length ? list : roleSeed();
}
function roles() { return rolesOf(ACTIVE_SHOP_ID); }
function roleById(id, shopId) { return rolesOf(shopId).find(r => r.id === id) || null; }
function saveRole(role) {
    const list = roles();
    const i = list.findIndex(r => r.id === role.id);
    if (i >= 0) list[i] = role; else list.push(role);
    posWrite(ROLES_KEY, list);
}
function roleOfPerson(p) { return p && p.roleId ? roleById(p.roleId, p.shopId || 'SHOP-01') : null; }
/* ឈ្មោះតួនាទីតាមប្រភេទទីតាំង៖ តួនាទី «អ្នកគ្រប់គ្រងសាខា» តែមួយ (សិទ្ធិ · ដែនកំណត់ដដែល) តែបង្ហាញពាក្យដែលបុគ្គលិកប្រើនៅទីតាំងនោះ
   ម៉ាត = អ្នកគ្រប់គ្រងហាង · ភោជនីយដ្ឋាន · គ្លីនិក · ឃ្លាំង · ទីតាំងច្រើនប្រភេទ ឬម្ចាស់ក្រុមហ៊ុនប្តូរឈ្មោះតួនាទី → ឈ្មោះតួនាទីដើម */
const BRANCH_MANAGER_TITLE = { mart: 'អ្នកគ្រប់គ្រងហាង', restaurant: 'អ្នកគ្រប់គ្រងភោជនីយដ្ឋាន', clinic: 'អ្នកគ្រប់គ្រងគ្លីនិក', warehouse: 'អ្នកគ្រប់គ្រងឃ្លាំង' };
function roleNameOf(p) {
    const r = roleOfPerson(p);
    if (!r) return NO_ROLE.label;
    if (r.id === 'branch_manager' && r.name === 'អ្នកគ្រប់គ្រងសាខា') {
        const types = [...new Set(branchesOf(p).map(bid => branchTypeOf(bid)))];
        if (types.length === 1 && BRANCH_MANAGER_TITLE[types[0]]) return BRANCH_MANAGER_TITLE[types[0]];
    }
    return r.name;
}
function roleStaffCount(role) {
    return typeof SHOP_STAFF === 'undefined' ? 0 : SHOP_STAFF.filter(p => p.active !== false && p.roleId === role.id).length;
}

/* សាខាដែលបុគ្គលិកម្នាក់ធ្វើការបាន (វិសាលភាពតួនាទី) */
function branchesOf(p) {
    const r = roleOfPerson(p);
    if (!p || !r) return [];
    const shop = p.shopId || 'SHOP-01';
    if (r.scope === 'all') return shopBranches(shop).map(b => b.id);
    if (r.scope === 'some' && (p.branchIds || []).length) return p.branchIds.slice();
    return [p.branchId || 'BR-01'];
}

/* ===== ពិនិត្យសិទ្ធិ៖ can(perm, { branchId }) តែមួយ ===== */
const COMPANY_WIDE_PERMS = ['stock.request.approve'];
function canFor(personId, perm, opts) {
    const p = personById(personId);
    const r = roleOfPerson(p);
    if (!p || !p.active || !r || !(r.perms || []).includes(perm)) return false;
    if (OWNER_ONLY_PERMS.includes(perm) && r.id !== 'owner') return false;
    // ឃ្លាំងកណ្តាលបម្រើគ្រប់សាខា៖ អនុម័តសំណើ និងមើលស្តុកសាខាទាំងអស់ (ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេអនុញ្ញាតតែការអានស្តុក)
    if (COMPANY_WIDE_PERMS.includes(perm)) return true;
    const b = (opts && opts.branchId) || ((p.shopId || 'SHOP-01') === ACTIVE_SHOP_ID ? ACTIVE_BRANCH_ID : '');
    return !b || branchesOf(p).includes(b);
}
function sessionUserId() {
    try { return typeof SESSION !== 'undefined' && SESSION ? SESSION.userId : ''; } catch (e) { return ''; }
}
function can(perm, opts) { const id = sessionUserId(); return !!id && canFor(id, perm, opts); }
function canAny(perms, opts) { return (perms || []).some(p => can(p, opts)); }
function myRole() { return roleOfPerson(personById(sessionUserId())); }
function permLabel(perm) { const it = PERMISSIONS.flatMap(g => g.items).find(i => i[0] === perm); return it ? it[1] : perm; }

/* ដែនកំណត់៖ null = គ្មានដែន · 0 ឬគ្មាន = មិនអនុញ្ញាត · ចំនួន = អតិបរមា */
function roleLimit(personId, kind) {
    const r = roleOfPerson(personById(personId));
    if (!r) return 0;
    // ម្ចាស់ក្រុមហ៊ុន៖ គ្មានដែនជានិច្ច · អ្នកផ្សេង៖ ដែនតួនាទី កាត់ត្រឹមច្បាប់អនុម័តរបស់ម្ចាស់ក្រុមហ៊ុន (លើសនេះ = ម្ចាស់ក្រុមហ៊ុន)
    if (r.id === 'owner') return null;
    // លែងមានការបញ្ចុះលើវិក្កយបត្រនៅបញ្ជរ (2026-12-14)៖ សំណើបញ្ចុះចាស់ៗ = ម្ចាស់ក្រុមហ៊ុនតែប៉ុណ្ណោះ
    if (kind === 'discount') return 0;
    const raw = (r.limits || {})[kind];
    const cap = approvalCap(kind);
    if (raw === undefined) return cap == null ? 0 : cap;
    const v = raw === null ? null : Number(raw) || 0;
    if (cap == null) return v;
    return v === null ? cap : Math.min(v, cap);
}
function withinLimit(personId, kind, amount) {
    const lim = roleLimit(personId, kind);
    if (!(Number(amount) > 0)) return true;
    return lim === null || (lim > 0 && Number(amount) <= lim + 1e-9);
}
function limitText(v, fmt) { return v === null || v === undefined ? 'គ្មានដែន' : Number(v) > 0 ? fmt(Number(v)) : 'មិនអនុញ្ញាត'; }
/* អ្នកដែលអាចអនុម័តនៅសាខានេះ (មានសិទ្ធិ និងដែនកំណត់គ្រប់) · ប្រើក្នុងប្រអប់ PIN អ្នកគ្រប់គ្រង */
/* ច្បាប់តឹងរ៉ឹង៖ អ្នកស្នើ (អ្នកកំពុងប្រើ) មិនដែលជាអ្នកអនុម័ត · excludeIds = អ្នកលក់ អ្នករាប់ ម្ចាស់ថតប្រាក់ · ពិនិត្យតាមសាខារបស់សំណើ
   ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេបដិសេធការអនុម័តខ្លួនឯង និងសាខាក្រៅវិសាលភាព */
function approversFor(perm, kind, amount, excludeIds, opts) {
    const branchId = (opts && opts.branchId) || ACTIVE_BRANCH_ID;
    const me = typeof currentActorId === 'function' ? currentActorId() : '';
    const ex = (excludeIds || []).concat(me ? [me] : []);
    return SHOP_STAFF.filter(p => p.active && !ex.includes(p.id) && canFor(p.id, perm, { branchId })
        && (!kind || withinLimit(p.id, kind, amount)))
        .sort((a, b) => roleConfig(a.role).order - roleConfig(b.role).order);
}

/* ===== ទំព័រ → សិទ្ធិ (តារាងតែមួយ) =====
   តម្លៃ = សិទ្ធិណាមួយក្នុងបញ្ជី (any-of) · គ្រាប់ចុចបញ្ចប់ដោយ / = ទំព័រទាំងអស់ក្នុងថត · ឯកសារជាក់លាក់ឈ្នះថត
   feature = មុខងារសាខាដែលត្រូវបើក (ដំណាក់កាលទី 3) */
const PAGE_PERMS = {
    'admin/dashboard/': ['dashboard.owner'],
    'admin/branches/branch-summary.html': ['dashboard.owner', 'stock.request.approve'],
    'manager/approvals/inbox.html': ['sale.approve', 'review.mark', 'stock.request.approve', 'bill.pay', 'discount.manage'],
    'manager/stock-request/': ['stock.request'],
    'manager/warehouse/': ['stock.request.approve', 'stock.transfer'],
    'manager/reports/stock-places.html': ['dashboard.owner', 'stock.request.approve'],
    'admin/branches/': ['settings.manage'],
    'admin/locations/': ['settings.manage'],
    'admin/settings/': ['settings.manage'],
    'admin/setup/': ['settings.manage'],
    'admin/telegram/': ['telegram.manage'],
    'admin/roles/': ['role.manage'],
    'admin/staff/': ['staff.manage'],
    'admin/products/': ['product.manage'],
    'admin/discounts/': ['discount.manage'],
    // កត់វិក្កយបត្រ (bill.create) ≠ បង់ (bill.pay · ម្ចាស់ក្រុមហ៊ុនតែប៉ុណ្ណោះ) · ការបែងចែកតួនាទី៖ អ្នកកត់មិនមែនអ្នកបង់
    'admin/bills/payments.html': ['supplier.pay', 'bill.pay'],
    'admin/bills/': ['bill.create', 'bill.pay'],
    'admin/stock/': ['cost.view'],
    'admin/audit/': ['audit.view'],
    'admin/reports/payroll.html': ['payroll.view'],
    'admin/reports/obm-report.html': ['cost.view', 'dashboard.owner'],
    'admin/reports/': ['cost.view'],
    'manager/dashboard/': ['dashboard.branch'],
    'manager/approvals/': ['sale.approve'],
    'manager/reviews/': ['review.mark'],
    'manager/shifts/': ['shift.review'],
    'manager/exceptions/': ['shift.review'],
    'manager/cash/': ['cash.manage'],
    'manager/roster/': ['roster.manage'],
    'manager/settings/': ['branch.settings'],
    'manager/reports/': ['report.sales'],
    'manager/daily-close/': ['stock.count'],
    'manager/waste/': ['kitchen.waste'],
    'manager/invoices/create-invoice.html': ['invoice.create'],
    'manager/invoices/my-report.html': ['invoice.create'],
    'manager/invoices/invoices.html': ['invoice.create', 'invoice.confirm', 'customer.manage', 'bill.create'],
    'manager/invoices/': ['invoice.create', 'invoice.confirm', 'payment.receive'],
    'manager/customers/create-customer.html': ['customer.manage'],
    'manager/customers/': ['invoice.create', 'invoice.confirm', 'customer.manage', 'payment.receive'],
    'manager/stock/create-adjustment.html': ['stock.adjust'],
    'manager/stock/create-stock-in.html': ['stock.receive'],
    'manager/stock/print-labels.html': ['stock.receive', 'discount.manage'],
    'manager/stock/': ['stock.view'],
    'manager/stock-history/': ['stock.view'],
    'manager/stock-count/': ['stock.count'],
    'manager/stock-transfer/': ['stock.transfer'],
    'manager/purchase/create-order.html': ['po.create'],
    'manager/purchase/prices.html': ['po.create', 'cost.view'],
    'manager/purchase/': ['po.create', 'stock.receive'],
    'manager/suppliers/': ['po.create'],
    'manager/discounts/': ['discount.manage'],
    'cashier/display/kitchen.html': ['kitchen.view'],
    'cashier/display/': ['sale.sell'],
    'cashier/tables/': ['table.serve'],
    'cashier/': ['sale.sell'],
    'ops/kitchen/': ['kitchen.view'],
    // ហាងអនឡាញ «ពេលក្រោយ» · គ្មានតួនាទីសកម្មមាន online.* · ព័ត៌មានការដឹកមួយៗ (view-order) ប្រើជាមួយការដឹកជញ្ជូន
    'ops/online/view-order.html': ['delivery.assign', 'cod.settle', 'delivery.create'],
    'ops/online/create-order.html': ['online.accept'],
    'ops/online/': ['online.view', 'online.accept'],
    'ops/delivery/settle-cod.html': ['cod.settle'],
    'ops/delivery/new-delivery.html': ['delivery.create'],
    'ops/delivery/tasks.html': ['delivery.deliver'],
    'ops/delivery/my-deliveries.html': ['delivery.deliver'],
    'ops/delivery/my-cash.html': ['delivery.deliver'],
    'ops/delivery/delivery.html': ['delivery.assign', 'cod.settle'],
    'ops/delivery/': ['delivery.deliver', 'delivery.assign', 'cod.settle'],
    'ops/catalog/': ['product.manage', 'price.override']
};
// ផ្ទាំងដើមបម្រុង ពេលផ្ទាំងដើមនៃតួនាទីមិនមានសិទ្ធិ (តួនាទីថ្មីដែលម្ចាស់ក្រុមហ៊ុនបង្កើត)
const HOME_FALLBACKS = ['admin/dashboard/dashboard.html', 'manager/dashboard/dashboard.html', 'cashier/terminal/pos-terminal.html', 'cashier/tables/tables.html',
    'cashier/display/kitchen.html', 'manager/stock/stock.html', 'manager/purchase/purchase-orders.html', 'manager/invoices/invoices.html', 'admin/bills/bills.html',
    'ops/online/online-orders.html', 'ops/delivery/delivery.html', 'manager/reports/sales-report.html'];
const PAGE_AREA_RE = /(?:^|\/)((?:admin|manager|cashier|ops)\/[^?#]*)$/;

function pagePathKey(path) {
    const m = String(path || '').replace(/\\/g, '/').split(/[?#]/)[0].match(PAGE_AREA_RE);
    return m ? m[1] : '';
}
/* សិទ្ធិដែលទំព័រត្រូវការ · null = ទំព័រមិនការពារ (ចូលប្រើ ផ្ទាំងកម្មវិធី មគ្គុទ្ទេសក៍ Telegram) */
function pagePerms(path) {
    const key = pagePathKey(path);
    if (!key) return null;
    if (PAGE_PERMS[key]) return PAGE_PERMS[key];
    const dir = Object.keys(PAGE_PERMS).filter(k => k.endsWith('/') && key.startsWith(k)).sort((a, b) => b.length - a.length)[0];
    return dir ? PAGE_PERMS[dir] : [];
}
/* ===== មុខងារសាខា (ដំណាក់កាលទី 3) =====
   ប្រភេទអាជីវកម្មនីមួយៗមានមុខងារលំនាំដើម · ម្ចាស់ក្រុមហ៊ុនបិទ/បើកតាមសាខានៅ «ប្រភេទអាជីវកម្ម និងទីតាំង»
   ធាតុម៉ឺនុយ ក្រឡាកម្មវិធី កាតផ្ទាំងគ្រប់គ្រង និងទំព័រ បង្ហាញតែពេល មុខងារសាខាបើក និង can(perm)
   ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេពិនិត្យមុខងារសាខាលើរាល់ API (ឧ. សាខាគ្មានបញ្ជរ មិនអាចបើកវេនបាន) */
const FEATURE_TAGS = {
    till: 'បញ្ជរគិតលុយ (វេន ថតប្រាក់ ការអនុម័ត ករណីមិនប្រក្រតី)',
    tables: 'តុ និងបញ្ជូនម្ហូបច្រើនដង',
    kitchen: 'អេក្រង់ផ្ទះបាយ និងអេក្រង់បារភេសជ្ជៈ',
    recipe: 'រូបមន្ត · បិទស្តុកប្រចាំថ្ងៃ និងម្ហូបខូច',
    markdown: 'បញ្ចុះតម្លៃទំនិញជិតផុតកំណត់',
    invoices: 'វិក្កយបត្រលក់ដុំ និងបំណុលអតិថិជន',
    cycleCount: 'រាប់ស្តុកតាមកាលវិភាគ',
    stockRequest: 'ស្នើសុំស្តុកពីឃ្លាំងកណ្តាល',
    warehouse: 'ឃ្លាំងកណ្តាល (អនុម័តសំណើ រៀបចំ វេចខ្ចប់ ផ្ញើ)',
    online: 'ការកម្មង់ពីផេក ទូរស័ព្ទ និងអ្នកផ្តល់ប្រឹក្សា (OBM/OCM/OSM)',
    delivery: 'ដឹកជញ្ជូន ក្រុមហ៊ុនបញ្ញើ (VET/J&T/កាពីតូល) និង COD'
};
const LATER_FEATURES = [];
const FEATURE_PRESETS = {
    mart: { till: true, tables: false, kitchen: false, recipe: false, markdown: true, invoices: true, cycleCount: true, stockRequest: true, warehouse: false, online: true, delivery: true },
    clinic: { till: true, tables: false, kitchen: false, recipe: false, markdown: true, invoices: true, cycleCount: true, stockRequest: true, warehouse: false, online: true, delivery: true },
    restaurant: { till: true, tables: true, kitchen: false, recipe: true, markdown: false, invoices: false, cycleCount: false, stockRequest: true, warehouse: false, online: false, delivery: true },
    warehouse: { till: false, tables: false, kitchen: false, recipe: false, markdown: false, invoices: false, cycleCount: true, stockRequest: false, warehouse: true, online: false, delivery: false },
    online: { till: false, tables: false, kitchen: false, recipe: false, markdown: true, invoices: false, cycleCount: true, stockRequest: true, warehouse: false, online: true, delivery: true }
};
const BRANCH_CFG_KEY = 'pos_ops_branch_cfg';
function branchTypeOf(branchId) {
    const biz = businessOf(branchId || ACTIVE_BRANCH_ID);
    return biz && FEATURE_PRESETS[biz.type] ? biz.type : 'mart';
}
function featurePreset(branchId) {
    return Object.assign({}, FEATURE_PRESETS[branchTypeOf(branchId)]);
}
/* មុខងារសាខា៖ លំនាំដើមតាមប្រភេទ + ការកំណត់របស់ម្ចាស់ក្រុមហ៊ុន · «restaurant» (ឈ្មោះចាស់) = recipe */
function branchFeatures(branchId) {
    const id = branchId || ACTIVE_BRANCH_ID;
    const stored = (posRead(BRANCH_CFG_KEY, {}) || {})[id] || {};
    const f = Object.assign(featurePreset(id), pickFeatureKeys(stored));
    if (stored.recipe === undefined && stored.stock) f.recipe = stored.stock === 'recipeDaily';
    if (branchHasTill(id) === false) f.till = false;
    LATER_FEATURES.forEach(k => { f[k] = false; });
    // ប្រភេទឃ្លាំងជានិច្ចជាអ្នកអនុម័តសំណើ · សាខាផ្សេងមិនអាចជាឃ្លាំងបានទេ
    f.warehouse = branchTypeOf(id) === 'warehouse';
    if (f.warehouse) f.stockRequest = false;
    return f;
}
function pickFeatureKeys(o) { const r = {}; Object.keys(FEATURE_TAGS).forEach(k => { if (o[k] !== undefined) r[k] = !!o[k]; }); return r; }
function featureOn(tag, branchId) {
    if (!tag) return true;
    const t = tag === 'restaurant' ? 'recipe' : tag;
    return !!branchFeatures(branchId)[t];
}
/* ទំព័រ → មុខងារសាខាដែលត្រូវការ (ទំព័រមិនក្នុងបញ្ជី = គ្រប់សាខា) */
const PAGE_FEATURES = {
    'cashier/terminal/': 'till', 'cashier/shift/': 'till', 'cashier/receipts/': 'till',
    'manager/shifts/': 'till', 'manager/cash/': 'till', 'manager/exceptions/': 'till',
    // កាលវិភាគវេនបញ្ជរ និងរបាយការណ៍ចំណូលពីការលក់ · មិនមាននៅឃ្លាំងកណ្តាល (គ្មានបញ្ជរ)
    'admin/reports/profit-report.html': 'till', 'admin/discounts/': 'markdown',
    // សំណើលុប/ប្រគល់ពីអ្នកគិតលុយ និងរបាយការណ៍លក់តាមបញ្ជរ · ម៉ាស៊ីនមេពិតក៏ត្រូវបដិសេធនៅសាខាគ្មានបញ្ជរដែរ
    'manager/approvals/': 'till', 'manager/reports/sales-report.html': 'till',
    'cashier/tables/': 'tables', 'cashier/table/': 'tables',
    'ops/kitchen/': 'kitchen', 'cashier/display/kitchen.html': 'kitchen',
    'manager/daily-close/': 'recipe', 'manager/waste/': 'recipe', 'admin/reports/daily-variance.html': 'recipe',
    'manager/discounts/': 'markdown',
    'ops/online/view-order.html': 'delivery', 'ops/online/': 'online', 'ops/delivery/': 'delivery',
    'manager/invoices/': 'invoices', 'manager/customers/': 'invoices',
    'manager/stock-count/': 'cycleCount',
    'manager/stock-request/': 'stockRequest',
    'manager/warehouse/': 'warehouse'
};
function pageFeatureOf(key) {
    if (!key) return '';
    if (PAGE_FEATURES[key]) return PAGE_FEATURES[key];
    const dir = Object.keys(PAGE_FEATURES).filter(k => k.endsWith('/') && key.startsWith(k)).sort((a, b) => b.length - a.length)[0];
    return dir ? PAGE_FEATURES[dir] : '';
}
function pageFeature(path) { return pageFeatureOf(pagePathKey(path)); }

/* អ្នកប្រើដែលមានសាខាច្រើន (ម្ចាស់ក្រុមហ៊ុន ឬអ្នកគ្រប់គ្រងតំបន់) — អាចមើលទិដ្ឋភាពរួមតាមវិសាលភាព */
function isMultiBranchUser(personId) {
    const id = personId || sessionUserId();
    const p = personById(id);
    return !!p && branchesOf(p).length > 1;
}
function isAreaManagerId(personId) {
    const p = personById(personId || sessionUserId());
    const r = roleOfPerson(p);
    if (!p || !r || r.id === 'owner') return false;
    return (r.id === 'area_manager' || (r.scope === 'some' && (r.perms || []).includes('dashboard.branch'))) && branchesOf(p).length > 1;
}
function isMultiBranchOverviewUser(personId) {
    const id = personId || sessionUserId();
    if (!id) return false;
    return canFor(id, 'dashboard.owner') || isAreaManagerId(id);
}

/* ទំព័រដែលធ្វើការតែក្នុងសាខាមួយ (បើបើកពីវិសាលភាព «ទាំងអស់» ឬ «អាជីវកម្ម» ត្រូវជ្រើសសាខាសិន) */
const BRANCH_ONLY_PATHS = [
    'cashier/terminal/', 'cashier/shift/', 'cashier/receipts/', 'cashier/tables/', 'cashier/table/', 'cashier/display/',
    'ops/kitchen/', 'manager/stock-count/', 'manager/daily-close/', 'manager/waste/',
    'manager/stock/create-adjustment.html', 'manager/stock/create-stock-in.html',
    'manager/stock-transfer/create-transfer.html', 'manager/stock-request/create-request.html',
    'manager/shifts/', 'manager/cash/', 'manager/roster/', 'manager/exceptions/', 'manager/dashboard/'
];
function isBranchOnlyPage(path) {
    const key = pagePathKey(path);
    if (!key) return false;
    return BRANCH_ONLY_PATHS.some(p => p.endsWith('/') ? key.startsWith(p) : key === p);
}

/* បុគ្គលិកម្នាក់បើកទំព័រនេះបានទេ (សិទ្ធិ + មុខងារសាខា) */
/* ម្ចាស់ក្រុមហ៊ុនមិនឈរបញ្ជរ៖ ផ្ទាំងគិតលុយ បើក/បិទវេន និងវិក្កយបត្រក្នុងវេន បិទសម្រាប់ម្ចាស់ក្រុមហ៊ុន
   (ការលក់ វេន និងសាច់ប្រាក់ មើលបានពីទិដ្ឋភាពរួម របាយការណ៍ និងឧបករណ៍សាខា) */
const OWNER_BLOCKED_PATHS = ['cashier/terminal/', 'cashier/shift/', 'cashier/receipts/'];
const OWNER_POS_BLOCKED_MSG = 'ម្ចាស់ក្រុមហ៊ុនមិនប្រើផ្ទាំងគិតលុយទេ · មើលការលក់ វេន និងសាច់ប្រាក់នៅទិដ្ឋភាពរួម និងរបាយការណ៍';
function ownerBlockedPath(personId, path) {
    const key = pagePathKey(path);
    return isOwnerId(personId) && OWNER_BLOCKED_PATHS.some(pre => key.startsWith(pre));
}
function canOpenPathFor(personId, path, branchId) {
    const key = pagePathKey(path);
    const perms = pagePerms(path);
    if (perms === null) return true;
    if (ownerBlockedPath(personId, path)) return false;
    // ទិដ្ឋភាពរួមម្ចាស់ក្រុមហ៊ុន & សង្ខេបសាខា៖ អនុញ្ញាតទាំង dashboard.owner និងអ្នកគ្រប់គ្រងតំបន់ (កំណត់ត្រឹមសាខារបស់ខ្លួន)
    if ((key.startsWith('admin/dashboard/') || key === 'admin/branches/branch-summary.html') && isMultiBranchOverviewUser(personId)) {
        if (!branchId) return true;
        return branchesOf(personById(personId)).includes(branchId);
    }
    const f = pageFeature(path);
    if (f && typeof featureOn === 'function') {
        if (branchId) {
            if (!featureOn(f, branchId)) return false;
        } else {
            // បើអ្នកប្រើមានសាខាច្រើន ហើយកំពុងនៅវិសាលភាព ទាំងអស់/អាជីវកម្ម៖ ពិនិត្យថាសាខាណាមួយក្នុងវិសាលភាពមានមុខងារនេះ
            const p = personById(personId);
            const sess = lsGet('pos_session', null);
            const vs = sess && sess.userId === personId ? sess.viewScope : null;
            if (vs && vs.level && vs.level !== 'branch' && p && branchesOf(p).length > 1) {
                const candidates = isBranchOnlyPage(path) ? branchesOf(p) : scopeBranchIds(vs, personId);
                if (!candidates.some(bid => featureOn(f, bid))) return false;
            } else if (!featureOn(f)) {
                return false;
            }
        }
    }
    if (branchId) return perms.some(p => canFor(personId, p, { branchId }));
    const p = personById(personId);
    const sess = lsGet('pos_session', null);
    const vs = sess && sess.userId === personId ? sess.viewScope : null;
    if (vs && vs.level && vs.level !== 'branch' && p && branchesOf(p).length > 1) {
        const candidates = isBranchOnlyPage(path) ? branchesOf(p) : scopeBranchIds(vs, personId);
        return candidates.some(bid => perms.some(pm => canFor(personId, pm, { branchId: bid })));
    }
    return perms.some(pm => canFor(personId, pm));
}
/* href ទាក់ទងនឹងទំព័របច្ចុប្បន្ន (../stock/x.html) ឬពីឫស (manager/stock/x.html) */
function canOpenPage(href) {
    const id = sessionUserId();
    if (!id) return false;
    const path = /^(admin|manager|cashier|ops|apps|telegram|guide)\//.test(href) ? href : new URL(href, location.href).pathname;
    return canOpenPathFor(id, path);
}
// ឈ្មោះចាស់ (ទំព័រមួយចំនួននៅហៅ)
function roleCanAccessPath(roleOrId, path) { return canOpenPathFor(personById(roleOrId) ? roleOrId : sessionUserId(), path); }

/* ផ្ទាំងដើមរបស់បុគ្គលិកម្នាក់៖ ម្ចាស់ក្រុមហ៊ុន & អ្នកគ្រប់គ្រងតំបន់ (សាខាច្រើន) → ទិដ្ឋភាពរួម · ផ្សេងទៀត → ផ្ទាំងដើមនៃតួនាទី */
/* សាខារបស់វគ្គចូលប្រើ (អានស្រស់ ព្រោះទំព័រចូលប្រើមានសាខាឧបករណ៍) → សាខាដំបូងក្នុងវិសាលភាព */
function sessionBranchFor(personId) {
    const s = lsGet('pos_session', null);
    if (s && s.userId === personId && s.branchId && String(s.branchId).toUpperCase() !== 'ALL') return s.branchId;
    return branchesOf(personById(personId))[0] || '';
}
function homeOf(personId, branchId) {
    const p = personById(personId);
    const r = roleOfPerson(p);
    if (!r) return 'index.html';
    if (isMultiBranchOverviewUser(personId) && branchesOf(p).length > 1) return 'admin/dashboard/dashboard.html';
    const b = branchId || sessionBranchFor(personId);
    // ភោជនីយដ្ឋាន៖ អ្នកគិតលុយចាប់ផ្តើមនៅផ្ទាំងគិតលុយ (ប៊ូតុង «តុ» = កម្មង់តាមតុ · គ្មានតុ = ខ្ចប់យកទៅ)
    const home = r.home === 'cashier/terminal/pos-terminal.html' ? cashierStartPage(b) : r.home;
    const list = [home].concat(HOME_FALLBACKS).filter(Boolean);
    return list.find(h => canOpenPathFor(personId, h, b)) || 'apps/home/home.html';
}

function cashierStartPage(branchId) {
    return 'cashier/terminal/pos-terminal.html';
}

function normalizeRole(role) {
    const r = String(role || '').trim().toLowerCase();
    if (r === 'owner') return 'admin';
    if (r === 'rider') return 'delivery';
    return ROLE_REGISTRY[r] ? r : '';
}
function roleConfig(role) {
    const k = normalizeRole(role);
    return k ? ROLE_REGISTRY[k] : NO_ROLE;
}
const ROLE_NAME = Object.fromEntries(Object.entries(ROLE_REGISTRY).map(([k, v]) => [k, v.label]));
const ROLE_HOME = Object.fromEntries(Object.entries(ROLE_REGISTRY).map(([k, v]) => [k, v.home]));

/* ផ្ទាំងដើម៖ លេខសម្គាល់បុគ្គលិក → homeOf · ប្រភេទតួនាទីរបស់អ្នកចូលប្រើ → homeOf(អ្នកចូលប្រើ) · ផ្សេងទៀត → ផ្ទាំងដើមលំនាំដើម */
function roleHomeOf(roleOrId) {
    if (personById(roleOrId)) return homeOf(roleOrId);
    const me = sessionUserId();
    if (me && (roleOf(me) === normalizeRole(roleOrId) || (personById(me) || {}).roleId === roleOrId)) return homeOf(me);
    const r = roleById(roleOrId);
    return r ? r.home : roleConfig(roleOrId).home;
}

runSchemaMigrations();

const ALL_STAFF = loadAllPeople();
const SHOP_STAFF = loadStaff();
/* បុគ្គលិកនៃសាខាដែលកំពុងប្រើ (p.branchId · គំរូ BR-01) · ម្ចាស់ក្រុមហ៊ុនជាកម្មសិទ្ធិគ្រប់សាខា */
const BRANCH_STAFF = SHOP_STAFF.filter(p => p.role === 'admin' || branchesOf(p).includes(ACTIVE_BRANCH_ID));
const CASHIERS = BRANCH_STAFF.filter(p => p.active && p.role === 'cashier');
const MANAGERS = BRANCH_STAFF.filter(p => p.active && p.role === 'manager');
const ADMINS = SHOP_STAFF.filter(p => p.active && p.role === 'admin');

const REGISTERS = branchRegisters(ACTIVE_BRANCH_ID);
const ALL_REGISTERS = REGISTERS;


function personById(id) {
    return ALL_STAFF.find(p => p.id === id) || null;
}

function personName(id) {
    const p = personById(id);
    return p ? p.name : '—';
}

/* សមាជិកភាព៖ ហាងតែមួយដែលគណនីនេះជាកម្មសិទ្ធិ ឬធ្វើការ */
function membershipsOf(personId) {
    const p = personById(personId);
    if (!p || !p.active) return [];
    return [{ personId, shopId: p.shopId || 'SHOP-01', role: p.role, roleId: p.roleId }];
}

function isMemberOf(personId, shopId) {
    return membershipsOf(personId).some(m => m.shopId === shopId);
}

/* រូបប្រវត្តិរូប — shared/assets/avatars/<លេខសម្គាល់>.svg (ឬ data URI បង្កើតស្វ័យប្រវត្តិសម្រាប់បុគ្គលិកបន្ថែមថ្មី · គ្មាន 404) */
const SEEDED_AVATAR_IDS = new Set([
    'ADM-01', 'ADM-02',
    'MGR-01', 'MGR-02', 'MGR-03', 'MGR-04', 'MGR-05', 'MGR-07', 'MGR-08', 'MGR-09', 'MGR-10', 'MGR-11', 'MGR-12',
    'CAS-01', 'CAS-02', 'CAS-03', 'CAS-04', 'CAS-05', 'CAS-06', 'CAS-07', 'CAS-08', 'CAS-09', 'CAS-10',
    'CAS-11', 'CAS-12', 'CAS-13', 'CAS-14', 'CAS-15', 'CAS-16', 'CAS-17', 'CAS-18', 'CAS-19',
    'DEL-01', 'DEL-02', 'DEL-03', 'FIN-01', 'KIT-01', 'KIT-02', 'PUR-01', 'SLS-01', 'STK-01'
]);

function defaultAvatarDataUri(idOrPerson) {
    const p = typeof idOrPerson === 'object' && idOrPerson ? idOrPerson : personById(idOrPerson);
    const key = String((p && p.id) || idOrPerson || 'STAFF');
    const h = Math.abs(hashStr(key));
    const palettes = [
        ['#ECFDF5', '#047857'], ['#E0F2FE', '#0369A1'], ['#FEF3C7', '#D97706'],
        ['#FCE7F3', '#BE185D'], ['#EDE9FE', '#6D28D9'], ['#FFEDD5', '#C2410C'], ['#E2E8F0', '#334155']
    ];
    const roleMap = { admin: ['#ECFDF5', '#047857'], manager: ['#E0E7FF', '#4338CA'], cashier: ['#CFFAFE', '#0891B2'], kitchen: ['#ECFDF5', '#047857'], sales: ['#FCE7F3', '#BE185D'], finance: ['#FEF3C7', '#B45309'], purchaser: ['#E0F2FE', '#0369A1'], rider: ['#FFEDD5', '#EA580C'] };
    const [bg, coat] = (p && roleMap[p.role]) || palettes[h % palettes.length];
    const skins = ['#E8B48C', '#E3A97C', '#D89B6C', '#CF9164'];
    const skin = skins[h % skins.length];
    const longHair = (h >> 2) % 2 === 1;
    const hair = longHair
        ? '<path d="M58 150V96c0-28 19-46 42-46s42 18 42 46v54h-15V101c-8-12-20-18-27-18s-19 6-27 18v49z" fill="#1E293B"/><path d="M64 90c6-20 20-32 36-32 18 0 31 12 36 32-11-9-23-13-36-13s-25 4-36 13z" fill="#1E293B"/>'
        : '<path d="M62 92c0-26 18-42 38-42s38 16 38 42c-8-10-20-16-38-16s-30 6-38 16z" fill="#0F172A"/>';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><rect width="200" height="200" fill="${bg}"/>${longHair ? hair.split('</path>')[0] + '</path>' : ''}<path d="M30 200c4-38 34-58 70-58s66 20 70 58z" fill="${coat}"/><path d="M86 128h28v22c0 8-28 8-28 0z" fill="${skin}" opacity=".88"/><ellipse cx="100" cy="98" rx="36" ry="40" fill="${skin}"/>${longHair ? hair.split('</path>')[1] + '</path>' : hair}<circle cx="87" cy="100" r="3.6" fill="#1f2937"/><circle cx="113" cy="100" r="3.6" fill="#1f2937"/><path d="M89 117c6 5 16 5 22 0" stroke="#7c3f2a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M70 168c10 8 50 8 60 0" stroke="#ffffff" stroke-opacity=".35" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function avatarSrc(id) {
    if (pHasCustomAvatar(id)) return pCustomAvatar(id);
    if (SEEDED_AVATAR_IDS.has(String(id || ''))) {
        const root = (typeof document !== 'undefined' && document.body && document.body.dataset.roleRoot) || DATA_SCRIPT_ROOT || '.';
        return `${root}/shared/assets/avatars/${id}.svg`;
    }
    return defaultAvatarDataUri(id);
}
function pCustomAvatar(id) { const p = personById(id); return (p && p.avatar) || ''; }
function pHasCustomAvatar(id) { return !!pCustomAvatar(id); }

function avatarHtml(id, cls) {
    const p = personById(id);
    if (!p) return '';
    const c = cls || 'w-8 h-8';
    return `<span class="${c} rounded-full overflow-hidden inline-flex items-center justify-center flex-shrink-0 bg-slate-200 text-slate-600 font-semibold text-[11px] relative">${p.initials || '?'}<img src="${avatarSrc(id)}" alt="${escapeText(p.name || '')}" loading="lazy" class="absolute inset-0 w-full h-full object-cover" onerror="this.src='${defaultAvatarDataUri(p)}'"></span>`;
}

/* រូបតំណាងលំនាំដើមសម្រាប់អតិថិជន (ក្រុមហ៊ុន/បុគ្គល) និងអ្នកផ្គត់ផ្គង់ (SVG ស្អាតច្បាស់) */
function partyAvatarSvgUri(party, kind) {
    const obj = party || {};
    const isSupplier = kind === 'supplier';
    const isPerson = !isSupplier && obj.type === 'person';
    const bg = isSupplier ? '#FFF7ED' : isPerson ? '#EFF6FF' : '#ECFDF5';
    const fg = isSupplier ? '#C2410C' : isPerson ? '#1D4ED8' : '#047857';
    const ac = isSupplier ? '#FDBA74' : isPerson ? '#93C5FD' : '#6EE7B7';
    let art = '';
    if (isSupplier) {
        art = `<rect x="20" y="44" width="46" height="34" rx="5" fill="${fg}"/><path d="M66 54h18l12 13v11H66z" fill="${ac}"/><rect x="70" y="58" width="12" height="9" rx="2" fill="#fff" opacity=".85"/><circle cx="35" cy="80" r="8" fill="#1E293B"/><circle cx="35" cy="80" r="3.5" fill="#fff"/><circle cx="80" cy="80" r="8" fill="#1E293B"/><circle cx="80" cy="80" r="3.5" fill="#fff"/>`;
    } else if (isPerson) {
        art = `<circle cx="58" cy="44" r="16" fill="${fg}"/><path d="M30 88c3-18 15-26 28-26s25 8 28 26z" fill="${fg}"/>`;
    } else {
        art = `<rect x="28" y="28" width="40" height="60" rx="5" fill="${fg}"/><rect x="68" y="46" width="22" height="42" rx="4" fill="${ac}"/><rect x="36" y="37" width="8" height="8" rx="1.5" fill="#fff" opacity=".9"/><rect x="52" y="37" width="8" height="8" rx="1.5" fill="#fff" opacity=".9"/><rect x="36" y="51" width="8" height="8" rx="1.5" fill="#fff" opacity=".9"/><rect x="52" y="51" width="8" height="8" rx="1.5" fill="#fff" opacity=".9"/><rect x="43" y="70" width="10" height="18" rx="2" fill="#fff" opacity=".9"/>`;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 116 116"><rect width="116" height="116" rx="24" fill="${bg}"/>${art}</svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
function partyAvatarHtml(party, kind, sizeCls) {
    const sz = sizeCls || 'w-10 h-10';
    return `<span class="${sz} rounded-xl overflow-hidden border border-slate-200/80 flex-shrink-0 inline-flex items-center justify-center bg-slate-50"><img src="${partyAvatarSvgUri(party, kind)}" alt="" class="w-full h-full object-cover"></span>`;
}

/* លេខសម្ងាត់ដែលអ្នកគ្រប់គ្រងកំណត់ឡើងវិញ (ទំព័រការកំណត់) ឈ្នះលើតម្លៃលំនាំដើម */
/* លេខសម្ងាត់ចាស់ 4 ខ្ទង់ដែលកំណត់មុនពេលប្តូរទៅ 6 ខ្ទង់ មិនប្រើទៀតទេ · ត្រឡប់ទៅលេខលំនាំដើម */
(function migratePins() {
    const custom = posRead('pos_pins', null);
    if (!custom) return;
    const kept = {};
    Object.keys(custom).forEach(id => { if (/^\d{6}$/.test(custom[id])) kept[id] = custom[id]; });
    if (Object.keys(kept).length !== Object.keys(custom).length) posWrite('pos_pins', kept);
})();

function effectivePin(id) {
    const custom = posRead('pos_pins', {});
    const p = personById(id);
    return custom[id] || (p ? p.pin : '');
}

/* PIN_PROOF៖ ការវាយ PIN ត្រឹមត្រូវចុងក្រោយ (ក្នុងទំព័រនេះ) · decideApproval ត្រូវការវា → គ្មាន PIN = គ្មានការអនុម័ត */
const PIN_PROOF = {};
function verifyPin(id, pin) {
    const p = personById(id);
    const ok = !!p && p.active && String(pin) === effectivePin(id);
    if (ok) PIN_PROOF[id] = Date.now();
    return ok;
}
function pinProofFresh(id) { return !!PIN_PROOF[id] && Date.now() - PIN_PROOF[id] < 120000; }

/* ===== គណនីចូលប្រើ៖ អ៊ីមែល ឬលេខទូរស័ព្ទ + ពាក្យសម្ងាត់ =====
   លេខទូរស័ព្ទវាយបានគ្រប់ទម្រង់ (012 345 678 · 012345678 · +855 12 345 678)
   ពាក្យសម្ងាត់ដែលកំណត់ឡើងវិញ (pos_passwords) ឈ្នះលើតម្លៃលំនាំដើម */
function normPhone(s) {
    let d = String(s || '').replace(/\D/g, '');
    if (d.startsWith('855')) d = d.slice(3);
    if (d && d[0] !== '0') d = '0' + d;
    return d;
}

function effectivePassword(id) {
    const custom = posRead('pos_passwords', {});
    const p = personById(id);
    return custom[id] || (p ? p.password || '' : '');
}

/* ឈ្មោះអ្នកប្រើ៖ កំណត់ដោយម្ចាស់ក្រុមហ៊ុន (p.username) · គំរូនេះយកផ្នែកមុខ @ នៃអ៊ីមែល (makara@… → makara)
   ប្រព័ន្ធពិត៖ ឈ្មោះអ្នកប្រើមិនជាន់គ្នាទូទាំងប្រព័ន្ធ (ពិនិត្យនៅម៉ាស៊ីនមេពេលបង្កើតគណនី) */
function usernameOf(p) {
    if (!p) return '';
    return String(p.username || (p.email || '').split('@')[0] || '').toLowerCase();
}

/* រកគណនីតាម អ៊ីមែល (មាន @) · លេខទូរស័ព្ទ (9 ខ្ទង់ឡើង) · ឬឈ្មោះអ្នកប្រើ */
function findAccount(identifier) {
    const q = String(identifier || '').trim();
    if (!q) return null;
    const all = ALL_STAFF;
    if (q.includes('@')) return all.find(p => (p.email || '').toLowerCase() === q.toLowerCase()) || null;
    const d = normPhone(q);
    if (/^[\d\s+()-]+$/.test(q)) return d.length >= 9 ? all.find(p => p.phone && normPhone(p.phone) === d) || null : null;
    const u = q.toLowerCase();
    return all.find(p => usernameOf(p) === u) || null;
}

/* ត្រឡប់ { person } ពេលត្រឹមត្រូវ · { error: 'bad' } មិនប្រាប់ថាខុសត្រង់ណា · { error: 'inactive' } គណនីផ្អាក */
/* ការចូលប្រើដោយពាក្យសម្ងាត់ · dev = បញ្ជរដែលបានចុះឈ្មោះលើកុំព្យូទ័រនេះ ឬ null */
function verifyLogin(identifier, password, dev) {
    const p = findAccount(identifier);
    if (!p || !effectivePassword(p.id) || effectivePassword(p.id) !== String(password)) return { error: 'bad' };
    if (!p.active) return { error: 'inactive', person: p };
    // តួនាទីមិនស្គាល់ ឬត្រូវបានលុប → មិនអនុញ្ញាតចូល (បិទជានិច្ច)
    if (!roleOfPerson(p)) return { error: 'norole', person: p };
    return { person: p };
}

/* ការចូលប្រើទូទៅនៃប្រព័ន្ធ BMS (ពាក្យសម្ងាត់ និង PIN)៖
   · របៀបទូទៅ BMS (dev = null)៖ គ្រប់តួនាទី (ម្ចាស់ក្រុមហ៊ុន អ្នកគ្រប់គ្រង អ្នកគិតលុយ ផ្ទះបាយ អ្នកដឹក…) ចូលប្រើបានធម្មតា រួចបញ្ជូនទៅផ្ទាំងតាមតួនាទី
   · របៀបបញ្ជរដែលបានចុះឈ្មោះ (dev != null · សម្រាប់ម៉ាស៊ីន POS)៖ ចូលបានតែបុគ្គលិកនៃហាង និងសាខានោះ ឬម្ចាស់ក្រុមហ៊ុន
   លទ្ធផល៖ '' = អនុញ្ញាត · shop · branch */
function loginBlockReason(p, dev) {
    if (!p) return 'shop';
    if (!roleOfPerson(p)) return 'role';
    if (dev) {
        if (dev.shopId !== (p.shopId || 'SHOP-01')) return 'shop';
        if (!branchesOf(p).includes(dev.branchId || 'BR-01')) return 'branch';
        return '';
    }
    return '';
}

function isManagerPage() {
    return !!document.body && (document.body.id === 'managerPortal' || document.body.id === 'adminPortal');
}

function currentActorId() {
    if (typeof SESSION !== 'undefined' && SESSION && SESSION.userId) return SESSION.userId;
    return isManagerPage() ? ME_MANAGER : ME_CASHIER;
}

/* ===== ការកំណត់ (អ្នកគ្រប់គ្រងកែប្រែនៅទំព័រការកំណត់ — ឯកសាររចនាលេខ 02 ផ្នែក 5.7) ===== */

/* ធនាគារនៅកម្ពុជាដែលភ្ជាប់បាគង (កូដ KHQR មួយ អតិថិជនស្កេនពីកម្មវិធីធនាគារណាក៏បាន)
   ហាងជ្រើសគណនីទទួលប្រាក់នៅការកំណត់ → អ្នកគិតលុយជ្រើសធនាគារពេលបង្ហាញកូដ · ការលក់រក្សា pay.bank
   short = អក្សរកាត់ (ពេលគ្មានឡូហ្គោ) · logo = រូបការ៉េក្នុង shared/assets · ការលក់ចាស់គ្មាន bank → «បាគង» */
const PAY_BANKS = {
    aba: { name: 'ABA Bank', short: 'ABA', logo: 'shared/assets/ABA.png' },
    acleda: { name: 'ACLEDA Bank', short: 'AC', logo: 'shared/assets/AC.png' },
    canadia: { name: 'Canadia Bank', short: 'CB', logo: 'shared/assets/banks/canadia.svg' },
    wing: { name: 'Wing', short: 'W', logo: 'shared/assets/banks/wing.svg' },
    truemoney: { name: 'TrueMoney', short: 'TM', logo: 'shared/assets/banks/truemoney.svg' },
    emoney: { name: 'eMoney', short: 'eM', logo: 'shared/assets/banks/emoney.svg' },
    rhb: { name: 'RHB Bank', short: 'RHB', logo: 'shared/assets/banks/rhb.svg' },
    prince: { name: 'Prince', short: 'PB', logo: 'shared/assets/banks/prince.svg' },
    sathapana: { name: 'Sathapana', short: 'SB', logo: 'shared/assets/banks/sathapana.svg' },
    chipmong: { name: 'Chip Mong', short: 'CM', logo: 'shared/assets/banks/chipmong.svg' }
};

const POS_SETTINGS_DEFAULTS = {
    fxRate: 4100,
    nbcRate: 0,
    varianceTolerance: 5,
    drawerLimitUSD: 500,
    drawerLimitKHR: 2000000,
    defaultFloatUSD: 200,
    defaultFloatKHR: 400000,
    khqrSeconds: 300,
    holdLimit: 5,
    /* គណនីធនាគារដែលហាងទទួលប្រាក់តាមកូដស្កេន KHQR (លំដាប់ = លំដាប់នៅបញ្ជរ) · account = លេខសម្គាល់បាគង */
    payBanks: [
        { id: 'aba', account: 'spgroup@abaa', on: true },
        { id: 'acleda', account: 'spgroup@aclb', on: true },
        { id: 'canadia', account: 'spgroup@cnba', on: true },
        { id: 'wing', account: '098 263 330', on: true },
        { id: 'truemoney', account: '098 263 330', on: true },
        { id: 'emoney', account: '', on: false },
        { id: 'rhb', account: 'spgroup@rhbb', on: false },
        { id: 'prince', account: '', on: false },
        { id: 'sathapana', account: '', on: false },
        { id: 'chipmong', account: '', on: false }
    ],
    /* សារនៅអេក្រង់អតិថិជនពេលគ្មានការលក់ (អតិបរមា 5) · icon៖ fa-tag fa-qrcode fa-money-bill-wave fa-receipt */
    cfdMessages: [
        { icon: 'fa-money-bill-wave', text: 'ទទួលសាច់ប្រាក់ជាដុល្លារ និងរៀល', on: true },
        { icon: 'fa-qrcode', text: 'ទូទាត់ងាយស្រួលដោយស្កេនបាគង', on: true },
        { icon: 'fa-receipt', text: 'សូមទទួលវិក្កយបត្រគ្រប់ពេលទិញទំនិញ', on: true }
    ],
    /* អ្នកគិតលុយមិនអាចបញ្ចុះតម្លៃទេ · អ្នកគ្រប់គ្រងបញ្ចុះតម្លៃទំនិញដោយខ្លួនឯងបានដល់ % នេះ · 0 = គ្រប់ការបញ្ចុះត្រូវម្ចាស់ក្រុមហ៊ុនអនុម័តមុន (លំនាំដើម) */
    managerDiscountLimit: 0,
    /* ច្បាប់អនុម័ត (ម្ចាស់ក្រុមហ៊ុនកែ)៖ លើសចំនួននេះ = ទៅម្ចាស់ក្រុមហ៊ុន · cashAutoUSD = ប្រាក់ខុសតិចជាងនេះទទួលដោយស្វ័យប្រវត្តិ */
    approvalRules: { discountPct: 30, voidUSD: 100, refundUSD: 50, dishCancelUSD: 25, cashAutoUSD: 1, cashOwnerUSD: 10, payoutUSD: 50, adjustUSD: 100, countUSD: 100, transferUSD: 100, poUSD: 1000, markdownPct: 0, supplierPayUSD: 1000 },
    /* វេនព្រឹក រសៀល យប់ — ហាងបើក 24 ម៉ោង · ចំនួនវេន = ម៉ោងបើកហាង ÷ ប្រមាណ 8 ម៉ោង (ស្រាវជ្រាវ §11) */
    shiftTemplates: [
        { code: 'A', name: 'វេនព្រឹក', start: '06:00', end: '14:00' },
        { code: 'B', name: 'វេនរសៀល', start: '14:00', end: '22:00' },
        { code: 'C', name: 'វេនយប់', start: '22:00', end: '06:00' }
    ],
    reasons: {
        void: ['វាយបញ្ចូលខុស', 'អតិថិជនប្តូរចិត្ត', 'ទូទាត់ខុសវិធី', 'ទំនិញខូច'],
        return: ['ទំនិញខូច ឬមានបញ្ហា', 'អតិថិជនប្តូរចិត្ត', 'ទិញខុសទំនិញ', 'ផុតកំណត់ប្រើប្រាស់'],
        discount: ['ទំនិញជិតផុតកំណត់', 'លក់យឺត', 'កញ្ចប់ខូចបន្តិច', 'ការផ្សព្វផ្សាយ'],
        payout: ['ទិញទឹកកក', 'ថ្លៃដឹកជញ្ជូន', 'សម្ភារសម្អាត', 'ចំណាយផ្សេងៗ'],
        holdDiscard: ['អតិថិជនមិនត្រឡប់មកវិញ', 'អតិថិជនលែងចង់ទិញ', 'បង្កើតខុស'],
        cover: ['ឈប់សម្រាក', 'ឈឺ', 'ប្តូរវេនគ្នា', 'ពេលមមាញឹក', 'ផ្សេងៗ']
    },
    shiftCodeSeq: 4,
    quickKeys: ['SPG-006', 'SPG-003', 'SPG-078', 'SPG-038', 'SPG-016', 'SPG-077'],
    /* ស្តុក៖ លក់បានទោះប្រព័ន្ធបង្ហាញថាអស់ (កត់ត្រាជាករណីមិនប្រក្រតី) · ការកែតម្រូវលើសដែនកំណត់
       ណាមួយ (ចំនួនឯកតា ឬតម្លៃលក់រាយ) ត្រូវបានកត់ត្រា · ការរាប់ស្តុកប្រចាំសប្តាហ៍ ឬប្រចាំខែ */
    allowNegativeStock: true,
    /* ការបែងចែកភារកិច្ច៖ អ្នកបង្កើតការបញ្ជាទិញ មិនអាចទទួលទំនិញនៃការបញ្ជាទិញនោះបាន (ម្ចាស់ក្រុមហ៊ុនលើកលែង) */
    adjustLimitQty: 10,
    adjustLimitUSD: 50,
    countSchedule: 'weekly',
    /* វេនលំនាំដើមរបស់បុគ្គលិកម្នាក់ៗ — template '' = មិនមានវេនប្រចាំ (ឧ. អ្នកគ្រប់គ្រង)
       dayOff៖ 0 = អាទិត្យ … 6 = សៅរ៍ · ម្នាក់មួយវេន 8 ម៉ោង × 6 ថ្ងៃ = 48 ម៉ោង/សប្តាហ៍ (ត្រឹមកំណត់ច្បាប់)
       វេនព្រឹក និងរសៀលមានអ្នកគិតលុយពីរនាក់ ថ្ងៃឈប់ខុសគ្នា · វេនយប់ទាំងពីរនាក់ឈប់ថ្ងៃអង្គារ ដូច្នេះអ្នកគ្រប់គ្រងជំនួស
       វេនយប់ (22:00–05:00 ជាម៉ោងយប់) ត្រូវបង់ប្រាក់ឈ្នួល 130% · ម៉ោងបន្ថែមពេលយប់ 200% (ប្រកាសលេខ 80 ឆ្នាំ 1999) */
    staffDefaults: {
        'CAS-01': { template: 'A', dayOff: 0 },
        'CAS-02': { template: 'B', dayOff: 1 },
        'CAS-03': { template: 'C', dayOff: 2 },
        'CAS-04': { template: 'B', dayOff: 4 },
        'CAS-05': { template: 'A', dayOff: 3 },
        'CAS-06': { template: 'C', dayOff: 2 },
        'MGR-01': { template: '', dayOff: 6 },
        'MGR-02': { template: '', dayOff: 0 },
        'MGR-03': { template: '', dayOff: 3 },
        // សាខាទួលគោក និងសែនសុខ បើក 06:00–22:00 (គ្មានវេនយប់)
        'CAS-07': { template: 'A', dayOff: 1 },
        'CAS-08': { template: 'A', dayOff: 4 },
        'CAS-09': { template: 'B', dayOff: 2 },
        'CAS-10': { template: 'B', dayOff: 5 },
        'MGR-04': { template: '', dayOff: 0 },
        'CAS-11': { template: 'A', dayOff: 0 },
        'CAS-12': { template: 'B', dayOff: 3 },
        'MGR-05': { template: '', dayOff: 6 },
        // ភោជនីយដ្ឋានបឹងកេងកង (BR-04) បើក 06:00–22:00 · អ្នកគិតលុយមួយនាក់ក្នុងមួយវេន
        'CAS-16': { template: 'A', dayOff: 1 },
        'CAS-17': { template: 'B', dayOff: 4 },
        'MGR-07': { template: '', dayOff: 2 },
        // គ្លីនិក SP Clinic (BR-07) និង SP Prevention (BR-08)
        'CAS-18': { template: 'A', dayOff: 0 },
        'CAS-19': { template: 'A', dayOff: 0 },
        'MGR-08': { template: '', dayOff: 0 },
        // សាខាម៉ាក NUTRA GLOW (BR-09) · THURA (BR-10) · VETRA (BR-11)
        'CAS-13': { template: 'A', dayOff: 0 },
        'MGR-10': { template: '', dayOff: 6 },
        'CAS-14': { template: 'A', dayOff: 1 },
        'MGR-11': { template: '', dayOff: 0 },
        'CAS-15': { template: 'A', dayOff: 4 },
        'MGR-12': { template: '', dayOff: 0 }
    }
};

/* ការកំណត់គំរូរបស់ហាងផ្សេង (ជំនួសតម្លៃលំនាំដើមខាងលើ) · v3៖ មានតែ DIGITECHKH ដូច្នេះទទេ */
const SHOP_SETTINGS_SEED = {
};

const SETTING_LABELS = {
    fxRate: 'អត្រាប្តូរប្រាក់ថ្ងៃនេះ',
    nbcRate: 'អត្រាផ្លូវការធនាគារជាតិ',
    varianceTolerance: 'ល្បឹមភាពខុសគ្នាសាច់ប្រាក់',
    drawerLimitUSD: 'ពិដានសាច់ប្រាក់ដុល្លារក្នុងថត',
    drawerLimitKHR: 'ពិដានសាច់ប្រាក់រៀលក្នុងថត',
    defaultFloatUSD: 'ប្រាក់បាតថតស្តង់ដារជាដុល្លារ',
    defaultFloatKHR: 'ប្រាក់បាតថតស្តង់ដារជារៀល',
    khqrSeconds: 'សុពលភាពកូដស្កេនបាគង',
    holdLimit: 'ការលក់ព្យួរអតិបរមាក្នុងមួយវេន',
    payBanks: 'ធនាគារទទួលប្រាក់',
    cfdMessages: 'សារនៅអេក្រង់អតិថិជន',
    managerDiscountLimit: 'ដែនកំណត់បញ្ចុះតម្លៃរបស់អ្នកគ្រប់គ្រង',
    approvalRules: 'ច្បាប់អនុម័ត (ពេលណាទៅម្ចាស់ក្រុមហ៊ុន)',
    shiftTemplates: 'គំរូវេន',
    reasons: 'បញ្ជីមូលហេតុ',
    quickKeys: 'ទំនិញញឹកញាប់',
    allowNegativeStock: 'លក់បានពេលប្រព័ន្ធបង្ហាញថាអស់ស្តុក',
    adjustLimitQty: 'ដែនកំណត់កែតម្រូវស្តុកជាឯកតា',
    adjustLimitUSD: 'ដែនកំណត់កែតម្រូវស្តុកជាតម្លៃលក់រាយ',
    countSchedule: 'កាលវិភាគរាប់ស្តុក',
    staffDefaults: 'វេនលំនាំដើមរបស់បុគ្គលិក'
};

function clone(v) {
    return JSON.parse(JSON.stringify(v));
}

function posSettings() {
    const stored = posRead(POS_KEYS.settings, null);
    const defaults = clone(POS_SETTINGS_DEFAULTS);
    // ហាងថ្មី៖ គ្មានគណនីធនាគាររបស់ហាងគំរូ · គ្មានវេនប្រចាំរបស់បុគ្គលិកគំរូ (បំពេញនៅការរៀបចំក្រុមហ៊ុន)
    if (!IS_DEMO_SHOP) {
        defaults.payBanks = defaults.payBanks.map(b => Object.assign(b, { account: '', on: false }));
        defaults.staffDefaults = {};
        Object.assign(defaults, clone(SHOP_SETTINGS_SEED[ACTIVE_SHOP_ID] || {}));
    }
    const base = IS_DEMO_SHOP ? POS_SETTINGS_DEFAULTS : (SHOP_SETTINGS_SEED[ACTIVE_SHOP_ID] || {});
    const s = Object.assign(defaults, (stored && stored.values) || {});
    if (!s.reasons) s.reasons = clone(POS_SETTINGS_DEFAULTS.reasons);
    if (!s.reasons.cover) s.reasons.cover = clone(POS_SETTINGS_DEFAULTS.reasons.cover);
    if (!s.shiftCodeSeq) s.shiftCodeSeq = 4;
    // ការកំណត់ដែលរក្សាទុកមុនពេលបន្ថែមបុគ្គលិកថ្មី៖ បុគ្គលិកដែលមិនទាន់មានក្នុងនោះប្រើតម្លៃលំនាំដើម
    s.staffDefaults = Object.assign(clone(base.staffDefaults || {}), s.staffDefaults || {});
    // ធនាគារដែលបន្ថែមក្នុងបញ្ជីក្រោយពេលរក្សាទុក → បិទជាលំនាំដើម
    const banks = (s.payBanks || []).filter(b => PAY_BANKS[b.id]);
    Object.keys(PAY_BANKS).forEach(id => { if (!banks.some(b => b.id === id)) banks.push({ id, account: '', on: false }); });
    s.payBanks = banks;
    return s;
}

function settingsHistory() {
    const stored = posRead(POS_KEYS.settings, null);
    return (stored && stored.history) || [];
}

function savePosSettings(values, actorId) {
    const before = posSettings();
    const stored = posRead(POS_KEYS.settings, { values: {}, history: [] });
    const changes = Object.keys(values)
        .filter(k => JSON.stringify(before[k]) !== JSON.stringify(values[k]))
        .map(k => ({ key: k, from: before[k], to: values[k] }));
    if (!changes.length) return [];
    stored.values = Object.assign({}, stored.values || {}, values);
    stored.history = [{ at: isoLocal(new Date()), by: actorId, changes }].concat(stored.history || []).slice(0, 50);
    posWrite(POS_KEYS.settings, stored);
    return changes;
}

function fxRate() {
    return Number(posSettings().fxRate) || 4100;
}

function managerDiscountLimit() {
    // ច្បាប់អនុម័ត (markdownPct) ឈ្នះ · តម្លៃចាស់ managerDiscountLimit សម្រាប់ទិន្នន័យដែលមិនទាន់កែច្បាប់
    const r = (posRead(POS_KEYS.settings, {}) || {}).values || {};
    const v = r.approvalRules && r.approvalRules.markdownPct != null ? Number(r.approvalRules.markdownPct) : Number(posSettings().managerDiscountLimit);
    return v >= 0 ? v : 0;
}

function toKHR(usd, rate) {
    return usd * (rate || fxRate());
}

function toUSD(khr, rate) {
    return khr / (rate || fxRate());
}

/* ===== គំរូវេន ===== */

function minutesOf(hhmm) {
    const [h, m] = String(hhmm).split(':').map(Number);
    return (h || 0) * 60 + (m || 0);
}

/* វេនដែលសាខានេះប្រើ៖ វេនទូទាំងហាង ឬតែវេនក្នុង branch.shiftCodes (ឧ. សាខាបិទពេលយប់) */
function shiftTemplates() {
    const all = posSettings().shiftTemplates || [];
    const b = currentBranch();
    const codes = b && b.shiftCodes;
    return codes && codes.length ? all.filter(t => codes.includes(t.code)) : all;
}

/* គំរូវេនដែលគ្របដណ្តប់ពេលនេះ — គាំទ្រវេនយប់ដែលឆ្លងពាក់កណ្តាលអធ្រាត្រ */
function templateAt(date) {
    const m = date.getHours() * 60 + date.getMinutes();
    return shiftTemplates().find(t => {
        const s = minutesOf(t.start);
        const e = minutesOf(t.end);
        return s < e ? (m >= s && m < e) : (m >= s || m < e);
    }) || null;
}

/* គំរូវេនចុងក្រោយដែលបានចាប់ផ្តើមថ្ងៃនេះ (ប្រើពេលហាងហួសម៉ោងបិទ) */
function lastStartedTemplate(date) {
    const m = date.getHours() * 60 + date.getMinutes();
    const started = shiftTemplates().filter(t => minutesOf(t.start) <= m);
    return started.sort((a, b) => minutesOf(b.start) - minutesOf(a.start))[0] || null;
}

function templateHours(t) {
    let span = minutesOf(t.end) - minutesOf(t.start);
    if (span <= 0) span += 24 * 60;
    return span / 60;
}

function dateAt(dateStr, hhmm) {
    const [y, mo, d] = dateStr.split('-').map(Number);
    const [h, mi] = hhmm.split(':').map(Number);
    return new Date(y, mo - 1, d, h, mi, 0, 0);
}

/* ថ្ងៃដែលវេនចាប់ផ្តើម — វេនយប់ដែលបើកក្រោយពាក់កណ្តាលអធ្រាត្រជារបស់ថ្ងៃមុន */
function templateDateFor(tpl, now) {
    const start = dateAt(isoDate(now), tpl.start);
    const overnight = minutesOf(tpl.end) <= minutesOf(tpl.start);
    const m = now.getHours() * 60 + now.getMinutes();
    if (overnight && m < minutesOf(tpl.end)) start.setDate(start.getDate() - 1);
    return isoDate(start);
}

function shiftEndDate(shift) {
    const start = dateAt(shift.date, shift.start);
    const end = dateAt(shift.date, shift.end);
    if (end <= start) end.setDate(end.getDate() + 1);
    return end;
}

/* គណនាម៉ោងធ្វើការជាក់ស្តែងថ្ងៃនេះរបស់អ្នកគិតលុយ (វេនបិទ + វេនកំពុងបើក) */
function hoursWorkedToday(personId, dateStr) {
    const d = dateStr || isoDate(new Date());
    const shifts = posRead(POS_KEYS.shifts, []);
    let totalMinutes = 0;
    shifts.forEach(s => {
        if (s.cashierId !== personId) return;
        const shiftDate = s.date || (s.openedAt ? s.openedAt.slice(0, 10) : '');
        if (shiftDate !== d) return;
        if (s.status === 'open') {
            const startMs = new Date(s.openedAt).getTime();
            const nowMs = Date.now();
            if (nowMs > startMs) {
                totalMinutes += (nowMs - startMs) / 60000;
            }
        } else if (s.openedAt && s.closedAt) {
            const startMs = new Date(s.openedAt).getTime();
            const endMs = new Date(s.closedAt).getTime();
            if (endMs > startMs) {
                totalMinutes += (endMs - startMs) / 60000;
            }
        } else if (s.start && s.end) {
            let span = minutesOf(s.end) - minutesOf(s.start);
            if (span <= 0) span += 24 * 60;
            totalMinutes += span;
        }
    });
    return Math.round((totalMinutes / 60) * 10) / 10;
}

/* គណនាម៉ោងបញ្ចប់អតិបរមាដើម្បីកុំឱ្យលើស 12 ម៉ោង/ថ្ងៃ (D-S5: យ៉ាងហោចណាស់ 2 ម៉ោង) */
function capFor(personId, dateStr, startTime) {
    const d = dateStr || isoDate(new Date());
    const worked = hoursWorkedToday(personId, d);
    const remainHours = Math.max(0, 12 - worked);
    if (remainHours <= 0) {
        return { capTime: '', remainHours: 0, partialAllowed: false, workedHours: worked };
    }
    const startM = minutesOf(startTime || '00:00');
    const remainMinutes = Math.floor(remainHours * 60);
    // មូលចុះត្រឹម 10 នាទី (តាម D-S5 §5.2)
    const capMinutesTotal = startM + remainMinutes;
    const roundedCapM = Math.floor(capMinutesTotal / 10) * 10;
    const h = Math.floor((roundedCapM % 1440) / 60);
    const mi = roundedCapM % 60;
    const capTime = `${pad2(h)}:${pad2(mi)}`;
    const partialAllowed = remainHours >= 2.0;
    return { capTime, remainHours: Math.round(remainHours * 10) / 10, partialAllowed, workedHours: worked };
}

/* ===== ទំនិញបីស្រទាប់ (ដំណាក់កាលទី 2) =====
   1. ទំនិញក្រុមហ៊ុន (pos_items)៖ មុខទំនិញនីមួយៗមានតែម្តង — sku បាកូដ ឈ្មោះ kind (goods | ingredient | recipe | service)
      ឯកតាមូលដ្ឋាន កេស (packUnit · packQty) ថ្លៃដើម អ្នកផ្គត់ផ្គង់លំនាំដើម រូបមន្ត
   2. កាតាឡុកអាជីវកម្ម (pos_biz_catalog)៖ តម្លៃលក់ ប្រភេទ ឈ្មោះបង្ហាញ ឯកតាលក់ រូប សកម្ម
   3. ការកំណត់សាខា (pos_branch_items)៖ លក់/មិនលក់នៅទីនេះ អស់ តម្លៃផ្ទាល់សាខា អប្បបរមា ចំនួនបញ្ជាទិញ
   តម្លៃ = សាខា → អាជីវកម្ម → តម្លៃលំនាំដើមក្រុមហ៊ុន (priceAt)
   PRODUCTS = កាតាឡុកដែលបានដោះស្រាយរួចសម្រាប់សាខាដែលកំពុងប្រើ (catalogFor(ACTIVE_BRANCH_ID)) · CATEGORIES = categoriesFor(អាជីវកម្មនេះ)
   ដូច្នេះម៉ាតមិនឃើញម្ហូប ហើយភោជនីយដ្ឋានមិនឃើញអាវយឺត · ទំនិញក្រុមហ៊ុនផ្សេងទៀតរកឃើញតាម getProduct (ការផ្ទេរ របាយការណ៍រួម)
   ប្រព័ន្ធពិត៖ តារាង items · business_items · branch_items · ម៉ាស៊ីនមេគណនាតម្លៃ (មិនទុកចិត្តតម្លៃដែលកម្មវិធីផ្ញើមក) */

const MART_CATEGORIES = [
    { id: 'fenna', label: 'FENNA និង SP', icon: 'fa-pump-medical' },
    { id: 'lumiglow', label: 'LUMIGLOW', icon: 'fa-spa' },
    { id: 'nutraglow', label: 'NUTRAGLOW', icon: 'fa-pump-soap' },
    { id: 'thura', label: 'THURA', icon: 'fa-leaf' },
    { id: 'vetra', label: 'VETRA', icon: 'fa-seedling' },
    { id: 'accessory', label: 'ខ្សែដៃថាមពល', icon: 'fa-ring' }
];
const CATEGORIES = [{ id: 'all', label: 'ទាំងអស់', icon: 'fa-border-all' }];
const PRODUCTS = [];
const INGREDIENT_CATEGORY = { id: 'ingredient', label: 'គ្រឿងផ្សំ', icon: 'fa-flask' };
const FASHION_CATEGORY = { id: 'fashion', label: 'សម្លៀកបំពាក់', icon: 'fa-shirt' };

/* ទំនិញម៉ាត (ស្តុកបើក = សាខាកណ្តាល) */
const MART_SEED = [
    { sku: "SPG-078", barcode: "SPG-078", name: "FENNA Advance Wash ទឹកអនាម័យស្ត្រី", brandId: "fenna", category: "fenna", price: 33.00, wholesalePrice: 24.75, unit: "ដប", opening: 1768, expiryDate: "2029-11-30", icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-038", barcode: "SPG-038", name: "SP Hormonal Care Big វីតាមីនជំនួយអរម៉ូនស្ត្រី", brandId: "sp_clinic", category: "fenna", price: 85.00, wholesalePrice: 63.75, unit: "ប្រអប់", opening: 185, expiryDate: "2028-09-30", unpackTo: { sku: "SPG-070", qty: 2 }, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-088", barcode: "SPG-088", name: "FENNA Advance Serum សេរ៉ូមស្ត្រី", brandId: "fenna", category: "fenna", price: 38.00, wholesalePrice: 28.50, unit: "ដប", opening: 850, expiryDate: "2029-11-11", icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-042", barcode: "SPG-042", name: "SP Fertility Care Big វីតាមីនជំនួយស្ត្រីមានកូន", brandId: "sp_clinic", category: "fenna", price: 80.00, wholesalePrice: 60.00, unit: "ប្រអប់", opening: 157, expiryDate: "2027-01-31", unpackTo: { sku: "SPG-073", qty: 3 }, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-026", barcode: "SPG-026", name: "THURA Grape Balm 15g ប្រេងកូឡាសម្រាប់មនុស្សចាស់", brandId: "thura", category: "thura", price: 5.00, wholesalePrice: 3.75, unit: "ដប", opening: 481, icon: "fa-leaf", tone: "orange" },
    { sku: "SPG-025", barcode: "SPG-025", name: "THURA Orange Balm 20g ប្រេងកូឡាសម្រាប់វ័យកណ្តាល", brandId: "thura", category: "thura", price: 6.00, wholesalePrice: 4.50, unit: "ដប", opening: 418, icon: "fa-leaf", tone: "orange" },
    { sku: "SPG-024", barcode: "SPG-024", name: "THURA Apple Balm 30g ប្រេងកូឡាសម្រាប់កូនក្មេង", brandId: "thura", category: "thura", price: 8.00, wholesalePrice: 6.00, unit: "ដប", opening: 165, icon: "fa-leaf", tone: "orange" },
    { sku: "SPG-022", barcode: "SPG-022", name: "THURA Thosral Herbal Tea 0.5Kg តែធូរស្រាលកញ្ចប់តូច", brandId: "thura", category: "thura", price: 12.00, wholesalePrice: 9.00, unit: "កញ្ចប់", opening: 129, icon: "fa-leaf", tone: "orange" },
    { sku: "SPG-023", barcode: "SPG-023", name: "THURA Thosral Herbal Tea 1Kg តែធូរស្រាលកញ្ចប់ធំ", brandId: "thura", category: "thura", price: 23.00, wholesalePrice: 17.25, unit: "កញ្ចប់", opening: 160, icon: "fa-leaf", tone: "orange" },
    { sku: "SPG-030", barcode: "SPG-030", name: "THURA Relaxon Organic Oil 20ml ប្រេងរិត", brandId: "thura", category: "thura", price: 20.00, wholesalePrice: 15.00, unit: "ដប", opening: 78, expiryDate: "2027-11-30", icon: "fa-leaf", tone: "orange" },
    { sku: "SPG-027", barcode: "SPG-027", name: "THURA Relax Aroma ស្ពុងបំបាត់ស្ត្រេស", brandId: "thura", category: "thura", price: 15.00, wholesalePrice: 11.25, unit: "កញ្ចប់", opening: 120, icon: "fa-leaf", tone: "orange" },
    { sku: "SPG-001", barcode: "SPG-001", name: "LUMIGLOW Radiant Essence Serum សេរ៉ូមព្យាបាល", brandId: "lumiglow", category: "lumiglow", price: 39.00, wholesalePrice: 29.25, unit: "ប្រអប់", opening: 678, expiryDate: "2027-05-31", icon: "fa-spa", tone: "rose" },
    { sku: "SPG-006", barcode: "SPG-006", name: "LUMIGLOW Radiant 02 Cleansing Gel ហ្វូមលាងមុខ", brandId: "lumiglow", category: "lumiglow", price: 33.00, wholesalePrice: 24.75, unit: "ប្រអប់", opening: 1100, expiryDate: "2028-06-15", icon: "fa-spa", tone: "rose" },
    { sku: "SPG-016", barcode: "SPG-016", name: "NUTRAGLOW Scalp Refresh 3in1 សាប៊ូកក់សក់ព្យាបាល", brandId: "nutraglow", category: "nutraglow", price: 19.00, wholesalePrice: 14.25, unit: "ដប", opening: 803, expiryDate: "2028-06-15", icon: "fa-pump-soap", tone: "amber" },
    { sku: "SPG-002", barcode: "SPG-002", name: "LUMIGLOW Radiant Brightening Cream គ្រីមយប់ធំ", brandId: "lumiglow", category: "lumiglow", price: 39.00, wholesalePrice: 29.25, unit: "ប្រអប់", opening: 184, expiryDate: "2028-07-31", icon: "fa-spa", tone: "rose" },
    { sku: "SPG-003", barcode: "SPG-003", name: "LUMIGLOW Radiant Moisturising Cream គ្រីមថ្ងៃធំ", brandId: "lumiglow", category: "lumiglow", price: 39.00, wholesalePrice: 29.25, unit: "ប្រអប់", opening: 163, expiryDate: "2028-07-31", icon: "fa-spa", tone: "rose" },
    { sku: "SPG-031", barcode: "SPG-031", name: "SP Daily Wash ទឹកអនាម័យការពារតូច", brandId: "sp_clinic", category: "fenna", price: 11.00, wholesalePrice: 8.25, unit: "ដប", opening: 300, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-057", barcode: "SPG-057", name: "FENNA សំឡីអនាម័យស្រួលខ្លួន", brandId: "fenna", category: "fenna", price: 11.00, wholesalePrice: 8.25, unit: "កញ្ចប់", opening: 80, expiryDate: "2029-04-19", icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-004", barcode: "SPG-004", name: "LUMIGLOW Radiant Brightening Cream គ្រីមយប់តូច", brandId: "lumiglow", category: "lumiglow", price: 13.25, wholesalePrice: 9.94, unit: "ប្រអប់", opening: 140, expiryDate: "2028-07-31", icon: "fa-spa", tone: "rose" },
    { sku: "SPG-005", barcode: "SPG-005", name: "LUMIGLOW Radiant Moisturising Cream គ្រីមថ្ងៃតូច", brandId: "lumiglow", category: "lumiglow", price: 13.25, wholesalePrice: 9.94, unit: "ប្រអប់", opening: 36, expiryDate: "2028-07-31", icon: "fa-spa", tone: "rose" },
    { sku: "SPG-007", barcode: "SPG-007", name: "LUMIGLOW Collagen No Sebum Foundation ម្សៅផាត់មុខ", brandId: "lumiglow", category: "lumiglow", price: 39.00, wholesalePrice: 29.25, unit: "ប្រអប់", opening: 110, expiryDate: "2028-04-06", icon: "fa-spa", tone: "rose" },
    { sku: "SPG-009", barcode: "SPG-009", name: "LUMIGLOW Golden Cocoon Mask Pack ម៉ាសសូត្រមាស", brandId: "lumiglow", category: "lumiglow", price: 33.00, wholesalePrice: 24.75, unit: "ប្រអប់", opening: 36, unpackTo: { sku: "SPG-081", qty: 10 }, icon: "fa-spa", tone: "rose" },
    { sku: "SPG-080", barcode: "SPG-080", name: "LUMIGLOW Purifying Detox Face Mask ម៉ាសបឺតជាតិពុល", brandId: "lumiglow", category: "lumiglow", price: 28.00, wholesalePrice: 21.00, unit: "ប្រអប់", opening: 93, expiryDate: "2029-09-09", icon: "fa-spa", tone: "rose" },
    { sku: "SPG-017", barcode: "SPG-017", name: "NUTRAGLOW VeraSilk Shampoo សាប៊ូកក់សក់ទូទៅ", brandId: "nutraglow", category: "nutraglow", price: 20.00, wholesalePrice: 15.00, unit: "ដប", opening: 119, expiryDate: "2028-07-22", icon: "fa-pump-soap", tone: "amber" },
    { sku: "SPG-018", barcode: "SPG-018", name: "NUTRAGLOW Aloe Avocado Hair Spa ស្ពាសក់", brandId: "nutraglow", category: "nutraglow", price: 25.00, wholesalePrice: 18.75, unit: "ដប", opening: 106, expiryDate: "2028-07-22", icon: "fa-pump-soap", tone: "amber" },
    { sku: "SPG-089", barcode: "SPG-089", name: "NUTRAGLOW Veltor Gel ជេលលាបសក់", brandId: "nutraglow", category: "nutraglow", price: 17.00, wholesalePrice: 12.75, unit: "ដប", opening: 42, expiryDate: "2029-08-01", icon: "fa-pump-soap", tone: "amber" },
    { sku: "SPG-019", barcode: "SPG-019", name: "NUTRAGLOW Money Baby Soap Boy សាប៊ូក្មេងប្រុស", brandId: "nutraglow", category: "nutraglow", price: 10.00, wholesalePrice: 7.50, unit: "ដប", opening: 149, expiryDate: "2029-02-18", icon: "fa-pump-soap", tone: "amber" },
    { sku: "SPG-020", barcode: "SPG-020", name: "NUTRAGLOW Money Baby Soap Girl សាប៊ូក្មេងស្រី", brandId: "nutraglow", category: "nutraglow", price: 10.00, wholesalePrice: 7.50, unit: "ដប", opening: 157, expiryDate: "2029-02-18", icon: "fa-pump-soap", tone: "amber" },
    { sku: "SPG-021", barcode: "SPG-021", name: "VETRA Luna Blend ម្សៅរមៀតជំនួយការគេង", brandId: "vetra", category: "vetra", price: 20.00, wholesalePrice: 15.00, unit: "កញ្ចប់", opening: 80, expiryDate: "2028-07-27", icon: "fa-seedling", tone: "lime" },
    { sku: "SPG-028", barcode: "SPG-028", name: "THURA Woman Care ស្ពុងធូរស្រាលស្ត្រីក្រោយសម្រាល", brandId: "thura", category: "thura", price: 15.00, wholesalePrice: 11.25, unit: "កញ្ចប់", opening: 70, icon: "fa-leaf", tone: "orange" },
    { sku: "SPG-029", barcode: "SPG-029", name: "THURA Detox Heat ស្ពុងកំដៅរាង្គកាយ", brandId: "thura", category: "thura", price: 15.00, wholesalePrice: 11.25, unit: "កញ្ចប់", opening: 90, icon: "fa-leaf", tone: "orange" },
    { sku: "SPG-071", barcode: "SPG-071", name: "FENNA Intimate Gel ជែលរំអិលស្ត្រី", brandId: "fenna", category: "fenna", price: 33.00, wholesalePrice: 24.75, unit: "ដប", opening: 69, expiryDate: "2029-11-30", icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-068", barcode: "SPG-068", name: "FENNA Luby Flow សេរ៉ូមស៊ុល", brandId: "fenna", category: "fenna", price: 33.00, wholesalePrice: 24.75, unit: "ដប", opening: 36, expiryDate: "2028-07-15", icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-072", barcode: "SPG-072", name: "FENNA Expert Wash ទឹកអនាម័យបុរស", brandId: "fenna", category: "fenna", price: 33.00, wholesalePrice: 24.75, unit: "ដប", opening: 210, expiryDate: "2029-11-30", icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-076", barcode: "SPG-076", name: "FENNA Expert Gel ជែលបុរស", brandId: "fenna", category: "fenna", price: 33.00, wholesalePrice: 24.75, unit: "ដប", opening: 200, expiryDate: "2029-11-30", icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-077", barcode: "SPG-077", name: "FENNA Y-Bal Powder ម្សៅផៅដ័រ", brandId: "fenna", category: "fenna", price: 33.00, wholesalePrice: 24.75, unit: "ប្រអប់", opening: 320, expiryDate: "2029-07-05", icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-047", barcode: "SPG-047", name: "SP Fertile Max Big វីតាមីនជំនួយមេជីវិតបុរស", brandId: "sp_clinic", category: "fenna", price: 75.00, wholesalePrice: 56.25, unit: "ប្រអប់", opening: 182, expiryDate: "2027-11-30", unpackTo: { sku: "SPG-074", qty: 3 }, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-053", barcode: "SPG-053", name: "SP Kalara Max Big វីតាមីនជំនួយអរម៉ូនបុរស", brandId: "sp_clinic", category: "fenna", price: 77.00, wholesalePrice: 57.75, unit: "ប្រអប់", opening: 260, expiryDate: "2027-11-30", unpackTo: { sku: "SPG-054", qty: 3 }, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-055", barcode: "SPG-055", name: "SP Sperm Test តេស្តបុរស", brandId: "sp_clinic", category: "fenna", price: 30.00, wholesalePrice: 22.50, unit: "ប្រអប់", opening: 150, expiryDate: "2027-05-31", icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-056", barcode: "SPG-056", name: "SP LH Test តេស្តស្ត្រី", brandId: "sp_clinic", category: "fenna", price: 20.00, wholesalePrice: 15.00, unit: "ប្រអប់", opening: 90, expiryDate: "2027-06-13", unpackTo: { sku: "SPG-083", qty: 50 }, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-039", barcode: "SPG-039", name: "SP Evaran Big", brandId: "sp_clinic", category: "fenna", price: 85.00, wholesalePrice: 63.75, unit: "ប្រអប់", opening: 60, unpackTo: { sku: "SPG-041", qty: 4 }, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-043", barcode: "SPG-043", name: "SP Maxicare Big", brandId: "sp_clinic", category: "fenna", price: 80.00, wholesalePrice: 60.00, unit: "ប្រអប់", opening: 100, unpackTo: { sku: "SPG-044", qty: 2 }, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-049", barcode: "SPG-049", name: "SP Oysterra Big", brandId: "sp_clinic", category: "fenna", price: 75.00, wholesalePrice: 56.25, unit: "ប្រអប់", opening: 114, unpackTo: { sku: "SPG-050", qty: 2 }, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-052", barcode: "SPG-052", name: "SP Alpha Max Big", brandId: "sp_clinic", category: "fenna", price: 77.00, wholesalePrice: 57.75, unit: "ប្រអប់", opening: 66, unpackTo: { sku: "SPG-075", qty: 3 }, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-032", barcode: "SPG-032", name: "SP Natural Performance Gel ជេលបុរស", brandId: "sp_clinic", category: "fenna", price: 35.00, wholesalePrice: 26.25, unit: "ដប", opening: 72, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-035", barcode: "SPG-035", name: "SP Hydra Vital Gel ជែលរំអិលស្ត្រីតូច", brandId: "sp_clinic", category: "fenna", price: 17.00, wholesalePrice: 12.75, unit: "ដប", opening: 79, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-079", barcode: "SPG-079", name: "SP Origin 15 គ្រាប់", brandId: "sp_clinic", category: "fenna", price: 13.12, wholesalePrice: 9.84, unit: "ប្រអប់", opening: 100, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-061", barcode: "SPG-061", name: "ខ្សែដៃថាមពលលុយ", brandId: "spg", category: "accessory", price: 66.00, wholesalePrice: 49.50, unit: "ខ្សែ", opening: 100, icon: "fa-ring", tone: "violet" },
    { sku: "SPG-060", barcode: "SPG-060", name: "ខ្សែដៃថាមពលក្តីស្រឡាញ់", brandId: "spg", category: "accessory", price: 33.00, wholesalePrice: 24.75, unit: "ខ្សែ", opening: 100, icon: "fa-ring", tone: "violet" },
    { sku: "SPG-066", barcode: "SPG-066", name: "ខ្សែចក្រាទាំង 7", brandId: "spg", category: "accessory", price: 55.00, wholesalePrice: 41.25, unit: "ខ្សែ", opening: 100, icon: "fa-ring", tone: "violet" },
    { sku: "SPG-065", barcode: "SPG-065", name: "ខ្សែដៃថាមពលនៃសន្តិភាព", brandId: "spg", category: "accessory", price: 44.00, wholesalePrice: 33.00, unit: "ខ្សែ", opening: 100, icon: "fa-ring", tone: "violet" },
    { sku: "SPG-064", barcode: "SPG-064", name: "ខ្សែដៃថាមពលនៃញាណ", brandId: "spg", category: "accessory", price: 66.00, wholesalePrice: 49.50, unit: "ខ្សែ", opening: 100, icon: "fa-ring", tone: "violet" },
    { sku: "SPG-008", barcode: "SPG-008", name: "COLLAGEN NO SEBUM FOUNDATION ខ្លង", brandId: "lumiglow", category: "lumiglow", price: 13.25, wholesalePrice: 9.94, unit: "ប្រអប់", opening: 45, icon: "fa-spa", tone: "rose" },
    { sku: "SPG-010", barcode: "SPG-010", name: "Nadyon Embracell Aqua Brightening Cream", brandId: "lumiglow", category: "lumiglow", price: 25.00, wholesalePrice: 18.75, unit: "ប្រអប់", opening: 45, icon: "fa-spa", tone: "rose" },
    { sku: "SPG-011", barcode: "SPG-011", name: "Embracell Golden Cocoon Water Suncream", brandId: "lumiglow", category: "lumiglow", price: 25.00, wholesalePrice: 18.75, unit: "ប្រអប់", opening: 45, icon: "fa-spa", tone: "rose" },
    { sku: "SPG-012", barcode: "SPG-012", name: "Embracell Golden Cocoon Ampoule (សេរ៉ូមសូត្រមាស)", brandId: "lumiglow", category: "lumiglow", price: 25.00, wholesalePrice: 18.75, unit: "ប្រអប់", opening: 45, icon: "fa-spa", tone: "rose" },
    { sku: "SPG-013", barcode: "SPG-013", name: "BB Moisturizing Blemish Balm SPF50+PA+++", brandId: "lumiglow", category: "lumiglow", price: 25.00, wholesalePrice: 18.75, unit: "ប្រអប់", opening: 45, icon: "fa-spa", tone: "rose" },
    { sku: "SPG-014", barcode: "SPG-014", name: "Embracell Golden Cocoon Capsule Cream", brandId: "lumiglow", category: "lumiglow", price: 25.00, wholesalePrice: 18.75, unit: "ប្រអប់", opening: 45, icon: "fa-spa", tone: "rose" },
    { sku: "SPG-015", barcode: "SPG-015", name: "Embracell Golden Cocoon Sleeping Mask Pack", brandId: "lumiglow", category: "lumiglow", price: 25.00, wholesalePrice: 18.75, unit: "ប្រអប់", opening: 45, icon: "fa-spa", tone: "rose" },
    { sku: "SPG-033", barcode: "SPG-033", name: "SP Natural Expert Wash ទឹកអនាម័យបុរស", brandId: "sp_clinic", category: "fenna", price: 30.00, wholesalePrice: 22.50, unit: "ដប", opening: 45, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-034", barcode: "SPG-034", name: "SP Hydra Vital Gel ជែលរំអិលស្រ្តីធំ", brandId: "sp_clinic", category: "fenna", price: 37.00, wholesalePrice: 27.75, unit: "ដប", opening: 45, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-036", barcode: "SPG-036", name: "SP Oring Old", brandId: "sp_clinic", category: "fenna", price: 35.00, wholesalePrice: 26.25, unit: "ប្រអប់", opening: 121, expiryDate: "2027-03-31", icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-037", barcode: "SPG-037", name: "SP Oring New", brandId: "sp_clinic", category: "fenna", price: 35.00, wholesalePrice: 26.25, unit: "ប្រអប់", opening: 45, expiryDate: "2027-06-30", icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-040", barcode: "SPG-040", name: "Evaran Small 40Cap", brandId: "sp_clinic", category: "fenna", price: 25.00, wholesalePrice: 18.75, unit: "កំប៉ុង", opening: 100, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-041", barcode: "SPG-041", name: "Evaran Small 30Cap", brandId: "sp_clinic", category: "fenna", price: 17.50, wholesalePrice: 13.12, unit: "កំប៉ុង", opening: 100, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-044", barcode: "SPG-044", name: "SP Maxicare Small 60Cap", brandId: "sp_clinic", category: "fenna", price: 50.00, wholesalePrice: 37.50, unit: "កំប៉ុង", opening: 45, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-045", barcode: "SPG-045", name: "SP Maxicare Small 40Cap", brandId: "sp_clinic", category: "fenna", price: 35.00, wholesalePrice: 26.25, unit: "កំប៉ុង", opening: 45, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-046", barcode: "SPG-046", name: "kalara Max Small 40Cap", brandId: "sp_clinic", category: "fenna", price: 35.00, wholesalePrice: 26.25, unit: "កំប៉ុង", opening: 45, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-048", barcode: "SPG-048", name: "SP Fertile Max Big គ្រាប់ខៀវ", brandId: "sp_clinic", category: "fenna", price: 75.00, wholesalePrice: 56.25, unit: "កំប៉ុង", opening: 91, expiryDate: "2027-11-30", icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-050", barcode: "SPG-050", name: "Oysterra Small 60Cap", brandId: "sp_clinic", category: "fenna", price: 45.00, wholesalePrice: 33.75, unit: "កំប៉ុង", opening: 45, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-051", barcode: "SPG-051", name: "Oysterra Small 40Cap", brandId: "sp_clinic", category: "fenna", price: 32.00, wholesalePrice: 24.00, unit: "កំប៉ុង", opening: 45, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-054", barcode: "SPG-054", name: "kalara Max Small 30Cap", brandId: "sp_clinic", category: "fenna", price: 30.00, wholesalePrice: 22.50, unit: "កំប៉ុង", opening: 54, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-058", barcode: "SPG-058", name: "Service Delivery សេវាដឹកជញ្ជូន", brandId: "spg", category: "fenna", kind: "service", price: 2.00, wholesalePrice: 2.00, unit: "ដង", opening: 0, icon: "fa-truck-fast", tone: "slate" },
    { sku: "SPG-059", barcode: "SPG-059", name: "ខ្សែដៃរីករាយសុភមង្គល ជោគជ័យ(កម្រិតស្រាល)", brandId: "spg", category: "accessory", price: 44.00, wholesalePrice: 33.00, unit: "ខ្សែ", opening: 100, icon: "fa-ring", tone: "violet" },
    { sku: "SPG-062", barcode: "SPG-062", name: "ខ្សែដៃថាមពលជោគជ័យ កម្រិតធ្ងន់សម្រេចបំណងប្រាថ្នា", brandId: "spg", category: "accessory", price: 44.00, wholesalePrice: 33.00, unit: "ខ្សែ", opening: 100, icon: "fa-ring", tone: "violet" },
    { sku: "SPG-067", barcode: "SPG-067", name: "ខ្សែដៃថាមពលនៃក្លា ងានជំនឿរឹងមាំ", brandId: "spg", category: "accessory", price: 44.00, wholesalePrice: 33.00, unit: "ខ្សែ", opening: 100, icon: "fa-ring", tone: "violet" },
    { sku: "SPG-069", barcode: "SPG-069", name: "SP LH Test បន្ទះ (25បន្ទះ កន្លះប្រអប់)", brandId: "sp_clinic", category: "fenna", price: 1.00, wholesalePrice: 0.75, unit: "បន្ទះ", opening: 45, expiryDate: "2027-06-13", icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-070", barcode: "SPG-070", name: "SP Hormonal Care big 75 គ្រាប់", brandId: "sp_clinic", category: "fenna", price: 31.88, wholesalePrice: 23.91, unit: "កំប៉ុង", opening: 45, expiryDate: "2028-09-30", icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-073", barcode: "SPG-073", name: "SP Fertility Care big 50 គ្រាប់", brandId: "sp_clinic", category: "fenna", price: 30.00, wholesalePrice: 22.50, unit: "កំប៉ុង", opening: 45, expiryDate: "2027-01-31", icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-074", barcode: "SPG-074", name: "SP Fertile Max 50 គ្រាប់", brandId: "sp_clinic", category: "fenna", price: 28.13, wholesalePrice: 21.10, unit: "កំប៉ុង", opening: 45, expiryDate: "2027-11-30", icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-075", barcode: "SPG-075", name: "SP Alpha Max 45 គ្រាប់", brandId: "sp_clinic", category: "fenna", price: 28.88, wholesalePrice: 21.66, unit: "កំប៉ុង", opening: 45, expiryDate: "2028-05-31", icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-081", barcode: "SPG-081", name: "Golden Cocoon Water Brightening Mask Pack (ម៉ាសសូត្រមាសរាយ) Free 100%", brandId: "lumiglow", category: "lumiglow", price: 3.30, wholesalePrice: 2.47, unit: "សន្លឹក", opening: 100, icon: "fa-spa", tone: "rose" },
    { sku: "SPG-082", barcode: "SPG-082", name: "SP Homonal Care Big", brandId: "sp_clinic", category: "fenna", price: 77.00, wholesalePrice: 57.75, unit: "ប្រអប់", opening: 45, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-083", barcode: "SPG-083", name: "SP LH Test បន្ទះរាយ", brandId: "sp_clinic", category: "fenna", price: 1.00, wholesalePrice: 0.75, unit: "បន្ទះ", opening: 100, expiryDate: "2027-06-13", icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-084", barcode: "SPG-084", name: "Mask ម៉ាស់បិទមុខ LumiGlow ថែមជូន", brandId: "lumiglow", category: "lumiglow", price: 0.00, wholesalePrice: 0.00, unit: "សន្លឹក", opening: 100, isGiftSku: true, icon: "fa-spa", tone: "rose" },
    { sku: "SPG-085", barcode: "SPG-085", name: "SP Fertility Care វីតាមីនជំនួយស្បូន ថែមជូនហ្វ្រី 50 គ្រាប់", brandId: "sp_clinic", category: "fenna", price: 0.00, wholesalePrice: 0.00, unit: "កំប៉ុង", opening: 100, expiryDate: "2027-01-31", isGiftSku: true, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-086", barcode: "SPG-086", name: "ថែម fertility care ជាគ្រាប់", brandId: "sp_clinic", category: "fenna", price: 0.00, wholesalePrice: 0.00, unit: "កំប៉ុង", opening: 100, isGiftSku: true, icon: "fa-pump-medical", tone: "emerald" },
    { sku: "SPG-087", barcode: "SPG-087", name: "FENNA - LUBY-FLOW សេរ៉ូមជែលស៊ុល", brandId: "fenna", category: "fenna", price: 17.00, wholesalePrice: 12.75, unit: "ដប", opening: 100, icon: "fa-pump-medical", tone: "emerald" }
];

/* ហាងអនឡាញ៖ អាវយឺត (ប្រភេទរងទំហំ S M L) · គ្រឿងអេឡិចត្រូនិកប្រើមុខទំនិញដដែលនឹងម៉ាត */
const ONLINE_SEED = [
    { sku: '8900101', barcode: '8900101', name: 'អាវយឺត SP Group ទំហំ S', category: 'fashion', price: 6.50, unit: 'អាវ', opening: 30, icon: 'fa-shirt', tone: 'slate', group: 'TSHIRT', groupName: 'អាវយឺត SP Group', variant: 'S', cost: 3.20 },
    { sku: '8900102', barcode: '8900102', name: 'អាវយឺត SP Group ទំហំ M', category: 'fashion', price: 6.50, unit: 'អាវ', opening: 40, icon: 'fa-shirt', tone: 'slate', group: 'TSHIRT', groupName: 'អាវយឺត SP Group', variant: 'M', cost: 3.20 },
    { sku: '8900103', barcode: '8900103', name: 'អាវយឺត SP Group ទំហំ L', category: 'fashion', price: 7.00, unit: 'អាវ', opening: 30, icon: 'fa-shirt', tone: 'slate', group: 'TSHIRT', groupName: 'អាវយឺត SP Group', variant: 'L', cost: 3.40 }
];
const ONLINE_ELECTRONICS = ['SPG-032', 'SPG-079', 'SPG-061', 'SPG-066', 'SPG-064'];
/* ថ្លៃដឹកជញ្ជូន = ទំនិញប្រភេទសេវា (មិនតាមដានស្តុក · មិនបង្ហាញលើក្រឡាលក់) */
const DELIVERY_SKU = 'SVC-DELIVERY';
const DELIVERY_FEE_DEFAULT = 2;

/* ទម្ងន់លក់ដាច់របស់ទំនិញនីមួយៗ (ទិន្នន័យគំរូ និងកម្រិតស្តុកលំនាំដើម) */
const PRODUCT_WEIGHT = {
    'SPG-078': 10, 'SPG-038': 7, 'SPG-088': 3, 'SPG-042': 3,
    'SPG-006': 4, 'SPG-016': 5, 'SPG-002': 4, 'SPG-003': 1.5,
    'SPG-018': 1.2, 'SPG-089': 1.5, 'SPG-019': 1.2, 'SPG-020': 0.8,
    'SPG-076': 2.5, 'SPG-077': 3, 'SPG-047': 0.8,
    'SPG-052': 1, 'SPG-032': 0.5, 'SPG-035': 0.6,
    'SPG-026': 6, 'SPG-025': 5, 'SPG-024': 3, 'SPG-022': 1.5, 'SPG-031': 5, 'SPG-057': 2.5,
    'SPG-004': 2, 'SPG-005': 0.8, 'SPG-021': 1, 'SPG-028': 0.8, 'SPG-029': 1.5, 'SPG-053': 1.5,
    'SPG-055': 1, 'SPG-056': 0.7, 'SPG-079': 0.3, 'SPG-061': 0.3, 'SPG-060': 0.3,
    'SPG-023': 4, 'SPG-030': 2, 'SPG-027': 3, 'SPG-001': 4, 'SPG-007': 2.5, 'SPG-009': 1,
    'SPG-080': 1.2, 'SPG-017': 1, 'SPG-071': 0.8, 'SPG-068': 0.5, 'SPG-072': 1, 'SPG-039': 0.6,
    'SPG-043': 1, 'SPG-049': 0.3, 'SPG-066': 0.2, 'SPG-065': 0.2, 'SPG-064': 0.25,
    '8900101': 2, '8900102': 3, '8900103': 2.5
};

/* ទំនិញគំរូរបស់ម៉ាត (អ្នកផ្គត់ផ្គង់គំរូ) */
const PRODUCTS_SEED_SKUS = MART_SEED.map(p => ({ sku: p.sku, cat: p.category }));
/* គ្រាប់ចុចចាស់ (មុន v2) · migration v2 ផ្ទេរទៅ pos_items · pos_biz_catalog · pos_branch_items */
const CATALOG_KEY = 'pos_catalog';
const PRODUCTS_KEY = 'pos_products';

/* ភោជនីយដ្ឋាន និងកាហ្វេ៖ កាតាឡុកអាជីវកម្មភោជនីយដ្ឋានរបស់ DIGITECHKH (BR-04)
   ទឹកសុទ្ធ 1301 ជាទំនិញរបស់ភោជនីយដ្ឋានផ្ទាល់ (ហាងផលិតផល SP Group មិនលក់ភេសជ្ជៈ) */
const RESTO_SEED = {
    categories: [
        { id: 'food', label: 'ម្ហូប', icon: 'fa-bowl-food' },
        { id: 'coffee', label: 'កាហ្វេ', icon: 'fa-mug-hot' },
        { id: 'tea', label: 'តែ និងភេសជ្ជៈ', icon: 'fa-leaf' },
        { id: 'bakery', label: 'នំ', icon: 'fa-bread-slice' },
        { id: 'bottle', label: 'ភេសជ្ជៈដប', icon: 'fa-bottle-water' }
    ],
    products: [
        ['1001', 'កាហ្វេទឹកដោះគោទឹកកក', 'coffee', 1.75, 'កែវ', 300, 10, 'កាហ្វេដោះគោ', 0.55],
        ['1002', 'កាហ្វេខ្មៅទឹកកក', 'coffee', 1.25, 'កែវ', 200, 6, 'កាហ្វេខ្មៅ', 0.35],
        ['1003', 'អាមេរិកាណូ', 'coffee', 1.75, 'កែវ', 150, 4, 'អាមេរិកាណូ', 0.45],
        ['1004', 'ឡាតេទឹកកក', 'coffee', 2.25, 'កែវ', 220, 7, 'ឡាតេ', 0.75],
        ['1005', 'កាពូឈីណូក្តៅ', 'coffee', 2.25, 'កែវ', 100, 3, 'កាពូឈីណូ', 0.70],
        ['1006', 'ម៉ូកាទឹកកក', 'coffee', 2.50, 'កែវ', 100, 3, 'ម៉ូកា', 0.85],
        ['1007', 'ការ៉ាមែលម៉ាគីយ៉ាតូ', 'coffee', 2.75, 'កែវ', 80, 2, 'ការ៉ាមែល', 0.95],
        ['1101', 'តែបៃតងទឹកដោះគោទឹកកក', 'tea', 2.00, 'កែវ', 160, 5, 'តែបៃតង', 0.65],
        ['1102', 'តែក្រូចឆ្មាទឹកកក', 'tea', 1.50, 'កែវ', 100, 3, 'តែក្រូចឆ្មា', 0.40],
        ['1103', 'សូកូឡាទឹកកក', 'tea', 2.25, 'កែវ', 100, 3, 'សូកូឡា', 0.75],
        ['1104', 'តែទឹកដោះគោគុជ', 'tea', 2.25, 'កែវ', 130, 4, 'តែគុជ', 0.70],
        ['1105', 'ទឹកក្រូចច្របាច់', 'tea', 2.00, 'កែវ', 60, 2, 'ទឹកក្រូច', 0.80],
        ['1201', 'នំក្រូសង់', 'bakery', 1.50, 'ដុំ', 30, 4, 'ក្រូសង់', 0.70],
        ['1202', 'នំបុ័ងសាច់ក្រក', 'bakery', 1.75, 'ដុំ', 20, 2.5, 'នំបុ័ង', 0.85],
        ['1203', 'នំខេកសូកូឡា', 'bakery', 2.50, 'ចំណិត', 16, 1.5, 'នំខេក', 1.10],
        ['1204', 'នំម៉ាហ្វីនប្លូបឺរី', 'bakery', 1.25, 'ដុំ', 18, 2, 'ម៉ាហ្វីន', 0.55],
        ['1205', 'នំខូឃីសូកូឡា', 'bakery', 0.75, 'ដុំ', 40, 2, 'ខូឃី', 0.30],
        ['1301', 'ទឹកសុទ្ធ 500 មីលីលីត្រ', 'bottle', 0.50, 'ដប', 96, 3, 'ទឹកសុទ្ធ', 0.25],
        ['1302', 'ទឹកដូងស្រស់', 'bottle', 1.25, 'ផ្លែ', 24, 1, 'ទឹកដូង', 0.95],
        // ម្ហូប (ភោជនីយដ្ឋាន · កាត់គ្រឿងផ្សំតាមរូបមន្ត)
        ['1401', 'បាយឆាសាច់មាន់', 'food', 3.50, 'ចាន', 0, 6, 'បាយឆា', 0],
        ['1402', 'ឡុកឡាក់សាច់គោ', 'food', 5.50, 'ចាន', 0, 4, 'ឡុកឡាក់', 0],
        ['1403', 'គុយទាវសាច់ជ្រូក', 'food', 3.00, 'ចាន', 0, 5, 'គុយទាវ', 0],
        ['1404', 'មីឆាគ្រឿងសមុទ្រ', 'food', 4.00, 'ចាន', 0, 3, 'មីឆា', 0],
        ['1405', 'បាយសាច់ជ្រូកពងទា', 'food', 2.75, 'ចាន', 0, 5, 'បាយជ្រូក', 0],
        ['1406', 'សម្លម្ជូរគ្រឿងសាច់គោ', 'food', 6.00, 'ឆ្នាំង', 0, 1.5, 'សម្លម្ជូរ', 0]
    ],
    // គ្រឿងផ្សំ [sku, ឈ្មោះ, ឯកតា, ស្តុកបើក, អប្បបរមា, កេស, ចំនួនក្នុងកេស, ថ្លៃដើម/ឯកតា, ឈ្មោះខ្លី]
    ingredients: [
        ['2001', 'គ្រាប់កាហ្វេកិន', 'ក្រាម', 13000, 4000, 'បាវ', 1000, 0.012, 'កាហ្វេ'],
        ['2002', 'ទឹកដោះគោស្រស់', 'មីលីលីត្រ', 90000, 30000, 'ប្រអប់', 1000, 0.0018, 'ដោះគោ'],
        ['2003', 'ទឹកដោះគោខាប់', 'ក្រាម', 8580, 2730, 'កំប៉ុង', 390, 0.004, 'ដោះខាប់'],
        ['2004', 'កែវប្លាស្ទិក', 'កែវ', 1100, 350, 'បាច់', 50, 0.05, 'កែវ'],
        ['2005', 'កែវក្រដាសក្តៅ', 'កែវ', 100, 40, 'បាច់', 50, 0.07, 'កែវក្តៅ'],
        ['2006', 'ម្សៅតែបៃតង', 'ក្រាម', 1500, 450, 'កញ្ចប់', 500, 0.03, 'តែបៃតង'],
        ['2007', 'ម្សៅសូកូឡា', 'ក្រាម', 3500, 1200, 'កញ្ចប់', 1000, 0.015, 'សូកូឡា'],
        ['2008', 'តែក្រហម', 'ក្រាម', 1500, 500, 'កញ្ចប់', 500, 0.01, 'តែ'],
        ['2009', 'ក្រូចឆ្មា', 'ផ្លែ', 70, 25, '', 0, 0.10, 'ក្រូចឆ្មា'],
        ['2010', 'គុជ', 'ក្រាម', 4500, 1500, 'កញ្ចប់', 1000, 0.004, 'គុជ'],
        ['2011', 'ស៊ីរ៉ូការ៉ាមែល', 'មីលីលីត្រ', 750, 250, 'ដប', 750, 0.012, 'ស៊ីរ៉ូ'],
        ['2012', 'ក្រូចពោធិ៍សាត់', 'ផ្លែ', 140, 50, '', 0, 0.25, 'ក្រូច'],
        ['2013', 'អង្ករ', 'ក្រាម', 60000, 15000, 'បាវ', 50000, 0.0009, 'អង្ករ'],
        ['2014', 'សាច់មាន់', 'ក្រាម', 9000, 3000, '', 0, 0.0045, 'មាន់'],
        ['2015', 'សាច់គោ', 'ក្រាម', 9000, 3000, '', 0, 0.011, 'គោ'],
        ['2016', 'សាច់ជ្រូក', 'ក្រាម', 9000, 3000, '', 0, 0.006, 'ជ្រូក'],
        ['2017', 'ពងមាន់', 'គ្រាប់', 240, 60, 'ផ្ទាំង', 30, 0.13, 'ពង'],
        ['2018', 'គុយទាវ', 'ក្រាម', 7000, 2000, 'កញ្ចប់', 1000, 0.002, 'គុយទាវ'],
        ['2019', 'មី', 'ក្រាម', 5000, 1500, 'កញ្ចប់', 500, 0.0025, 'មី'],
        ['2020', 'គ្រឿងសមុទ្រ', 'ក្រាម', 4000, 1200, '', 0, 0.012, 'សមុទ្រ'],
        ['2021', 'ប្រេងឆា', 'មីលីលីត្រ', 12000, 3000, 'ដប', 1000, 0.002, 'ប្រេង'],
        ['2022', 'បន្លែចម្រុះ', 'ក្រាម', 12000, 3000, '', 0, 0.0015, 'បន្លែ'],
        ['2023', 'ប្រអប់ខ្ចប់អាហារ', 'ប្រអប់', 300, 100, 'បាច់', 50, 0.08, 'ប្រអប់']
    ],
    // រូបមន្តមួយកែវ sku → [[គ្រឿងផ្សំ, ចំនួន]]
    recipes: {
        '1001': [['2001', 18], ['2003', 40], ['2004', 1]],
        '1002': [['2001', 18], ['2004', 1]],
        '1003': [['2001', 18], ['2004', 1]],
        '1004': [['2001', 18], ['2002', 200], ['2004', 1]],
        '1005': [['2001', 18], ['2002', 150], ['2005', 1]],
        '1006': [['2001', 18], ['2002', 150], ['2007', 20], ['2004', 1]],
        '1007': [['2001', 18], ['2002', 180], ['2011', 20], ['2004', 1]],
        '1101': [['2006', 10], ['2002', 180], ['2004', 1]],
        '1102': [['2008', 8], ['2009', 1], ['2004', 1]],
        '1103': [['2007', 30], ['2002', 180], ['2004', 1]],
        '1104': [['2008', 8], ['2002', 120], ['2010', 50], ['2004', 1]],
        '1105': [['2012', 3], ['2004', 1]],
        '1401': [['2013', 200], ['2014', 120], ['2017', 1], ['2021', 15], ['2022', 50]],
        '1402': [['2015', 180], ['2013', 200], ['2017', 1], ['2021', 10], ['2022', 60]],
        '1403': [['2018', 150], ['2016', 80], ['2022', 40]],
        '1404': [['2019', 150], ['2020', 120], ['2021', 20], ['2022', 60]],
        '1405': [['2013', 200], ['2016', 120], ['2017', 1]],
        '1406': [['2015', 300], ['2022', 200], ['2021', 10]]
    }
};
function restoSku(shopId, sku) { return sku; }
// ថ្លៃដើមគំរូនៃទំនិញដែលមិនមាននៅ COST_SEED (admin-data.js បញ្ចូល)
const SHOP_COST_SEED = {};
// ភេសជ្ជៈមានរូបមន្ត ជិតអស់ពេលគ្រឿងផ្សំធ្វើបានតែប៉ុណ្ណេះកែវ
const RECIPE_LOW_CUPS = 10;
/* កេសគំរូ sku → [ឈ្មោះកេស, ចំនួនក្នុងកេស] · ទំនិញស្រស់ និងគ្រឿងអេឡិចត្រូនិកទិញរាយ */
const PACK_SEED = {
    'SPG-078': ['កេស', 24], 'SPG-038': ['កេស', 24], 'SPG-088': ['កេស', 6], 'SPG-042': ['កេស', 12],
    'SPG-026': ['កេស', 24], 'SPG-025': ['កេស', 24], 'SPG-024': ['កេស', 24], 'SPG-022': ['កេស', 24],
    'SPG-023': ['កេស', 24], 'SPG-030': ['កេស', 24], 'SPG-027': ['កញ្ចប់', 5], 'SPG-001': ['កេស', 24],
    'SPG-016': ['កេស', 24], 'SPG-002': ['ប្រអប់', 24], 'SPG-031': ['កេស', 30], 'SPG-057': ['កេស', 24],
    'SPG-004': ['ប្រអប់', 20], 'SPG-007': ['ប្រអប់', 24], 'SPG-009': ['កេស', 12], 'SPG-080': ['កេស', 12],
    'SPG-017': ['កេស', 12], 'SPG-018': ['កេស', 10], 'SPG-089': ['បាច់', 6], 'SPG-019': ['ប្រអប់', 12],
    'SPG-020': ['ប្រអប់', 12], 'SPG-021': ['កេស', 12], 'SPG-028': ['ប្រអប់', 12], 'SPG-029': ['កេស', 24],
    'SPG-071': ['កេស', 12], 'SPG-068': ['កេស', 6], 'SPG-072': ['បាច់', 10], 'SPG-076': ['បាច់', 10],
    'SPG-077': ['ប្រអប់', 12], 'SPG-053': ['ប្រអប់', 20], 'SPG-043': ['ប្រអប់', 12], '1301': ['កេស', 24]
};

/* ទំនិញក្នុងស្រុករបស់សាខាតែមួយ (គំរូ)៖ មាននៅកាតាឡុកម៉ាត តែបើកលក់តែសាខាសែនសុខ (branches) */
const LOCAL_ITEM_SEED = [
    { sku: "SPG-063", barcode: "SPG-063", name: "ខ្សែដៃថាមពលនៃរលូន សម្រេចបំណងប្រាថ្នា", brandId: "spg", category: "accessory", price: 55.00, wholesalePrice: 41.25, unit: "ខ្សែ", opening: 36, icon: "fa-ring", tone: "violet" }
];

/* ===== ក្រុមហ៊ុនមេ SP GROUP BUSINESS និងម៉ាកអាជីវកម្មក្រោមចំណុះទាំង 8 (សរុប 9 ឡូហ្គោ) · អ្នកផ្តល់ប្រឹក្សា · ក្រុមហ៊ុនដឹកជញ្ជូន · គំរូបោះពុម្ព ===== */
const SPG_MAIN_COMPANY = 'SP GROUP BUSINESS';
const SPG_BRANDS = [
    { id: 'spg', name: 'SP GROUP BUSINESS', kh: 'អេសភី គ្រុប ប៊ីសនេស (ក្រុមហ៊ុនមេ)', isMainCompany: true, tagline: 'Main Company · Business Ecosystem · Better Life · Natural Flow', logo: 'shared/assets/brands/sp-group.png', mark: 'shared/assets/brands/marks/sp-group.png', cat: 'accessory' },
    { id: 'fenna', name: 'FENNA', kh: 'ហ្វេនណា · ថែទាំសុខភាពស្ត្រី និងគ្រួសារ', tagline: 'Life & Love', logo: 'shared/assets/brands/fenna.png', mark: 'shared/assets/brands/marks/fenna.png', cat: 'fenna' },
    { id: 'sp_clinic', name: 'SP CLINIC', kh: 'គ្លីនិក អេសភី · ថែទាំសុខភាពបន្តពូជធម្មជាតិ', tagline: 'Mother of Natural Fertility Care', logo: 'shared/assets/brands/sp-clinic.png', mark: 'shared/assets/brands/marks/sp-clinic.png', cat: 'fenna' },
    { id: 'lumiglow', name: 'LUMIGLOW', kh: 'លូមីក្លូ · ផលិតផលថែរក្សាស្បែកមុខ', tagline: 'Radiant Skin Care', logo: 'shared/assets/brands/lumiglow.png', mark: 'shared/assets/brands/marks/lumiglow.png', cat: 'lumiglow' },
    { id: 'nutraglow', name: 'NUTRA GLOW', kh: 'នូត្រាក្លូ · សាប៊ូថែរក្សាសក់ និងកុមារ', tagline: 'Natural Hair & Baby Care', logo: 'shared/assets/brands/nutraglow.png', mark: 'shared/assets/brands/marks/nutraglow.png', cat: 'nutraglow' },
    { id: 'thura', name: 'THURA', kh: 'ធូរ៉ា · ឱសថបុរាណ និងតែធម្មជាតិ', tagline: 'Traditional Herbal Care', logo: 'shared/assets/brands/thura.png', mark: 'shared/assets/brands/marks/thura.png', cat: 'thura' },
    { id: 'vetra', name: 'VETRA', kh: 'វេត្រា · អាហារបំប៉នជំនួយដំណេក', tagline: 'Natural Sleep & Wellness', logo: 'shared/assets/brands/vetra.png', mark: 'shared/assets/brands/marks/vetra.png', cat: 'vetra' },
    { id: 'h4_shop', name: 'H4 SHOP', kh: 'ហាងអាហារ H4 · រៀបអាហារជូនអ្នកចំអិន', tagline: 'Head · Heart · Hand · Health', logo: 'shared/assets/brands/h4-shop.png', mark: 'shared/assets/brands/marks/h4-shop.png', cat: 'food' },
    { id: 'h4_rest', name: 'H4 RESTAURANT', kh: 'ភោជនីយដ្ឋាន H4 · ចម្អិនអាហារជូនអ្នក', tagline: 'Head · Heart · Hand · Health', logo: 'shared/assets/brands/h4-restaurant.png', mark: 'shared/assets/brands/marks/h4-restaurant.png', cat: 'food' }
];
const SPG_BRANCH_BRAND_MAP = {
    'BR-01': 'fenna',
    'BR-02': 'lumiglow',
    'BR-03': 'h4_shop',
    'BR-04': 'h4_rest',
    'BR-05': 'h4_rest',
    'BR-06': 'spg',
    'BR-07': 'sp_clinic',
    'BR-08': 'sp_clinic',
    'BR-09': 'nutraglow',
    'BR-10': 'thura',
    'BR-11': 'vetra'
};
function spgBrandOfBranch(branchOrId) {
    const b = typeof branchOrId === 'object' && branchOrId
        ? branchOrId
        : (typeof branchById === 'function' && branchOrId ? branchById(branchOrId) : null);
    const bid = (b && b.id) || (typeof branchOrId === 'string' ? branchOrId : '');
    if (b && b.brandId) return spgBrandById(b.brandId);
    if (bid && SPG_BRANCH_BRAND_MAP[bid]) return spgBrandById(SPG_BRANCH_BRAND_MAP[bid]);
    const nm = String((b && b.name) || '').toLowerCase();
    const btype = (bid && typeof branchTypeOf === 'function') ? branchTypeOf(bid) : '';
    if (/h4/.test(nm) && (/shop|សែនសុខ|ហាង/.test(nm) || btype === 'mart')) return spgBrandById('h4_shop');
    if (/h4|ភោជនីយដ្ឋាន|restaurant/.test(nm) || btype === 'restaurant') return spgBrandById('h4_rest');
    if (/clinic|គ្លីនិក|prevention|sp-vs|sp-pvt/.test(nm) || btype === 'clinic') return spgBrandById('sp_clinic');
    if (/fenna|ហ្វេនណា/.test(nm)) return spgBrandById('fenna');
    if (/lumiglow|លូមីក្លូ/.test(nm)) return spgBrandById('lumiglow');
    if (/nutra|នូត្រា/.test(nm)) return spgBrandById('nutraglow');
    if (/thura|ធូរ៉ា/.test(nm)) return spgBrandById('thura');
    if (/vetra|វេត្រា/.test(nm)) return spgBrandById('vetra');
    return spgBrandById('spg');
}
function branchLogoHtml(branchOrId, sizeCls, roundedCls) {
    const br = spgBrandOfBranch(branchOrId);
    const sz = sizeCls || 'w-7 h-7';
    const rd = roundedCls || 'rounded-full';
    const src = spgAssetUrl(br.mark || br.logo);
    const alt = String(br.name || 'SPG').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    return `<span class="bms-branch-logo ${sz} ${rd} inline-flex items-center justify-center overflow-hidden flex-shrink-0"><img src="${src}" alt="${alt}" loading="lazy" class="w-full h-full object-contain p-[1.5px]"></span>`;
}
function brandLogoHtml(brandOrId, sizeCls, roundedCls) {
    const br = (typeof brandOrId === 'object' && brandOrId && (brandOrId.mark || brandOrId.logo))
        ? brandOrId
        : spgBrandById(typeof brandOrId === 'object' && brandOrId ? brandOrId.id : (brandOrId || 'spg'));
    const sz = sizeCls || 'w-7 h-7';
    const rd = roundedCls || 'rounded-full';
    const src = spgAssetUrl(br.mark || br.logo);
    const alt = String(br.name || 'SPG').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    return `<span class="bms-branch-logo ${sz} ${rd} inline-flex items-center justify-center overflow-hidden flex-shrink-0"><img src="${src}" alt="${alt}" loading="lazy" class="w-full h-full object-contain p-[1.5px]"></span>`;
}
function spgBrandById(id) {
    const norm = id === 'sp_group' ? 'spg' : id;
    return SPG_BRANDS.find(b => b.id === norm) || SPG_BRANDS[0];
}
function spgBrandOfProduct(pOrSku) {
    const p = typeof pOrSku === 'string' ? (typeof getProduct === 'function' ? getProduct(pOrSku) : null) : pOrSku;
    if (!p) return SPG_BRANDS[0];
    if (p.brandId) return spgBrandById(p.brandId);
    const map = { fenna: 'fenna', lumiglow: 'lumiglow', nutraglow: 'nutraglow', thura: 'thura', vetra: 'vetra', food: 'h4_rest', coffee: 'h4_rest', tea: 'h4_rest' };
    return spgBrandById(map[p.category] || 'spg');
}
function spgAssetUrl(relPath) {
    if (!relPath) return '';
    if (/^(https?:|data:|blob:)/.test(relPath)) return relPath;
    const root = (typeof document !== 'undefined' && document.body && document.body.dataset && document.body.dataset.roleRoot) || '../..';
    try { return new URL(`${root.replace(/\/$/, '')}/${relPath.replace(/^\//, '')}`, location.href).href; }
    catch (e) { return `${root}/${relPath}`; }
}

const SPG_ADVISORS = [
    { id: 'ADV-OCM-01', name: 'ណាវី', team: 'OCM', label: 'ណាវី (OCM)' },
    { id: 'ADV-OCM-02', name: 'សម្ផស្ស', team: 'OCM', label: 'សម្ផស្ស (OCM)' },
    { id: 'ADV-OCM-03', name: 'មុន្នី', team: 'OCM', label: 'មុន្នី (OCM)' },
    { id: 'ADV-OCM-04', name: 'ពិសី', team: 'OCM', label: 'ពិសី (OCM)' },
    { id: 'ADV-OCM-05', name: 'សុភី', team: 'OCM', label: 'សុភី (OCM)' },
    { id: 'ADV-OBM-01', name: 'ឈុននី', team: 'OBM', label: 'ឈុននី (OBM)' },
    { id: 'ADV-OBM-02', name: 'សុខហៀង', team: 'OBM', label: 'សុខហៀង (OBM)' },
    { id: 'ADV-OSM-01', name: 'វណ្ណោ', team: 'OSM', label: 'វណ្ណោ (OSM)' },
    { id: 'ADV-OSM-02', name: 'សាន់នី', team: 'OSM', label: 'សាន់នី (OSM)' }
];

const SPG_CARRIERS = [
    { id: 'vet', name: 'វីរៈប៊ុនថាំ (VET)', short: 'VET', thirdParty: true, icon: 'fa-truck' },
    { id: 'jnt', name: 'J&T Express', short: 'J&T', thirdParty: true, icon: 'fa-box' },
    { id: 'capitol', name: 'កាពីតូល (Capitol)', short: 'កាពីតូល', thirdParty: true, icon: 'fa-bus' },
    { id: 'taxi', name: 'តាក់ស៊ី / ដាក់ឡាន', short: 'Taxi', thirdParty: true, icon: 'fa-taxi' },
    { id: 'own', name: 'ដឹកផ្ទាល់ (អ្នកដឹកក្រុមហ៊ុន)', short: 'ដឹកផ្ទាល់', thirdParty: false, icon: 'fa-motorcycle' },
    { id: 'other', name: 'ផ្សេងៗ', short: 'Other', thirdParty: true, icon: 'fa-truck-arrow-right' }
];
function spgCarrierById(id) { return SPG_CARRIERS.find(c => c.id === id) || SPG_CARRIERS[0]; }

const SPG_NO_REFUND_NOTE = 'រាល់ការទិញផលិតផលហើយមិនអាចប្តូរយកលុយបានទេ · ផ្លូវបេតុង ផ្ទះលេខ C42-C43 សង្កាត់ស្រះចក ខណ្ឌដូនពេញ រាជធានីភ្នំពេញ (070 567 719 / 086 882 920 / 089 551 467)';
const SPG_DISCREET_GOODS_NOTE = 'ប្រយ័ត្ន បែក & សើម';

function wholesalePriceOf(pOrSku) {
    const p = typeof pOrSku === 'string' ? (typeof getProduct === 'function' ? getProduct(pOrSku) : null) : pOrSku;
    if (!p) return 0;
    if (p.wholesalePrice != null && p.wholesalePrice !== '') return Number(p.wholesalePrice) || 0;
    return Math.round((Number(p.price) || 0) * 0.75 * 100) / 100;
}

function expiryStatusOf(dateStr, alertDays) {
    if (!dateStr) return '';
    const exp = new Date(String(dateStr).slice(0, 10) + 'T12:00:00');
    if (isNaN(exp.getTime())) return '';
    const diffDays = Math.ceil((exp - new Date()) / 86400000);
    if (diffDays < 0) return 'expired';
    if (diffDays <= (Number(alertDays) || 60)) return 'near';
    return 'ok';
}

function nearExpiryItems(alertDays) {
    const lv = typeof onHandLevels === 'function' ? onHandLevels() : {};
    return (typeof sellableProducts === 'function' ? sellableProducts() : []).filter(p => {
        const st = expiryStatusOf(p.expiryDate, alertDays || p.expireAlertDays || 60);
        return (st === 'near' || st === 'expired') && (lv[p.sku] || 0) > 0;
    });
}

function unpackProductBox(parentSku, boxQty, note) {
    const p = typeof getProduct === 'function' ? getProduct(parentSku) : null;
    const n = Math.max(1, Math.floor(Number(boxQty) || 0));
    if (!p || !p.unpackTo || !p.unpackTo.sku || !(p.unpackTo.qty > 0)) return { error: 'ទំនិញនេះមិនមានការកំណត់បំបែកប្រអប់ទៅឯកតារាយទេ' };
    const child = getProduct(p.unpackTo.sku);
    if (!child) return { error: 'រកមិនឃើញទំនិញឯកតារាយ (' + p.unpackTo.sku + ')' };
    const lv = typeof onHandLevels === 'function' ? onHandLevels() : {};
    if ((lv[p.sku] || 0) < n) return { error: `ស្តុក ${p.name} មានតែ ${lv[p.sku] || 0} ${p.unit} មិនគ្រប់សម្រាប់បំបែក ${n} ${p.unit}` };
    const unitsOut = n * Number(p.unpackTo.qty);
    const ref = newId('UNP');
    const reason = note || `បំបែក ${n} ${p.unit} (${p.sku}) → ${unitsOut} ${child.unit} (${child.sku})`;
    saveStockMoves([
        stockMove({ type: 'adjust', sku: p.sku, qty: -n, ref, reason }),
        stockMove({ type: 'adjust', sku: child.sku, qty: unitsOut, ref, reason })
    ]);
    logPosEvent('stock_unpack', { ref, sku: p.sku, amount: 0, note: reason });
    return { ref, parent: p, child, boxes: n, units: unitsOut };
}

/* បើកផ្ទាំងបោះពុម្ពផ្លូវការរបស់ SP Group (A4 / A4 Landscape / A5 / ស្ទីគ័រកេសដឹកជញ្ជូន) */
function spgOpenPrintSheet(title, bodyHtml, opts) {
    const o = opts || {};
    const pageSize = o.size || 'A4 portrait';
    const w = window.open('', '_blank', 'width=960,height=780');
    if (!w) { if (typeof showToast === 'function') showToast('សូមអនុញ្ញាតផ្ទាំងផុសឡើង (Pop-up) ដើម្បីបោះពុម្ពឯកសារ', 'warning'); return; }
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    w.document.write(`<!DOCTYPE html><html lang="km"><head><meta charset="UTF-8"><title>${esc(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
  @page { size: ${pageSize}; margin: ${o.margin || '10mm'}; }
  * { box-sizing: border-box; }
  body { font-family: 'Kantumruy Pro', sans-serif; color: #171717; margin: 0; padding: 16px; background: #f4f4f4; font-size: 12.5px; line-height: 1.45; }
  .print-bar { max-width: ${o.maxWidth || '840px'}; margin: 0 auto 12px; display: flex; justify-content: space-between; align-items: center; background: #fff; padding: 10px 16px; border-radius: 12px; border: 1px solid #e5e5e5; }
  .print-btn { background: #047857; color: #fff; border: 0; border-radius: 10px; padding: 8px 16px; font: 600 13px 'Kantumruy Pro', sans-serif; cursor: pointer; }
  .close-btn { background: #fff; color: #404040; border: 1px solid #d4d4d4; border-radius: 10px; padding: 8px 14px; font: 600 13px 'Kantumruy Pro', sans-serif; cursor: pointer; margin-left: 8px; }
  .sheet { max-width: ${o.maxWidth || '840px'}; margin: 0 auto; background: #fff; padding: ${o.pad || '22px 26px'}; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,.06); }
  table.doc-tbl { width: 100%; border-collapse: collapse; margin-top: 10px; }
  table.doc-tbl th, table.doc-tbl td { border: 1px solid #404040; padding: 5px 7px; font-size: 11.5px; vertical-align: middle; }
  table.doc-tbl th { background: #ecfdf5; font-weight: 700; text-align: left; }
  .num { text-align: right; font-variant-numeric: tabular-nums; }
  .chk { display: inline-flex; align-items: center; gap: 4px; margin-right: 10px; font-size: 11.5px; }
  .box { display: inline-block; width: 13px; height: 13px; border: 1.3px solid #171717; text-align: center; line-height: 11px; font-size: 10px; font-weight: 700; }
  .sig-grid { display: grid; gap: 18px; margin-top: 22px; text-align: center; }
  .sig-line { border-top: 1px dotted #525252; margin-top: 46px; padding-top: 5px; font-size: 11.5px; }
  @media print { body { background: #fff; padding: 0; } .print-bar { display: none !important; } .sheet { box-shadow: none; border-radius: 0; max-width: none; padding: 0; } }
  ${o.css || ''}
</style></head><body>
<div class="print-bar"><strong>${esc(title)}</strong><div><button class="print-btn" onclick="window.print()">បោះពុម្ព / Print</button><button class="close-btn" onclick="window.close()">បិទ</button></div></div>
<div class="sheet">${bodyHtml}</div>
</body></html>`);
    w.document.close();
}

function spgFormHeaderHtml(brandId, khTitle, enTitle, docNo, docDate) {
    const spg = spgBrandById('spg');
    const br = spgBrandById(brandId || 'spg');
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const rightLogo = br.id !== 'spg' ? `<div style="text-align:right;display:flex;align-items:center;gap:10px"><div><div style="font-weight:700;font-size:14px;color:#065f46">${esc(br.name)}</div><div style="font-size:10.5px;color:#525252">${esc(br.tagline)}</div></div><img src="${spgAssetUrl(br.logo)}" alt="${esc(br.name)}" style="height:48px;width:auto;object-fit:contain"></div>`
        : `<div style="text-align:right;font-size:11px;color:#525252"><div>Telegram: 010 660 108</div><div>Tel: 098 263 330 / 070 567 719</div></div>`;
    return `<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #047857;padding-bottom:10px;margin-bottom:12px">
        <div style="display:flex;align-items:center;gap:10px"><img src="${spgAssetUrl(spg.logo)}" alt="SP GROUP BUSINESS" style="height:50px;width:auto;object-fit:contain">
            <div><div style="font-weight:700;font-size:15px;letter-spacing:.02em">SP GROUP BUSINESS</div><div style="font-size:11px;color:#525252">ក្រុមហ៊ុនមេ · ផ្ទះលេខ C42-C43 សង្កាត់ស្រះចក ខណ្ឌដូនពេញ ភ្នំពេញ</div></div></div>
        ${rightLogo}
    </div>
    <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:10px">
        <div><div style="font-size:17px;font-weight:700;color:#065f46">${esc(khTitle)}</div><div style="font-size:12px;font-weight:600;color:#525252;letter-spacing:.04em">${esc(enTitle)}</div></div>
        <div style="text-align:right;font-size:12px">${docNo ? `<div><strong>លេខ / No.:</strong> ${esc(docNo)}</div>` : ''}${docDate ? `<div><strong>កាលបរិច្ឆេទ / Date:</strong> ${esc(docDate)}</div>` : ''}</div>
    </div>`;
}

/* បោះពុម្ពស្ទីគ័រដឹកជញ្ជូនលើកេស (SP GROUP BUSINESS CENTER Delivery Sticker) */
function spgPrintBoxSticker(info) {
    const d = info || {};
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const cid = String(d.carrierId || 'vet').toLowerCase();
    const ck = k => `<span class="chk"><span class="box">${cid === k ? '✓' : ''}</span>${esc({ jnt: 'J&T', taxi: 'Taxi', capitol: 'កាពីតូ', vet: 'VET', other: 'OTHER' }[k])}</span>`;
    const feeTxt = d.freeDelivery ? 'ហ្វ្រីដឹក ($0.00)' : (d.fee != null ? fmtUSD(Number(d.fee) || 0) : '—');
    const codTxt = d.codAmount != null && Number(d.codAmount) > 0 ? fmtUSD(Number(d.codAmount)) : 'បង់រួច (Prepaid)';
    const html = `<div style="border:2.2px solid #047857;border-radius:12px;padding:14px 16px">
        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1.8px solid #047857;padding-bottom:8px;margin-bottom:10px">
            <div style="display:flex;align-items:center;gap:10px"><img src="${spgAssetUrl('shared/assets/brands/sp-group.png')}" style="height:42px;width:auto" alt="SPG">
                <div><div style="font-weight:700;font-size:14.5px;color:#065f46">SP GROUP BUSINESS CENTER</div><div style="font-size:10.5px;color:#525252">ប័ណ្ណបិទកេសដឹកជញ្ជូន · Tel: 098 263 330 / 010 660 108</div></div></div>
            ${d.ref ? `<div style="font-size:11.5px;font-weight:700;background:#ecfdf5;color:#065f46;padding:3px 9px;border-radius:6px;border:1px solid #a7f3d0">${esc(d.ref)}</div>` : ''}
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:12.5px">
            <tr><td style="padding:4px 0;width:155px;color:#525252">ឈ្មោះអ្នកផ្តល់ប្រឹក្សា :</td><td style="padding:4px 0;font-weight:700;border-bottom:1px dotted #a3a3a3">${esc(d.advisor || 'OCM')}</td></tr>
            <tr><td style="padding:4px 0;color:#525252">ឈ្មោះអតិថិជន :</td><td style="padding:4px 0;font-weight:700;font-size:13.5px;border-bottom:1px dotted #a3a3a3">${esc(d.customerName || '—')}</td></tr>
            <tr><td style="padding:4px 0;color:#525252">លេខអ្នកទទួល :</td><td style="padding:4px 0;font-weight:700;font-size:14px;border-bottom:1px dotted #a3a3a3">${esc(d.phone || '—')}</td></tr>
            <tr><td style="padding:4px 0;color:#525252">ទីតាំងទទួល :</td><td style="padding:4px 0;font-weight:600;border-bottom:1px dotted #a3a3a3">${esc(d.destination || '—')}${d.trackingNo ? ` · លេខបញ្ញើ: ${esc(d.trackingNo)}` : ''}</td></tr>
            <tr><td style="padding:4px 0;color:#525252">ប្រភេទទំនិញ :</td><td style="padding:4px 0;font-weight:700;color:#b91c1c;border-bottom:1px dotted #a3a3a3">${esc(d.handlingNote || SPG_DISCREET_GOODS_NOTE)}</td></tr>
            <tr><td style="padding:4px 0;color:#525252">សេវាដឹក / តម្លៃសរុប :</td><td style="padding:4px 0;font-weight:700;border-bottom:1px dotted #a3a3a3">សេវាដឹក: ${esc(feeTxt)} &nbsp;·&nbsp; ប្រមូល (COD): ${esc(codTxt)}</td></tr>
            ${d.packingNote ? `<tr><td style="padding:4px 0;color:#525252">ចំណាំវេចខ្ចប់ :</td><td style="padding:4px 0;color:#065f46;font-weight:600">${esc(d.packingNote)}</td></tr>` : ''}
        </table>
        <div style="margin-top:10px;padding:7px 10px;background:#fafafa;border:1px solid #d4d4d4;border-radius:8px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px">
            <div><strong>ក្រុមហ៊ុនដឹក :</strong> &nbsp;${ck('jnt')}${ck('taxi')}${ck('capitol')}${ck('vet')}${ck('other')}</div>
            <div style="font-size:10.5px;color:#525252">ABA KHQR: <strong>SP GROUP BUSINESS</strong> · Wing/TM: <strong>098 263 330</strong></div>
        </div>
    </div>`;
    spgOpenPrintSheet(`ស្ទីគ័រដឹកជញ្ជូន · ${d.customerName || d.ref || ''}`, html, { size: 'A5 landscape', maxWidth: '560px', pad: '10px', margin: '6mm' });
}

/* ស្រទាប់ទី 1 (គំរូ)៖ ទំនិញក្រុមហ៊ុន */
function companyItemSeed(shopId) {
    const out = [];
    const seen = new Set();
    const add = it => { if (seen.has(it.sku)) return; seen.add(it.sku); out.push(it); };
    if (shopId === 'SHOP-01') {
        CLINIC_SERVICE_SEED.forEach(p => add(Object.assign({ kind: 'service' }, p)));
        MART_SEED.forEach(p => add(Object.assign({ kind: 'goods' }, p)));
        LOCAL_ITEM_SEED.forEach(p => add(Object.assign({ kind: 'goods' }, p)));
    }
    if (shopId === 'SHOP-01') {
        const R = RESTO_SEED;
        R.products.forEach(([sku, name, category, price, unit, opening, weight, short, cost]) => {
            if (restoSku(shopId, sku) !== sku) return;
            const recipe = (R.recipes || {})[sku];
            add(recipe ? { sku, barcode: sku, name, kind: 'recipe', category, price, unit, opening: 0, recipe: recipe.map(([s, qty]) => ({ sku: s, qty })) }
                : { sku, barcode: sku, name, kind: 'goods', category, price, unit, opening, cost });
        });
        (R.ingredients || []).forEach(([sku, name, unit, opening, min, packUnit, packQty, cost]) =>
            add({ sku, barcode: sku, name, kind: 'ingredient', category: 'ingredient', price: 0, unit, opening, seedMin: min, packUnit, packQty, cost }));
    }
    add({ sku: DELIVERY_SKU, barcode: '', name: 'សេវាដឹកជញ្ជូន', kind: 'service', category: 'service', price: DELIVERY_FEE_DEFAULT, unit: 'ដង', opening: 0 });
    out.forEach(it => { const pk = PACK_SEED[it.sku]; if (pk && !it.packQty) { it.packUnit = pk[0]; it.packQty = pk[1]; } });
    return out;
}

/* ស្រទាប់ទី 2 (គំរូ)៖ កាតាឡុកអាជីវកម្ម { [bizId]: { categories, items: { sku: { price, category, name?, opening } } } }
   opening = ស្តុកបើកនៃសាខាទីមួយរបស់អាជីវកម្ម (គំរូ) · តម្លៃកូកា-កូឡា៖ ម៉ាត $0.60 · ភោជនីយដ្ឋាន $1.00 */
function bizCatalogSeed(shopId) {
    const R = RESTO_SEED;
    const restoItems = shop => {
        const items = {};
        R.products.forEach(([sku, name, category, price, unit, opening]) => {
            const s = restoSku(shop, sku);
            items[s] = Object.assign({ price, category, opening: (R.recipes || {})[sku] ? 0 : opening }, s !== sku ? { name } : {});
        });
        (R.ingredients || []).forEach(x => { items[x[0]] = { price: 0, category: 'ingredient', opening: x[3] }; });
        items[DELIVERY_SKU] = { price: DELIVERY_FEE_DEFAULT };
        return items;
    };
    if (shopId !== 'SHOP-01') return {};
    const mart = {};
    MART_SEED.forEach(p => { mart[p.sku] = { price: p.price, category: p.category, opening: p.opening }; });
    // ទំនិញក្នុងស្រុក៖ បើកលក់តែសាខាដែលបានជ្រើស · សាខាផ្សេងឃើញ «មិនលក់»
    LOCAL_ITEM_SEED.forEach(p => { mart[p.sku] = { price: p.price, category: p.category, opening: p.opening, branches: ['BR-03'] }; });
    mart[DELIVERY_SKU] = { price: DELIVERY_FEE_DEFAULT };
    const rest = restoItems('SHOP-01');
    // ឃ្លាំងមិនលក់ (តម្លៃ = តម្លៃម៉ាត សម្រាប់តែតម្លៃស្តុកតាមតម្លៃលក់) · ទទួលពីអ្នកផ្គត់ផ្គង់ ហើយផ្ទេរទៅសាខា
    const wh = {};
    MART_SEED.forEach(p => { wh[p.sku] = { price: p.price, category: p.category, opening: p.opening * 3 }; });
    (R.ingredients || []).filter(x => !FRESH_SKUS.includes(x[0])).forEach(x => { wh[x[0]] = { price: 0, category: 'ingredient', opening: x[3] * 2 }; });
    const clinic = {};
    CLINIC_SERVICE_SEED.forEach(p => { clinic[p.sku] = { price: p.price, category: 'clinic_service', opening: 0 }; });
    MART_SEED.forEach(p => { clinic[p.sku] = { price: p.price, category: p.category, opening: Math.max(20, Math.round(p.opening * 0.4)) }; });
    clinic[DELIVERY_SKU] = { price: DELIVERY_FEE_DEFAULT };
    return {
        'BIZ-MART': { categories: MART_CATEGORIES, items: mart },
        'BIZ-CLINIC': { categories: [CLINIC_SERVICE_CATEGORY].concat(MART_CATEGORIES), items: clinic },
        'BIZ-REST': { categories: R.categories, items: rest },
        'BIZ-WH': { categories: MART_CATEGORIES.slice(), items: wh }
    };
}

/* អានគ្រាប់ចុចកម្រិតហាង (ហាងនេះ ឬហាងផ្សេង) */
function readShopKey(key, fallback, shopId) {
    const shop = shopId || ACTIVE_SHOP_ID;
    const v = shop === ACTIVE_SHOP_ID ? posRead(key, null) : posReadAt(key, null, 'BR-01', shop);
    return v || fallback;
}
let ITEMS_CACHE = {};
let BIZCAT_CACHE = {};
let CATALOG_CACHE = {};
function invalidateCatalog() { ITEMS_CACHE = {}; BIZCAT_CACHE = {}; CATALOG_CACHE = {}; }

/* ទំនិញក្រុមហ៊ុនទាំងអស់ (គំរូ + បន្ថែម + ការកែ) */
function companyItems(shopId) {
    const shop = shopId || ACTIVE_SHOP_ID;
    if (ITEMS_CACHE[shop]) return ITEMS_CACHE[shop];
    const st = readShopKey(ITEMS_KEY, { edits: {}, added: [] }, shop);
    const list = companyItemSeed(shop).concat((st.added || []).map(x => Object.assign({}, x)))
        .map(it => Object.assign({}, it, (st.edits || {})[it.sku] || {}))
        .filter(it => !it.deleted);
    list.forEach(it => {
        if (!it.kind) it.kind = it.ingredient ? 'ingredient' : (Array.isArray(it.recipe) && it.recipe.length ? 'recipe' : 'goods');
        if (it.kind === 'recipe' && !(Array.isArray(it.recipe) && it.recipe.length)) it.kind = 'goods';
        if (it.kind === 'ingredient') it.ingredient = true;
    });
    return (ITEMS_CACHE[shop] = list);
}
function companyItem(sku, shopId) { return companyItems(shopId).find(x => x.sku === sku) || null; }

/* កាតាឡុកអាជីវកម្ម (គំរូ + ការកែ) · ធាតុ removed = ដកចេញពីកាតាឡុក */
function bizCatalog(bizId, shopId) {
    const shop = shopId || ACTIVE_SHOP_ID;
    const key = `${shop}|${bizId}`;
    if (BIZCAT_CACHE[key]) return BIZCAT_CACHE[key];
    const seed = bizCatalogSeed(shop)[bizId] || { categories: [], items: {} };
    const stored = (readShopKey(BIZ_CATALOG_KEY, {}, shop) || {})[bizId] || {};
    const items = {};
    Object.entries(seed.items).forEach(([sku, e]) => { items[sku] = Object.assign({ seedPrice: e.price }, e); });
    Object.entries(stored.items || {}).forEach(([sku, e]) => { items[sku] = Object.assign({}, items[sku] || { seedPrice: e.price }, e); });
    Object.keys(items).forEach(sku => { if (items[sku].removed) delete items[sku]; });
    return (BIZCAT_CACHE[key] = { categories: (stored.categories || seed.categories || []).slice(), items });
}
function branchItemSettings(branchId, shopId) {
    return (readShopKey(BRANCH_ITEMS_KEY, {}, shopId) || {})[branchId || ACTIVE_BRANCH_ID] || {};
}

/* ទំនិញក្រុមហ៊ុន + ធាតុកាតាឡុក + ការកំណត់សាខា → ទម្រង់ទំនិញដែលទំព័រទាំងអស់ប្រើ (p.price p.category p.active p.minStock …) */
function resolveItem(it, b, s, branchId) {
    if (!b) return null;
    s = s || {};
    // ការកំណត់លំនាំដើមសាខា៖ គ្មាន branches = គ្រប់សាខា · មាន branches = តែសាខាទាំងនោះ (ទំនិញក្នុងស្រុក)
    const defOn = !Array.isArray(b.branches) || !branchId || b.branches.includes(branchId);
    const branchOn = s.active === false ? false : s.active === true ? true : defOn;
    const bizPrice = b.price != null && b.price !== '' ? Number(b.price) : Number(it.price) || 0;
    const p = Object.assign({}, it, {
        itemName: it.name,
        name: b.name || it.name,
        category: it.kind === 'ingredient' ? 'ingredient' : (b.category || it.category || 'other'),
        bizPrice,
        price: s.price != null && s.price !== '' ? Number(s.price) : bizPrice,
        priceOverride: s.price != null && s.price !== '',
        basePrice: b.seedPrice != null ? Number(b.seedPrice) : bizPrice,
        opening: b.opening != null ? Number(b.opening) : (Number(it.opening) || 0),
        bizActive: b.active !== false,
        branchActive: branchOn,
        branchDefaultOn: defOn,
        localTo: Array.isArray(b.branches) ? b.branches.slice() : null,
        active: b.active !== false && branchOn,
        // ស្ថានីយភោជនីយដ្ឋាន (kitchen | bar | '') កំណត់ក្នុងកាតាឡុកអាជីវកម្ម · គ្មាន = តាមប្រភេទ (stationOf)
        station: b.station !== undefined ? (b.station || '') : undefined,
        soldOut: !!s.soldOut,
        sellUnit: b.sellUnit || '',
        sellQty: Number(b.sellQty) || 1,
        photo: b.photo || it.photo || ''
    });
    if (it.kind === 'ingredient') p.ingredient = true; else delete p.ingredient;
    if (it.kind !== 'recipe') delete p.recipe;
    const w = PRODUCT_WEIGHT[p.sku] || 1;
    const defMin = it.seedMin || (isRecipe(p) ? RECIPE_LOW_CUPS : Math.max(5, Math.ceil(w * 4)));
    const defReorder = p.ingredient && p.packQty > 1 ? p.packQty * 2 : Math.max(12, Math.ceil(w * 24 / 6) * 6);
    p.minStock = s.minStock != null ? Number(s.minStock) : b.minStock != null ? Number(b.minStock) : defMin;
    p.reorderQty = s.reorderQty != null ? Number(s.reorderQty) : b.reorderQty != null ? Number(b.reorderQty) : defReorder;
    // ស្តុកអតិបរមា (សំណើស្តុកណែនាំ = អតិបរមា − នៅក្នុងស្តុក) · លំនាំដើម = អប្បបរមា + ចំនួនបញ្ជាទិញ
    p.maxStock = s.maxStock != null ? Number(s.maxStock) : p.minStock + p.reorderQty;
    // ទិញផ្ទាល់៖ សាខាទិញពីអ្នកផ្គត់ផ្គង់ខ្លួនឯង (ទំនិញស្រស់) · មិនបង្ហាញក្នុងសំណើស្តុក
    p.buyDirect = s.buyDirect != null ? !!s.buyDirect : FRESH_SKUS.includes(it.sku);
    return p;
}
/* ទំនិញស្រស់ (សាច់ បន្លែ ផ្លែឈើ ទឹកដោះគោស្រស់) · លំនាំដើម «ទិញផ្ទាល់» នៅសាខា ហើយឃ្លាំងកណ្តាលមិនស្តុក */
const FRESH_SKUS = ['2002', '2009', '2012', '2014', '2015', '2016', '2020', '2022'];

/* កាតាឡុកនៃសាខាមួយ (រួមទាំងទំនិញផ្អាក · គ្មានសេវា) */
function catalogFor(branchId, opts) {
    const id = branchId || ACTIVE_BRANCH_ID;
    const withServices = !!(opts && opts.services);
    const key = `${id}|${withServices ? 1 : 0}`;
    if (CATALOG_CACHE[key]) return CATALOG_CACHE[key];
    const branch = shopBranches().find(b => b.id === id);
    const cat = bizCatalog(branchBusinessId(branch));
    const br = branchItemSettings(id);
    const list = companyItems().map(it => (withServices || it.kind !== 'service') ? resolveItem(it, cat.items[it.sku], br[it.sku], id) : null).filter(Boolean);
    return (CATALOG_CACHE[key] = list);
}
/* សេវាដែលអាចលក់ផ្ទាល់លើបញ្ជរ ការកម្មង់អនឡាញ និងវិក្កយបត្រលក់ដុំ (ឧ. សេវាពិគ្រោះគ្លីនិក · មិនរួមថ្លៃដឹកស្វ័យប្រវត្តិ SVC-DELIVERY) */
function isSellableService(p) {
    return !!(p && p.kind === 'service' && p.sku !== DELIVERY_SKU && p.category !== 'service');
}
/* លក់បាននៅសាខានេះ (រួមសេវាគ្លីនិក · គ្មានគ្រឿងផ្សំ ថ្លៃដឹកស្វ័យប្រវត្តិ ឬទំនិញផ្អាក) */
function sellableAt(branchId) { return catalogFor(branchId, { services: true }).filter(p => p.active !== false && !p.ingredient && (p.kind !== 'service' || isSellableService(p))); }
/* ទំនិញមានស្តុកពិតនៅសាខានេះ (ទំនិញធម្មតា + គ្រឿងផ្សំ · គ្មានម្ហូបតាមរូបមន្ត និងសេវា) */
function stockItemsAt(branchId) { return catalogFor(branchId).filter(p => p.active !== false && !isRecipe(p) && p.kind !== 'service'); }
/* តម្លៃនៅសាខា៖ សាខា → អាជីវកម្ម → ក្រុមហ៊ុន · ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេគណនាតម្លៃពេលលក់ */
function priceAt(sku, branchId) {
    const p = catalogFor(branchId, { services: true }).find(x => x.sku === sku);
    return p ? p.price : Number((companyItem(sku) || {}).price) || 0;
}
/* ប្រភេទលក់នៃអាជីវកម្ម (+ គ្រឿងផ្សំ ពេលកាតាឡុកមានគ្រឿងផ្សំ) */
function categoriesFor(bizId) {
    const cat = bizCatalog(bizId || ACTIVE_BUSINESS_ID);
    const list = cat.categories.slice();
    const hasIng = Object.keys(cat.items).some(sku => (companyItem(sku) || {}).kind === 'ingredient');
    if (hasIng && !list.some(c => c.id === 'ingredient')) list.push(INGREDIENT_CATEGORY);
    return list;
}

/* ===== កែទំនិញ (ស្រទាប់នីមួយៗ) — ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេពិនិត្យ product.manage / price.override ហើយកត់សវនកម្ម ===== */
function updateItem(sku, patch) {
    const st = posRead(ITEMS_KEY, null) || { edits: {}, added: [] };
    const i = (st.added || []).findIndex(x => x.sku === sku);
    if (i >= 0) st.added[i] = Object.assign({}, st.added[i], patch);
    else st.edits[sku] = Object.assign({}, st.edits[sku] || {}, patch);
    posWrite(ITEMS_KEY, st);
    invalidateCatalog();
}
/* ទំនិញថ្មីរបស់ក្រុមហ៊ុន + ដាក់ក្នុងកាតាឡុកអាជីវកម្ម (entries៖ { sku: { price, category } }) */
function addCompanyItems(items, bizId, entries) {
    const st = posRead(ITEMS_KEY, null) || { edits: {}, added: [] };
    items.forEach(it => {
        const kind = it.kind || (it.ingredient ? 'ingredient' : (Array.isArray(it.recipe) && it.recipe.length ? 'recipe' : 'goods'));
        if (!companyItem(it.sku)) st.added.push(Object.assign({}, it, { kind }));
    });
    posWrite(ITEMS_KEY, st);
    invalidateCatalog();
    if (bizId) items.forEach(it => updateBizItem(bizId, it.sku, Object.assign({ price: Number(it.price) || 0, seedPrice: Number(it.price) || 0, category: it.ingredient ? 'ingredient' : it.category }, (entries || {})[it.sku] || {})));
}
function updateBizItem(bizId, sku, patch) {
    const all = posRead(BIZ_CATALOG_KEY, null) || {};
    const bz = all[bizId] = all[bizId] || { items: {} };
    bz.items = bz.items || {};
    bz.items[sku] = Object.assign({}, bz.items[sku] || {}, patch);
    posWrite(BIZ_CATALOG_KEY, all);
    invalidateCatalog();
}
function saveBizCategories(bizId, categories) {
    const all = posRead(BIZ_CATALOG_KEY, null) || {};
    all[bizId] = Object.assign(all[bizId] || { items: {} }, { categories });
    posWrite(BIZ_CATALOG_KEY, all);
    invalidateCatalog();
}
function updateBranchItem(branchId, sku, patch) {
    const all = posRead(BRANCH_ITEMS_KEY, null) || {};
    const br = all[branchId] = all[branchId] || {};
    const next = Object.assign({}, br[sku] || {}, patch);
    Object.keys(next).forEach(k => { if (next[k] === null || next[k] === '') delete next[k]; });
    br[sku] = next;
    posWrite(BRANCH_ITEMS_KEY, all);
    invalidateCatalog();
}
/* តម្លៃផ្ទាល់សាខា៖ ក្នុង ±10% នៃតម្លៃអាជីវកម្ម ហើយត្រូវមានសិទ្ធិ price.override (ម្ចាស់ក្រុមហ៊ុនគ្មានដែន) */
const PRICE_OVERRIDE_PCT = 10;
function branchPriceError(sku, price, branchId) {
    const p = catalogFor(branchId).find(x => x.sku === sku);
    if (!p) return 'សាខានេះមិនលក់ទំនិញនេះ';
    if (typeof can === 'function' && can('product.manage')) return '';
    if (typeof can === 'function' && !can('price.override', { branchId })) return 'គ្មានសិទ្ធិប្តូរតម្លៃសាខា';
    const lo = p.bizPrice * (1 - PRICE_OVERRIDE_PCT / 100), hi = p.bizPrice * (1 + PRICE_OVERRIDE_PCT / 100);
    return price < lo - 1e-9 || price > hi + 1e-9 ? `តម្លៃត្រូវនៅចន្លោះ ${fmtUSD(lo)} – ${fmtUSD(hi)} (±${PRICE_OVERRIDE_PCT}%)` : '';
}

/* ការកំណត់សាខាគំរូ (ម្តង)៖ សាខាទួលគោកបិទ 3 មុខ ហើយតម្លៃ THURA Grape Balm $5.50 (±10%) · សាខាសែនសុខលក់ទំនិញក្នុងស្រុក (ទិញផ្ទាល់)
   សរសេរចូល pos_branch_items ដូច្នេះម្ចាស់ក្រុមហ៊ុនកែ ឬបើកវិញបានធម្មតា */
const ASSORT_SEED_KEY = 'pos_assort_seed';
const BRANCH_ITEMS_DEMO = {
    'BR-02': { 'SPG-047': { active: false }, 'SPG-053': { active: false }, 'SPG-032': { active: false }, 'SPG-026': { price: 5.50 } },
    'BR-03': { 'SPG-063': { active: true, buyDirect: true } }
};
(function seedDemoAssortment() {
    const flag = storeKey(ASSORT_SEED_KEY, 'BR-01', 'SHOP-01');
    if (lsGet(flag, '') === 'v2') return;
    const k = storeKey(BRANCH_ITEMS_KEY, 'BR-01', 'SHOP-01');
    const all = lsGet(k, null) || {};
    Object.entries(BRANCH_ITEMS_DEMO).forEach(([br, items]) => {
        all[br] = all[br] || {};
        Object.entries(items).forEach(([sku, v]) => { all[br][sku] = Object.assign({}, v, all[br][sku] || {}); });
    });
    lsSet(k, all);
    lsSet(flag, 'v2');
    invalidateCatalog();
})();

const ACTIVE_BUSINESS_ID = branchBusinessId(shopBranches().find(b => b.id === ACTIVE_BRANCH_ID));
const ACTIVE_BUSINESS = businessById(ACTIVE_BUSINESS_ID) || shopBusinesses()[0];
function activeBusinessType() { return (ACTIVE_BUSINESS || {}).type || 'mart'; }

/* សេវា (ថ្លៃដឹក) របស់សាខានេះ · មិនមែនក្នុង PRODUCTS ព្រោះមិនលក់លើក្រឡា និងមិនមានស្តុក */
const SERVICE_ITEMS = [];
(function loadBranchCatalog() {
    catalogFor(ACTIVE_BRANCH_ID).forEach(p => PRODUCTS.push(p));
    catalogFor(ACTIVE_BRANCH_ID, { services: true }).filter(p => p.kind === 'service').forEach(p => SERVICE_ITEMS.push(p));
    categoriesFor(ACTIVE_BUSINESS_ID).forEach(c => CATEGORIES.push(c));
    companyItems().forEach(it => { if (it.cost != null && it.kind !== 'recipe') SHOP_COST_SEED[it.sku] = it.cost; });
})();
function saleCategories() { return CATEGORIES.filter(c => c.id !== 'ingredient'); }

/* CSV ឬជួរពី Excel (tab) → [[cell]] · គាំទ្រសញ្ញាដកស្រង់ "…" */
function parseDelimited(text) {
    text = text.replace(/^﻿/, '');
    const first = text.split('\n')[0] || '';
    const sep = first.includes('\t') ? '\t' : ',';
    const out = [];
    let row = [], cell = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (quoted) {
            if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
            else if (ch === '"') quoted = false;
            else cell += ch;
        } else if (ch === '"' && cell === '') quoted = true;
        else if (ch === sep) { row.push(cell); cell = ''; }
        else if (ch === '\n' || ch === '\r') {
            if (ch === '\r' && text[i + 1] === '\n') i++;
            row.push(cell); cell = '';
            if (row.some(c => c.trim())) out.push(row);
            row = [];
        } else cell += ch;
    }
    row.push(cell);
    if (row.some(c => c.trim())) out.push(row);
    return out.map(r => r.map(c => c.trim()));
}

/* ===== ទិញជាកេស លក់ជាដុំ =====
   ទំនិញមួយមានកេសមួយប្រភេទ (packUnit + packQty: 1 កេស = N ឯកតាលក់) · ម្ចាស់ក្រុមហ៊ុនកែនៅទំព័រទំនិញ (កម្រិតស្តុក)
   ស្តុកនៅតែរាប់ និងរក្សាទុកជាឯកតាលក់ · កេសសម្រាប់តែការបង្ហាញ ការណែនាំបញ្ជាទិញ និងការវាយបញ្ចូលលឿន */
function packOf(p) {
    return p && Number(p.packQty) > 1 ? { unit: p.packUnit || 'កេស', qty: Number(p.packQty) } : null;
}

/* 52 កំប៉ុង → "2 កេស 4 កំប៉ុង" · តិចជាងមួយកេស ឬគ្មានកេស → "" */
function packText(p, qty) {
    const pk = packOf(p);
    if (!pk || !(qty >= pk.qty)) return '';
    const n = Math.floor(qty / pk.qty);
    const r = qty % pk.qty;
    return `${n} ${pk.unit}${r ? ` ${r} ${p.unit}` : ''}`;
}

/* អ្នកផ្គត់ផ្គង់លក់ជាកេសពេញ → បង្គត់ឡើងជាកេសពេញ */
function roundUpToPack(p, qty) {
    const pk = packOf(p);
    return pk && qty > 0 ? Math.ceil(qty / pk.qty) * pk.qty : qty;
}

/* លក់នៅបញ្ជរ (គ្មានគ្រឿងផ្សំ) */
function sellableProducts() {
    return sellableAt(ACTIVE_BRANCH_ID);
}

/* ===== ប្រភេទរង (ទំហំ រសជាតិ ពណ៌) =====
   ប្រភេទរងនីមួយៗជាទំនិញពេញលេញ (បាកូដ តម្លៃ ស្តុកផ្ទាល់ខ្លួន) ដែលមាន group + groupName + variant
   បញ្ជរបង្ហាញកាតមួយក្នុងមួយក្រុម ហើយសួរប្រភេទរងពេលចុច · ស្កេនបាកូដបន្ថែមប្រភេទរងនោះភ្លាម
   ទំព័រស្តុក ការទទួល និងការរាប់ឃើញប្រភេទរងនីមួយៗដាច់ពីគ្នា (ឈ្មោះមានប្រភេទរងរួចហើយ) */
function variantsOf(group) {
    return sellableProducts().filter(p => p.group === group);
}

/* ===== រូបមន្ត និងគ្រឿងផ្សំ =====
   ភេសជ្ជៈធ្វើតាមកម្មង់ (កាហ្វេ តែ) មាន recipe [{ sku, qty }] · លក់មួយកែវ = កាត់គ្រឿងផ្សំ (គ្រាប់កាហ្វេ ទឹកដោះគោ កែវ)
   គ្រឿងផ្សំ (ingredient: true) ទទួល រាប់ និងបញ្ជាទិញដូចទំនិញធម្មតា តែមិនលក់នៅបញ្ជរ
   ស្តុករបស់ភេសជ្ជៈ = ចំនួនកែវដែលធ្វើបានពីគ្រឿងផ្សំដែលមាន (គណនា មិនរក្សាទុក) · ម្ចាស់ក្រុមហ៊ុនកែរូបមន្តនៅទំព័រទំនិញ */
function isRecipe(p) { return !!(p && Array.isArray(p.recipe) && p.recipe.length); }
function isIngredient(p) { return !!(p && p.ingredient); }

/* ទំនិញដែលមានស្តុកពិត (ទំនិញធម្មតា + គ្រឿងផ្សំ) · ទំព័រស្តុក ការរាប់ ការទទួល ការបញ្ជាទិញប្រើបញ្ជីនេះ */
function stockItems() {
    return stockItemsAt(ACTIVE_BRANCH_ID);
}

function canMake(p, lv) {
    return Math.max(0, Math.min(...p.recipe.map(r => Math.floor(Math.max(0, lv[r.sku] || 0) / (r.qty || 1)))));
}

function applyRecipeLevels(lv) {
    PRODUCTS.forEach(p => { if (isRecipe(p)) lv[p.sku] = canMake(p, lv); });
    return lv;
}

/* ជួរលក់មួយ → ចលនាលើគ្រឿងផ្សំ [{ sku, qty }] (ទំនិញធម្មតា → ខ្លួនវា · សេវា → គ្មានចលនាស្តុក) */
function expandLine(sku, qty) {
    const p = getProduct(sku);
    if (p && p.kind === 'service') return [];
    return isRecipe(p) ? p.recipe.map(r => ({ sku: r.sku, qty: r.qty * qty, via: sku })) : [{ sku, qty }];
}

/* ក្រដាសប្រាក់សម្រាប់រាប់សាច់ប្រាក់ */
const USD_NOTES = [100, 50, 20, 10, 5, 1];
const KHR_NOTES = [100000, 50000, 20000, 10000, 5000, 1000, 500, 100];

/* ទំនិញនៃសាខានេះ → សេវា → ទំនិញក្រុមហ៊ុនដែលអាជីវកម្មនេះមិនលក់ (ការផ្ទេរ របាយការណ៍រួម · active: false) */
const OFF_CATALOG = {};
function getProduct(sku) {
    return PRODUCTS.find(p => p.sku === sku) || SERVICE_ITEMS.find(p => p.sku === sku) || offCatalogProduct(sku);
}
function offCatalogProduct(sku) {
    if (OFF_CATALOG[sku] !== undefined) return OFF_CATALOG[sku] || undefined;
    const it = companyItem(sku);
    const p = it ? resolveItem(it, { price: it.price, category: it.category }, {}) : null;
    if (p) Object.assign(p, { active: false, offCatalog: true });
    OFF_CATALOG[sku] = p;
    return p || undefined;
}

function categoryLabel(id) {
    return (CATEGORIES.find(c => c.id === id) || {}).label || '—';
}

/* ===== រូបភាពទំនិញ =====
   រូបថតរក្សាទុកក្នុង shared/assets/products/<sku>.png ជាទម្រង់ដែលផ្ទៃខាងក្រោយថ្លា។
   ទំនិញដែលគ្មានរូបថត បង្ហាញក្រឡាពណ៌តាមប្រភេទ និងឈ្មោះខ្លី ដូចបញ្ជរទូទៅ
   (មិនស្នើរូបភាពដែលគ្មាន ដូច្នេះគ្មានកំហុស 404)។ ពេលបន្ថែមរូបថត ត្រូវបន្ថែមលេខកូដក្នុងបញ្ជីខាងក្រោម។ */

const PRODUCT_PHOTOS = [
    // រូបថតផលិតផលពិតមិនទាន់មាន · ពេលមាន ដាក់ shared/assets/products/<sku>.png ហើយបន្ថែមលេខកូដនៅទីនេះ
];
const PRODUCT_SHORT = {
    'SPG-078': 'Advance Wash', 'SPG-038': 'Hormonal Care', 'SPG-088': 'Advance Serum', 'SPG-042': 'Fertility Care',
    'SPG-026': 'Grape Balm', 'SPG-025': 'Orange Balm', 'SPG-024': 'Apple Balm', 'SPG-022': 'តែធូរស្រាលតូច',
    'SPG-023': 'តែធូរស្រាលធំ', 'SPG-030': 'Relaxon Oil', 'SPG-027': 'Relax Aroma', 'SPG-001': 'Essence Serum',
    'SPG-006': 'Cleansing Gel', 'SPG-016': 'Scalp Refresh', 'SPG-002': 'គ្រីមយប់ធំ', 'SPG-003': 'គ្រីមថ្ងៃធំ',
    'SPG-031': 'Daily Wash', 'SPG-057': 'សំឡីអនាម័យ', 'SPG-004': 'គ្រីមយប់តូច', 'SPG-005': 'គ្រីមថ្ងៃតូច',
    'SPG-007': 'Foundation', 'SPG-009': 'ម៉ាសសូត្រមាស', 'SPG-080': 'Detox Mask', 'SPG-017': 'VeraSilk',
    'SPG-018': 'Hair Spa', 'SPG-089': 'Veltor Gel', 'SPG-019': 'សាប៊ូក្មេងប្រុស', 'SPG-020': 'សាប៊ូក្មេងស្រី',
    'SPG-021': 'Luna Blend', 'SPG-028': 'Woman Care', 'SPG-029': 'Detox Heat', 'SPG-071': 'Intimate Gel',
    'SPG-068': 'Luby Flow', 'SPG-072': 'Expert Wash', 'SPG-076': 'Expert Gel', 'SPG-077': 'Y-Bal Powder',
    'SPG-047': 'Fertile Max', 'SPG-053': 'Kalara Max', 'SPG-055': 'Sperm Test', 'SPG-056': 'LH Test',
    'SPG-039': 'Evaran', 'SPG-043': 'Maxicare', 'SPG-049': 'Oysterra', 'SPG-052': 'Alpha Max',
    'SPG-032': 'Performance Gel', 'SPG-035': 'Hydra Vital Gel', 'SPG-079': 'Origin 15', 'SPG-061': 'ខ្សែដៃលុយ',
    'SPG-060': 'ខ្សែដៃស្នេហ៍', 'SPG-066': 'ចក្រាទាំង 7', 'SPG-065': 'ខ្សែដៃសន្តិភាព', 'SPG-064': 'ខ្សែដៃញាណ',
    'SVC-CLN-01': 'SP CLINIC', 'SVC-CLN-02': 'ពិនិត្យស្ត្រី', 'SVC-CLN-03': 'PREVENTION', 'SVC-CLN-04': 'សន្ទស្សន៍', 'SVC-CLN-05': 'តាមដាន'
};
const CATEGORY_TILE = {
    fenna: '#2f7a5f', lumiglow: '#9a5a6e', nutraglow: '#9a7a3a', thura: '#b0622f', vetra: '#4f7a3a', accessory: '#6a5a90', clinic_service: '#0d9488',
    coffee: '#6b4f3a', tea: '#4f7a68', bakery: '#9a6a3a', bottle: '#3f6f8f', food: '#c2410c', ingredient: '#475569', service: '#047857', fashion: '#5a6690'
};
RESTO_SEED.products.forEach(x => { PRODUCT_SHORT[x[0]] = x[7]; });

/* កំណត់ទម្រង់រូបភាព SVG លំនាំដើមដោយស្វ័យប្រវត្តិតាមប្រភេទ ឯកតា និងឈ្មោះទំនិញ (17 ទម្រង់វេចខ្ចប់) */
function productArchetypeOf(p) {
    if (!p) return 'box';
    const nm = `${p.name || ''} ${p.itemName || ''}`;
    const unit = String(p.unit || '').trim();
    const cat = String(p.category || '').toLowerCase();
    if (cat === 'clinic_service' || (p.kind === 'service' && p.brandId === 'sp_clinic')) return 'clinic_service';
    if (p.kind === 'service' || p.sku === DELIVERY_SKU || cat === 'service') return 'service';
    if (p.kind === 'ingredient' || p.ingredient || cat === 'ingredient') return 'ingredient';
    if (p.isGiftSku || /ថង់ក្រដាស|កាដូ|\bgift\b/i.test(nm) || (Number(p.price) === 0 && /ថែម|កំប៉ុងទឹក/i.test(nm))) return 'gift';
    if (cat === 'coffee') return 'coffee';
    if (cat === 'tea') return 'tea';
    if (cat === 'bakery') return 'bakery';
    if (cat === 'bottle') return 'bottle';
    if (cat === 'food' || p.kind === 'recipe') return 'food';
    if (cat === 'fashion' || /អាវ|ខោ|\bshirt\b/i.test(nm)) return 'fashion';
    if (cat === 'accessory' || unit === 'ខ្សែ' || /ខ្សែដៃ|ចក្រា|bracelet/i.test(nm)) return 'bracelet';
    if (/តេស្ត|\btest\b/i.test(nm)) return 'testkit';
    if (/សេរ៉ូម|serum|essence|\boil\b|ប្រេងរិត|luby/i.test(nm)) return 'serum';
    if (/គ្រីម|cream|balm|ប្រេងកូឡា|foundation|ម្សៅផាត់|powder|ផៅដ័រ/i.test(nm)) return 'jar';
    if (/ម៉ាស|mask|តែធូរស្រាល|herbal tea|ស្ពុង|aroma|detox heat|woman care|សំឡី|\bpad\b|blend|ម្សៅរមៀត/i.test(nm) || unit === 'កញ្ចប់' || unit === 'សន្លឹក') return 'pouch';
    if (/wash|ទឹកអនាម័យ|shampoo|សាប៊ូ|cleansing|ហ្វូម|\bgel\b|ជែល|ជេល|hair spa|ស្ពាសក់|conditioner/i.test(nm) || unit === 'ដប') return 'pump';
    if (/វីតាមីន|vitamin|hormonal|fertility|fertile|kalara|oysterra|evaran|maxicare|alpha max|origin/i.test(nm) || unit === 'បន្ទះ' || unit === 'គ្រាប់') return 'supplement';
    return 'box';
}

function productPaletteOf(p) {
    const bid = (p && p.brandId) || '';
    const cat = String((p && p.category) || '').toLowerCase();
    const map = {
        fenna:      { bg: '#ECFDF5', bg2: '#D1FAE5', main: '#059669', dark: '#065F46', light: '#6EE7B7', badge: 'FENNA' },
        sp_clinic:  { bg: '#F0FDFA', bg2: '#CCFBF1', main: '#0D9488', dark: '#115E59', light: '#5EEAD4', badge: 'SP CLINIC' },
        lumiglow:   { bg: '#FDF2F8', bg2: '#FCE7F3', main: '#DB2777', dark: '#9D174D', light: '#F9A8D4', badge: 'LUMIGLOW' },
        nutraglow:  { bg: '#FFFBEB', bg2: '#FEF3C7', main: '#D97706', dark: '#92400E', light: '#FCD34D', badge: 'NUTRAGLOW' },
        thura:      { bg: '#FFF7ED', bg2: '#FFEDD5', main: '#EA580C', dark: '#9A3412', light: '#FDBA74', badge: 'THURA' },
        vetra:      { bg: '#F7FEE7', bg2: '#ECFCCB', main: '#65A30D', dark: '#3F6212', light: '#BEF264', badge: 'VETRA' },
        spg:        { bg: '#F5F3FF', bg2: '#EDE9FE', main: '#7C3AED', dark: '#5B21B6', light: '#C4B5FD', badge: 'SPG' },
        accessory:  { bg: '#F5F3FF', bg2: '#EDE9FE', main: '#7C3AED', dark: '#5B21B6', light: '#C4B5FD', badge: 'SPG' },
        h4_shop:    { bg: '#FEF2F2', bg2: '#FEE2E2', main: '#DC2626', dark: '#991B1B', light: '#FCA5A5', badge: 'H4 SHOP' },
        h4_rest:    { bg: '#FFF7ED', bg2: '#FFEDD5', main: '#EA580C', dark: '#9A3412', light: '#FDBA74', badge: 'H4' },
        coffee:     { bg: '#FEF3C7', bg2: '#FDE68A', main: '#92400E', dark: '#78350F', light: '#FBBF24', badge: 'H4 CAFÉ' },
        tea:        { bg: '#F0FDF4', bg2: '#DCFCE7', main: '#16A34A', dark: '#166534', light: '#86EFAC', badge: 'H4 TEA' },
        food:       { bg: '#FFF7ED', bg2: '#FFEDD5', main: '#EA580C', dark: '#9A3412', light: '#FDBA74', badge: 'H4 FOOD' },
        bakery:     { bg: '#FEFCE8', bg2: '#FEF08A', main: '#CA8A04', dark: '#854D0E', light: '#FDE047', badge: 'BAKERY' },
        bottle:     { bg: '#F0F9FF', bg2: '#E0F2FE', main: '#0284C7', dark: '#075985', light: '#7DD3FC', badge: 'DRINK' },
        ingredient: { bg: '#F8FAFC', bg2: '#E2E8F0', main: '#475569', dark: '#1E293B', light: '#CBD5E1', badge: 'STOCK' },
        fashion:    { bg: '#EEF2FF', bg2: '#E0E7FF', main: '#4F46E5', dark: '#3730A3', light: '#A5B4FC', badge: 'SPG' },
        service:    { bg: '#ECFDF5', bg2: '#D1FAE5', main: '#047857', dark: '#064E3B', light: '#6EE7B7', badge: 'DELIVERY' }
    };
    if (p && (p.kind === 'ingredient' || p.ingredient)) return map.ingredient;
    if (p && p.kind === 'service') return (cat === 'clinic_service' || bid === 'sp_clinic') ? map.sp_clinic : map.service;
    return map[bid] || map[cat] || { bg: '#ECFDF5', bg2: '#D1FAE5', main: '#047857', dark: '#065F46', light: '#6EE7B7', badge: 'SPG' };
}

function productDefaultSvgMarkup(p, standalone) {
    const pal = productPaletteOf(p);
    const arch = productArchetypeOf(p);
    const m = pal.main, dk = pal.dark, lt = pal.light;
    let art = '';
    if (arch === 'serum') {
        art = `<rect x="52" y="16" width="16" height="11" rx="5" fill="${dk}"/><rect x="48" y="26" width="24" height="7" rx="2.5" fill="#CBD5E1"/><rect x="55" y="33" width="10" height="7" fill="${lt}"/><rect x="38" y="39" width="44" height="54" rx="12" fill="${m}"/><rect x="42" y="54" width="36" height="26" rx="5" fill="#fff" opacity=".92"/><rect x="48" y="61" width="24" height="3.5" rx="1.7" fill="${dk}"/><rect x="51" y="68" width="18" height="2.8" rx="1.4" fill="${m}" opacity=".7"/><path d="M44 45v40" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".32"/>`;
    } else if (arch === 'pump') {
        art = `<path d="M55 21h18c4 0 6 2 7 5l-4 2c-1-1.5-2.5-2-5-2H55z" fill="${dk}"/><rect x="56" y="21" width="8" height="12" rx="2" fill="${dk}"/><rect x="50" y="32" width="20" height="7" rx="2.5" fill="#E2E8F0"/><path d="M39 48c0-6 5-10 11-10h20c6 0 11 4 11 10v41c0 3.5-2.8 6-6.2 6H45.2C41.8 95 39 92.5 39 89z" fill="${m}"/><rect x="43" y="54" width="34" height="28" rx="6" fill="#fff" opacity=".93"/><circle cx="60" cy="64" r="5" fill="${lt}"/><rect x="49" y="73" width="22" height="3" rx="1.5" fill="${dk}" opacity=".8"/><path d="M44 48v39" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".28"/>`;
    } else if (arch === 'jar') {
        art = `<rect x="33" y="34" width="54" height="13" rx="5" fill="${dk}"/><rect x="36" y="37" width="48" height="3" rx="1.5" fill="#fff" opacity=".28"/><path d="M30 49h60v30c0 9-7 15-16 15H46c-9 0-16-6-16-15z" fill="${m}"/><rect x="38" y="58" width="44" height="22" rx="7" fill="#fff" opacity=".93"/><rect x="46" y="65" width="28" height="3.5" rx="1.7" fill="${dk}"/><rect x="50" y="72" width="20" height="2.8" rx="1.4" fill="${m}" opacity=".7"/>`;
    } else if (arch === 'supplement') {
        art = `<rect x="31" y="24" width="50" height="68" rx="7" fill="${m}"/><path d="M31 35h50" stroke="#fff" stroke-width="2" opacity=".35"/><rect x="37" y="42" width="38" height="36" rx="6" fill="#fff" opacity=".93"/><path d="M56 49v14M49 56h14" stroke="${dk}" stroke-width="4" stroke-linecap="round"/><rect x="44" y="68" width="24" height="3" rx="1.5" fill="${m}" opacity=".75"/><g transform="translate(76,72) rotate(-28)"><rect x="-14" y="-7" width="14" height="14" rx="7" fill="${dk}"/><rect x="0" y="-7" width="14" height="14" rx="7" fill="#fff" stroke="${dk}" stroke-width="2"/></g>`;
    } else if (arch === 'pouch') {
        art = `<path d="M34 23h52l-3 70H37z" fill="${m}"/><rect x="33" y="21" width="54" height="8" rx="3" fill="${dk}"/><circle cx="35" cy="31" r="2.2" fill="${pal.bg}"/><circle cx="85" cy="31" r="2.2" fill="${pal.bg}"/><rect x="41" y="40" width="38" height="38" rx="8" fill="#fff" opacity=".93"/><path d="M60 48c7 5 9 13 3 19-6 6-14 3-14-5 0-6 5-11 11-14z" fill="${m}"/><path d="M55 64c3-4 6-7 10-10" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
    } else if (arch === 'testkit') {
        art = `<rect x="24" y="43" width="72" height="30" rx="10" fill="#fff" stroke="${m}" stroke-width="3.5"/><circle cx="40" cy="58" r="6.5" fill="${pal.bg2}" stroke="${dk}" stroke-width="2"/><rect x="55" y="50" width="28" height="16" rx="4" fill="${pal.bg}" stroke="${m}" stroke-width="1.8"/><line x1="64" y1="53" x2="64" y2="63" stroke="${dk}" stroke-width="3" stroke-linecap="round"/><line x1="73" y1="53" x2="73" y2="63" stroke="${m}" stroke-width="3" stroke-linecap="round" opacity=".65"/>`;
    } else if (arch === 'bracelet') {
        const pts = [[60,30],[76,34],[86,47],[86,64],[76,77],[60,81],[44,77],[34,64],[34,47],[44,34]];
        art = `<circle cx="60" cy="55.5" r="25.5" fill="none" stroke="${dk}" stroke-width="2" opacity=".35"/>`
            + pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6.8" fill="${i % 2 ? dk : m}"/><circle cx="${x - 2}" cy="${y - 2}" r="1.8" fill="#fff" opacity=".65"/>`).join('')
            + `<circle cx="60" cy="91" r="5" fill="#F59E0B" stroke="${dk}" stroke-width="1.8"/>`;
    } else if (arch === 'gift') {
        art = `<rect x="30" y="46" width="60" height="46" rx="6" fill="${m}"/><rect x="27" y="37" width="66" height="12" rx="4" fill="${dk}"/><rect x="55" y="37" width="10" height="55" fill="#FBBF24"/><path d="M60 37c-7-13-22-11-20-2 1 6 12 5 20 2zm0 0c7-13 22-11 20-2-1 6-12 5-20 2z" fill="#F59E0B"/>`;
    } else if (arch === 'coffee') {
        art = `<path d="M49 21c0-4 4-5 4-9M61 21c0-4 4-5 4-9" stroke="${dk}" stroke-width="2.5" stroke-linecap="round" fill="none" opacity=".55"/><rect x="35" y="26" width="50" height="8" rx="3.5" fill="${dk}"/><path d="M38 34h44l-5 58H43z" fill="#fff" stroke="${dk}" stroke-width="2.5"/><path d="M39.8 51h40.4l-2 23H41.8z" fill="${m}"/><circle cx="60" cy="62.5" r="5.5" fill="#fff" opacity=".9"/>`;
    } else if (arch === 'tea') {
        art = `<line x1="68" y1="15" x2="58" y2="84" stroke="${dk}" stroke-width="4" stroke-linecap="round"/><path d="M38 36c0-11 10-16 22-16s22 5 22 16z" fill="#fff" stroke="${m}" stroke-width="2.5"/><path d="M38 36h44l-5 56H43z" fill="${lt}" opacity=".55"/><path d="M38 36h44l-5 56H43z" fill="none" stroke="${m}" stroke-width="2.8"/><circle cx="49" cy="83" r="3.3" fill="${dk}"/><circle cx="58" cy="85" r="3.3" fill="${dk}"/><circle cx="67" cy="83" r="3.3" fill="${dk}"/><circle cx="54" cy="77" r="3" fill="${dk}"/>`;
    } else if (arch === 'bakery') {
        art = `<path d="M24 68c2-20 18-32 36-32s34 12 36 32c-10 8-22 4-36 4s-26 4-36-4z" fill="${m}"/><path d="M38 42c6 10 8 20 6 30M60 36v36M82 42c-6 10-8 20-6 30" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>`;
    } else if (arch === 'bottle') {
        art = `<rect x="52" y="17" width="16" height="8" rx="2.5" fill="${dk}"/><path d="M51 25h18l6 14v50c0 3.3-2.7 6-6 6H51c-3.3 0-6-2.7-6-6V39z" fill="${m}"/><rect x="45" y="51" width="30" height="20" fill="#fff" opacity=".9"/><rect x="50" y="59" width="20" height="3.5" rx="1.7" fill="${dk}"/>`;
    } else if (arch === 'food') {
        art = `<path d="M47 26c0-4 3-5 3-9M60 24c0-4 3-5 3-9M73 26c0-4 3-5 3-9" stroke="${dk}" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".55"/><path d="M31 54c4-13 16-20 29-20s25 7 29 20z" fill="${lt}"/><circle cx="50" cy="46" r="4" fill="${dk}"/><circle cx="65" cy="44" r="4.5" fill="#16A34A"/><path d="M25 54h70c-2 22-16 34-35 34S27 76 25 54z" fill="${m}"/><rect x="45" y="88" width="30" height="5" rx="2.5" fill="${dk}"/>`;
    } else if (arch === 'ingredient') {
        art = `<rect x="38" y="25" width="44" height="9" rx="3.5" fill="${dk}"/><rect x="34" y="34" width="52" height="58" rx="9" fill="${m}"/><rect x="41" y="48" width="38" height="28" rx="5" fill="#fff" opacity=".92"/><path d="M60 54c5 4 6 10 2 14s-10 2-10-4c0-4 4-8 8-10z" fill="${dk}"/>`;
    } else if (arch === 'fashion') {
        art = `<path d="M43 27l17 7 17-7 17 12-8 15-10-5v43H44V49l-10 5-8-15z" fill="${m}"/><path d="M51 28c3 5 15 5 18 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    } else if (arch === 'clinic_service') {
        art = `<rect x="34" y="25" width="52" height="66" rx="9" fill="#fff" stroke="${m}" stroke-width="3"/><rect x="46" y="19" width="28" height="11" rx="4" fill="${dk}"/><circle cx="60" cy="52" r="14" fill="${pal.bg2}"/><path d="M60 44v16M52 52h16" stroke="${m}" stroke-width="4.2" stroke-linecap="round"/><rect x="44" y="73" width="32" height="3.2" rx="1.6" fill="${dk}" opacity=".75"/><rect x="48" y="80" width="24" height="2.8" rx="1.4" fill="${m}" opacity=".6"/>`;
    } else if (arch === 'service') {
        art = `<rect x="34" y="33" width="52" height="46" rx="7" fill="${m}"/><path d="M34 48h52M60 33v15" stroke="#fff" stroke-width="3" opacity=".55"/><path d="M22 62h16M18 70h20" stroke="${dk}" stroke-width="3.5" stroke-linecap="round"/>`;
    } else {
        art = `<path d="M32 38l28-13 28 13v44L60 95 32 82z" fill="${m}"/><path d="M32 38l28 13 28-13" stroke="#fff" stroke-width="2.5" fill="none" opacity=".55"/><path d="M60 51v44" stroke="${dk}" stroke-width="2.5" opacity=".45"/><rect x="40" y="56" width="14" height="16" rx="2.5" fill="#fff" opacity=".85"/>`;
    }
    const badgeText = String((PRODUCT_SHORT[p && p.sku] || pal.badge || 'SPG')).slice(0, 12).replace(/[<&>"]/g, '');
    const attr = standalone ? ' xmlns="http://www.w3.org/2000/svg"' : '';
    return `<svg${attr} viewBox="0 0 120 120" class="w-full h-full block select-none" aria-hidden="true"><rect width="120" height="120" fill="${pal.bg}"/><circle cx="60" cy="54" r="42" fill="${pal.bg2}" opacity=".75"/>${art}<rect x="16" y="98" width="88" height="15" rx="7.5" fill="${dk}" opacity=".12"/><text x="60" y="108.5" text-anchor="middle" font-family="'Kantumruy Pro',Arial,sans-serif" font-size="9.5" font-weight="700" fill="${dk}">${badgeText}</text></svg>`;
}

function productDefaultSvgDataUri(p) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(productDefaultSvgMarkup(p || {}, true));
}

function productImageSrc(p) {
    if (p && p.photo) return p.photo;
    if (p && PRODUCT_PHOTOS.includes(p.sku)) {
        const root = (typeof document !== 'undefined' && document.body && document.body.dataset.roleRoot) || DATA_SCRIPT_ROOT || '.';
        return `${root}/shared/assets/products/${p.sku}.png`;
    }
    return productDefaultSvgDataUri(p);
}

function productTileHtml(p) {
    return productDefaultSvgMarkup(p || {}, false);
}

/* រូបខូច (404) → ប្តូរទៅរូបភាព SVG លំនាំដើមរបស់ទំនិញ ជំនួសឱ្យរូបខូច */
function productImgFallback(img) {
    const p = getProduct(img && img.dataset ? img.dataset.sku : '');
    if (p) img.outerHTML = productTileHtml(p);
    else if (img) img.outerHTML = productTileHtml({});
}

function productImgHtml(p) {
    if (!p) return productTileHtml({});
    if (p.photo) {
        return `<img src="${escapeText(p.photo)}" alt="${escapeText(p.name || '')}" data-sku="${escapeText(p.sku || '')}" loading="lazy" onerror="productImgFallback(this)" class="w-full h-full object-contain">`;
    }
    if (PRODUCT_PHOTOS.includes(p.sku)) {
        return `<img src="${productImageSrc(p)}" alt="${escapeText(p.name || '')}" data-sku="${escapeText(p.sku || '')}" loading="lazy" onerror="productImgFallback(this)" class="w-full h-full object-contain">`;
    }
    return productTileHtml(p);
}

/* រូបតូចទំនិញក្នុងបញ្ជី/តារាង (ប្រើគ្រប់កន្លែងដែលបង្ហាញទំនិញ) · size = ថ្នាក់ទំហំ Tailwind · p ទទេ → ប្រអប់ទំនិញលំនាំដើម */
function productThumb(p, size) {
    const item = p && (p.sku || p.name) ? p : { name: 'ទំនិញ' };
    return `<span class="${size || 'w-10 h-10'} rounded-lg bg-slate-50 border border-slate-100 overflow-hidden flex-shrink-0 inline-block align-middle">${productImgHtml(item)}</span>`;
}

function findByBarcode(code) {
    const q = String(code).trim().toLowerCase();
    const list = sellableProducts();
    return list.find(p => String(p.barcode || '').toLowerCase() === q)
        || list.find(p => p.name.toLowerCase().includes(q));
}

/* ===== អតិថិជនឥណទាន (ចាស់) =====
   បញ្ជរលែងជ្រើសអតិថិជនហើយ (សម្រេច 2026-12-14) · ទុកតែសម្រាប់បោះពុម្ពវិក្កយបត្រចាស់ៗដែលមាន customerId ឡើងវិញ
   ឥណទាន និងវិក្កយបត្រអាករ = វិក្កយបត្រលក់ដុំ (អ្នកលក់ · opsCustomers) */

const CREDIT_CUSTOMERS = [
    { id: 'POS-C-01', name: 'ហាង សុខសប្បាយ', phone: '012 884 221', creditLimit: 500 },
    { id: 'POS-C-02', name: 'ភោជនីយដ្ឋាន អង្គរថ្មី', phone: '017 332 908', creditLimit: 1200,
      vattin: 'K002-100045678', address: 'ផ្លូវ 271 សង្កាត់ទួលទំពូង ខណ្ឌចំការមន ភ្នំពេញ' },
    { id: 'POS-C-03', name: 'សាលារៀន ចំណេះដឹងថ្មី', phone: '078 554 110', creditLimit: 800 }
];

function getCreditCustomer(id) {
    return CREDIT_CUSTOMERS.find(c => c.id === id) || null;
}

/* ===== ការគណនាវិក្កយបត្រ ===== */

/* តម្លៃមួយឯកតាពេលលក់ (រក្សាក្នុងបន្ទាត់) · កន្ត្រកដែលមិនទាន់លក់ប្រើតម្លៃបច្ចុប្បន្ន */
function linePrice(line) {
    if (line && line.price != null) return line.price;
    const p = getProduct(line.sku);
    return p ? p.price : 0;
}

function lineTotal(line) {
    return linePrice(line) * line.qty;
}

/* តម្លៃមួយឯកតាមុនបញ្ចុះ (ជួរដែលមានការបញ្ចុះតម្លៃទំនិញរក្សា listPrice) */
function lineListPrice(line) {
    return line && line.listPrice != null ? line.listPrice : linePrice(line);
}

/* អាករលើតម្លៃបន្ថែម 10% រួមក្នុងតម្លៃលក់រាយរួចហើយ ដូច្នេះត្រូវបំបែកចេញវិញ។
   list = តម្លៃដើម · lineDiscount = ការបញ្ចុះតម្លៃទំនិញ (តម្លៃជួរទាបជាងតម្លៃដើម)
   billDiscount = ការបញ្ចុះលើវិក្កយបត្រទាំងមូល (មានតែវិក្កយបត្រចាស់ៗ · លែងមានការបញ្ចុះលើវិក្កយបត្រនៅបញ្ជរហើយ)
   អាករគណនាលើតម្លៃក្រោយបញ្ចុះ។ */
function saleTotals(items, discountPercent) {
    const list = items.reduce((sum, it) => sum + lineListPrice(it) * it.qty, 0);
    const after = items.reduce((sum, it) => sum + lineTotal(it), 0);
    const pct = Math.min(Math.max(Number(discountPercent) || 0, 0), 100);
    const lineDiscount = Math.max(0, list - after);
    const billDiscount = after * (pct / 100);
    const gross = after - billDiscount;
    const net = gross / 1.10;
    return {
        qty: items.reduce((sum, it) => sum + it.qty, 0),
        list,
        discountPercent: pct,
        lineDiscount,
        billDiscount,
        discount: lineDiscount + billDiscount,
        net,
        vat: gross - net,
        gross
    };
}

/* ===== ការបញ្ចុះតម្លៃទំនិញ (អ្នកគ្រប់គ្រងកំណត់ · សម្រេច 2026-10-11) =====
   អ្នកគិតលុយមិនអាចបញ្ចុះតម្លៃទេ។ បញ្ជរអនុវត្តដោយខ្លួនឯង៖
   • date    — គ្រប់ឯកតានៃទំនិញ ពីថ្ងៃ from ដល់ថ្ងៃ to (លក់យឺត ការផ្សព្វផ្សាយ)
   • sticker — តែឯកតាដែលមានស្លាក (បាកូដ MD0007-03 ប្រើបានម្តង) ទំនិញជិតផុតកំណត់ ឬកញ្ចប់ខូច
   មួយជួរមានការបញ្ចុះតែមួយ · ច្រើនត្រូវគ្នា → តម្លៃទាបបំផុតសម្រាប់អតិថិជន។
   អ្នកគ្រប់គ្រងបញ្ចុះដោយខ្លួនឯងបានដល់ managerDiscountLimit (លំនាំដើម 0%) · លើសនេះ = pending រហូតម្ចាស់ក្រុមហ៊ុនអនុម័ត
   ស្លាក (ជិតផុតកំណត់ ឬខូច) ដែលរង់ចាំ = បន្ទាន់ · បង្ហាញមុនគេនៅម្ចាស់ក្រុមហ៊ុន
   status៖ pending · active · rejected · ended (បញ្ចប់មុនពេល) · ទុកដាច់តាមសាខា */
const MARKDOWN_KEY = 'pos_markdowns';
const STICKER_RE = /^MD(\d{4})-(\d{2,3})$/;

function loadMarkdowns() {
    return posRead(MARKDOWN_KEY, []);
}

function getMarkdown(id) {
    return loadMarkdowns().find(m => m.id === id) || null;
}

function saveMarkdown(md) {
    return upsertById(MARKDOWN_KEY, md);
}

function nextMarkdownNo() {
    return loadMarkdowns().reduce((n, m) => Math.max(n, m.no || 0), 0) + 1;
}

function markdownPrice(md, list) {
    const v = md.type === 'price' ? Number(md.value) : list * (1 - Number(md.value) / 100);
    return Math.min(list, Math.max(0, Math.round(v * 100) / 100));
}

/* % បញ្ចុះធៀបនឹងតម្លៃដើម (ទាំងប្រភេទ «តម្លៃថ្មី») */
function markdownPct(md, list) {
    if (md.type === 'pct') return Number(md.value) || 0;
    return list > 0 ? Math.round((1 - markdownPrice(md, list) / list) * 1000) / 10 : 0;
}

function markdownListPrice(md) {
    const p = getProduct(md.sku);
    return md.listPrice != null ? md.listPrice : (p ? p.price : 0);
}

function stickerCode(md, n) {
    return `${md.code}-${String(n).padStart(md.qty >= 100 ? 3 : 2, '0')}`;
}

/* ស្លាកដែលបានប្រើក្នុងការលក់ (វិក្កយបត្រលុបចោល → ទំនិញត្រឡប់មកធ្នើវិញ ស្លាកប្រើបានម្តងទៀត) */
function usedStickerCodes(sales) {
    const used = new Set();
    (sales || liveSales()).forEach(s => {
        if (isVoided(s)) return;
        s.items.forEach(l => (l.codes || []).forEach(c => used.add(c)));
    });
    return used;
}

function stickersUsed(md, used) {
    const set = used || usedStickerCodes();
    let n = 0;
    for (let i = 1; i <= (md.qty || 0); i++) if (set.has(stickerCode(md, i))) n += 1;
    return n;
}

/* live · scheduled · pending · rejected · ended · expired (ហួសថ្ងៃ to) · used (ស្លាកប្រើអស់) */
function markdownState(md, today, used) {
    const d = today || isoDate(new Date());
    if (md.status === 'pending' || md.status === 'rejected' || md.status === 'ended') return md.status;
    if (d < md.from) return 'scheduled';
    if (d > md.to) return 'expired';
    if (md.kind === 'sticker' && stickersUsed(md, used) >= md.qty) return 'used';
    return 'live';
}

const MARKDOWN_STATE = {
    live: { label: 'កំពុងប្រើ', tone: 'slate' },
    scheduled: { label: 'នឹងចាប់ផ្តើម', tone: 'slate' },
    pending: { label: 'រង់ចាំម្ចាស់ក្រុមហ៊ុនអនុម័ត', tone: 'amber' },
    rejected: { label: 'មិនអនុម័ត', tone: 'rose' },
    ended: { label: 'បានបញ្ចប់', tone: 'slate' },
    expired: { label: 'ផុតពេល', tone: 'slate' },
    used: { label: 'ស្លាកលក់អស់', tone: 'slate' }
};

const MARKDOWN_KIND = {
    date: 'តាមថ្ងៃ',
    sticker: 'ស្លាកបញ្ចុះតម្លៃ'
};

/* ការបញ្ចុះមានសុពលភាពនៅនាទីមួយ៖ ចាប់ពីថ្ងៃ from (តែមិនមុនពេលបង្កើត ឬអនុម័ត) ដល់ថ្ងៃ to ឬពេលបញ្ចប់មុនកំណត់
   ដូច្នេះការបញ្ចុះថ្មីមិនកែការលក់មុនៗ ហើយការបញ្ចប់មិនលុបការបញ្ចុះដែលបានលក់រួច */
function markdownLiveAt(m, iso) {
    if (m.status !== 'active' && m.status !== 'ended') return false;
    const start = [m.from + 'T00:00', m.decidedAt || m.at || ''].sort().pop();
    const end = m.endedAt || (m.to + 'T23:59');
    return start <= iso && iso <= end;
}

/* ការបញ្ចុះតាមថ្ងៃដែលល្អបំផុតសម្រាប់ទំនិញមួយនៅពេលមួយ (at = Date ឬ គ្មាន = ឥឡូវ) */
function dateMarkdownFor(sku, at, list) {
    const iso = isoLocal(at ? new Date(at) : new Date());
    const p = getProduct(sku);
    const base = p ? p.price : 0;
    return (list || loadMarkdowns())
        .filter(m => m.kind === 'date' && m.sku === sku && markdownLiveAt(m, iso))
        .sort((a, b) => markdownPrice(a, base) - markdownPrice(b, base))[0] || null;
}

/* កំណត់តម្លៃជួរ៖ ជួរស្លាករក្សាការបញ្ចុះរបស់ស្លាក · ជួរធម្មតាយកការបញ្ចុះតាមថ្ងៃ (បើមាន)
   basePrice = តម្លៃដើមពេលនោះ (ប្រវត្តិ) · គ្មាន = តម្លៃបច្ចុប្បន្ន (កន្ត្រក) */
function priceLine(line, at, list, basePrice) {
    const p = getProduct(line.sku);
    const base = basePrice != null ? basePrice : (p ? p.price : 0);
    const mds = list || loadMarkdowns();
    const md = line.codes && line.codes.length ? mds.find(m => m.id === line.mdId) : dateMarkdownFor(line.sku, at, mds);
    if (!md) {
        delete line.listPrice;
        delete line.mdId;
        line.price = base;
        return line;
    }
    line.listPrice = base;
    line.price = markdownPrice(md, base);
    line.mdId = md.id;
    return line;
}

/* % បញ្ចុះនៃជួរមួយ (តាមការកំណត់របស់អ្នកគ្រប់គ្រង មិនមែនពីតម្លៃបង្គត់) */
function lineDiscountPct(line, list) {
    const lp = lineListPrice(line);
    if (lp - linePrice(line) <= 0.005) return 0;
    const md = line.mdId && (list || loadMarkdowns()).find(m => m.id === line.mdId);
    return md ? markdownPct(md, lp) : Math.round((1 - linePrice(line) / lp) * 100);
}

/* ស្លាកមួយ → { md, n } ឬ { err } (សារសម្រាប់អ្នកគិតលុយ) */
function findSticker(code, used) {
    const m = String(code || '').trim().toUpperCase().match(STICKER_RE);
    if (!m) return null;
    const md = loadMarkdowns().find(x => x.code === `MD${m[1]}`);
    const n = Number(m[2]);
    if (!md || md.kind !== 'sticker' || n < 1 || n > md.qty) return { err: 'រកមិនឃើញស្លាកនេះ · សូមស្កេនបាកូដដើមរបស់ទំនិញ' };
    const state = markdownState(md, null, used);
    if (state === 'pending') return { err: 'ស្លាកនេះមិនទាន់បានអនុម័ត · សូមលក់តាមតម្លៃធម្មតា ឬហៅអ្នកគ្រប់គ្រង' };
    if (state === 'rejected' || state === 'ended' || state === 'expired') return { err: 'ស្លាកនេះផុតសុពលភាព · សូមដាក់ទំនិញនេះឡែក ហើយហៅអ្នកគ្រប់គ្រង' };
    if (state === 'scheduled') return { err: `ស្លាកនេះប្រើបានចាប់ពី ${fmtDate(md.from)}` };
    const code2 = stickerCode(md, n);
    if ((used || usedStickerCodes()).has(code2)) return { err: 'ស្លាកនេះបានលក់រួចហើយ · សូមហៅអ្នកគ្រប់គ្រង' };
    return { md, n, code: code2 };
}

/* លទ្ធផល៖ ឯកតាលក់បាន ទឹកប្រាក់បញ្ចុះ ចំណូល (sales = ការលក់ដែលទំព័រអាចមើលបាន) */
function markdownStats(md, sales) {
    const out = { units: 0, given: 0, revenue: 0, sales: 0 };
    (sales || liveSales()).forEach(s => {
        if (isVoided(s)) return;
        let hit = false;
        s.items.forEach(l => {
            if (l.mdId !== md.id) return;
            const q = l.qty - returnedQty(s, l);
            if (q <= 0) return;
            hit = true;
            out.units += q;
            out.given += (lineListPrice(l) - linePrice(l)) * q;
            out.revenue += linePrice(l) * q;
        });
        if (hit) out.sales += 1;
    });
    return out;
}

/* ការបញ្ចុះលើសដែនកំណត់អ្នកគ្រប់គ្រង → ម្ចាស់ក្រុមហ៊ុនអនុម័ត (ម្ចាស់ក្រុមហ៊ុនបង្កើតខ្លួនឯង = ប្រើភ្លាម) */
function markdownNeedsOwner(md, byId) {
    if (isAdminId(byId)) return false;
    return markdownPct(md, markdownListPrice(md)) > managerDiscountLimit() + 1e-9;
}

function markdownTitle(md) {
    const p = getProduct(md.sku);
    const list = markdownListPrice(md);
    return `${p ? p.name : md.sku} · ${fmtUSD(list)} → ${fmtUSD(markdownPrice(md, list))}`;
}

function createMarkdown(data, byId) {
    const md = Object.assign({
        id: newId('MD'), no: nextMarkdownNo(), at: isoLocal(new Date()), by: byId, note: ''
    }, data);
    md.code = `MD${String(md.no).padStart(4, '0')}`;
    md.listPrice = (getProduct(md.sku) || {}).price || 0;
    md.status = markdownNeedsOwner(md, byId) ? 'pending' : 'active';
    saveMarkdown(md);
    logPosEvent('markdown_created', { actorId: byId, sku: md.sku, reason: md.reason, amount: md.listPrice - markdownPrice(md, md.listPrice),
        note: `${markdownTitle(md)} (${markdownPct(md, md.listPrice)}%)`, ref: md.id });
    return md;
}

function decideMarkdownAt(branchId, id, approve, byId, note) {
    const bid = branchId || ACTIVE_BRANCH_ID;
    const list = posReadAt(MARKDOWN_KEY, [], bid) || [];
    const idx = list.findIndex(x => x.id === id);
    const md = idx >= 0 ? list[idx] : null;
    if (!md) return { error: 'រកមិនឃើញសំណើបញ្ចុះតម្លៃ' };
    if (md.status !== 'pending') return { error: 'បានសម្រេចរួចហើយ' };
    if (!approve && !String(note || '').trim()) return { error: 'សូមបញ្ចូលមូលហេតុបដិសេធ' };
    if (md.by === byId && !isOwnerId(byId)) return { error: 'មិនអាចអនុម័តសំណើរបស់ខ្លួនឯងបានទេ' };
    const out = Object.assign({}, md, { status: approve ? 'active' : 'rejected', decidedBy: byId, decidedAt: isoLocal(new Date()), decisionNote: note || '' });
    list[idx] = out;
    posWriteAt(MARKDOWN_KEY, list, bid);
    const listP = markdownListPrice(md);
    const diffAmt = Math.max(0, listP - markdownPrice(md, listP));
    approvalAudit({ id: md.id, type: 'markdown', ref: markdownTitle(md), amount: diffAmt, reason: note || md.reason || '', branchId: bid }, approve ? 'អនុម័តការបញ្ចុះតម្លៃ' : 'បដិសេធការបញ្ចុះតម្លៃ', byId);
    const evs = posReadAt(POS_KEYS.events, [], bid) || [];
    evs.push({ id: newId('EV'), type: approve ? 'markdown_approved' : 'markdown_rejected', at: out.decidedAt, actorId: byId, approverId: byId, sku: md.sku, reason: note || md.reason || '', note: markdownTitle(md), ref: md.id });
    posWriteAt(POS_KEYS.events, evs.slice(-3000), bid);
    return out;
}

function decideMarkdown(id, approve, byId, note) {
    const r = decideMarkdownAt(ACTIVE_BRANCH_ID, id, approve, byId, note);
    return r && r.error ? null : r;
}

function endMarkdown(id, byId, reason) {
    const md = getMarkdown(id);
    if (!md) return null;
    const out = patchById(MARKDOWN_KEY, id, { status: 'ended', endedBy: byId, endedAt: isoLocal(new Date()), endReason: reason || '' });
    logPosEvent('markdown_ended', { actorId: byId, sku: md.sku, reason: reason || '', note: markdownTitle(md), ref: md.id });
    return out;
}

/* ការបញ្ចុះតម្លៃគំរូ (គ្រប់សាខាម៉ាត និងភោជនីយដ្ឋាន BR-01..BR-04)៖ បានបញ្ចប់ · កំពុងប្រើ · ស្លាកទាបជាងថ្លៃដើម · រង់ចាំម្ចាស់ក្រុមហ៊ុន · នឹងចាប់ផ្តើម */
function ensureDemoMarkdowns() {
    if (`${ACTIVE_SHOP_ID}|${ACTIVE_BRANCH_ID}` !== 'SHOP-01|BR-01' || posRead(MARKDOWN_KEY, null)) return;
    const day = n => addDaysIso(n);
    const at = (n, h) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(h, 10, 0, 0); return isoLocal(d); };
    const mk = (no, x) => Object.assign({ id: `MD-SEED-${no}`, no, code: `MD${String(no).padStart(4, '0')}`, note: '',
        listPrice: (getProduct(x.sku) || {}).price || 0 }, x);
    posWrite(MARKDOWN_KEY, [
        mk(1, { kind: 'date', sku: 'SPG-057', type: 'pct', value: 20, from: day(-12), to: day(-6), reason: 'លក់យឺត',
            status: 'active', by: 'MGR-01', at: at(-12, 8), decidedBy: 'ADM-01', decidedAt: at(-12, 9) }),
        mk(2, { kind: 'date', sku: 'SPG-024', type: 'pct', value: 15, from: day(-2), to: day(4), reason: 'ការផ្សព្វផ្សាយ',
            status: 'active', by: 'MGR-02', at: at(-2, 7), decidedBy: 'ADM-01', decidedAt: at(-2, 8) }),
        mk(3, { kind: 'sticker', sku: 'SPG-006', type: 'price', value: 25, qty: 6, from: day(0), to: day(1), reason: 'ទំនិញជិតផុតកំណត់',
            status: 'active', by: 'MGR-01', at: at(0, 7), decidedBy: 'ADM-01', decidedAt: at(0, 7), printedAt: at(0, 7) }),
        mk(4, { kind: 'date', sku: 'SPG-003', type: 'pct', value: 40, from: day(0), to: day(3), reason: 'ទំនិញជិតផុតកំណត់',
            note: 'នំខេកនៅសល់ច្រើន ផុតកំណត់ថ្ងៃសៅរ៍', status: 'pending', by: 'MGR-01', at: at(0, 8) }),
        mk(5, { kind: 'sticker', sku: 'SPG-016', type: 'pct', value: 30, qty: 4, from: day(0), to: day(2), reason: 'ទំនិញជិតផុតកំណត់',
            note: 'ដបនៅសល់ 4 ផុតកំណត់ក្នុង 2 ថ្ងៃ', status: 'pending', by: 'MGR-01', at: at(0, 9) })
    ]);
}

function paidTotal(pay, rate) {
    return pay.usdCash + toUSD(pay.khrCash, rate) + pay.khqr;
}

/* ===== ប្រាក់អាប់តាមរបៀបហាងនៅកម្ពុជា (ផែនការកែលម្អ C2) =====
   «ចម្រុះ»៖ ដុល្លារគត់ + នៅសល់ជារៀលបង្គត់ទៅ 100 ៛ ជិតបំផុត (ឧ. $2.38 → $2 + 1,600 ៛)
   «រៀលទាំងអស់»៖ ប្រាក់អាប់ទាំងមូលជារៀលបង្គត់ទៅ 100 ៛
   មិនមានរបៀប «ដុល្លារទាំងអស់» ទេ ព្រោះកាក់សេនមិនចរាចរនៅកម្ពុជា។
   roundingKHR = រៀលដែលផ្តល់លើស (+) ឬខ្វះ (−) ពីការបង្គត់ — រក្សាទុកដើម្បីកុំឱ្យប៉ះពាល់ការផ្ទៀងផ្ទាត់ថត */

function splitChange(changeUSD, rate, mode) {
    const r = rate || fxRate();
    if (changeUSD < 0.005) return { usd: 0, khr: 0, roundingKHR: 0, mode: mode || 'mixed' };
    if (mode === 'riel') {
        const exact = changeUSD * r;
        const khr = Math.round(exact / 100) * 100;
        return { usd: 0, khr, roundingKHR: khr - exact, mode };
    }
    const usd = Math.floor(changeUSD + 1e-9);
    const exact = (changeUSD - usd) * r;
    const khr = Math.round(exact / 100) * 100;
    return { usd, khr, roundingKHR: khr - exact, mode: 'mixed' };
}

/* អតិថិជនបង់ជារៀលសុទ្ធ ជាធម្មតាចង់បានប្រាក់អាប់ជារៀល */
function defaultChangeMode(pay) {
    return pay.usdCash > 0.005 ? 'mixed' : 'riel';
}

function fmtChange(ch) {
    if (!ch || (ch.usd < 0.005 && ch.khr < 1)) return 'គ្មានប្រាក់អាប់';
    const parts = [];
    if (ch.usd > 0.005) parts.push(fmtUSD(ch.usd));
    if (ch.khr >= 1) parts.push(fmtKHR(ch.khr));
    return parts.join(' + ');
}

function saleChange(sale) {
    if (sale.change) return sale.change;
    const rate = sale.fxRate || fxRate();
    const t = saleTotals(sale.items, sale.discountPercent);
    return splitChange(paidTotal(sale.pay, rate) - t.gross, rate, defaultChangeMode(sale.pay));
}

const PAY_LABEL = {
    usdCash: 'សាច់ប្រាក់ដុល្លារ',
    khrCash: 'សាច់ប្រាក់រៀល',
    khqr: 'ស្កេនកូដបាគង'
};

function bankName(id) {
    return PAY_BANKS[id] ? PAY_BANKS[id].name : 'បាគង';
}

/* ឡូហ្គោធនាគារ (ឬអក្សរកាត់ពេលគ្មានរូប) · size = ថ្នាក់ទំហំ · tile = ថ្នាក់ប្រអប់អក្សរកាត់តាមផ្ទៃ */
function bankMark(id, size, tile) {
    const b = PAY_BANKS[id];
    const sz = size || 'w-9 h-9';
    const root = (typeof document !== 'undefined' && document.body && document.body.dataset.roleRoot) || DATA_SCRIPT_ROOT || '.';
    if (b && b.logo) {
        return `<img src="${root}/${b.logo}" alt="${b.name}" class="${sz} rounded-lg object-cover flex-shrink-0">`;
    }
    return `<img src="${root}/shared/assets/banks/khqr.svg" alt="${b ? b.name : 'KHQR'}" class="${sz} rounded-lg object-cover flex-shrink-0">`;
}

/* គណនីដែលបើក និងមានលេខសម្គាល់ — បញ្ជីទទេ = ហាងមិនទទួលកូដស្កេន */
function activePayBanks() {
    return posSettings().payBanks.filter(b => b.on && String(b.account || '').trim());
}

function payBankAccount(id) {
    const b = posSettings().payBanks.find(x => x.id === id);
    return (b && b.account) || MERCHANT.account;
}

/* «ស្កេនកូដ ABA» · ការលក់ចាស់គ្មានធនាគារ → «ស្កេនកូដបាគង» */
function khqrLabel(pay) {
    return pay && PAY_BANKS[pay.bank] ? `ស្កេនកូដ ${PAY_BANKS[pay.bank].name}` : PAY_LABEL.khqr;
}

/* សរុបតាមធនាគារពី summary.byBank (ឬ aggregate ដែលមាន byBank ដូចគ្នា) តាមលំដាប់ធនាគារ */
function bankLines(sum) {
    const by = (sum && sum.byBank) || {};
    const order = Object.keys(PAY_BANKS).concat(['']);
    return Object.keys(by).sort((x, y) => order.indexOf(x) - order.indexOf(y))
        .map(id => ({ id, label: khqrLabel({ bank: id }), amount: by[id].amount, count: by[id].count }));
}

function payMethodLabel(pay) {
    const parts = ['usdCash', 'khrCash', 'khqr'].filter(k => pay[k] > 0).map(k => k === 'khqr' ? khqrLabel(pay) : PAY_LABEL[k]);
    if (!parts.length) return 'មិនកំណត់';
    return parts.length > 1 ? 'បែងចែក៖ ' + parts.join(' និង ') : parts[0];
}

function methodOf(sale) {
    const used = ['usdCash', 'khrCash', 'khqr'].filter(k => sale.pay[k] > 0);
    if (used.length > 1) return 'split';
    return used[0] || 'usdCash';
}

/* ===== វេន =====
   វេនមួយ = អ្នកគិតលុយម្នាក់ ថតប្រាក់មួយ ពីការបើកដល់ការបិទដោយរាប់បិទភ្នែក។
   ស្ថានភាព៖ open → closed (រង់ចាំត្រួតពិនិត្យ) → reviewed (អ្នកគ្រប់គ្រងបានចុះហត្ថលេខា)។ */

const SHIFT_STATUS = {
    open: { label: 'កំពុងបើក', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
    closed: { label: 'រង់ចាំត្រួតពិនិត្យ', cls: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
    reviewed: { label: 'បានត្រួតពិនិត្យ', cls: 'bg-slate-50 text-slate-600 border-slate-200', dot: 'bg-slate-400' }
};

function liveShifts() {
    return posRead(POS_KEYS.shifts, []);
}

function saveLiveShift(shift) {
    return upsertById(POS_KEYS.shifts, shift);
}

/* វេនដែលកំពុងបើកលើបញ្ជរនេះ */
function currentShift() {
    return liveShifts()
        .filter(s => s.register === MY_REGISTER && s.status === 'open')
        .sort((a, b) => b.openedAt.localeCompare(a.openedAt))[0] || null;
}

function lastShiftFor(register) {
    return liveShifts()
        .filter(s => s.register === register)
        .sort((a, b) => b.openedAt.localeCompare(a.openedAt))[0] || null;
}

/* វេនដែលទំព័រអ្នកគិតលុយបង្ហាញ — វេនបើក ឬបើគ្មាន វេនចុងក្រោយដែលទើបបិទ */
function cashierShift() {
    const last = lastShiftFor(MY_REGISTER);
    return currentShift() || (last && last.cashierId === ME_CASHIER ? last : null);
}

/* វេនដែលបើកលើបញ្ជរនេះដោយអ្នកផ្សេង — អ្នកចូលប្រើបច្ចុប្បន្នមិនអាចលក់លើថតប្រាក់របស់គេបានទេ */
function foreignShift() {
    const sh = currentShift();
    return sh && sh.cashierId !== ME_CASHIER ? sh : null;
}

function isShiftOpen() {
    return !!currentShift();
}

function shiftIdFor(dateStr, register, code) {
    const base = `SHIFT-${dateStr.replace(/-/g, '')}-${register.replace('-', '')}-${code}`;
    const taken = liveShifts().map(s => s.id);
    if (!taken.includes(base)) return base;
    let n = 2;
    while (taken.includes(`${base}${n}`)) n += 1;
    return `${base}${n}`;
}

/* មួយបញ្ជរ មួយថតប្រាក់ក្នុងពេលតែមួយ · មួយអ្នក មួយថតប្រាក់ · ត្រឡប់មូលហេតុ ឬ '' */
function openShiftBlocker(register, cashierId) {
    const open = liveShifts().filter(s => s.status === 'open');
    const onReg = open.find(s => s.register === register);
    if (onReg) return `${register} កំពុងប្រើដោយ ${personName(onReg.cashierId)}`;
    const mine = open.find(s => s.cashierId === cashierId);
    if (mine) return `${personName(cashierId)} កំពុងបើកវេនលើ ${mine.register} រួចហើយ`;
    return '';
}

function openShiftRecord(opts) {
    if (openShiftBlocker(opts.register, opts.cashierId)) return null;
    const now = new Date();
    const tpl = opts.template;
    const dateStr = templateDateFor(tpl, now);
    const shift = {
        id: shiftIdFor(dateStr, opts.register, tpl.code),
        date: dateStr,
        register: opts.register,
        cashierId: opts.cashierId,
        templateCode: tpl.code,
        templateName: tpl.name,
        start: tpl.start,
        end: opts.end || tpl.end,
        openedAt: isoLocal(now),
        fxRate: fxRate(),
        floatUSD: opts.floatUSD,
        floatKHR: opts.floatKHR,
        floatIssuedUSD: opts.floatIssuedUSD,
        floatIssuedKHR: opts.floatIssuedKHR,
        floatNote: opts.floatNote || '',
        floatApprovedBy: opts.approverId,
        status: 'open'
    };
    if (opts.short) {
        shift.short = true;
        shift.plannedEnd = opts.plannedEnd || tpl.end;
    }
    saveLiveShift(shift);
    return shift;
}

/* ===== ការលក់ ===== */

function liveSales() {
    return posRead(POS_KEYS.sales, []);
}

function salesOfShift(shiftId) {
    return liveSales()
        .filter(s => s.shiftId === shiftId)
        .sort((a, b) => b.time.localeCompare(a.time));
}

/* ការលក់ក្នុងវេនដែលអ្នកគិតលុយកំពុងមើល — ថ្មីមុនគេ */
function shiftSales() {
    const sh = cashierShift();
    return sh ? salesOfShift(sh.id) : [];
}

function saveSale(sale) {
    return upsertById(POS_KEYS.sales, sale);
}

function updateLiveSale(id, patch) {
    return patchById(POS_KEYS.sales, id, patch);
}

/* សារលទ្ធផលបន្ទាប់ពីទំព័រទម្រង់រក្សាទុក ហើយត្រឡប់ទៅបញ្ជី (បង្ហាញម្តងនៅទំព័របន្ទាប់) */
// ms (ស្រេចចិត្ត)៖ សារវែង (ឧ. ពន្យល់ការប្តូររបៀប) នៅយូរជាងលំនាំដើម
function flashToast(msg, type = 'success', ms) {
    try {
        sessionStorage.setItem('pos_flash', msg); sessionStorage.setItem('pos_flash_type', type);
        if (ms) sessionStorage.setItem('pos_flash_ms', String(ms)); else sessionStorage.removeItem('pos_flash_ms');
    } catch (e) { /* មិនអាចរក្សាទុក */ }
}
document.addEventListener('DOMContentLoaded', () => {
    let msg = '', type = 'success', ms = 0;
    try {
        msg = sessionStorage.getItem('pos_flash') || ''; type = sessionStorage.getItem('pos_flash_type') || 'success';
        ms = Number(sessionStorage.getItem('pos_flash_ms')) || 0;
        sessionStorage.removeItem('pos_flash'); sessionStorage.removeItem('pos_flash_type'); sessionStorage.removeItem('pos_flash_ms');
    } catch (e) { return; }
    if (msg && typeof showToast === 'function') setTimeout(() => (ms ? showToast(msg, type, ms) : showToast(msg, type)), 300);
});

/* ===== «មិនធ្វើវិញ» សម្រាប់កំណត់ត្រាចុចតែម្តង (គ្មានប្រអប់បញ្ជាក់ ឧ. ខូចខាត/បោះចោល) =====
   សារមានប៊ូតុង «មិនធ្វើវិញ» 8 វិនាទី · បន្ទាប់ពីចាកចេញពីទំព័រ សារនៅតែបង្ហាញលើទំព័របន្ទាប់ (sessionStorage)។
   ប្រតិបត្តិការដែលបញ្ជាក់ដោយលេខសម្ងាត់ (សាច់ប្រាក់ កែតម្រូវស្តុក) មិនមានទេ ព្រោះជាការត្រួតពិនិត្យ។ */
const UNDO_WINDOW_MS = 30000;
const UNDO_HANDLERS = {
    // លុបចលនាស្តុកដែលទើបកត់ត្រា (តាម id) → ស្តុកត្រឡប់ដូចមុន
    stockMoves(ids) {
        const all = storedStockMoves();
        const keep = all.filter(m => !ids.includes(m.id));
        if (keep.length === all.length) return false;
        posWrite(STOCK_KEYS.moves, keep);
        return true;
    }
};
function offerUndo(msg, kind, payload, opts = {}) {
    const entry = { msg, kind, payload, at: Date.now() };
    if (opts.navigate) {
        try { sessionStorage.setItem('pos_flash_undo', JSON.stringify(entry)); } catch (e) { /* មិនអាចរក្សាទុក */ }
        location.href = opts.navigate;
        return;
    }
    showUndoToast(entry, opts.after);
}
function showUndoToast(entry, after) {
    if (typeof showToast !== 'function') return;
    showToast(entry.msg, 'success', 8000, { action: { label: 'មិនធ្វើវិញ', onClick: () => {
        const ok = Date.now() - entry.at < UNDO_WINDOW_MS && UNDO_HANDLERS[entry.kind] && UNDO_HANDLERS[entry.kind](entry.payload);
        if (!ok) { showToast('មិនអាចត្រឡប់វិញបានទេ · ហួសពេល ឬបានលុបរួចហើយ', 'warning'); return; }
        if (typeof logPosEvent === 'function') logPosEvent('record_undone', { actorId: typeof currentActorId === 'function' ? currentActorId() : '', note: entry.msg });
        if (typeof after === 'function') { after(); showToast('បានត្រឡប់វិញ · មិនបានកត់ត្រាទេ', 'info'); }
        else { flashToast('បានត្រឡប់វិញ · មិនបានកត់ត្រាទេ', 'info'); location.reload(); }
    } } });
}
document.addEventListener('DOMContentLoaded', () => {
    let entry = null;
    try { entry = JSON.parse(sessionStorage.getItem('pos_flash_undo') || 'null'); sessionStorage.removeItem('pos_flash_undo'); } catch (e) { return; }
    if (entry && Date.now() - entry.at < UNDO_WINDOW_MS) setTimeout(() => showUndoToast(entry), 300);
});

function findLiveSale(id) {
    return liveSales().find(s => s.id === id) || null;
}

/* ===== ប្រគល់ទំនិញពីវេនមុន (សម្រេច D3) =====
   អ្នកគិតលុយមិនអាចរុករកវេនមុនបានទេ៖ ត្រូវវាយលេខវិក្កយបត្រពេញលេញ ហើយប្រព័ន្ធផ្តល់តែវិក្កយបត្រមួយនោះ
   អ្នកគ្រប់គ្រងត្រូវអនុម័តជានិច្ច · ប្រាក់សងចេញពីថតនៃវេនបច្ចុប្បន្ន · ក្នុងរយៈ RETURN_WINDOW_DAYS ថ្ងៃ
   ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេស្វែងរកតាមលេខពិតប្រាកដ (គំរូនេះរកបានតែការលក់ដែលកត់ត្រាលើកម្មវិធីរុករកនេះ) */
const RETURN_WINDOW_DAYS = 7;

function normReceiptNo(q) {
    let v = String(q || '').toUpperCase().replace(/\s+/g, '');
    if (v && !v.startsWith('RCP-')) v = 'RCP-' + v;
    return v;
}

function findSaleByReceipt(q) {
    const no = normReceiptNo(q);
    return no.length >= 14 ? findLiveSale(no) : null;
}

/* RCP-01-261003-0012 = បញ្ជរ 01 · ឆ្នាំ 26 ខែ 10 ថ្ងៃទី 03 · លេខរៀងប្រចាំថ្ងៃ (លំដាប់ជាប់គ្នា — ស្រាវជ្រាវ §9) */
function receiptPrefix(register, date) {
    return `RCP-${register.slice(-2)}-${String(date.getFullYear()).slice(-2)}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}-`;
}

function nextReceiptNumber(register) {
    const reg = register || MY_REGISTER;
    const prefix = receiptPrefix(reg, new Date());
    const n = liveSales().filter(s => s.id.startsWith(prefix)).length + 1;
    return prefix + String(n).padStart(4, '0');
}

function isVoided(sale) {
    return sale.status === 'voided';
}

/* returnedQty(sale, sku) = ចំនួនប្រគល់វិញសរុប · returnedQty(sale, line) = ចំណែករបស់ជួរនោះ
   ទំនិញមួយមានពីរជួរ (ស្លាកបញ្ចុះ + តម្លៃធម្មតា) → ប្រគល់វិញគិតពីជួរថោកជាងមុន (សងតាមតម្លៃទាបបំផុតដែលបានបង់) */
function returnedQty(sale, skuOrLine) {
    const sku = typeof skuOrLine === 'string' ? skuOrLine : skuOrLine.sku;
    const total = (sale.returns || []).reduce((sum, r) =>
        sum + r.lines.filter(l => l.sku === sku).reduce((n, l) => n + l.qty, 0), 0);
    if (typeof skuOrLine === 'string') return total;
    let left = total;
    for (const l of sale.items.filter(x => x.sku === sku).sort((a, b) => linePrice(a) - linePrice(b))) {
        const take = Math.min(left, l.qty);
        if (l === skuOrLine) return take;
        left -= take;
    }
    return 0;
}

/* ទំនិញក្នុងវិក្កយបត្រ (រួមជួរដូចគ្នា) → [{ sku, qty }] */
function saleSkuQty(sale) {
    const out = [];
    sale.items.forEach(l => {
        const x = out.find(o => o.sku === l.sku);
        if (x) x.qty += l.qty; else out.push({ sku: l.sku, qty: l.qty });
    });
    return out;
}

/* តម្លៃសងវិញក្នុងមួយឯកតា = តម្លៃទាបបំផុតដែលបានបង់សម្រាប់ទំនិញនោះ (រួមការបញ្ចុះលើវិក្កយបត្រចាស់) */
function refundUnitPrice(sale, sku) {
    const pct = Math.min(Math.max(Number(sale.discountPercent) || 0, 0), 100);
    const prices = sale.items.filter(l => l.sku === sku).map(linePrice);
    return (prices.length ? Math.min(...prices) : 0) * (1 - pct / 100);
}

function returnedAmount(sale) {
    return (sale.returns || []).reduce((sum, r) => sum + r.amount, 0);
}

/* ===== ការលក់ព្យួរ (ផែនការកែលម្អ C4) ===== */

function heldOfShift(shiftId) {
    return posRead(POS_KEYS.held, []).filter(h => h.shiftId === shiftId)
        .sort((a, b) => a.at.localeCompare(b.at));
}

function saveHeld(record) {
    return upsertById(POS_KEYS.held, record);
}

function removeHeld(id) {
    posWrite(POS_KEYS.held, posRead(POS_KEYS.held, []).filter(h => h.id !== id));
}

/* ===== សំណើអនុម័ត =====
   ប្រភេទ៖ void (លុបចោលវិក្កយបត្រ) · return (ប្រគល់ទំនិញវិញ)
   ស្ថានភាព៖ pending → approved | rejected
   mode៖ onsite (អ្នកគ្រប់គ្រងវាយលេខសម្ងាត់នៅបញ្ជរ) · remote (ពីបញ្ជីសំណើ) */

const APPROVAL_TYPE = {
    void: { label: 'លុបចោលវិក្កយបត្រ', icon: 'fa-ban', tone: 'rose' },
    return: { label: 'ប្រគល់ទំនិញវិញ', icon: 'fa-rotate-left', tone: 'amber' },
    // ដំណាក់កាលទី 1៖ ដែនកំណត់តួនាទី និងការលុបម្ហូប
    discount: { label: 'បញ្ចុះលើវិក្កយបត្រលើសដែន', icon: 'fa-percent', tone: 'amber' },
    stock_adjust: { label: 'កែតម្រូវស្តុកលើសដែន', icon: 'fa-boxes-stacked', tone: 'amber' },
    dish_cancel: { label: 'លុបម្ហូបដែលបានបញ្ជូន', icon: 'fa-utensils', tone: 'rose' },
    // ច្បាប់អនុម័តតឹងរ៉ឹង
    payout: { label: 'ដកប្រាក់ចំណាយពីថត', icon: 'fa-money-bill-transfer', tone: 'amber' },
    cash_diff: { label: 'ប្រាក់ខុសពេលបិទវេន', icon: 'fa-scale-unbalanced', tone: 'amber' },
    float_diff: { label: 'ប្រាក់បាតថតខុសស្តង់ដារ', icon: 'fa-hand-holding-dollar', tone: 'amber' },
    count_diff: { label: 'ខុសគ្នាពេលរាប់ស្តុក', icon: 'fa-clipboard-check', tone: 'amber' },
    zero_stock: { label: 'លក់ពេលស្តុក 0', icon: 'fa-box-open', tone: 'amber' },
    line_after_print: { label: 'ដកទំនិញក្រោយបោះពុម្ពវិក្កយបត្រ', icon: 'fa-receipt', tone: 'amber' },
    po_diff: { label: 'ទទួលខុសពីការបញ្ជាទិញ', icon: 'fa-truck-ramp-box', tone: 'amber' },
    po: { label: 'ការបញ្ជាទិញលើសដែន', icon: 'fa-cart-flatbed', tone: 'slate' },
    bill: { label: 'វិក្កយបត្រអ្នកផ្គត់ផ្គង់ខុស PO', icon: 'fa-file-invoice-dollar', tone: 'slate' },
    markdown: { label: 'បញ្ចុះតម្លៃទំនិញលើស 30%', icon: 'fa-tag', tone: 'amber' },
    price_change: { label: 'ប្តូរតម្លៃទំនិញ', icon: 'fa-tags', tone: 'amber' },
    credit_limit: { label: 'លក់ដុំលើសដែនជំពាក់', icon: 'fa-file-invoice', tone: 'amber' },
    invoice_cancel: { label: 'លុបចោលវិក្កយបត្រលក់ដុំ', icon: 'fa-file-circle-xmark', tone: 'rose' },
    payment_void: { label: 'លុបការបង់ប្រាក់លក់ដុំ', icon: 'fa-rotate-left', tone: 'rose' },
    cod_diff: { label: 'ប្រាក់ COD ខុសពីអ្នកដឹក', icon: 'fa-motorcycle', tone: 'amber' },
    supplier_pay: { label: 'ទូទាត់អ្នកផ្គត់ផ្គង់លើសដែន', icon: 'fa-money-check-dollar', tone: 'amber' },
    transfer_variance: { label: 'ភាពខុសគ្នាផ្ទេរស្តុក', icon: 'fa-truck-ramp-box', tone: 'rose' },
    stock_request: { label: 'សំណើស្តុកពីសាខា', icon: 'fa-clipboard-list', tone: 'amber' },
    not_counted: { label: 'ទំនិញមិនបានរាប់', icon: 'fa-clipboard-question', tone: 'amber' }
};

const APPROVAL_STATUS = {
    pending: { label: 'រង់ចាំអនុម័ត', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
    approved: { label: 'បានអនុម័ត', cls: 'bg-slate-50 text-slate-600 border-slate-200' },
    rejected: { label: 'បានបដិសេធ', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
    expired: { label: 'ផុតកំណត់', cls: 'bg-slate-50 text-slate-500 border-slate-200' }
};

function liveApprovals() {
    return posRead(POS_KEYS.approvals, []);
}

/* ការអនុម័តជាអចិន្ត្រៃយ៍៖ ពេលសម្រេចរួច (អនុម័ត បដិសេធ ផុតកំណត់) មិនអាចប្តូរ ឬលុប · ប្តូរបានតែព័ត៌មានការពិនិត្យ
   ប្រព័ន្ធពិត៖ តារាង append-only នៅម៉ាស៊ីនមេ */
const REVIEW_FIELDS = ['reviewStatus', 'reviewedBy', 'reviewedAt', 'reviewNote', 'reviewAnswer'];
function saveApproval(rec) {
    const prev = liveApprovals().find(a => a.id === rec.id);
    if (prev && prev.status !== 'pending') {
        const patch = {};
        REVIEW_FIELDS.forEach(k => { if (rec[k] !== undefined) patch[k] = rec[k]; });
        return upsertById(POS_KEYS.approvals, Object.assign({}, prev, patch));
    }
    if (!rec.branchId) rec = Object.assign({ branchId: ACTIVE_BRANCH_ID }, rec);
    if (!rec.approvalMode) rec = Object.assign({ approvalMode: 'gate' }, rec);
    return upsertById(POS_KEYS.approvals, rec);
}

function pendingRequestFor(saleId) {
    return liveApprovals().find(a => a.saleId === saleId && a.status === 'pending') || null;
}

/* ឯកសារយោងនៃសំណើ (លេខវិក្កយបត្រ ឬទំនិញ/តុ សម្រាប់សំណើដែលមិនមែនការលក់) */
function approvalRef(a) {
    if (a.saleId) return a.saleId;
    if (a.ref) return a.ref;
    if (a.type === 'stock_adjust') return (a.lines || []).map(l => (getProduct(l.sku) || {}).name || l.sku).join(', ');
    if (a.type === 'discount') return `${a.pct || 0}%`;
    return '—';
}
/* ដែនកំណត់ដែលអ្នកអនុម័តត្រូវមាន តាមប្រភេទសំណើ */
const APPROVAL_LIMIT = { void: 'refund', return: 'refund', discount: 'discount', stock_adjust: 'adjust' };
APPROVAL_LIMIT.dish_cancel = 'dishCancel'; APPROVAL_LIMIT.void = 'void'; APPROVAL_LIMIT.payout = 'payout'; APPROVAL_LIMIT.float_diff = 'cash'; APPROVAL_LIMIT.cash_diff = 'cash';
const APPROVAL_PERM = { stock_adjust: 'stock.adjust', payout: 'cash.manage', float_diff: 'cash.manage', cash_diff: 'shift.review', dish_cancel: 'table.cancel', zero_stock: 'sale.negativeStock' };
function approverMayDecide(approverId, req) {
    const kind = APPROVAL_LIMIT[req.type];
    // មិនអនុម័តខ្លួនឯង៖ អ្នកស្នើ អ្នកលក់ អ្នករាប់ ម្ចាស់ថតប្រាក់
    if ([req.cashierId, req.requestedBy, req.saleBy].concat(req.involvedIds || []).includes(approverId)) return 'លោកអ្នកមិនអាចអនុម័តសំណើរបស់ខ្លួនឯងបានទេ · សូមឱ្យអ្នកគ្រប់គ្រងម្នាក់ទៀត ឬម្ចាស់ក្រុមហ៊ុនអនុម័ត';
    const branchId = req.branchId || ACTIVE_BRANCH_ID;
    if (!canFor(approverId, APPROVAL_PERM[req.type] || 'sale.approve', { branchId }) && !isOwnerId(approverId)) return `គ្មានសិទ្ធិអនុម័តនៅ ${branchName(branchId)}`;
    if (req.type === 'stock_adjust' && !canFor(approverId, 'stock.adjust', { branchId })) return 'គ្មានសិទ្ធិកែតម្រូវស្តុក';
    const amount = req.type === 'discount' ? req.pct : req.amount;
    if (kind && !withinLimit(approverId, kind, amount)) return approvalWhy(kind, amount);
    return '';
}

/* ===== ច្បាប់អនុម័តតឹងរ៉ឹង (Strict approval system) =====
   gate   = សកម្មភាពរង់ចាំ រហូតអ្នកផ្សេងអនុម័ត (PIN) · គ្មានអ្វីប្តូរមុនអនុម័ត · បដិសេធ = គ្មានអ្វីប្តូរ
   review = ធ្វើភ្លាម ដាក់ទង់ ម្ចាស់ក្រុមហ៊ុន (ឬអ្នកគ្រប់គ្រងតំបន់) ពិនិត្យក្រោយ (បានពិនិត្យ / សួរមូលហេតុ) · មិនពិនិត្យខ្លួនឯង
   flags  = manager_on_till (អ្នកគ្រប់គ្រងនៅបញ្ជរខ្លួនឯង) · by_owner (ម្ចាស់ក្រុមហ៊ុនធ្វើ) · needs_owner (លើសដែន → ម្ចាស់ក្រុមហ៊ុនពិនិត្យ)
   ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេគណនាផ្លូវអនុម័ត ពិនិត្យ PIN និងកត់កំណត់ហេតុសវនកម្មដែលកែមិនបាន */
const APPROVAL_RULE_OF_KIND = { discount: 'discountPct', void: 'voidUSD', refund: 'refundUSD', dishCancel: 'dishCancelUSD', payout: 'payoutUSD', adjust: 'adjustUSD', count: 'countUSD', transfer: 'transferUSD', po: 'poUSD', markdown: 'markdownPct', cash: 'cashOwnerUSD', supplierPay: 'supplierPayUSD' };
const APPROVAL_KIND_LABEL = { discount: 'បញ្ចុះ', void: 'លុបចោលវិក្កយបត្រ', refund: 'ប្រគល់ប្រាក់', dishCancel: 'លុបម្ហូប', payout: 'ដកប្រាក់ចំណាយ', adjust: 'កែតម្រូវស្តុក', count: 'ខុសគ្នាពេលរាប់', transfer: 'ខុសគ្នាពេលផ្ទេរ', po: 'បញ្ជាទិញ', markdown: 'បញ្ចុះតម្លៃទំនិញ', cash: 'ប្រាក់ខុស', supplierPay: 'ទូទាត់អ្នកផ្គត់ផ្គង់' };
const APPROVAL_PCT_KINDS = ['discount', 'markdown'];
const TILL_REQUEST_TYPES = ['discount', 'void', 'return', 'dish_cancel', 'line_after_print', 'zero_stock'];
function approvalRules() { return Object.assign({}, POS_SETTINGS_DEFAULTS.approvalRules, (typeof posSettings === 'function' && posSettings().approvalRules) || {}); }
function approvalCap(kind) { const k = APPROVAL_RULE_OF_KIND[kind]; return k ? Number(approvalRules()[k]) : null; }
function approvalFmt(kind, v) { return APPROVAL_PCT_KINDS.includes(kind) ? `${v}%` : fmtUSD(Number(v) || 0); }
function isOwnerId(id) { const r = roleOfPerson(personById(id)); return !!r && r.id === 'owner'; }
/* សារច្បាស់ជាភាសាខ្មែរ៖ ហេតុអ្វីត្រូវអនុម័ត និងអ្នកណាអនុម័តបាន */
function approvalWhy(kind, amount) {
    const cap = approvalCap(kind);
    const what = `${APPROVAL_KIND_LABEL[kind] || ''} ${approvalFmt(kind, amount)}`.trim();
    if (cap != null && Number(amount) > cap + 1e-9) return `${what} លើសដែន ${approvalFmt(kind, cap)} របស់អ្នកគ្រប់គ្រង · ត្រូវការម្ចាស់ក្រុមហ៊ុន`;
    return `${what} ត្រូវការអ្នកគ្រប់គ្រងអនុម័ត (PIN)`;
}
/* ផ្លូវអនុម័តសម្រាប់សកម្មភាពនៅបញ្ជរ៖
   ម្ចាស់ក្រុមហ៊ុន → review (by_owner · កត់ត្រាតែប៉ុណ្ណោះ) · អ្នកគ្រប់គ្រងក្នុងដែនរបស់ខ្លួន → review (manager_on_till)
   ក្រៅពីនេះ → gate · approvers = អ្នកអនុម័តបាន (សាខាដដែល មិនមែនខ្ញុំ ក្នុងដែន) · onsite = មិនរាប់ម្ចាស់ក្រុមហ៊ុន (អនុម័តពីចម្ងាយ) */
function approvalRoute(perm, kind, amount, opts) {
    const o = opts || {};
    const me = o.actorId || currentActorId();
    if (isOwnerId(me)) return { mode: 'review', flag: 'by_owner', approvers: [], onsite: [] };
    if (canFor(me, perm) && (!kind || withinLimit(me, kind, amount))) return { mode: 'review', flag: 'manager_on_till', approvers: [], onsite: [] };
    const approvers = approversFor(perm, kind, amount, (o.excludeIds || []).concat([me]), { branchId: o.branchId });
    const onsite = approvers.filter(p => !isOwnerId(p.id));
    return { mode: 'gate', approvers, onsite, needOwner: !onsite.length, why: kind ? approvalWhy(kind, amount) : 'ត្រូវការអ្នកគ្រប់គ្រងអនុម័ត (PIN)' };
}
/* កំណត់ហេតុសវនកម្ម (pos_admin_log · កែ ឬលុបមិនបាន · សូម្បីម្ចាស់ក្រុមហ៊ុន)៖ អ្នកណា ពេលណា សាខា ចំនួន មូលហេតុ */
const APPROVAL_FLAG_KH = { by_owner: 'ម្ចាស់ក្រុមហ៊ុនធ្វើ', owner_approved: 'ម្ចាស់ក្រុមហ៊ុនអនុម័ត', manager_on_till: 'អ្នកគ្រប់គ្រងនៅបញ្ជរ', needs_owner: 'ត្រូវការម្ចាស់ក្រុមហ៊ុន' };
function approvalAudit(rec, action, by) {
    const list = posRead('pos_admin_log', []) || [];
    const t = (APPROVAL_TYPE[rec.type] || {}).label || rec.type;
    const amt = rec.type === 'discount' && rec.pct ? `${rec.pct}% · ${fmtUSD(rec.amount || 0)}` : fmtUSD(rec.amount || 0);
    const reason = rec.decisionNote || rec.reason || '';
    const flagText = (rec.flags || []).map(f => APPROVAL_FLAG_KH[f] || f).join(', ');
    list.unshift({ id: newId('AL'), type: 'approval', action, note: `${action} · ${t} · ${approvalRef(rec)} · ${amt}${reason ? ` · ${reason}` : ''}${flagText ? ` · ${flagText}` : ''}`,
        at: isoLocal(new Date()), by: by || currentActorId(), branchId: rec.branchId || ACTIVE_BRANCH_ID, amount: rec.amount || 0, reason, target: rec.id, flags: rec.flags || [] });
    posWrite('pos_admin_log', list);
}
/* review៖ ធ្វើភ្លាម ហើយកត់ទុកសម្រាប់ពិនិត្យ · ម្ចាស់ក្រុមហ៊ុន = កត់តែប៉ុណ្ណោះ (គ្មានអ្នកពិនិត្យខ្ពស់ជាង) */
function recordReview(fields) {
    const me = fields.actorId || currentActorId();
    const sh = typeof currentShift === 'function' ? currentShift() : null;
    const at = isoLocal(new Date());
    const rec = Object.assign({ id: newId('REQ'), raisedAt: at, status: 'approved', approvalMode: 'review', mode: 'onsite', cashierId: me, decidedBy: me, decidedAt: at,
        branchId: ACTIVE_BRANCH_ID, shiftId: sh ? sh.id : '', register: sh ? sh.register : '', flags: [], reviewStatus: 'pending', amount: 0 }, fields);
    if (rec.flags.includes('by_owner') && rec.reviewStatus === 'pending') rec.reviewStatus = 'none';
    delete rec.actorId;
    saveApproval(rec);
    approvalAudit(rec, rec.flags.includes('by_owner') ? 'ម្ចាស់ក្រុមហ៊ុនធ្វើ' : rec.reviewStatus === 'auto' ? 'ទទួលដោយស្វ័យប្រវត្តិ' : 'ធ្វើភ្លាម · រង់ចាំពិនិត្យ', me);
    if (typeof logPosEvent === 'function') logPosEvent('review_recorded', { shiftId: rec.shiftId, amount: rec.amount, reason: rec.reason, note: `${(APPROVAL_TYPE[rec.type] || {}).label || rec.type} · ${rec.flags.join(', ')}` });
    return rec;
}
/* gate ពីចម្ងាយ៖ សំណើរង់ចាំ (ឧ. ផ្ញើទៅទូរស័ព្ទអ្នកគ្រប់គ្រង · ការលក់ព្យួរ «រង់ចាំអនុម័ត») */
function requestApproval(fields) {
    const sh = typeof currentShift === 'function' ? currentShift() : null;
    const rec = Object.assign({ id: newId('REQ'), raisedAt: isoLocal(new Date()), status: 'pending', approvalMode: 'gate', mode: 'remote', cashierId: currentActorId(),
        branchId: ACTIVE_BRANCH_ID, shiftId: sh ? sh.id : '', register: sh ? sh.register : '' }, fields);
    saveApproval(rec);
    approvalAudit(rec, 'ស្នើអនុម័ត', rec.cashierId);
    return rec;
}
/* ពិនិត្យ review៖ ម្ចាស់ក្រុមហ៊ុន ឬអ្នកគ្រប់គ្រងតំបន់ (review.mark នៅសាខានោះ) · អ្នកគ្រប់គ្រងសាខាពិនិត្យបានតែប្រាក់ខុសរបស់អ្នកគិតលុយ · មិនដែលខ្លួនឯង */
function reviewBlock(rec, reviewerId) {
    if (!rec || rec.approvalMode !== 'review' || rec.reviewStatus !== 'pending') return 'មិនមានអ្វីត្រូវពិនិត្យ';
    if ([rec.cashierId, rec.decidedBy].includes(reviewerId)) return 'លោកអ្នកមិនអាចពិនិត្យការងាររបស់ខ្លួនឯងបានទេ · ម្ចាស់ក្រុមហ៊ុនពិនិត្យ';
    if (isOwnerId(reviewerId)) return '';
    if (canFor(reviewerId, 'review.mark', { branchId: rec.branchId })) return '';
    const ownerLevel = (rec.flags || []).some(f => f === 'manager_on_till' || f === 'needs_owner');
    if (!ownerLevel && canFor(reviewerId, 'shift.review', { branchId: rec.branchId })) return '';
    return ownerLevel ? 'ត្រូវការម្ចាស់ក្រុមហ៊ុន ឬអ្នកគ្រប់គ្រងតំបន់ពិនិត្យ' : 'គ្មានសិទ្ធិពិនិត្យ';
}
function reviewItems(branchIds) {
    const ids = branchIds || shopBranches().map(b => b.id);
    return ids.flatMap(bid => (lsGet(storeKey(POS_KEYS.approvals, bid), []) || [])
        .filter(a => a.approvalMode === 'review' || a.status === 'expired')
        .map(a => Object.assign({ branchId: bid }, a, a.status === 'expired' ? { reviewStatus: 'expired' } : {})))
        .sort((a, b) => (b.raisedAt || '').localeCompare(a.raisedAt || ''));
}
function reviewPendingFor(reviewerId) { return reviewItems().filter(a => !reviewBlock(a, reviewerId)); }
/* verdict៖ 'reviewed' (បានពិនិត្យ) · 'ask' (សួរមូលហេតុ · ត្រូវមានសំណួរ) */
function markReviewed(branchId, id, reviewerId, verdict, note) {
    const key = storeKey(POS_KEYS.approvals, branchId);
    const list = lsGet(key, []) || [];
    const rec = list.find(a => a.id === id);
    const why = reviewBlock(rec && Object.assign({ branchId }, rec), reviewerId);
    if (why) return { error: why };
    if (verdict === 'ask' && !String(note || '').trim()) return { error: 'សូមសរសេរសំណួរទៅអ្នកគ្រប់គ្រង' };
    Object.assign(rec, { reviewStatus: verdict === 'ask' ? 'asked' : 'reviewed', reviewedBy: reviewerId, reviewedAt: isoLocal(new Date()), reviewNote: note || '' });
    lsSet(key, list);
    approvalAudit(Object.assign({ branchId }, rec), verdict === 'ask' ? 'សួរមូលហេតុ' : 'បានពិនិត្យ', reviewerId);
    // ប្រាក់ខុសពេលបិទវេន៖ វេនក៏ក្លាយជា «បានត្រួតពិនិត្យ»
    if (rec.type === 'cash_diff' && rec.shiftId && verdict !== 'ask') {
        const sk = storeKey(POS_KEYS.shifts, branchId);
        const shifts = lsGet(sk, []) || [];
        const sh = shifts.find(x => x.id === rec.shiftId);
        if (sh && sh.status === 'closed') { Object.assign(sh, { status: 'reviewed', reviewedBy: reviewerId, reviewedAt: rec.reviewedAt, reviewNote: note || '' }); lsSet(sk, shifts); }
    }
    return rec;
}
/* បានពិនិត្យទាំងថ្ងៃ (មួយសាខា) · រំលងការងាររបស់ខ្លួនឯង */
function markReviewedDay(branchId, date, reviewerId) {
    const items = reviewItems([branchId]).filter(a => a.raisedAt.slice(0, 10) === date && !reviewBlock(a, reviewerId));
    items.forEach(a => markReviewed(branchId, a.id, reviewerId, 'reviewed', 'ពិនិត្យទាំងថ្ងៃ'));
    return items.length;
}
/* សំណើនៅបញ្ជរផុតកំណត់ពេលបិទវេន · សំណើផ្សេង (ស្តុក បញ្ជាទិញ វិក្កយបត្រ) មិនផុតកំណត់ទេ */
function expireTillRequests(shiftId) {
    const list = liveApprovals();
    const at = isoLocal(new Date());
    let n = 0;
    list.forEach(a => { if (a.status === 'pending' && a.shiftId === shiftId && TILL_REQUEST_TYPES.includes(a.type)) { Object.assign(a, { status: 'expired', expiredAt: at }); n++; approvalAudit(a, 'ផុតកំណត់ពេលបិទវេន', 'system'); } });
    if (n) posWrite(POS_KEYS.approvals, list);
    return n;
}
/* «សំណើរង់ចាំ» ក្នុងក្បាលទំព័រ៖ សំណើដែលខ្ញុំសម្រេចបាន (សាខានេះ) + ម្ចាស់ក្រុមហ៊ុន៖ ការបញ្ជាទិញលើសដែនគ្រប់សាខា */
function poApprovalsAll() {
    return shopBranches().flatMap(b => (lsGet(storeKey('pos_purchase_orders', b.id), []) || []).filter(po => po.status === 'approval').map(po => Object.assign({ branchId: b.id }, po)));
}
function myPendingRequestCount() {
    const me = sessionUserId();
    if (!me) return 0;
    const ids = isMultiBranchUser(me) ? scopeBranchIds(null, me) : [ACTIVE_BRANCH_ID];
    const mine = pendingApprovalsInScope(ids).filter(a => !approverMayDecide(me, a)).length;
    const idSet = new Set(ids);
    const poCnt = isOwnerId(me) ? poApprovalsAll().filter(po => idSet.has(po.branchId)).length : 0;
    return mine + poCnt;
}
function reviewBadgeCount() { const me = sessionUserId(); return me ? reviewPendingFor(me).length + (isOwnerId(me) ? poApprovalsAll().length : 0) : 0; }
/* ពិនិត្យវេន៖ មិនមែនវេនខ្លួនឯង · needsOwner (លើស $10 ឬអ្នកគ្រប់គ្រងនៅបញ្ជរ) = ម្ចាស់ក្រុមហ៊ុន ឬ review.mark */
function shiftReviewBlock(sh, reviewerId) {
    if (!sh) return 'រកមិនឃើញវេន';
    if (sh.cashierId === reviewerId) return 'លោកអ្នកមិនអាចពិនិត្យវេនរបស់ខ្លួនឯងបានទេ · ម្ចាស់ក្រុមហ៊ុនពិនិត្យ';
    if (sh.needsOwner && !isOwnerId(reviewerId) && !canFor(reviewerId, 'review.mark')) return 'វេននេះរង់ចាំម្ចាស់ក្រុមហ៊ុនពិនិត្យ (ប្រាក់ខុសលើស ' + fmtUSD(approvalRules().cashOwnerUSD) + ' ឬវេនរបស់អ្នកគ្រប់គ្រង)';
    return '';
}
function shiftStatusLabel(sh) { return sh && sh.status === 'closed' && sh.needsOwner ? 'រង់ចាំម្ចាស់ក្រុមហ៊ុនពិនិត្យ' : (SHIFT_STATUS[(sh || {}).status] || {}).label || ''; }
/* រង់ចាំប៉ុន្មានថ្ងៃ (សំណើដែលមិនផុតកំណត់) */
function waitingDays(iso) { return iso ? Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86400000)) : 0; }
function waitingBadge(iso) { const d = waitingDays(iso); return d >= 1 ? `<span class="sm-badge px-2 py-0.5 rounded-full border bg-amber-50 text-amber-700 border-amber-200">រង់ចាំ ${d} ថ្ងៃ</span>` : ''; }
/* លក់ពេលស្តុក 0៖ ភោជនីយដ្ឋាន (រូបមន្ត) = លក់បាន ដាក់ទង់ · ម៉ាត = អ្នកគ្រប់គ្រងវាយ PIN (ឬអ្នកមាន sale.negativeStock) */
function zeroStockRule(sku, qty, levels, branchId) {
    const lv = levels || onHandLevels();
    const short = expandLine(sku, qty || 1).some(x => (lv[x.sku] || 0) < x.qty);
    if (!short) return 'ok';
    if (typeof featureOn === 'function' && featureOn('recipe', branchId)) return 'flag';
    return can('sale.negativeStock') ? 'flag' : 'pin';
}

/* អនុវត្តលទ្ធផលនៃការអនុម័តលើការលក់ — ប្រើដោយទាំងការអនុម័តនៅបញ្ជរ និងពីបញ្ជីសំណើ
   updateFn ត្រូវបានផ្តល់ដោយ manager-data.js សម្រាប់ការលក់ក្នុងប្រវត្តិ */
function applyApprovalToSale(req, approverId, updateFn) {
    const update = updateFn || updateLiveSale;
    const at = isoLocal(new Date());
    // កែតម្រូវស្តុកលើសដែន៖ ចលនាស្តុកកត់ត្រាតែពេលអនុម័ត (មិនមែនពេលស្នើ)
    // ដកប្រាក់ចំណាយលើសដែន៖ ចលនាសាច់ប្រាក់កត់តែពេលអនុម័ត
    if (req.type === 'payout' && req.movement) {
        saveMovement(Object.assign({}, req.movement, { approvedBy: approverId, approvedAt: at }));
        return;
    }
    if (req.type === 'stock_adjust') {
        saveStockMoves((req.lines || []).map(l => stockMove({ type: 'adjust', sku: l.sku, qty: l.qty, at, by: req.cashierId, approvedBy: approverId, reason: l.reason, ref: req.id, note: l.note || '' })));
        return;
    }
    if (!req.saleId) return;
    const sale = typeof findAnySale === 'function' ? findAnySale(req.saleId) : findLiveSale(req.saleId);
    if (!sale) return;
    recordApprovalStock(req, sale, approverId, at);
    if (req.type === 'void') {
        const voidPatch = { status: 'voided', voidedBy: approverId, voidedAt: at, voidReason: req.reason };
        if (typeof req.recipeMade === 'boolean') voidPatch.recipeMade = req.recipeMade;
        update(req.saleId, voidPatch);
    } else if (req.type === 'return') {
        const returns = (sale.returns || []).concat([{
            id: req.id, lines: req.lines, amount: req.amount, method: req.method,
            amountKHR: req.method === 'khrCash' ? Math.round(toKHR(req.amount, sale.fxRate) / 100) * 100 : 0,
            reason: req.reason, approvedBy: approverId, at, restock: req.restock !== false,
            // វេនដែលចេញប្រាក់សង (វេនបច្ចុប្បន្ន) · ប្រគល់ពីវេនមុន = មិនមែនវេននៃវិក្កយបត្រ
            shiftId: req.shiftId || sale.shiftId, register: req.register || sale.register
        }]);
        update(req.saleId, { returns });
    }
}

/* ===== ចលនាសាច់ប្រាក់ (ឯកសាររចនាលេខ 02 ផ្នែក 5.4) =====
   float៖ ប្រាក់បាតថតដែលអ្នកគ្រប់គ្រងចេញ (រង់ចាំរហូតដល់អ្នកគិតលុយរាប់ចូលពេលបើកវេន)
   drop៖ ផ្ទេរពីថតចូលទូដែក (អ្នកគិតលុយធ្វើ អ្នកគ្រប់គ្រងបញ្ជាក់ការទទួល)
   payout / payin៖ ដក ឬបញ្ចូលប្រាក់ក្រៅការលក់ · bank៖ ដាក់ប្រាក់ពីទូដែកចូលធនាគារ */

const MOVEMENT_TYPE = {
    float: { label: 'ចេញប្រាក់បាតថត', icon: 'fa-hand-holding-dollar', tone: 'slate' },
    drop: { label: 'ផ្ទេរចូលទូដែក', icon: 'fa-vault', tone: 'slate' },
    payout: { label: 'ដកប្រាក់ចំណាយ', icon: 'fa-money-bill-transfer', tone: 'slate' },
    payin: { label: 'បញ្ចូលប្រាក់បន្ថែម', icon: 'fa-circle-plus', tone: 'slate' },
    bank: { label: 'ដាក់ប្រាក់ចូលធនាគារ', icon: 'fa-building-columns', tone: 'slate' }
};

const MOVEMENT_STATUS = {
    pending: { label: 'រង់ចាំទទួល', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
    confirmed: { label: 'បានបញ្ជាក់', cls: 'bg-slate-50 text-slate-600 border-slate-200' }
};

function liveMovements() {
    return posRead(POS_KEYS.movements, []);
}

function movementsOfShift(shiftId) {
    return liveMovements().filter(m => m.shiftId === shiftId);
}

function saveMovement(m) {
    return upsertById(POS_KEYS.movements, m);
}

function pendingFloatFor(register) {
    return liveMovements()
        .filter(m => m.type === 'float' && m.register === register && m.status === 'pending')
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] || null;
}

/* ===== កំណត់ហេតុព្រឹត្តិការណ៍ (ផែនការកែលម្អ C9) =====
   ប្រភពទិន្នន័យសម្រាប់ទំព័រ «ករណីមិនប្រក្រតី» របស់អ្នកគ្រប់គ្រង។ អ្នកគិតលុយមិនឃើញវាទេ។ */

const EVENT_LABEL = {
    line_removed: 'ដកទំនិញចេញមុនទូទាត់',
    cart_cleared: 'សម្អាតកន្ត្រក',
    discount: 'បញ្ចុះតម្លៃ',
    markdown_created: 'កំណត់ការបញ្ចុះតម្លៃទំនិញ',
    markdown_approved: 'អនុម័តការបញ្ចុះតម្លៃទំនិញ',
    markdown_rejected: 'មិនអនុម័តការបញ្ចុះតម្លៃទំនិញ',
    markdown_ended: 'បញ្ចប់ការបញ្ចុះតម្លៃទំនិញ',
    markdown_printed: 'បោះពុម្ពស្លាកបញ្ចុះតម្លៃ',
    hold: 'ព្យួរការលក់',
    hold_discarded: 'បោះបង់ការលក់ព្យួរ',
    void_requested: 'ស្នើលុបចោល',
    return_requested: 'ស្នើប្រគល់ទំនិញវិញ',
    override_approved: 'អនុម័តនៅបញ្ជរ',
    override_denied: 'លេខសម្ងាត់ខុស',
    request_approved: 'អនុម័តសំណើ',
    request_rejected: 'បដិសេធសំណើ',
    reprint: 'បោះពុម្ពឡើងវិញ',
    terminal_locked: 'ចាក់សោរបញ្ជរ',
    terminal_unlocked: 'ដោះសោរបញ្ជរ',
    shift_opened: 'បើកវេន',
    shift_closed: 'បិទវេន',
    shift_reviewed: 'ត្រួតពិនិត្យវេន',
    shift_reopened: 'បើកវេនឡើងវិញ',
    recount: 'រាប់ប្រាក់ឡើងវិញ',
    drop: 'ផ្ទេរចូលទូដែក',
    stock_mismatch: 'លក់លើសស្តុកក្នុងប្រព័ន្ធ',
    roster_assign: 'ចាត់តាំងកាលវិភាគ',
    roster_remove: 'ដកចេញពីកាលវិភាគ',
    roster_undo: 'មិនធ្វើវិញនូវការកែប្រែកាលវិភាគ',
    roster_default: 'កែវេនប្រចាំ',
    shift_blocked: 'រារាំងការបើកវេន (លើស 12 ម៉ោង)',
    shift_short: 'បើកវេនខ្លី'
};

function logPosEvent(type, detail) {
    const d = detail || {};
    const sh = d.shiftId ? null : currentShift();
    const list = posRead(POS_KEYS.events, []);
    list.push(Object.assign({
        id: newId('EV'),
        type,
        at: isoLocal(new Date()),
        shiftId: d.shiftId || (sh ? sh.id : ''),
        register: d.register || (sh ? sh.register : MY_REGISTER),
        actorId: d.actorId || currentActorId(),
        cashierId: d.cashierId || (sh ? sh.cashierId : ''),
        approverId: d.approverId || '',
        saleId: d.saleId || '',
        sku: d.sku || '',
        amount: d.amount || 0,
        reason: d.reason || '',
        note: d.note || ''
    }, d));
    posWrite(POS_KEYS.events, list.slice(-3000));
}

function liveEvents() {
    return posRead(POS_KEYS.events, []);
}

function posEvents() {
    return liveEvents();
}

/* ===== សោរបញ្ជរពេលសម្រាក (ផែនការកែលម្អ C22) ===== */

function terminalLock() {
    const lock = posRead(POS_KEYS.lock, null);
    const sh = currentShift();
    return lock && sh && lock.shiftId === sh.id ? lock : null;
}

function setTerminalLock(on) {
    const sh = currentShift();
    if (on && sh) posWrite(POS_KEYS.lock, { shiftId: sh.id, at: isoLocal(new Date()) });
    else {
        try { localStorage.removeItem(storeKey(POS_KEYS.lock)); } catch (e) { /* មិនអាចសម្អាត */ }
    }
}

/* ===== កន្ត្រក និងការទូទាត់បាគងដែលរង់ចាំ (sessionStorage) ===== */

function loadCart() {
    return sessRead(POS_KEYS.cart, null) || { items: [] };
}

function saveCart(state) {
    sessWrite(POS_KEYS.cart, state);
}

function clearCart() {
    sessRemove(POS_KEYS.cart);
}

function savePendingPayment(data) {
    sessWrite(POS_KEYS.pending, data);
}

function loadPendingPayment() {
    return sessRead(POS_KEYS.pending, null);
}

function clearPendingPayment() {
    sessRemove(POS_KEYS.pending);
}

/* ===== អេក្រង់អតិថិជន (CFD) =====
   ផ្ទាំងគិតលុយបោះផ្សាយរូបថតតូចមួយទៅ localStorage `pos_cfd` · ផ្ទាំងអតិថិជនអានតាមព្រឹត្តិការណ៍ storage
   មានតែអ្វីដែលអតិថិជនគួរឃើញ៖ ទំនិញ តម្លៃ ចំនួន ការទូទាត់ — គ្មានតម្លៃដើម ស្តុក លេខសម្ងាត់ ឬហេតុផលអនុម័តទេ
   stage៖ idle · sell · pay · khqr · thanks */
const CFD_KEY = 'pos_cfd';
const CFD_CMD_KEY = 'pos_cfd_cmd';
const CFD_ALIVE_KEY = 'pos_cfd_alive';

/* អេក្រង់អតិថិជនកំពុងបើក ប្រសិនបើវាបានផ្ញើសញ្ញាក្នុងរយៈពេល 6 វិនាទីចុងក្រោយ */
function cfdIsOpen() {
    return Date.now() - Number(localStorage.getItem(CFD_ALIVE_KEY) || 0) < 6000;
}

function publishCfd(state) {
    posWrite(CFD_KEY, { ...state, at: Date.now() });
}

function loadCfd() {
    return posRead(CFD_KEY, null);
}

/* ===== សង្ខេបវេន =====
   គណនាដាច់ដោយឡែកតាមរូបិយប័ណ្ណ (ផែនការកែលម្អ C12)៖
   រំពឹងទុក = បាតថត + ទទួលជាសាច់ប្រាក់ − ប្រាក់អាប់ − សងប្រាក់ − ផ្ទេរចូលទូដែក − ដកចំណាយ + បញ្ចូលបន្ថែម
   វិក្កយបត្រដែលបានលុបចោល មិនរាប់ចូលទេ ព្រោះប្រាក់ត្រូវបានប្រគល់ឱ្យអតិថិជនវិញទាំងស្រុង។ */

function summarizeShift(shift, sales, movements) {
    const acc = {
        count: 0, qty: 0, list: 0, gross: 0, net: 0, vat: 0, discount: 0,
        usdCash: 0, khrCash: 0, khqr: 0, changeUSD: 0, changeKHR: 0, roundingKHR: 0,
        khqrCount: 0, discountCount: 0, overrideCount: 0,
        voidCount: 0, voidAmount: 0, returnCount: 0, returnAmount: 0,
        refundUSD: 0, refundKHR: 0, refundKHQR: 0,
        byBank: {},
        dropUSD: 0, dropKHR: 0, payoutUSD: 0, payoutKHR: 0, payinUSD: 0, payinKHR: 0,
        pendingDrops: 0
    };
    sales.forEach(s => {
        const t = saleTotals(s.items, s.discountPercent);
        if (isVoided(s)) {
            acc.voidCount += 1;
            acc.voidAmount += t.gross;
            return;
        }
        acc.count += 1;
        acc.qty += t.qty;
        acc.list += t.list;
        acc.gross += t.gross;
        acc.net += t.net;
        acc.vat += t.vat;
        acc.discount += t.discount;
        acc.usdCash += s.pay.usdCash;
        acc.khrCash += s.pay.khrCash;
        acc.khqr += s.pay.khqr;
        if (s.pay.khqr > 0.005) {
            acc.khqrCount += 1;
            const b = acc.byBank[s.pay.bank || ''] || (acc.byBank[s.pay.bank || ''] = { amount: 0, count: 0 });
            b.amount += s.pay.khqr;
            b.count += 1;
        }
        if (t.discount > 0.005) acc.discountCount += 1;
        if (s.discountApproverId) acc.overrideCount += 1;
        const ch = saleChange(s);
        acc.changeUSD += ch.usd;
        acc.changeKHR += ch.khr;
        acc.roundingKHR += ch.roundingKHR || 0;
        (s.returns || []).filter(r => !shift || (r.shiftId || s.shiftId) === shift.id).forEach(addReturn);
    });
    // ប្រគល់ទំនិញពីវេនមុនដែលវេននេះចេញប្រាក់សង (ប្រាក់ចេញពីថតនេះ មិនមែនពីថតនៃវិក្កយបត្រ)
    if (shift) liveSales().filter(x => x.shiftId !== shift.id).forEach(x => (x.returns || []).filter(r => r.shiftId === shift.id).forEach(addReturn));
    function addReturn(r) {
        acc.returnCount += 1;
        acc.returnAmount += r.amount;
        if (r.method === 'usdCash') acc.refundUSD += r.amount;
        else if (r.method === 'khrCash') acc.refundKHR += r.amountKHR || 0;
        else acc.refundKHQR += r.amount;
    }
    (movements || []).forEach(m => {
        if (m.type === 'drop') {
            acc.dropUSD += m.usd;
            acc.dropKHR += m.khr;
            if (m.status === 'pending') acc.pendingDrops += 1;
        } else if (m.type === 'payout') {
            acc.payoutUSD += m.usd;
            acc.payoutKHR += m.khr;
        } else if (m.type === 'payin') {
            acc.payinUSD += m.usd;
            acc.payinKHR += m.khr;
        }
    });
    const floatUSD = shift ? Number(shift.floatUSD) || 0 : 0;
    const floatKHR = shift ? Number(shift.floatKHR) || 0 : 0;
    acc.floatUSD = floatUSD;
    acc.floatKHR = floatKHR;
    acc.netSales = acc.gross - acc.returnAmount;
    acc.avgTicket = acc.count ? acc.gross / acc.count : 0;
    acc.rate = (shift && shift.fxRate) || fxRate();
    acc.expectedUSD = floatUSD + acc.usdCash - acc.changeUSD - acc.refundUSD - acc.dropUSD - acc.payoutUSD + acc.payinUSD;
    acc.expectedKHR = floatKHR + acc.khrCash - acc.changeKHR - acc.refundKHR - acc.dropKHR - acc.payoutKHR + acc.payinKHR;
    return acc;
}

function shiftSummary(shift) {
    const sh = shift || cashierShift();
    if (!sh) return summarizeShift(null, [], []);
    return summarizeShift(sh, salesOfShift(sh.id), movementsOfShift(sh.id));
}

/* ភាពខុសគ្នាសរុបគិតជាដុល្លារ តាមអត្រារបស់វេន */
function varianceOf(countedUSD, countedKHR, expectedUSD, expectedKHR, rate) {
    const dUSD = countedUSD - expectedUSD;
    const dKHR = countedKHR - expectedKHR;
    const diff = dUSD + toUSD(dKHR, rate);
    const abs = Math.abs(diff);
    const tol = Number(posSettings().varianceTolerance) || 5;
    return {
        dUSD, dKHR, diff, abs,
        level: abs <= 0.005 ? 'exact' : abs <= tol ? 'small' : 'large',
        direction: diff > 0.005 ? 'over' : diff < -0.005 ? 'short' : 'exact'
    };
}

const DIRECTION_LABEL = { over: 'លើសប្រាក់', short: 'ខ្វះប្រាក់', exact: 'ត្រឹមត្រូវគត់' };

function topSellers(sales, limit) {
    const tally = {};
    sales.filter(s => !isVoided(s)).forEach(s => {
        s.items.forEach(it => {
            tally[it.sku] = (tally[it.sku] || 0) + it.qty - returnedQty(s, it);
        });
    });
    return Object.keys(tally)
        .map(sku => ({ product: getProduct(sku), qty: tally[sku] }))
        .filter(r => r.product && r.qty > 0)
        .sort((a, b) => b.qty - a.qty)
        .slice(0, limit || 5);
}

/* ===== ស្តុក =====
   ចំនួនស្តុកមិនដែលកែដោយផ្ទាល់ទេ — គណនាតែពីចលនាដែលបានកត់ត្រា៖
   ស្តុកបើក (p.opening នៅពេល pos_stock_opening) + ចលនាទាំងអស់ក្រោយពេលនោះ។
   • ការលក់ គណនាពីវិក្កយបត្រផ្ទាល់ (មិនរក្សាទុកពីរដង)
   • ការលុបចោល ការប្រគល់វិញ ការទទួលស្តុក ការកែតម្រូវ និងការរាប់ស្តុក រក្សាទុកក្នុង pos_stock_moves
     នៅពេលវាកើតឡើង (រួមទាំងការលុបចោលវិក្កយបត្រចាស់ ដែលស្តុកត្រឡប់ចូលនៅថ្ងៃអនុម័ត)
   • ចលនានីមួយៗមាន អ្នកធ្វើ ពេលវេលា ប្រភេទ ចំនួន (+ ចូល · − ចេញ) និងមូលហេតុ
   បញ្ជរពីរទៀតក្នុងគំរូសាកល្បងជាការធ្វើត្រាប់ (manager-data.js) — ការលក់របស់វាក្រោយពេលស្តុកបើក
   មិនកាត់ស្តុកទេ ព្រោះទំព័រអ្នកគិតលុយមិនអាចមើលឃើញវា ហើយស្ថានភាពស្តុកត្រូវតែដូចគ្នាគ្រប់ទំព័រ។
   ទំព័រអ្នកគិតលុយប្រើតែ stockStatus() (អស់ · ជិតអស់) មិនបង្ហាញចំនួនឡើយ។ */

const STOCK_KEYS = { opening: 'pos_stock_opening', moves: 'pos_stock_moves', counts: 'pos_stock_counts' };

const STOCK_MOVE_TYPE = {
    sale: { label: 'លក់', icon: 'fa-cart-shopping', tone: 'slate' },
    void: { label: 'លុបចោលវិក្កយបត្រ', icon: 'fa-ban', tone: 'rose' },
    return: { label: 'ប្រគល់ទំនិញវិញ', icon: 'fa-rotate-left', tone: 'amber' },
    stock_in: { label: 'ទទួលស្តុក', icon: 'fa-truck-ramp-box', tone: 'slate' },
    adjust: { label: 'កែតម្រូវស្តុក', icon: 'fa-sliders', tone: 'slate' },
    count: { label: 'រាប់ស្តុក', icon: 'fa-clipboard-check', tone: 'slate' },
    transfer_out: { label: 'ផ្ទេរទៅទីតាំងផ្សេង', icon: 'fa-right-from-bracket', tone: 'slate' },
    transfer_in: { label: 'ទទួលពីទីតាំងផ្សេង', icon: 'fa-right-to-bracket', tone: 'slate' },
    kitchen: { label: 'ផ្ញើទៅផ្ទះបាយ', icon: 'fa-fire-burner', tone: 'slate' },
    kitchen_return: { label: 'ម្ហូបលុបមុនធ្វើ · ត្រឡប់ចូលស្តុក', icon: 'fa-rotate-left', tone: 'amber' }
};

/* ===== ផ្ទេរស្តុករវាងទីតាំង (pos_transfers · រួមទូទាំងហាង ដូច្នេះសាខាទាំងពីរឃើញ) =====
   ផ្ញើ៖ ស្តុកចេញពីសាខាផ្ញើភ្លាម (transfer_out) · ទទួល៖ អ្នកគ្រប់គ្រងសាខាទទួលរាប់ ហើយបញ្ជាក់
   មានតែចំនួនដែលទទួលពិតប្រាកដចូលស្តុក (transfer_in) · ខ្វះ = កត់លើការផ្ទេរ (បាត់ ឬខូចតាមផ្លូវ)
   { id, from, to, lines: [{ sku, qty, received }], status: sent|received, note, sentBy, sentAt, receivedBy, receivedAt, receiveNote } */
const TRANSFERS_KEY = 'pos_transfers';

function shopTransfers() {
    return (posRead(TRANSFERS_KEY, []) || []).slice().sort((a, b) => b.sentAt.localeCompare(a.sentAt));
}

function transferById(id) {
    return shopTransfers().find(t => t.id === id) || null;
}

function incomingTransfers() {
    return shopTransfers().filter(t => t.to === ACTIVE_BRANCH_ID && t.status === 'sent');
}

/* ស្ថានភាពការផ្ទេរ (ដំណាក់កាលទី 4)៖ sent = កំពុងដឹក (ចេញពីសាខាផ្ញើរួច · មិនទាន់ចូលសាខាទទួល)
   received = ទទួលគ្រប់ · received_diff = ទទួលខុសចំនួន → ភាពខុសគ្នាត្រូវមូលហេតុ ហើយសាខាផ្ញើបញ្ជាក់ */
const TRANSFER_STATUS = {
    sent: { label: 'កំពុងដឹក', tone: 'amber' },
    received: { label: 'ទទួលរួច', tone: 'green' },
    received_diff: { label: 'ទទួល · ខុសចំនួន', tone: 'rose' }
};
const TRANSFER_DIFF_REASONS = ['បាត់តាមផ្លូវ', 'ខូចតាមផ្លូវ', 'ផ្ញើខ្វះ', 'ផ្ញើលើស', 'រាប់ខុសពេលផ្ញើ'];
function transferReceived(t) { return t.status === 'received' || t.status === 'received_diff'; }
/* ថ្លៃដើមពេលផ្ញើ = ថ្លៃដើមមធ្យមរបស់សាខាផ្ញើ (ផ្ទេរតាមថ្លៃដើម គ្មានប្រាក់ចំណេញ)
   ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេគណនាថ្លៃដើមមធ្យមតាមសាខា ហើយសាខាទទួលបញ្ចូលក្នុងមធ្យមរបស់ខ្លួន */
/* ថ្លៃដើមមធ្យមរបស់សាខាផ្ញើ (costOf ក្នុង admin-data.js · ទំព័រដែលផ្ញើត្រូវផ្ទុកវា)
   ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេគណនាថ្លៃដើមមធ្យមពេលផ្ញើ មិនទុកចិត្តតម្លៃពីកម្មវិធីរុករក */
function transferUnitCost(sku) {
    if (typeof costOf === 'function') return costOf(sku);
    return Number((getProduct(sku) || {}).cost) || 0;
}

function sendTransfer(to, lines, note, opts) {
    const o = opts || {};
    const list = posRead(TRANSFERS_KEY, []) || [];
    const d = isoDate(new Date()).replace(/-/g, '').slice(2);
    const seq = list.filter(t => t.id.includes(d)).length + 1;
    const t = { id: `TR-${d}-${pad2(seq)}`, from: ACTIVE_BRANCH_ID, to,
        lines: lines.map(l => Object.assign({ sku: l.sku, qty: Number(l.qty), cost: transferUnitCost(l.sku) }, l.packs ? { packs: l.packs, packUnit: l.packUnit, packQty: l.packQty } : {})),
        status: 'sent', note: note || '', driver: o.driver || '', requestId: o.requestId || '', sentBy: currentActorId(), sentAt: isoLocal(new Date()) };
    list.push(t);
    posWrite(TRANSFERS_KEY, list);
    saveStockMoves(t.lines.map(l => stockMove({ type: 'transfer_out', sku: l.sku, qty: -l.qty, ref: t.id, reason: `ផ្ទេរទៅ ${branchName(to)}`, note: t.note })));
    return t;
}

/* សរសេរចលនាស្តុកទៅសាខាផ្សេង (ឧ. សាខាផ្ញើ ពេលសាខាទទួលរាប់បានលើស) */
function appendStockMovesAt(branchId, moves) {
    if (!moves.length) return;
    const key = storeKey(STOCK_KEYS.moves, branchId);
    try {
        const cur = JSON.parse(localStorage.getItem(key) || '[]');
        localStorage.setItem(key, JSON.stringify(cur.concat(moves)));
    } catch (e) { /* ការផ្ទុកត្រូវបានបិទ */ }
}

/* ទទួល៖ តែចំនួនរាប់បានពិតចូលស្តុកសាខាទទួល (តាមថ្លៃដើមពេលផ្ញើ) · ខុសចំនួន → មូលហេតុក្នុងមួយជួរ (ចាំបាច់)
   ស្តុកសាខាផ្ញើមិនប្តូរដោយស្វ័យប្រវត្តិទេ · សាខាផ្ញើបញ្ជាក់ភាពខុសគ្នា (confirmTransferVariance)
   ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេពិនិត្យថាអ្នកទទួលនៅសាខាទទួល ហើយមូលហេតុមិនទទេ */
function receiveTransfer(id, received, note, reasons) {
    const list = posRead(TRANSFERS_KEY, []) || [];
    const t = list.find(x => x.id === id);
    if (!t || t.status !== 'sent' || t.to !== ACTIVE_BRANCH_ID) return null;
    t.lines.forEach(l => { l.received = Math.max(0, Number(received[l.sku]) || 0); });
    const diff = t.lines.filter(l => l.received !== l.qty);
    if (diff.some(l => !String((reasons || {})[l.sku] || '').trim())) return { error: 'សូមដាក់មូលហេតុសម្រាប់ជួរដែលខុសចំនួន' };
    diff.forEach(l => { l.reason = String(reasons[l.sku]).trim(); });
    Object.assign(t, { status: diff.length ? 'received_diff' : 'received', receivedBy: currentActorId(), receivedAt: isoLocal(new Date()), receiveNote: note || '' });
    if (diff.length) t.variance = { status: 'pending', raisedAt: t.receivedAt, raisedBy: t.receivedBy,
        lines: diff.map(l => ({ sku: l.sku, sent: l.qty, received: l.received, diff: l.received - l.qty, reason: l.reason, cost: l.cost || 0 })) };
    posWrite(TRANSFERS_KEY, list);
    const lv = onHandLevels();
    saveStockMoves(t.lines.filter(l => l.received > 0).map(l => stockMove({ type: 'transfer_in', sku: l.sku, qty: l.received, ref: t.id,
        reason: `ទទួលពី ${branchName(t.from)}`, note: t.receiveNote, cost: l.cost, balanceAfter: Math.max(0, lv[l.sku] || 0) + l.received })));
    if (diff.length && typeof opsTg === 'function') opsTg('owner', `⚠️ ការផ្ទេរ ${t.id} (${branchName(t.from)} → ${branchName(t.to)}) ទទួលខុសចំនួន ${diff.length} មុខ · រង់ចាំ ${branchName(t.from)} បញ្ជាក់`, 'owner');
    return t;
}

/* ភាពខុសគ្នាពេលផ្ទេរ ដែលសាខានេះ (ជាអ្នកផ្ញើ) ត្រូវបញ្ជាក់ */
function transferVariancesToConfirm() {
    return shopTransfers().filter(t => t.from === ACTIVE_BRANCH_ID && t.variance && t.variance.status === 'pending');
}
/* សាខាផ្ញើបញ្ជាក់៖ ខ្វះ → «បាត់តាមផ្លូវ» (ខាតបង់នៅសាខាផ្ញើ · ស្តុកចេញរួចតាំងពីផ្ញើ ដូច្នេះចំនួនមិនប្តូរ)
   លើស → កែតម្រូវ៖ ទំនិញចេញពីសាខាផ្ញើពិតប្រាកដច្រើនជាងកត់ត្រា
   ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេពិនិត្យសិទ្ធិ (stock.transfer នៅសាខាផ្ញើ ឬ stock.request.approve) */
function confirmTransferVariance(id, note) {
    const list = posRead(TRANSFERS_KEY, []) || [];
    const t = list.find(x => x.id === id);
    if (!t || !t.variance) return null;
    if (t.variance.status !== 'pending') return { error: 'បានសម្រេចរួចហើយ' };
    const me = currentActorId();
    const mayBranch = isOwnerId(me) || (branchesOf(personById(me)).includes(t.from) && (canFor(me, 'stock.transfer', { branchId: t.from }) || canFor(me, 'stock.request.approve', { branchId: t.from })));
    if (!mayBranch) return { error: 'លោកអ្នកមិនមានសិទ្ធិបញ្ជាក់ភាពខុសគ្នាសម្រាប់សាខាផ្ញើនេះទេ' };
    // ច្បាប់តឹងរ៉ឹង៖ អ្នកទទួលមិនបញ្ជាក់ភាពខុសគ្នារបស់ខ្លួនឯង · លើស $20 = ម្ចាស់ក្រុមហ៊ុន (ម្ចាស់ក្រុមហ៊ុនលើកលែង)
    const value = t.variance.lines.reduce((n, v) => n + Math.abs(v.diff) * (v.cost || 0), 0);
    if (!isOwnerId(me)) {
        if (me === t.receivedBy) return { error: 'លោកអ្នកជាអ្នកទទួលការផ្ទេរនេះ · អ្នកគ្រប់គ្រងទីតាំងផ្ញើត្រូវបញ្ជាក់' };
        if (value > approvalRules().transferUSD + 1e-9) return { error: `${approvalWhy('transfer', Math.round(value * 100) / 100)}` };
    }
    const at = isoLocal(new Date());
    const moves = [];
    t.variance.lines.forEach(v => {
        if (v.diff < 0) {
            moves.push(stockMove({ type: 'transfer_out', sku: v.sku, qty: -v.diff, at, ref: t.id, reason: 'ខ្វះពេលទទួល · ត្រឡប់ចូលបញ្ជីសាខាផ្ញើ', note: v.reason }));
            moves.push(stockMove({ type: 'adjust', sku: v.sku, qty: v.diff, at, ref: t.id, reason: 'transit_loss', note: `${t.id} · ${v.reason}` }));
        } else if (v.diff > 0) {
            moves.push(stockMove({ type: 'transfer_out', sku: v.sku, qty: -v.diff, at, ref: t.id, reason: `ផ្ញើលើសពីកត់ត្រា · ${branchName(t.to)} រាប់បាន`, note: v.reason }));
        }
    });
    if (t.from === ACTIVE_BRANCH_ID) saveStockMoves(moves);
    else appendStockMovesAt(t.from, moves);
    Object.assign(t.variance, { status: 'confirmed', confirmedBy: me, confirmedAt: at, note: note || '' });
    posWrite(TRANSFERS_KEY, list);
    approvalAudit({ id: t.id, type: 'transfer_variance', ref: `${t.id} (${branchShortName(t.from)} → ${branchShortName(t.to)})`, amount: Math.round(value * 100) / 100, reason: note || '', branchId: t.from }, 'បញ្ជាក់ភាពខុសគ្នាផ្ទេរស្តុក', me);
    return t;
}

/* ===== សំណើស្តុក៖ សាខា → ឃ្លាំងកណ្តាល (ដំណាក់កាលទី 4) =====
   requested → approved (ជួរនីមួយៗ៖ អនុម័ត / បន្ថយ / បដិសេធ) → picking → in_transit (ការផ្ទេរ) → received / received_diff
   { id, from, to, status, lines: [{ sku, qty, approvedQty, decision, picked }], note, requestedBy, requestedAt, decidedBy, decidedAt, pickedBy, transferId, driver }
   រក្សាទុករួមទូទាំងហាង (សាខា និងឃ្លាំងឃើញដូចគ្នា) · ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេពិនិត្យសិទ្ធិ stock.request / stock.request.approve និងចំនួនដែលមាន */
const STOCK_REQUESTS_KEY = 'pos_stock_requests';
const REQUEST_STATUS = {
    requested: { label: 'រង់ចាំឃ្លាំងអនុម័ត', tone: 'amber' },
    approved: { label: 'អនុម័ត · រង់ចាំរៀបចំ', tone: '' },
    picking: { label: 'កំពុងរៀបចំ', tone: '' },
    in_transit: { label: 'កំពុងដឹក', tone: 'amber' },
    received: { label: 'ទទួលរួច', tone: 'green' },
    received_diff: { label: 'ទទួល · ខុសចំនួន', tone: 'rose' },
    rejected: { label: 'បដិសេធ', tone: 'rose' },
    cancelled: { label: 'បានលុបចោល', tone: '' }
};
const REQUEST_OPEN = ['requested', 'approved', 'picking', 'in_transit'];
function warehouseBranchId() { const b = shopBranches().find(x => branchTypeOf(x.id) === 'warehouse'); return b ? b.id : ''; }
function stockRequests() { return (posRead(STOCK_REQUESTS_KEY, []) || []).map(r => Object.assign({}, r, { status: requestStatusOf(r) })).sort((a, b) => b.requestedAt.localeCompare(a.requestedAt)); }
function stockRequestById(id) { return stockRequests().find(r => r.id === id) || null; }
/* ក្រោយផ្ញើ ស្ថានភាពតាមការផ្ទេរ (ទទួលរួច ឬខុសចំនួន) */
function requestStatusOf(r) {
    if (r.transferId && r.status === 'in_transit') { const t = transferById(r.transferId); if (t && transferReceived(t)) return t.status; }
    return r.status;
}
function patchStockRequest(id, fn) {
    const list = posRead(STOCK_REQUESTS_KEY, []) || [];
    const r = list.find(x => x.id === id);
    if (!r) return null;
    fn(r);
    posWrite(STOCK_REQUESTS_KEY, list);
    return r;
}
function requestsFrom(branchId) { return stockRequests().filter(r => r.from === (branchId || ACTIVE_BRANCH_ID)); }
function openRequestsFrom(branchId) { return requestsFrom(branchId).filter(r => REQUEST_OPEN.includes(r.status)); }
function requestsToApprove() { return stockRequests().filter(r => r.status === 'requested'); }
function requestsToPick() { return stockRequests().filter(r => r.status === 'approved' || r.status === 'picking'); }
function requestQty(l) { return l.approvedQty != null ? l.approvedQty : l.qty; }

/* ចំនួនកំពុងស្នើ ឬកំពុងដឹកមកសាខានេះ (កុំស្នើស្ទួន) */
function requestedPending(branchId) {
    const r = {};
    openRequestsFrom(branchId).forEach(x => x.lines.filter(l => l.decision !== 'reject').forEach(l => { r[l.sku] = (r[l.sku] || 0) + requestQty(l); }));
    return r;
}
/* សំណើណែនាំ៖ អតិបរមា − នៅក្នុងស្តុក − កំពុងមក · បង្គត់ឡើងជាកេស · គ្មានទំនិញ «ទិញផ្ទាល់» និងទំនិញដែលឃ្លាំងមិនកាន់ */
function requestSuggestions() {
    const wh = warehouseBranchId();
    if (!wh) return [];
    const whSkus = new Set(catalogFor(wh).map(p => p.sku));
    const lv = onHandLevels();
    const pend = requestedPending();
    return stockItems().filter(p => !p.buyDirect && whSkus.has(p.sku) && p.kind !== 'service').map(p => {
        const onHand = Math.max(0, lv[p.sku] || 0);
        const coming = pend[p.sku] || 0;
        const need = Math.max(0, (p.maxStock || 0) - onHand - coming);
        return { sku: p.sku, onHand, coming, min: p.minStock, max: p.maxStock, suggested: roundUpToPack(p, need), low: onHand + coming <= p.minStock };
    });
}
function createStockRequest(lines, note) {
    if (!can('stock.request')) return null;
    const list = posRead(STOCK_REQUESTS_KEY, []) || [];
    const d = isoDate(new Date()).replace(/-/g, '').slice(2);
    const seq = list.filter(r => r.id.includes(d)).length + 1;
    const r = { id: `SR-${d}-${pad2(seq)}`, from: ACTIVE_BRANCH_ID, to: warehouseBranchId(), status: 'requested',
        lines: lines.filter(l => Number(l.qty) > 0).map(l => ({ sku: l.sku, qty: Number(l.qty) })),
        note: note || '', requestedBy: currentActorId(), requestedAt: isoLocal(new Date()) };
    if (!r.lines.length || !r.to) return null;
    list.push(r);
    posWrite(STOCK_REQUESTS_KEY, list);
    if (typeof opsTg === 'function') opsTg('owner', `📦 សំណើស្តុក ${r.id} ពី ${branchName(r.from)} · ${r.lines.length} មុខ`, 'branch');
    return r;
}
function cancelStockRequest(id, reason) {
    return patchStockRequest(id, r => { if (r.status !== 'requested') return; Object.assign(r, { status: 'cancelled', cancelledBy: currentActorId(), cancelledAt: isoLocal(new Date()), cancelReason: reason || '' }); });
}
/* ឃ្លាំង៖ ចំនួនដែលអាចផ្តល់ = នៅក្នុងស្តុក − បានអនុម័តឱ្យសំណើផ្សេង (មិនទាន់ផ្ញើ) */
function warehouseAvailable(exceptId) {
    const lv = onHandLevels();
    const out = {};
    Object.keys(lv).forEach(k => { out[k] = Math.max(0, lv[k] || 0); });
    requestsToPick().filter(r => r.id !== exceptId).forEach(r => r.lines.filter(l => l.decision !== 'reject').forEach(l => { out[l.sku] = (out[l.sku] || 0) - requestQty(l); }));
    return out;
}
/* decisions = { sku: { decision: approve|reduce|reject, qty } } · មិនអនុម័តលើសចំនួនដែលមាន */
function decideStockRequest(id, decisions, note) {
    const r0 = stockRequestById(id);
    if (!r0 || r0.status !== 'requested' || !can('stock.request.approve') || ACTIVE_BRANCH_ID !== r0.to) return { error: 'មិនអាចសម្រេចសំណើនេះបានទេ' };
    const avail = warehouseAvailable(id);
    for (const l of r0.lines) {
        const d = decisions[l.sku] || { decision: 'approve', qty: l.qty };
        const q = d.decision === 'reject' ? 0 : Math.max(0, Math.floor(Number(d.qty) || 0));
        if (q > Math.max(0, avail[l.sku] || 0)) return { error: `${getProduct(l.sku).name}៖ ឃ្លាំងមានតែ ${Math.max(0, avail[l.sku] || 0)}` };
    }
    const r = patchStockRequest(id, x => {
        x.lines.forEach(l => {
            const d = decisions[l.sku] || { decision: 'approve', qty: l.qty };
            const q = d.decision === 'reject' ? 0 : Math.max(0, Math.floor(Number(d.qty) || 0));
            l.approvedQty = q;
            l.decision = q === 0 ? 'reject' : q < l.qty ? 'reduce' : 'approve';
        });
        x.status = x.lines.every(l => l.decision === 'reject') ? 'rejected' : 'approved';
        Object.assign(x, { decidedBy: currentActorId(), decidedAt: isoLocal(new Date()), decisionNote: note || '' });
    });
    return r;
}
function startPicking(id) {
    return patchStockRequest(id, r => { if (r.status !== 'approved') return; Object.assign(r, { status: 'picking', pickedBy: currentActorId(), pickStartedAt: isoLocal(new Date()) }); });
}
/* ផ្ញើ៖ បង្កើតការផ្ទេរពីឃ្លាំង (ស្តុកចេញ · កំពុងដឹក) · picked = { sku: qty } ដែលបានរៀបចំពិត · ឈ្មោះអ្នកបើកឡានរបស់ក្រុមហ៊ុន */
function sendStockRequest(id, picked, driver) {
    const r = stockRequestById(id);
    if (!r || !['approved', 'picking'].includes(r.status) || ACTIVE_BRANCH_ID !== r.to) return { error: 'មិនអាចផ្ញើសំណើនេះបានទេ' };
    const lv = onHandLevels();
    const lines = r.lines.filter(l => l.decision !== 'reject').map(l => {
        const p = getProduct(l.sku);
        const q = Math.max(0, Math.floor(Number(picked[l.sku] != null ? picked[l.sku] : requestQty(l)) || 0));
        const pk = packOf(p);
        return Object.assign({ sku: l.sku, qty: q }, pk && q % pk.qty === 0 && q > 0 ? { packs: q / pk.qty, packUnit: pk.unit, packQty: pk.qty } : {});
    }).filter(l => l.qty > 0);
    if (!lines.length) return { error: 'គ្មានទំនិញត្រូវផ្ញើ' };
    const over = lines.find(l => l.qty > Math.max(0, lv[l.sku] || 0));
    if (over) return { error: `${getProduct(over.sku).name}៖ ឃ្លាំងមានតែ ${Math.max(0, lv[over.sku] || 0)}` };
    const t = sendTransfer(r.from, lines, `សំណើ ${r.id}`, { driver, requestId: r.id });
    patchStockRequest(id, x => {
        x.lines.forEach(l => { l.picked = (lines.find(y => y.sku === l.sku) || {}).qty || 0; });
        Object.assign(x, { status: 'in_transit', transferId: t.id, driver: driver || '', sentBy: currentActorId(), sentAt: t.sentAt });
    });
    return t;
}
/* អត្រាបំពេញសំណើ = ចំនួនផ្ញើ ÷ ចំនួនស្នើ (សំណើដែលផ្ញើរួច ឬបដិសេធ) */
function requestFillRate(list) {
    const done = (list || stockRequests()).filter(r => r.transferId || r.status === 'rejected');
    const asked = done.reduce((n, r) => n + r.lines.reduce((m, l) => m + l.qty, 0), 0);
    const sent = done.reduce((n, r) => n + r.lines.reduce((m, l) => m + (l.picked || 0), 0), 0);
    return { asked, sent, rate: asked ? sent / asked : null, count: done.length };
}
/* កំពុងដឹក៖ ការផ្ទេរដែលផ្ញើហើយ តែមិនទាន់ទទួល { sku: qty } */
function inTransitBySku(toBranchId) {
    const out = {};
    shopTransfers().filter(t => t.status === 'sent' && (!toBranchId || t.to === toBranchId)).forEach(t => t.lines.forEach(l => { out[l.sku] = (out[l.sku] || 0) + l.qty; }));
    return out;
}

/* ការផ្ទេរគំរូរបស់ DIGITECHKH៖ សាខាកណ្តាល → ទួលគោក (ទទួលរួច ខ្វះ 2) · សាខាកណ្តាល → សែនសុខ (កំពុងដឹក)
   ចលនាស្តុកសរសេរទៅសាខានីមួយៗផ្ទាល់ (ដូចការផ្ញើ និងការទទួលពិត) */
function ensureDemoTransfers() {
    if (!IS_DEMO_SHOP || posRead(TRANSFERS_KEY, null)) return;
    const at = (days, h) => { const d = new Date(); d.setDate(d.getDate() - days); d.setHours(h, 15, 0, 0); return isoLocal(d); };
    const trId = days => `TR-${isoDate(new Date(at(days, 9))).replace(/-/g, '').slice(2)}-01`;
    const list = [
        { id: trId(2), from: 'BR-01', to: 'BR-02', status: 'received', note: 'ទំនិញលក់ដាច់សម្រាប់ចុងសប្តាហ៍',
            lines: [{ sku: 'SPG-078', qty: 48, received: 48 }, { sku: 'SPG-026', qty: 24, received: 24 }, { sku: 'SPG-031', qty: 30, received: 28 }],
            sentBy: 'MGR-01', sentAt: at(2, 9), receivedBy: 'MGR-04', receivedAt: at(2, 14), receiveNote: 'កញ្ចប់មីបែក 2' },
        { id: trId(0), from: 'BR-01', to: 'BR-03', status: 'sent', note: '',
            lines: [{ sku: 'SPG-016', qty: 12 }, { sku: 'SPG-002', qty: 12 }, { sku: 'SPG-038', qty: 12 }],
            sentBy: 'MGR-02', sentAt: at(0, 8) }
    ];
    const write = (branchId, moves) => {
        const key = storeKey(STOCK_KEYS.moves, branchId);
        try {
            const cur = JSON.parse(localStorage.getItem(key) || '[]');
            localStorage.setItem(key, JSON.stringify(cur.concat(moves)));
        } catch (e) { /* ការផ្ទុកត្រូវបានបិទ */ }
    };
    list.forEach(t => {
        write(t.from, t.lines.map((l, i) => ({ id: `SM-${t.id}-O${i}`, type: 'transfer_out', sku: l.sku, qty: -l.qty, at: t.sentAt, by: t.sentBy,
            ref: t.id, reason: `ផ្ទេរទៅ ${branchName(t.to)}`, note: t.note })));
        if (t.status === 'received') write(t.to, t.lines.filter(l => l.received > 0).map((l, i) => ({ id: `SM-${t.id}-I${i}`, type: 'transfer_in', sku: l.sku,
            qty: l.received, at: t.receivedAt, by: t.receivedBy, ref: t.id, reason: `ទទួលពី ${branchName(t.from)}`, note: t.receiveNote })));
    });
    posWrite(TRANSFERS_KEY, list);
}

/* ទិន្នន័យគំរូប្រតិបត្តិការគ្រប់ទីតាំង (BR-01..BR-04, BR-06) ដើម្បីឱ្យគ្រប់តួនាទី និងគ្រប់ផ្ទាំងមានទិន្នន័យ
   ការផ្ទេរគ្រប់ស្ថានភាព · សំណើស្តុកគ្រប់ដំណាក់កាល · ការបញ្ជាទិញ និងតម្លៃប្រៀបធៀបគ្រប់ទីតាំង · ម្ហូបខូចច្រើនថ្ងៃ
   សរសេរម្តងគត់ (pos_demo_ops_v2) ដោយបញ្ចូលតាម id មិនស្ទួន និងមិនលុបអ្វីដែលមានស្រាប់ */
const DEMO_OPS_KEY = 'pos_demo_ops_v1';
function ensureDemoOps() {
    const wh = warehouseBranchId();
    if (!IS_DEMO_SHOP || !wh || posRead(DEMO_OPS_KEY, null)) return;
    // ភោជនីយដ្ឋានបើក 06:00–22:00 (វេនព្រឹក និងរសៀល) · សាខាដែលរក្សាទុកពីមុនគ្មានការកំណត់នេះ
    const brs = posRead(BRANCHES_KEY, null);
    const resto = brs && brs.find(b => b.id === 'BR-04');
    if (resto && !resto.shiftCodes) { resto.shiftCodes = ['A', 'B']; posWrite(BRANCHES_KEY, brs); }
    const at = (days, h, m) => { const d = new Date(); d.setDate(d.getDate() - days); d.setHours(h, m || 0, 0, 0); return isoLocal(d); };
    const ago = min => isoLocal(new Date(Date.now() - min * 60000));
    const ymd = days => isoDate(new Date(Date.now() - days * 86400000)).replace(/-/g, '').slice(2);
    const readAt = (key, branchId) => { try { return JSON.parse(localStorage.getItem(storeKey(key, branchId)) || 'null'); } catch (e) { return null; } };
    const writeAt = (key, branchId, v) => { try { localStorage.setItem(storeKey(key, branchId), JSON.stringify(v)); } catch (e) { /* ការផ្ទុកត្រូវបានបិទ */ } };
    const addMoves = (branchId, moves) => writeAt(STOCK_KEYS.moves, branchId, (readAt(STOCK_KEYS.moves, branchId) || []).concat(moves));
    const L = (sku, qty, extra) => Object.assign({ sku, qty }, extra || {});

    // ការផ្ទេរពីឃ្លាំង៖ មួយកំពុងដឹកទៅភោជនីយដ្ឋាន · ពីរទទួលរួច (ប្រវត្តិអត្រាបំពេញសំណើ)
    const transfers = [
        { id: `TR-${ymd(0)}-91`, from: wh, to: 'BR-04', status: 'sent', note: `សំណើ SR-${ymd(0)}-85`, driver: 'សុខ ពិសិដ្ឋ', requestId: `SR-${ymd(0)}-85`,
            lines: [L('2004', 500), L('2017', 180), L('2023', 200)], sentBy: 'STK-01', sentAt: ago(50) },
        { id: `TR-${ymd(2)}-91`, from: wh, to: 'BR-02', status: 'received', note: `សំណើ SR-${ymd(3)}-86`, driver: 'សុខ ពិសិដ្ឋ', requestId: `SR-${ymd(3)}-86`,
            lines: [L('SPG-078', 96, { received: 96 }), L('SPG-026', 48, { received: 48 }), L('SPG-006', 24, { received: 24 })],
            sentBy: 'STK-01', sentAt: at(2, 9, 20), receivedBy: 'MGR-04', receivedAt: at(2, 11, 5) },
        { id: `TR-${ymd(4)}-91`, from: wh, to: 'BR-03', status: 'received', note: `សំណើ SR-${ymd(5)}-87`, driver: 'ម៉ៅ រិទ្ធី', requestId: `SR-${ymd(5)}-87`,
            lines: [L('SPG-038', 48, { received: 48 }), L('SPG-024', 24, { received: 24 })],
            sentBy: 'STK-01', sentAt: at(4, 8, 40), receivedBy: 'MGR-05', receivedAt: at(4, 10, 30) }
    ];
    transfers.forEach(t => {
        addMoves(t.from, t.lines.map((l, i) => ({ id: `SM-${t.id}-O${i}`, type: 'transfer_out', sku: l.sku, qty: -l.qty, at: t.sentAt, by: t.sentBy,
            ref: t.id, reason: `ផ្ទេរទៅ ${branchName(t.to)}`, note: t.note })));
        if (t.status === 'received') addMoves(t.to, t.lines.map((l, i) => ({ id: `SM-${t.id}-I${i}`, type: 'transfer_in', sku: l.sku, qty: l.received,
            at: t.receivedAt, by: t.receivedBy, ref: t.id, reason: `ទទួលពី ${branchName(t.from)}`, note: '' })));
    });
    posWrite(TRANSFERS_KEY, (posRead(TRANSFERS_KEY, []) || []).concat(transfers));

    // សំណើស្តុកពីសាខា៖ រង់ចាំអនុម័ត (2) · អនុម័ត (1) · កំពុងរៀបចំ (1) · កំពុងដឹក (1) · ទទួលរួច (2)
    const ok = (sku, qty) => ({ sku, qty, approvedQty: qty, decision: 'approve' });
    const sent = (sku, qty) => Object.assign(ok(sku, qty), { picked: qty });
    const requests = [
        { id: `SR-${ymd(0)}-81`, from: 'BR-04', to: wh, status: 'requested', note: 'កាហ្វេ និងកែវសម្រាប់ចុងសប្តាហ៍',
            lines: [L('2001', 4000), L('2003', 1560), L('2004', 500), L('2010', 2000)], requestedBy: 'MGR-07', requestedAt: ago(35) },
        { id: `SR-${ymd(0)}-82`, from: 'BR-02', to: wh, status: 'requested', note: '',
            lines: [L('SPG-078', 48), L('SPG-026', 48), L('SPG-038', 24)], requestedBy: 'MGR-04', requestedAt: ago(80) },
        { id: `SR-${ymd(0)}-83`, from: 'BR-03', to: wh, status: 'approved', note: '',
            lines: [ok('SPG-088', 24), ok('SPG-024', 24)], requestedBy: 'MGR-05', requestedAt: ago(190), decidedBy: 'MGR-09', decidedAt: ago(120), decisionNote: '' },
        { id: `SR-${ymd(0)}-84`, from: 'BR-01', to: wh, status: 'picking', note: 'ទំនិញលក់ដាច់',
            lines: [ok('SPG-025', 48), ok('SPG-030', 24)], requestedBy: 'MGR-01', requestedAt: ago(240), decidedBy: 'MGR-09', decidedAt: ago(150), pickedBy: 'STK-01', pickStartedAt: ago(25) },
        { id: `SR-${ymd(0)}-85`, from: 'BR-04', to: wh, status: 'in_transit', note: '', transferId: transfers[0].id, driver: 'សុខ ពិសិដ្ឋ',
            lines: [sent('2004', 500), sent('2017', 180), sent('2023', 200)], requestedBy: 'MGR-07', requestedAt: at(1, 16, 30),
            decidedBy: 'MGR-09', decidedAt: at(1, 17, 10), pickedBy: 'STK-01', sentBy: 'STK-01', sentAt: transfers[0].sentAt },
        { id: `SR-${ymd(3)}-86`, from: 'BR-02', to: wh, status: 'in_transit', note: '', transferId: transfers[1].id, driver: 'សុខ ពិសិដ្ឋ',
            lines: [sent('SPG-078', 96), sent('SPG-026', 48), sent('SPG-006', 24)], requestedBy: 'MGR-04', requestedAt: at(3, 15, 0),
            decidedBy: 'MGR-09', decidedAt: at(3, 16, 0), pickedBy: 'STK-01', sentBy: 'STK-01', sentAt: transfers[1].sentAt },
        { id: `SR-${ymd(5)}-87`, from: 'BR-03', to: wh, status: 'in_transit', note: '', transferId: transfers[2].id, driver: 'ម៉ៅ រិទ្ធី',
            lines: [sent('SPG-038', 48), sent('SPG-024', 24)], requestedBy: 'MGR-05', requestedAt: at(5, 14, 0),
            decidedBy: 'MGR-09', decidedAt: at(5, 15, 30), pickedBy: 'STK-01', sentBy: 'STK-01', sentAt: transfers[2].sentAt }
    ];
    posWrite(STOCK_REQUESTS_KEY, (posRead(STOCK_REQUESTS_KEY, []) || []).concat(requests));

    // ការបញ្ជាទិញរបស់ឃ្លាំង៖ មកដល់ថ្ងៃនេះ · យឺត · ទទួលខ្លះ · ទទួលគ្រប់ (ប្រវត្តិ)
    const po = (id, sup, daysAgo, expectIn, lines, extra) => Object.assign({ id, supplierId: sup, expectedOn: isoDate(new Date(Date.now() + expectIn * 86400000)), note: '',
        lines: lines.map(([sku, qty, received]) => ({ sku, qty, received: received || 0 })), status: 'ordered', createdBy: 'MGR-09', createdAt: at(daysAgo, 10, 15), receipts: [] }, extra || {});
    const pos = [
        po(`PO-${ymd(1)}-81`, 'SUP-02', 1, 0, [['SPG-078', 1200], ['SPG-071', 240]]),
        po(`PO-${ymd(5)}-81`, 'SUP-07', 5, -2, [['2001', 20000]]),
        po(`PO-${ymd(3)}-81`, 'SUP-01', 3, 1, [['SPG-026', 480, 240], ['SPG-023', 240, 240]], { status: 'partial',
            receipts: [{ at: at(1, 14, 30), by: 'STK-01', invoice: 'KB-21904', lines: [{ sku: 'SPG-026', qty: 240, extra: 0 }, { sku: 'SPG-023', qty: 240, extra: 0 }] }] }),
        po(`PO-${ymd(7)}-81`, 'SUP-08', 7, -5, [['2003', 7800, 7800], ['2004', 2000, 2000]], { status: 'received',
            receipts: [{ at: at(5, 9, 45), by: 'STK-01', invoice: 'SK-0412', lines: [{ sku: '2003', qty: 7800, extra: 0 }, { sku: '2004', qty: 2000, extra: 0 }] }] })
    ];
    writeAt('pos_purchase_orders', wh, (readAt('pos_purchase_orders', wh) || []).concat(pos));
    pos.forEach(p => p.receipts.forEach((r, k) => addMoves(wh, r.lines.map((l, i) => ({ id: `SM-${p.id}-R${k}${i}`, type: 'stock_in', sku: l.sku, qty: l.qty, at: r.at, by: r.by,
        supplier: (SUPPLIER_SEED_NAMES[p.supplierId] || ''), invoice: r.invoice, date: r.at.slice(0, 10), costConfirmed: false, reason: 'ទទួលតាមការបញ្ជាទិញ', ref: p.id, note: '' })))));

    // ភោជនីយដ្ឋាន៖ ម្ហូប និងគ្រឿងផ្សំខូចថ្ងៃនេះ (ផ្ទាំងគ្រប់គ្រង · របាយការណ៍ខាតបង់)
    addMoves('BR-04', [
        { id: 'SM-DEMO-W1', type: 'adjust', sku: '2015', qty: -200, at: ago(95), by: 'KIT-02', reason: 'kitchen_waste', ref: '', note: 'ឆាឆេះ · ធ្វើថ្មី' },
        { id: 'SM-DEMO-W2', type: 'adjust', sku: '2002', qty: -1000, at: ago(170), by: 'MGR-07', reason: 'expired', ref: '', note: 'ផុតកំណត់ម្សិលមិញ' }
    ]);
    posWrite(DEMO_OPS_KEY, { at: isoLocal(new Date()) });
}
/* ការបញ្ជាទិញគំរូមានតម្លៃ (ទំព័រ «តម្លៃទិញ» និង «ការបញ្ជាទិញ» របស់ម្ចាស់មិនទទេ)
   ដាក់តម្លៃលើការបញ្ជាទិញឃ្លាំងដែលគ្មានតម្លៃ · បន្ថែមការបញ្ជាទិញម៉ាត FENNA និងគ្លីនិក (មានការឡើងថ្លៃមួយ) */
const DEMO_PO_KEY = 'pos_demo_po_v1';
function ensureDemoPurchasing() {
    if (!IS_DEMO_SHOP || localStorage.getItem(DEMO_PO_KEY)) return;
    const wh = warehouseBranchId();
    const PRICE = { 'SPG-078': 19.8, 'SPG-071': 19.8, 'SPG-026': 2.9, 'SPG-023': 13.8, '2001': 0.012, '2003': 0.004, '2004': 0.05, 'SPG-038': 51, 'SPG-070': 19.1 };
    const readAt = (key, b) => { try { return JSON.parse(localStorage.getItem(storeKey(key, b)) || 'null'); } catch (e) { return null; } };
    const writeAt = (key, b, v) => { try { localStorage.setItem(storeKey(key, b), JSON.stringify(v)); } catch (e) { /* ការផ្ទុកត្រូវបានបិទ */ } };
    if (wh) {
        const list = readAt('pos_purchase_orders', wh) || [];
        list.forEach(po => (po.lines || []).forEach(l => { if (l.price == null && PRICE[l.sku] != null) l.price = PRICE[l.sku]; }));
        writeAt('pos_purchase_orders', wh, list);
    }
    const at = (days, h) => { const d = new Date(); d.setDate(d.getDate() - days); d.setHours(h, 10, 0, 0); return isoLocal(d); };
    const ymd = days => isoDate(new Date(Date.now() - days * 86400000)).replace(/-/g, '').slice(2);
    const due = days => isoDate(new Date(Date.now() + days * 86400000));
    const mk = (id, sup, by, daysAgo, expectIn, lines, extra) => Object.assign({ id, supplierId: sup, expectedOn: due(expectIn), note: '', brandId: 'spg', paymentTerms: 'បង់ក្នុង 15 ថ្ងៃ',
        lines: lines.map(([sku, qty, price, received]) => ({ sku, qty, price, received: received || 0 })), status: 'ordered', createdBy: by, createdAt: at(daysAgo, 9), receipts: [] }, extra || {});
    const done = (lines, daysAgo, by, inv) => ({ status: 'received', receipts: [{ at: at(daysAgo, 14), by, invoice: inv, lines: lines.map(([sku, qty]) => ({ sku, qty, extra: 0 })) }] });
    const add = (b, pos) => { if (shopBranches().some(x => x.id === b)) writeAt('pos_purchase_orders', b, (readAt('pos_purchase_orders', b) || []).concat(pos)); };
    // ម៉ាត FENNA៖ លើកមុនទទួលគ្រប់ · លើកនេះថ្លៃឡើង (19.80 → 21.00) រង់ចាំដឹក
    add('BR-01', [
        mk(`PO-${ymd(20)}-11`, 'SUP-02', 'MGR-01', 20, -16, [['SPG-078', 120, 19.8, 120], ['SPG-071', 48, 19.8, 48]], done([['SPG-078', 120], ['SPG-071', 48]], 16, 'MGR-02', 'FN-50981')),
        mk(`PO-${ymd(2)}-11`, 'SUP-02', 'MGR-01', 2, 2, [['SPG-078', 96, 21], ['SPG-071', 48, 19.8]])
    ]);
    // គ្លីនិក SP Clinic៖ មួយទទួលគ្រប់ · មួយយឺត
    add('BR-07', [
        mk(`PO-${ymd(25)}-71`, 'SUP-06', 'MGR-08', 25, -20, [['SPG-038', 24, 51, 24], ['SPG-070', 48, 19.1, 48]], done([['SPG-038', 24], ['SPG-070', 48]], 20, 'MGR-08', 'SP-3310')),
        mk(`PO-${ymd(6)}-71`, 'SUP-06', 'MGR-08', 6, -1, [['SPG-038', 24, 52.5], ['SPG-070', 48, 19.1]])
    ]);
    localStorage.setItem(DEMO_PO_KEY, '1');
}

const SUPPLIER_SEED_NAMES = { 'SUP-01': 'រោងចក្រផលិត THURA និង VETRA', 'SUP-02': 'រោងចក្រផលិត FENNA', 'SUP-07': 'រោងកិនកាហ្វេ មណ្ឌលគិរី', 'SUP-08': 'ហាងលក់ដុំ តែ និងទឹកដោះគោ សុខា' };

function transferShort(t) {
    return transferReceived(t) ? t.lines.reduce((n, l) => n + Math.max(0, l.qty - (l.received || 0)), 0) : 0;
}

function transferOver(t) {
    return transferReceived(t) ? t.lines.reduce((n, l) => n + Math.max(0, (l.received || 0) - l.qty), 0) : 0;
}

/* មូលហេតុកែតម្រូវ — sign = ទិសដៅនៃចលនា · shrink = រាប់ជាការបាត់បង់ */
const STOCK_ADJUST_REASONS = {
    damaged: { label: 'ខូចខាត', sign: -1, shrink: true },
    expired: { label: 'ផុតកំណត់', sign: -1, shrink: true },
    lost: { label: 'បាត់', sign: -1, shrink: true },
    found: { label: 'រកឃើញវិញ', sign: 1, shrink: false },
    internal: { label: 'ប្រើក្នុងហាង', sign: -1, shrink: false },
    // ប្រព័ន្ធកត់ពេលសាខាផ្ញើបញ្ជាក់ការខ្វះពេលផ្ទេរ (មិនបង្ហាញក្នុងទម្រង់កែតម្រូវដោយដៃ)
    transit_loss: { label: 'បាត់ ឬខូចតាមផ្លូវ (ផ្ទេរ)', sign: -1, shrink: true, system: true }
};

const STOCK_STATUS = {
    out: { label: 'អស់', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
    low: { label: 'ជិតអស់', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
    ok: { label: 'គ្រប់គ្រាន់', cls: 'bg-transparent text-slate-400 border-transparent' }
};

/* ពេលចាប់ផ្តើមកត់ត្រាស្តុក — បង្កើតម្តងគត់ ការលក់មុនពេលនេះរួមក្នុងស្តុកបើករួចហើយ */
function stockOpeningAt() {
    let o = posRead(STOCK_KEYS.opening, null);
    if (!o) {
        o = { at: isoLocal(new Date()) };
        posWrite(STOCK_KEYS.opening, o);
    }
    return o.at;
}

function storedStockMoves() {
    return posRead(STOCK_KEYS.moves, []);
}

function saveStockMoves(list) {
    if (!list.length) return;
    posWrite(STOCK_KEYS.moves, storedStockMoves().concat(list));
}

function storedStockCounts() {
    return posRead(STOCK_KEYS.counts, []);
}

function saveStockCount(session) {
    if (!session) return;
    const list = storedStockCounts();
    list.unshift(session);
    posWrite(STOCK_KEYS.counts, list);
    countReviewCheck(session.id, session.lines || [], 'រាប់ស្តុក');
}
/* ច្បាប់តឹងរ៉ឹង៖ ខុសគ្នាពេលរាប់ ឬបិទស្តុកប្រចាំថ្ងៃ លើស $20 ឬមានមុខមិនបានរាប់ → ម្ចាស់ក្រុមហ៊ុនពិនិត្យ (review · needs_owner) */
function countReviewCheck(ref, lines, what) {
    const value = Math.round(lines.reduce((n, l) => n + Math.abs(Number(l.diff) || 0) * ((getProduct(l.sku) || {}).price || 0), 0) * 100) / 100;
    const skipped = lines.filter(l => l.notCounted).length;
    if (value <= approvalRules().countUSD + 1e-9 && !skipped) return null;
    return recordReview({ type: 'count_diff', ref, amount: value, reason: `${what} · ខុស ${fmtUSD(value)}${skipped ? ` · មិនបានរាប់ ${skipped} មុខ` : ''}`, flags: ['needs_owner'] });
}

function stockMove(fields) {
    return Object.assign({ id: newId('SM'), at: isoLocal(new Date()), by: currentActorId(), reason: '', ref: '', note: '' }, fields);
}

/* ចលនាលក់ពីវិក្កយបត្រ (ចំនួនអវិជ្ជមាន) */
function saleStockMoves(sale) {
    // deducted = ស្តុកចេញរួចពេលផ្ញើទៅផ្ទះបាយ ឬវេចខ្ចប់ការកម្មង់អនឡាញ · ការបង់ប្រាក់មិនកាត់ម្តងទៀត
    return sale.items.filter(l => !l.deducted).flatMap(l => expandLine(l.sku, l.qty).map(x => ({
        id: `SMS-${sale.id}-${l.sku}${x.via ? `-${x.sku}` : ''}`, type: 'sale', sku: x.sku, qty: -x.qty, at: sale.time, by: sale.cashierId,
        reason: '', ref: sale.id, saleId: sale.id, shiftId: sale.shiftId, register: sale.register, note: '', via: x.via
    })));
}

/* ចលនាស្តុកទាំងអស់ចាប់ពីស្តុកបើក — ថ្មីមុនគេ */
function liveStockMoves() {
    const from = stockOpeningAt();
    return liveSales().filter(s => s.time >= from).flatMap(saleStockMoves)
        .concat(storedStockMoves())
        .sort((a, b) => b.at.localeCompare(a.at));
}

/* ស្តុកបើក៖ សាខាទីមួយនៃអាជីវកម្ម = p.opening (កាតាឡុកអាជីវកម្ម) · សាខាគំរូផ្សេងតាមទំហំ · សាខាថ្មីគ្មាន */
function openingQty(p) {
    const first = businessBranches(ACTIVE_BUSINESS_ID)[0];
    if (ACTIVE_BRANCH_ID === 'BR-01' || (IS_DEMO_DATA && first && first.id === ACTIVE_BRANCH_ID)) return p.opening || 0;
    return IS_DEMO_DATA ? Math.round((p.opening || 0) * DEMO_SCALE) : 0;
}

/* ចំនួននៅក្នុងក្រុមហ៊ុនបច្ចុប្បន្ន { sku: qty } — អាចអវិជ្ជមាន ពេលលក់លើសស្តុកក្នុងប្រព័ន្ធ · សេវាមិនកាត់ស្តុកបង្ហាញ '—' */
function onHandLevels() {
    const lv = {};
    // ស្តុកបើកមានតែសាខាដំបូង · សាខាថ្មីទទួលស្តុកតាមការនាំចូល ឬការរាប់ស្តុក
    PRODUCTS.forEach(p => { lv[p.sku] = openingQty(p); });
    liveStockMoves().forEach(m => { lv[m.sku] = (lv[m.sku] || 0) + m.qty; });
    SERVICE_ITEMS.forEach(p => { if (isSellableService(p)) lv[p.sku] = '—'; });
    return applyRecipeLevels(lv);
}

function onHand(sku) {
    const v = onHandLevels()[sku];
    return typeof v === 'number' ? v : 0;
}

/* ចំនួនក្នុងស្តុកនៅនាទីមួយ (រួមចលនាត្រឹមនាទីនោះ) — ការរាប់ស្តុកប្រៀបធៀបមុខនីមួយៗនឹងពេលដែលវាត្រូវបានរាប់
   ដូច្នេះការលក់ពេលកំពុងរាប់ មិនត្រូវកាត់ពីរដង (ម្តងដោយការលក់ ម្តងទៀតដោយភាពខុសគ្នានៃការរាប់) */
function onHandLevelsAt(at) {
    const lv = {};
    PRODUCTS.forEach(p => { lv[p.sku] = openingQty(p); });
    liveStockMoves().forEach(m => { if (m.at <= at) lv[m.sku] = (lv[m.sku] || 0) + m.qty; });
    SERVICE_ITEMS.forEach(p => { if (isSellableService(p)) lv[p.sku] = '—'; });
    return applyRecipeLevels(lv);
}

/* out = គ្មានក្នុងប្រព័ន្ធ · low = ត្រឹម ឬក្រោមកម្រិតអប្បបរមា · សេវាមិនរាប់ស្តុក = ok ជានិច្ច */
function stockStatusOf(p, qty) {
    if (p && p.kind === 'service') return 'ok';
    if (qty <= 0) return 'out';
    return qty <= (p.minStock || 0) ? 'low' : 'ok';
}

/* សាខាដែលមិនទាន់កត់ត្រាស្តុកសោះ (សាខាថ្មី)៖ មិនបង្ហាញ «អស់» លើគ្រប់ទំនិញទេ ព្រោះជាការរំខាន មិនមែនការពិត
   នៅពេលទទួលស្តុក ឬរាប់ស្តុកលើកដំបូង ស្ថានភាពស្តុកដំណើរការធម្មតា */
function stockTracked() {
    return PRODUCTS.some(p => openingQty(p) > 0) || liveStockMoves().some(m => m.type !== 'sale');
}

function stockStatus(sku, levels) {
    const p = getProduct(sku);
    if (p && p.soldOut) return 'out';   // សាខាសម្គាល់ «អស់» ដោយដៃ
    if (!p || p.kind === 'service' || !stockTracked()) return 'ok';
    return stockStatusOf(p, (levels || onHandLevels())[sku] || 0);
}

function allowNegativeStock() {
    return posSettings().allowNegativeStock !== false;
}

/* ស្វែងរកការលក់សម្រាប់សំណើអនុម័ត (ទាំងសាខាបច្ចុប្បន្ន និងឆ្លងសាខាពីប្រអប់សំណើរួម) */
function findSaleForApproval(saleId, branchId) {
    if (!saleId) return null;
    const bid = branchId || ACTIVE_BRANCH_ID;
    if (bid === ACTIVE_BRANCH_ID) {
        return (typeof findAnySale === 'function' ? findAnySale(saleId) : null) || findLiveSale(saleId);
    }
    if (typeof mgrSalesForBranch === 'function') {
        const s = mgrSalesForBranch(bid).find(x => x.id === saleId);
        if (s) return s;
    }
    return (posReadAt(POS_KEYS.sales, [], bid) || []).find(x => x.id === saleId) || null;
}

/* ពិនិត្យថាវិក្កយបត្រនៅមានមុខម្ហូប ឬភេសជ្ជៈតាមរូបមន្តដែលមិនទាន់ប្រគល់វិញឬទេ */
function saleHasRecipe(sale) {
    if (!sale || !Array.isArray(sale.items)) return false;
    return sale.items.some(l => (Number(l.qty) || 0) - returnedQty(sale, l) > 0 && isRecipe(getProduct(l.sku)));
}

/* សួរអ្នកគ្រប់គ្រងពេលលុបចោលវិក្កយបត្រភោជនីយដ្ឋាន → true (ធ្វើរួចហើយ) · false (មិនទាន់ធ្វើ) · null (បោះបង់) */
function askVoidRecipeOutcome(sale, dark) {
    if (!saleHasRecipe(sale)) return Promise.resolve(false);
    const recipeLines = sale.items
        .map(l => ({ sku: l.sku, qty: (Number(l.qty) || 0) - returnedQty(sale, l) }))
        .filter(l => l.qty > 0 && isRecipe(getProduct(l.sku)));
    const names = recipeLines.map(l => `${(getProduct(l.sku) || {}).name || l.sku} × ${l.qty}`).join(' · ');
    return showOptionDialog({
        title: 'តើម្ហូប ឬភេសជ្ជៈបានធ្វើរួចហើយឬនៅ?',
        message: escapeText(names),
        dark,
        options: [
            {
                value: 'made',
                icon: 'fa-fire-burner',
                label: 'ធ្វើរួចហើយ · មិនបញ្ចូលគ្រឿងផ្សំចូលស្តុកវិញ',
                desc: 'ម្ហូប ឬភេសជ្ជៈបានធ្វើរួច (គ្រឿងផ្សំត្រូវបានប្រើប្រាស់)'
            },
            {
                value: 'unmade',
                icon: 'fa-rotate-left',
                label: 'មិនទាន់ធ្វើ · បញ្ចូលគ្រឿងផ្សំចូលស្តុកវិញ',
                desc: 'ផ្ទះបាយមិនទាន់ធ្វើ គ្រឿងផ្សំត្រឡប់ចូលស្តុក'
            }
        ]
    }).then(v => v === 'made' ? true : v === 'unmade' ? false : null);
}

/* ការលុបចោល → ស្តុកត្រឡប់ចូលទាំងអស់ (ដកចំនួនដែលបានប្រគល់វិញរួច · លើកលែងម្ហូបតាមរូបមន្តដែលធ្វើរួចហើយ)
   ការប្រគល់វិញ → ចូលស្តុកវិញ · បើអ្នកគ្រប់គ្រងសម្រេចថា «ខូច» កត់ត្រាការកែតម្រូវខូចខាតភ្លាម */
function buildApprovalStockMoves(req, sale, approverId, at) {
    if (!sale) return [];
    const base = { at, by: approverId, saleId: sale.id, shiftId: sale.shiftId, register: sale.register, ref: req.id };
    if (req.type === 'void') {
        return sale.items
            .map(l => ({ sku: l.sku, qty: (Number(l.qty) || 0) - returnedQty(sale, l) }))
            .filter(l => l.qty > 0 && !(req.recipeMade === true && isRecipe(getProduct(l.sku))))
            .flatMap(l => expandLine(l.sku, l.qty))
            .map(l => stockMove(Object.assign({}, base, { type: 'void', sku: l.sku, qty: l.qty, reason: req.reason, via: l.via })));
    }
    if (req.type === 'return') {
        const moves = [];
        // ភេសជ្ជៈដែលធ្វើរួច មិនអាចត្រឡប់ជាគ្រឿងផ្សំវិញទេ → គ្មានចលនាស្តុក · សេវាក៏គ្មានស្តុកដែរ
        (req.lines || []).filter(l => { const p = getProduct(l.sku); return !isRecipe(p) && !(p && p.kind === 'service'); }).forEach(l => {
            moves.push(stockMove(Object.assign({}, base, { type: 'return', sku: l.sku, qty: l.qty, reason: req.reason })));
            if (req.restock === false) {
                moves.push(stockMove(Object.assign({}, base, { type: 'adjust', sku: l.sku, qty: -l.qty, reason: 'damaged', note: 'ទំនិញប្រគល់វិញខូច' })));
            }
        });
        return moves;
    }
    return [];
}

function recordApprovalStock(req, sale, approverId, at) {
    saveStockMoves(buildApprovalStockMoves(req, sale, approverId, at));
}

/* សួរអ្នកគ្រប់គ្រងពេលអនុម័តការប្រគល់វិញ → true (ចូលស្តុកវិញ) · false (ខូច) · null (បោះបង់) */
function askReturnOutcome(lines, dark) {
    const names = lines.map(l => `${(getProduct(l.sku) || {}).name || l.sku} × ${l.qty}`).join(' · ');
    return showOptionDialog({
        title: 'ទំនិញដែលប្រគល់វិញទៅណា?',
        message: escapeText(names),
        dark,
        options: [
            { value: 'restock', icon: 'fa-box-open', label: 'ចូលស្តុកវិញ', desc: 'ទំនិញនៅល្អ អាចលក់បន្តបាន' },
            { value: 'damaged', icon: 'fa-heart-crack', label: 'ខូច មិនអាចលក់បាន', desc: 'កត់ត្រាជាការខូចខាត ក្នុងរបាយការណ៍ការបាត់បង់' }
        ]
    }).then(v => v === 'restock' ? true : v === 'damaged' ? false : null);
}

/* ===== វិក្កយបត្រក្រដាសកម្តៅ 80mm =====
   អានអ្នកគិតលុយ បញ្ជរ និងអត្រាប្តូរប្រាក់ពីការលក់ផ្ទាល់ (ផែនការកែលម្អ C7)
   ដូច្នេះការបោះពុម្ពឡើងវិញ ឬការមើលពីទំព័រអ្នកគ្រប់គ្រង បង្ហាញព័ត៌មានពិតនៃពេលលក់ */

function receiptHtml(sale, options) {
    const opts = options || {};
    const rate = sale.fxRate || fxRate();
    const t = saleTotals(sale.items, sale.discountPercent);
    const ch = saleChange(sale);
    const voided = isVoided(sale);

    const row = (label, value, strong) => `
        <div style="display:flex;justify-content:space-between;gap:8px;${strong ? 'font-weight:600;padding-top:4px;border-top:1px dashed #a2a2a2;' : ''}">
            <span>${label}</span><span>${value}</span>
        </div>`;

    const items = sale.items.map(l => {
        const p = getProduct(l.sku);
        const back = returnedQty(sale, l);
        const off = lineListPrice(l) - linePrice(l) > 0.005;
        return `
            <div style="margin-bottom:6px;">
                <div>${p.name}</div>
                <div style="display:flex;justify-content:space-between;gap:8px;color:#545454;">
                    <span>${+Number(l.qty).toFixed(2)} ${p.unit} × ${fmtUSD(linePrice(l))}${back ? ` · ប្រគល់វិញ ${back}` : ''}</span>
                    <span>${fmtUSD(lineTotal(l))}</span>
                </div>
                ${l.isGift || linePrice(l) === 0 ? `<div style="color:#047857;font-weight:600;">ថែមជូនដោយឥតគិតថ្លៃ (Free Gift)</div>` : off ? `<div style="color:#545454;">${l.codes && l.codes.length ? 'ស្លាកបញ្ចុះតម្លៃ' : 'បញ្ចុះតម្លៃ'} · តម្លៃដើម ${fmtUSD(lineListPrice(l))}</div>` : ''}
            </div>`;
    }).join('');

    const payLines = [
        sale.pay.usdCash > 0 ? row(PAY_LABEL.usdCash, fmtUSD(sale.pay.usdCash)) : '',
        sale.pay.khrCash > 0 ? row(PAY_LABEL.khrCash, fmtKHR(sale.pay.khrCash)) : '',
        sale.pay.khqr > 0 ? row(khqrLabel(sale.pay), fmtUSD(sale.pay.khqr)) : '',
        (ch.usd > 0.005 || ch.khr >= 1) ? row('ប្រាក់អាប់', fmtChange(ch)) : ''
    ].join('');

    const returns = (sale.returns || []).map(r =>
        row(`ប្រគល់វិញ ${fmtTime(r.at)}`, '− ' + fmtUSD(r.amount))).join('');

    const customer = sale.customerId ? getCreditCustomer(sale.customerId) : null;
    const taxInvoice = customer && customer.vattin;

    return `
        <div class="receipt-ticket" style="width:72mm;max-width:100%;margin:0 auto;font-family:'Kantumruy Pro',sans-serif;font-size:12px;line-height:1.5;color:#171717;position:relative;background:#ffffff;">
            <div style="text-align:center;padding-bottom:8px;border-bottom:1px dashed #a2a2a2;">
                <div style="font-size:15px;font-weight:700;">${MERCHANT.nameKh}</div>
                <div style="color:#545454;">${MERCHANT.branch}</div>
                <div style="color:#545454;">លេខអត្តសញ្ញាណកម្មអាករ ${MERCHANT.tin}</div>
                <div style="color:#545454;">ទូរស័ព្ទ ${MERCHANT.phone}</div>
                <div style="margin-top:6px;font-weight:600;">${taxInvoice ? 'វិក្កយបត្រអាករ' : 'វិក្កយបត្រ'}</div>
            </div>

            ${voided ? `<div style="margin:8px 0;padding:6px;border:2px solid #e11d48;color:#e11d48;text-align:center;font-weight:700;">បានលុបចោល · ${fmtTime(sale.voidedAt)}</div>` : ''}

            <div style="padding:8px 0;border-bottom:1px dashed #a2a2a2;">
                ${row('លេខវិក្កយបត្រ', sale.id)}
                ${row('កាលបរិច្ឆេទ', fmtDate(sale.time))}
                ${row('ម៉ោង', fmtTime(sale.time))}
                ${row('អ្នកគិតលុយ', personName(sale.cashierId))}
                ${row('ម៉ាស៊ីន', sale.register || MY_REGISTER)}
                ${sale.advisor ? row('អ្នកផ្តល់ប្រឹក្សា', escapeText(sale.advisor)) : ''}
                ${sale.advisor ? row('អ្នកផ្តល់ប្រឹក្សា', escapeText(sale.advisor)) : ''}
                ${customer ? row('អតិថិជន', customer.name) : ''}
                ${taxInvoice ? row('លេខអត្តសញ្ញាណកម្មអាករអតិថិជន', customer.vattin) : ''}
                ${taxInvoice ? `<div style="color:#545454;">${customer.address}</div>` : ''}
            </div>

            <div style="padding:8px 0;border-bottom:1px dashed #a2a2a2;">${items}</div>

            <div style="padding:8px 0;border-bottom:1px dashed #a2a2a2;">
                ${row('ចំនួនឯកតា', t.qty)}
                ${t.discount > 0.005 ? row('តម្លៃមុនបញ្ចុះ', fmtUSD(t.list)) : ''}
                ${t.lineDiscount > 0.005 ? row('បញ្ចុះតម្លៃទំនិញ', '− ' + fmtUSD(t.lineDiscount)) : ''}
                ${t.billDiscount > 0.005 ? row(`ការបញ្ចុះតម្លៃ ${t.discountPercent}%`, '− ' + fmtUSD(t.billDiscount)) : ''}
                ${row('តម្លៃមុនអាករ', fmtUSD(t.net))}
                ${row('អាករលើតម្លៃបន្ថែម 10%', fmtUSD(t.vat))}
                ${row('សរុបត្រូវបង់', fmtUSD(t.gross), true)}
                ${row('គិតជារៀល', fmtKHR(toKHR(t.gross, rate)))}
            </div>

            <div style="padding:8px 0;border-bottom:1px dashed #a2a2a2;">${payLines}${returns}</div>

            <div style="text-align:center;padding-top:10px;color:#545454;">
                <div>អត្រាប្តូរប្រាក់ 1 ដុល្លារ = ${rate.toLocaleString('en-US')} ៛</div>
                ${t.discount > 0.005 ? `<div style="margin-top:6px;font-weight:600;color:#171717;">អ្នកសន្សំបាន ${fmtUSD(t.discount)}</div>` : ''}
                <div style="margin-top:6px;font-size:11px;font-weight:700;color:#b91c1c;">រាល់ការទិញផលិតផលហើយមិនអាចប្តូរយកលុយបានទេ</div>
                <div style="margin-top:4px;font-weight:600;color:#171717;">សូមអរគុណ · ជួបគ្នាពេលក្រោយ</div>
                ${opts.reprint ? '<div style="margin-top:6px;font-weight:600;">-- បោះពុម្ពឡើងវិញ --</div>' : ''}
            </div>
        </div>`;
}

/* ===== បោះពុម្ពវិក្កយបត្រលើក្រដាសតូច (Small Paper / 80mm Thermal Receipt Printer) =====
   គណនាកម្ពស់ជាក់ស្តែង និងកំណត់ទំហំក្រដាស 80mm x [height]mm (Small Paper) ដោយមិនឱ្យធ្លាក់ចូលក្រដាស A4 ឡើយ */
function printThermalReceipt(sale, options) {
    if (!sale) return;
    const content = receiptHtml(sale, options);

    // 1. Sync ជាមួយ #printArea ក្នុងទំព័រ
    const printArea = document.getElementById('printArea');
    if (printArea) {
        printArea.innerHTML = content;
    }

    // 2. វាស់កម្ពស់ជាក់ស្តែងនៃវិក្កយបត្រ (Dynamic Receipt Height Measurement)
    const measurer = document.createElement('div');
    measurer.style.position = 'fixed';
    measurer.style.left = '-9999px';
    measurer.style.top = '0';
    measurer.style.width = '72mm';
    measurer.style.padding = '0';
    measurer.style.margin = '0';
    measurer.style.fontFamily = "'Kantumruy Pro', sans-serif";
    measurer.style.fontSize = '12px';
    measurer.style.lineHeight = '1.5';
    measurer.style.visibility = 'hidden';
    measurer.innerHTML = content;
    document.body.appendChild(measurer);
    const measuredPx = measurer.scrollHeight || measurer.offsetHeight || 440;
    document.body.removeChild(measurer);

    // 96px = 25.4mm -> 1px = 0.2645833mm; បន្ថែម 8mm សុវត្ថិភាពដើម្បីកុំឱ្យដាច់ទៅទំព័រទី 2
    const heightMm = Math.max(90, Math.ceil(measuredPx * 0.2645833) + 8);

    // 3. កំណត់ @page លើទំព័រមេ ប្រសិនបើ browser បោះពុម្ពលើ parent window
    let dynamicStyle = document.getElementById('dynamicThermalPageStyle');
    if (!dynamicStyle) {
        dynamicStyle = document.createElement('style');
        dynamicStyle.id = 'dynamicThermalPageStyle';
        document.head.appendChild(dynamicStyle);
    }
    dynamicStyle.innerHTML = `
        @page {
            size: 80mm ${heightMm}mm !important;
            margin: 0mm !important;
        }
        @media print {
            @page {
                size: 80mm ${heightMm}mm !important;
                margin: 0mm !important;
            }
        }
    `;

    // 4. បង្កើត iFrame ដែលមានទំហំពិតប្រាកដ និងមិន hide/zero dimension ដែលនាំឱ្យ Chrome បដិសេធ
    let frame = document.getElementById('thermalReceiptPrintFrame');
    if (frame) {
        frame.remove();
    }
    frame = document.createElement('iframe');
    frame.id = 'thermalReceiptPrintFrame';
    frame.style.position = 'fixed';
    frame.style.left = '-9999px';
    frame.style.top = '0';
    frame.style.width = '80mm';
    frame.style.height = `${heightMm}mm`;
    frame.style.border = '0';
    frame.style.opacity = '0.01';
    frame.style.pointerEvents = 'none';
    document.body.appendChild(frame);

    const frameDoc = frame.contentWindow.document;
    frameDoc.open();
    frameDoc.write(`<!DOCTYPE html>
<html lang="km">
<head>
    <meta charset="UTF-8">
    <title>វិក្កយបត្រ - ${sale.id}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        @page {
            size: 80mm ${heightMm}mm;
            margin: 0;
        }
        @media print {
            @page {
                size: 80mm ${heightMm}mm;
                margin: 0;
            }
            html, body {
                width: 80mm !important;
                height: ${heightMm}mm !important;
                margin: 0 !important;
                padding: 0 !important;
                background: #ffffff !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
            }
            .receipt-sheet {
                width: 76mm !important;
                margin: 0 auto !important;
                padding: 2mm 2mm 4mm 2mm !important;
            }
        }
        html, body {
            width: 80mm;
            margin: 0;
            padding: 0;
            background: #ffffff;
            font-family: 'Kantumruy Pro', sans-serif;
            color: #171717;
            -webkit-font-smoothing: antialiased;
        }
        .receipt-sheet {
            width: 76mm;
            margin: 0 auto;
            padding: 2mm 2mm 4mm 2mm;
            box-sizing: border-box;
        }
    </style>
</head>
<body>
    <div class="receipt-sheet">
        ${content}
    </div>
</body>
</html>`);
    frameDoc.close();

    setTimeout(() => {
        try {
            frame.contentWindow.focus();
            frame.contentWindow.print();
        } catch (e) {
            window.print();
        }
    }, 280);
}

/* ===== របាយការណ៍បិទវេន A4 =====
   ប្រើរួមដោយទំព័របិទវេនរបស់អ្នកគិតលុយ និងទំព័រមើលវេនរបស់អ្នកគ្រប់គ្រង
   ដូច្នេះតួនាទីទាំងពីរបោះពុម្ពឯកសារតែមួយ (ឯកសាររចនាលេខ 02 ផ្នែក 5.3)។
   opts.live = true → របាយការណ៍ពាក់កណ្តាលវេន (វេននៅបើក មិនរក្សាទុក) */

function zReportHtml(shift, s, opts) {
    const o = opts || {};
    const live = !!o.live;
    const rate = shift.fxRate || fxRate();
    const v = shift.status !== 'open' && shift.countedUSD != null
        ? varianceOf(shift.countedUSD, shift.countedKHR, s.expectedUSD, s.expectedKHR, rate)
        : null;

    const line = (label, value, strong) => `
        <div class="flex justify-between gap-4 py-1.5 ${strong ? 'border-t border-slate-300 mt-1 pt-2' : ''}">
            <span class="${strong ? 'sm-value' : 'sm-td'} text-slate-600">${label}</span>
            <span class="${strong ? 'sm-value' : 'sm-td'} text-slate-800 sm-figure text-right">${value}</span>
        </div>`;

    const cashRow = (label, usd, khr, opts2) => {
        const x = opts2 || {};
        return `<tr class="${x.rule ? 'border-t border-slate-300' : ''}">
            <td class="py-1.5 pr-3 ${x.strong ? 'sm-value text-slate-800' : 'sm-td text-slate-600'}">${label}</td>
            <td class="py-1.5 px-3 text-right sm-figure ${x.strong ? 'sm-value' : 'sm-td'} ${x.usdTone || 'text-slate-800'}">${usd}</td>
            <td class="py-1.5 pl-3 text-right sm-figure ${x.strong ? 'sm-value' : 'sm-td'} ${x.khrTone || 'text-slate-800'}">${khr}</td>
        </tr>`;
    };
    const neg = (n, fmt) => n > 0.004 ? '− ' + fmt(n) : fmt(0);
    const tone = n => Math.abs(n) <= 0.5 ? 'text-emerald-700' : n > 0 ? 'text-amber-700' : 'text-rose-700';

    const reviewer = shift.reviewedBy ? personName(shift.reviewedBy) : '';

    return `
        <div class="text-center pb-5 border-b-2 border-slate-800">
            <p class="sm-card-title text-slate-800 text-[18px]">${MERCHANT.nameKh}</p>
            <p class="sm-card-sub text-slate-500">${MERCHANT.branch}</p>
            <p class="sm-card-sub text-slate-500">លេខអត្តសញ្ញាណកម្មអាករ ${MERCHANT.tin}</p>
            <p class="sm-card-title text-slate-800 text-[20px] mt-4">${live ? 'របាយការណ៍ពាក់កណ្តាលវេន' : 'របាយការណ៍បិទវេន'}</p>
            ${live ? '<p class="sm-td-sub text-amber-700 mt-1">វេននៅបើក · តួលេខនៅប្រែប្រួល · មិនរក្សាទុកឡើយ</p>' : ''}
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-10 mt-5">
            <div>
                ${line('លេខវេន', shift.id)}
                ${line('ម៉ាស៊ីន', shift.register)}
                ${line('អ្នកគិតលុយ', personName(shift.cashierId))}
                ${line('គំរូវេន', `${shift.templateName} ${shift.start}–${shift.end}`)}
            </div>
            <div>
                ${line('កាលបរិច្ឆេទ', fmtDate(shift.openedAt))}
                ${line('បើកវេន', fmtTime(shift.openedAt))}
                ${line('បិទវេន', shift.closedAt ? fmtTime(shift.closedAt) : '—')}
                ${line('អត្រាប្តូរប្រាក់', `1 ដុល្លារ = ${rate.toLocaleString('en-US')} ៛`)}
            </div>
        </div>

        <div class="mt-6">
            <p class="sm-eyebrow text-slate-400 pb-2 border-b border-slate-200">ការលក់ក្នុងវេន</p>
            <div class="mt-2">
                ${line('ចំនួនវិក្កយបត្រ', `${s.count}`)}
                ${line('ចំនួនឯកតាលក់', `${s.qty}`)}
                ${line('តម្លៃមុនអាករ', fmtUSD(s.net))}
                ${line(`ការបញ្ចុះតម្លៃ · ${s.discountCount} វិក្កយបត្រ`, fmtUSD(s.discount))}
                ${line('អាករលើតម្លៃបន្ថែម 10%', fmtUSD(s.vat))}
                ${line('លក់បានសរុប', fmtUSD(s.gross), true)}
                ${line(`លុបចោល · ${s.voidCount} វិក្កយបត្រ`, fmtUSD(s.voidAmount))}
                ${line(`ប្រគល់ទំនិញវិញ · ${s.returnCount} ដង`, '− ' + fmtUSD(s.returnAmount))}
                ${line('លក់សុទ្ធក្រោយប្រគល់វិញ', fmtUSD(s.netSales), true)}
            </div>
        </div>

        <div class="mt-6">
            <p class="sm-eyebrow text-slate-400 pb-2 border-b border-slate-200">ទទួលតាមវិធីទូទាត់</p>
            <div class="mt-2">
                ${line('សាច់ប្រាក់ដុល្លារ', fmtUSD(s.usdCash))}
                ${line('សាច់ប្រាក់រៀល', fmtKHR(s.khrCash))}
                ${bankLines(s).map(b => line(`${b.label} · ${b.count} វិក្កយបត្រ`, fmtUSD(b.amount))).join('') || line('ស្កេនកូដបាគង · 0 វិក្កយបត្រ', fmtUSD(0))}
            </div>
        </div>

        <div class="mt-6" style="page-break-inside: avoid">
            <p class="sm-eyebrow text-slate-400 pb-2 border-b border-slate-200">ការផ្ទៀងផ្ទាត់សាច់ប្រាក់តាមថត</p>
            <table class="w-full mt-1">
                <thead>
                    <tr class="border-b border-slate-200">
                        <th class="py-2 pr-3 text-left sm-td-sub text-slate-400 font-medium"></th>
                        <th class="py-2 px-3 text-right sm-td-sub text-slate-400 font-medium">ថតដុល្លារ</th>
                        <th class="py-2 pl-3 text-right sm-td-sub text-slate-400 font-medium">ថតរៀល</th>
                    </tr>
                </thead>
                <tbody>
                    ${cashRow('ប្រាក់បាតថត', fmtUSD(s.floatUSD), fmtKHR(s.floatKHR))}
                    ${cashRow('បូក ទទួលជាសាច់ប្រាក់', fmtUSD(s.usdCash), fmtKHR(s.khrCash))}
                    ${cashRow('ដក ប្រាក់អាប់', neg(s.changeUSD, fmtUSD), neg(s.changeKHR, fmtKHR))}
                    ${s.refundUSD || s.refundKHR ? cashRow('ដក សងប្រាក់ប្រគល់ទំនិញ', neg(s.refundUSD, fmtUSD), neg(s.refundKHR, fmtKHR)) : ''}
                    ${s.dropUSD || s.dropKHR ? cashRow('ដក ផ្ទេរចូលទូដែក', neg(s.dropUSD, fmtUSD), neg(s.dropKHR, fmtKHR)) : ''}
                    ${s.payoutUSD || s.payoutKHR ? cashRow('ដក ប្រាក់ចំណាយ', neg(s.payoutUSD, fmtUSD), neg(s.payoutKHR, fmtKHR)) : ''}
                    ${s.payinUSD || s.payinKHR ? cashRow('បូក បញ្ចូលបន្ថែម', fmtUSD(s.payinUSD), fmtKHR(s.payinKHR)) : ''}
                    ${cashRow('ប្រព័ន្ធរំពឹងទុក', fmtUSD(s.expectedUSD), fmtKHR(s.expectedKHR), { strong: true, rule: true })}
                    ${v ? cashRow('រាប់បានជាក់ស្តែង', fmtUSD(shift.countedUSD), fmtKHR(shift.countedKHR), { strong: true }) : ''}
                    ${v ? cashRow('ភាពខុសគ្នា', fmtSigned(v.dUSD, fmtUSD), fmtSigned(v.dKHR, fmtKHR, 0.5),
                        { rule: true, strong: true, usdTone: tone(v.dUSD * 100), khrTone: tone(v.dKHR) }) : ''}
                </tbody>
            </table>
            ${v ? `<div class="mt-2 pt-2 border-t-2 border-slate-300 flex justify-between gap-4">
                <span class="sm-value text-slate-700">សរុបគិតជាដុល្លារ · ${DIRECTION_LABEL[v.direction]}</span>
                <span class="sm-value sm-figure ${v.level === 'exact' ? 'text-emerald-700' : v.level === 'small' ? 'text-amber-700' : 'text-rose-700'}">${fmtSigned(v.diff, fmtUSD)}</span>
            </div>` : ''}
            ${shift.firstCount ? `
            <div class="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200">
                <p class="sm-td-sub text-amber-800">ការរាប់លើកទី 1 (មុនរាប់ឡើងវិញ)</p>
                <p class="sm-td text-amber-900 mt-0.5 sm-figure">${fmtUSD(shift.firstCount.countedUSD)} · ${fmtKHR(shift.firstCount.countedKHR)}</p>
            </div>` : ''}
            ${shift.reason ? `
            <div class="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <p class="sm-td-sub text-slate-500">ការពន្យល់របស់អ្នកគិតលុយ</p>
                <p class="sm-td text-slate-700 mt-1">${escapeText(shift.reason)}</p>
            </div>` : ''}
            ${shift.reviewNote ? `
            <div class="mt-3 p-3 rounded-xl bg-blue-50 border border-blue-200">
                <p class="sm-td-sub text-blue-700">កំណត់ចំណាំរបស់អ្នកគ្រប់គ្រង</p>
                <p class="sm-td text-blue-900 mt-1">${escapeText(shift.reviewNote)}</p>
            </div>` : ''}
        </div>

        ${live ? '' : `
        <div class="grid grid-cols-2 gap-10 mt-10 pt-6 border-t border-slate-300 signature-block" style="page-break-inside: avoid">
            <div class="text-center">
                <div class="h-14 border-b border-slate-400 flex items-end justify-center pb-1">
                    ${shift.closedAt ? `<span class="sm-td-sub text-slate-500">បានបញ្ជាក់ដោយលេខសម្ងាត់ ${fmtDate(shift.closedAt)} ${fmtTime(shift.closedAt)}</span>` : ''}
                </div>
                <p class="sm-td text-slate-600 mt-2">អ្នកគិតលុយ</p>
                <p class="sm-td-sub text-slate-400">${personName(shift.cashierId)}</p>
            </div>
            <div class="text-center">
                <div class="h-14 border-b border-slate-400 flex items-end justify-center pb-1">
                    ${shift.reviewedAt ? `<span class="sm-td-sub text-slate-500">បានបញ្ជាក់ដោយលេខសម្ងាត់ ${fmtDate(shift.reviewedAt)} ${fmtTime(shift.reviewedAt)}</span>` : ''}
                </div>
                <p class="sm-td text-slate-600 mt-2">${ROLE_NAME.manager}</p>
                <p class="sm-td-sub text-slate-400">${reviewer || 'ហត្ថលេខា និងកាលបរិច្ឆេទ'}</p>
            </div>
        </div>`}

        <p class="sm-td-sub text-slate-400 text-center mt-6">
            បោះពុម្ព ${fmtDate(new Date())} ម៉ោង ${fmtTime(new Date())}
        </p>`;
}

/* ===== ការជូនដំណឹងសម្រាប់អ្នកគិតលុយ =====
   មិនបង្ហាញ «សាច់ប្រាក់រំពឹងទុកក្នុងថត» ឡើយ ព្រោះការរាប់បិទវេនត្រូវតែបិទភ្នែក (C1)។
   manager-data.js កំណត់អនុគមន៍នេះឡើងវិញសម្រាប់ទំព័រអ្នកគ្រប់គ្រង។ */

function portalNotifications() {
    const list = [];
    const sh = currentShift();

    if (!sh) {
        const last = lastShiftFor(MY_REGISTER);
        list.push({
            icon: 'mdi:lock-outline',
            tone: 'danger',
            title: last ? `វេន ${last.id} បានបិទរួចហើយ` : 'មិនទាន់មានវេនបើកទេ',
            note: 'សូមបើកវេនថ្មី ដោយរាប់ប្រាក់បាតថតជាមួយអ្នកគ្រប់គ្រង',
            href: `${document.body.dataset.roleRoot || '../..'}/cashier/shift/open-shift.html`
        });
        return list;
    }

    const now = new Date();
    const end = shiftEndDate(sh);
    const over = now - end;
    const opened = now - new Date(sh.openedAt);
    if (opened > 12 * 3600000) {
        list.push({ icon: 'mdi:alert-octagon-outline', tone: 'danger', title: 'វេនបើកលើស 12 ម៉ោង',
            note: 'លើសម៉ោងធ្វើការអតិបរមាតាមច្បាប់ · សូមបិទវេនឥឡូវនេះ' });
    } else if (over > 0) {
        list.push({ icon: 'mdi:clock-alert-outline', tone: 'warning', title: `ហួសម៉ោងវេន ${fmtDuration(over)}`,
            note: `${sh.templateName} ត្រូវបិទម៉ោង ${sh.end} · សូមបិទវេន` });
    } else if (-over <= 15 * 60000) {
        list.push({ icon: 'mdi:cash-lock-open', tone: 'warning', title: 'ដល់ពេលត្រៀមបិទវេនហើយ',
            note: `${sh.templateName} បិទម៉ោង ${sh.end} · នៅសល់ ${fmtDuration(-over)}` });
    }

    // លទ្ធផលសំណើដែលអ្នកគ្រប់គ្រងបានសម្រេច
    liveApprovals()
        .filter(a => a.shiftId === sh.id && a.status !== 'pending' && a.mode === 'remote')
        .sort((a, b) => (b.decidedAt || '').localeCompare(a.decidedAt || ''))
        .slice(0, 3)
        .forEach(a => list.push({
            icon: a.status === 'approved' ? 'mdi:check-decagram-outline' : 'mdi:close-octagon-outline',
            tone: a.status === 'approved' ? 'success' : 'danger',
            title: `${APPROVAL_TYPE[a.type].label} ${a.saleId} ${APPROVAL_STATUS[a.status].label}`,
            note: `ដោយ ${personName(a.decidedBy)}${a.decisionNote ? ' · ' + a.decisionNote : ''}`,
            time: fmtTime(a.decidedAt),
            href: `${document.body.dataset.roleRoot || '../..'}/cashier/receipts/receipts.html`
        }));

    const s = shiftSummary(sh);
    const st = posSettings();
    if (s.expectedUSD > st.drawerLimitUSD || s.expectedKHR > st.drawerLimitKHR) {
        list.push({ icon: 'mdi:safe', tone: 'warning', title: 'សាច់ប្រាក់ក្នុងថតលើសកំណត់',
            note: 'សូមផ្ទេរប្រាក់ខ្លះចូលទូដែក ហើយឱ្យអ្នកគ្រប់គ្រងទទួល' });
    }

    // អ្នកគិតលុយឃើញតែស្ថានភាព (អស់ · ជិតអស់) មិនឃើញចំនួនស្តុកឡើយ · រួមជាដំណឹងមួយក្នុងមួយស្ថានភាព
    const levels = onHandLevels();
    const byStatus = { out: [], low: [] };
    sellableProducts().forEach(p => { const st = stockStatus(p.sku, levels); if (byStatus[st]) byStatus[st].push(p.name); });
    const names = arr => arr.slice(0, 3).join(' · ') + (arr.length > 3 ? ` និង ${arr.length - 3} ទៀត` : '');
    if (byStatus.out.length) list.push({
        icon: 'mdi:package-variant-remove', tone: allowNegativeStock() ? 'warning' : 'danger',
        title: `ទំនិញ ${byStatus.out.length} មុខអស់ស្តុក`,
        note: `${names(byStatus.out)} · ${allowNegativeStock() ? 'នៅតែលក់បាន ប្រព័ន្ធជូនដំណឹងអ្នកគ្រប់គ្រងរួចហើយ' : 'មិនអាចលក់បានទេ'}`
    });
    if (byStatus.low.length) list.push({
        icon: 'mdi:package-variant', tone: 'warning',
        title: `ទំនិញ ${byStatus.low.length} មុខជិតអស់ស្តុក`,
        note: `${names(byStatus.low)} · សូមប្រាប់អ្នកគ្រប់គ្រង`
    });

    // ស្ថានភាពវេន — មិនមែនជាដំណឹងទេ បង្ហាញជាបន្ទាត់ខាងក្រោមផ្ទាំង
    list.push({
        kind: 'status',
        icon: 'mdi:clock-outline',
        title: `${sh.templateName} · ${sh.register} បើកបាន ${fmtDuration(opened)}`,
        note: `${s.count} វិក្កយបត្រ`
    });

    return list;
}

/* ផ្លាកលេខក្នុងម៉ឺនុយចំហៀងរបស់អ្នកគិតលុយ (ហៅដោយ portal.js) */
function totalPending() {
    return shiftSales().filter(s => !isVoided(s)).length;
}

/* ===== កូដ KHQR បាគង (គំរូសាកល្បង) =====
   ប្រព័ន្ធពិតបង្កើតកូដ KHQR តាមស្តង់ដារបាគង (ស្លាក 99 មានពេលបង្កើត និងពេលផុតកំណត់)
   ហើយពិនិត្យការទូទាត់តាម MD5 នៃកូដ (ស្រាវជ្រាវ §8)។ នៅទីនេះយើងគណនាសញ្ញាសម្គាល់សាមញ្ញ
   ដើម្បីរក្សាទុកជាមួយការទូទាត់ដែលរង់ចាំ — មិនមែន MD5 ពិតទេ។ */

/* ក្រដាសបង្កាន់ដៃ 80mm៖ «size: 80mm auto» មិនត្រឹមត្រូវ → Chrome ប្រើ A4/Letter ហើយសន្លឹកតូចនៅជ្រុង
   វាស់កម្ពស់ផ្នែកខ្ពស់បំផុត (section = មួយទំព័រ) រួចកំណត់ @page 80mm × កម្ពស់ពិត មុនបោះពុម្ព */
function fitSlipPage(doc, selector) {
    try {
        const parts = [...doc.querySelectorAll(selector || 'body > *')];
        const px = Math.max(doc.body.scrollHeight / Math.max(1, parts.length), ...parts.map(e => e.getBoundingClientRect().height));
        const mm = Math.ceil(px * 25.4 / 96) + 6;
        const st = doc.createElement('style');
        st.textContent = `@page { size: 80mm ${mm}mm; margin: 0; }`;
        doc.head.appendChild(st);
    } catch (e) { /* បោះពុម្ពតាមលំនាំដើម */ }
}

function buildKhqrPayload(receiptId, amount, createdAt, expiresAt, bank) {
    const tlv = (tag, value) => `${tag}${String(value.length).padStart(2, '0')}${value}`;
    const amt = Number(amount).toFixed(2);
    const account = payBankAccount(bank);
    const body = [
        tlv('00', '01'),
        tlv('01', '12'),                                        // 12 = កូដប្រើម្តង (មានទឹកប្រាក់)
        tlv('29', tlv('00', account)),                          // គណនីបាគង
        tlv('52', '5999'),                                      // ប្រភេទអាជីវកម្ម៖ លក់រាយទូទៅ
        tlv('53', '840'),                                       // USD
        tlv('54', amt),
        tlv('58', 'KH'),
        tlv('59', MERCHANT.name.slice(0, 25)),
        tlv('60', MERCHANT.city.slice(0, 15)),
        tlv('62', tlv('01', receiptId.slice(0, 25))),           // លេខវិក្កយបត្រ
        tlv('99', tlv('00', String(createdAt)) + tlv('01', String(expiresAt)))
    ].join('') + '6304';
    return body + crc16(body);
}

/* CRC16-CCITT (0x1021, ចាប់ផ្តើម 0xFFFF) តាមស្តង់ដារ EMV QR — ស្លាក 63 */
function crc16(text) {
    let crc = 0xFFFF;
    for (let i = 0; i < text.length; i++) {
        crc ^= text.charCodeAt(i) << 8;
        for (let j = 0; j < 8; j++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
}

function simpleHash(text) {
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < text.length; i++) {
        h1 = Math.imul(h1 ^ text.charCodeAt(i), 16777619) >>> 0;
        h2 = Math.imul(h2 + text.charCodeAt(i), 2246822519) >>> 0;
    }
    return (h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0')).repeat(2);
}

/* ===== ម៉ាស៊ីនបង្កើតទិន្នន័យគំរូ (ប្រើរួមដោយការលក់ក្នុងវេនបច្ចុប្បន្ន និងប្រវត្តិរបស់អ្នកគ្រប់គ្រង) =====
   ធ្វើត្រាប់តាមហាងលក់រាយតូចមួយនៅភ្នំពេញ៖ មនុស្សច្រើនពេលព្រឹក ថ្ងៃត្រង់ និងល្ងាច ស្ងាត់ពេលយប់ជ្រៅ
   កន្ត្រកភាគច្រើនមាន 1 ទៅ 2 មុខ ទំនិញលក់ដាច់ (ទឹក កាហ្វេ នំ) លក់ច្រើនជាងគ្រឿងអគ្គិសនីឆ្ងាយ។
   លេខចៃដន្យអាចបង្កើតឡើងវិញបាន ដូច្នេះទិន្នន័យដដែលរាល់ពេលបើក។ */

function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
}

function rngFor(key) {
    let a = hashStr(key.startsWith('fx|') ? key : key + DEMO_SALT);
    return () => {
        a |= 0; a = a + 0x6D2B79F5 | 0;
        let t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}

function pick(rng, list) {
    return list[Math.floor(rng() * list.length)];
}

function pickWeighted(rng, list, weightOf) {
    const total = list.reduce((n, x) => n + weightOf(x), 0);
    let r = rng() * total;
    for (const x of list) {
        r -= weightOf(x);
        if (r <= 0) return x;
    }
    return list[list.length - 1];
}

const HOUR_WEIGHT = [0.35, 0.2, 0.12, 0.08, 0.1, 0.35, 0.8, 1.3, 1.2, 0.9, 0.85, 1.2, 1.4, 1.0, 0.8, 0.85, 1.0, 1.4, 1.6, 1.5, 1.2, 0.9, 0.7, 0.5];
// ហាង SP Group លក់តិចដង តែទឹកប្រាក់ធំ (ឯកសារ CEO ថ្ងៃ 1 ធ្នូ 2026៖ 33 វិក្កយបត្រ · $1,885 ទូទាំងក្រុមហ៊ុន) · ភោជនីយដ្ឋានលក់ញឹកជាង
const SALES_PER_HOUR = ['mart', 'clinic'].includes(activeBusinessType()) ? 0.72 : 2.1;

/* ម៉ោងលក់ចន្លោះ fromMs–toMs តាមទម្រង់ម៉ោងមមាញឹក (dayFactor៖ ចុងសប្តាហ៍ ឬថ្ងៃស្ងាត់) */
function genSaleTimes(rng, fromMs, toMs, dayFactor) {
    const times = [];
    const first = new Date(fromMs);
    first.setMinutes(0, 0, 0);
    for (let h = first.getTime(); h < toMs; h += 3600000) {
        const exp = HOUR_WEIGHT[new Date(h).getHours()] * SALES_PER_HOUR * (DEMO_SCALE || 1) * (dayFactor || 1) * (0.7 + rng() * 0.6);
        const n = Math.floor(exp) + (rng() < (exp - Math.floor(exp)) ? 1 : 0);
        for (let k = 0; k < n; k++) {
            const t = h + rng() * 3600000;
            if (t > fromMs && t < toMs) times.push(t);
        }
    }
    return times.sort((a, b) => a - b);
}

function genBasket(rng) {
    const pool = PRODUCTS.filter(p => !p.ingredient && p.kind !== 'service');
    if (!pool.length) return [];
    const brBrand = (typeof spgBrandOfBranch === 'function' ? (spgBrandOfBranch(ACTIVE_BRANCH_ID) || {}).id : '') || '';
    const focusBrand = ['fenna', 'lumiglow', 'nutraglow', 'thura', 'vetra', 'h4_shop'].includes(brBrand) ? brBrand : '';
    const lines = [];
    const br = rng();
    const n = br < 0.45 ? 1 : br < 0.75 ? 2 : br < 0.9 ? 3 : br < 0.97 ? 4 : 5;
    for (let k = 0; k < n; k++) {
        const p = pickWeighted(rng, pool, x => {
            const baseW = PRODUCT_WEIGHT[x.sku] !== undefined ? PRODUCT_WEIGHT[x.sku] : 1;
            return focusBrand && x.brandId === focusBrand ? baseW * 6 : baseW;
        }); // ប្រវត្តិ៖ រួមទាំងទំនិញដែលផ្អាកលក់ពេលក្រោយ មិនរាប់គ្រឿងផ្សំ
        if (lines.some(l => l.sku === p.sku)) continue;
        const qr = rng();
        let qty = qr < 0.8 ? 1 : qr < 0.95 ? 2 : 3;
        if (p.category === 'thura' && rng() < 0.25) qty = 2 + Math.floor(rng() * 4); // ប្រេងកូឡា និងតែ ទិញម្តងច្រើន
        lines.push({ sku: p.sku, qty, price: p.basePrice });
    }
    return lines;
}

/* របៀបបង់ប្រាក់៖ ដុល្លារ ~42% · រៀល ~25% · KHQR ~26% · ចម្រុះ ~7% */
function genPay(rng, due, rate) {
    const r = rng();
    if (r < 0.42) {
        const opts = [Math.ceil(due), Math.ceil(due / 5) * 5, Math.ceil(due / 10) * 10];
        let usd = pick(rng, opts);
        if (usd < due) usd = Math.ceil(due);
        return { usdCash: usd, khrCash: 0, khqr: 0 };
    }
    if (r < 0.67) {
        const k = due * rate;
        return { usdCash: 0, khrCash: pick(rng, [Math.ceil(k / 1000) * 1000, Math.ceil(k / 5000) * 5000, Math.ceil(k / 10000) * 10000]), khqr: 0 };
    }
    if (r < 0.93) {
        // ធនាគារ៖ ABA ~65% · ACLEDA ~35% (មិនប្រើ rng ដើម្បីកុំឱ្យប្រវត្តិផ្សេងទៀតប្រែប្រួល)
        const bank = hashStr(`${due.toFixed(2)}|${r}`) % 100 < 65 ? 'aba' : 'acleda';
        return { usdCash: 0, khrCash: 0, khqr: Math.round(due * 100) / 100, bank };
    }
    const usd = Math.floor(due);
    return { usdCash: usd, khrCash: Math.ceil((due - usd) * rate / 1000) * 1000 || 1000, khqr: 0 };
}

/* ===== ទិន្នន័យគំរូសម្រាប់ការបង្ហាញ =====
   ពេលបើកលើកដំបូង បង្កើតវេនដែលកំពុងបើកសម្រាប់អ្នកនៅបញ្ជរ POS-01 តាមកាលវិភាគ (ឬអ្នកដំបូងក្នុងវេន)
   រួមទាំងការលក់តាមម៉ោងមមាញឹកចាប់ពីបើកវេនដល់ឥឡូវ។ បើមុនម៉ោងវេនដំបូង ឬគ្មាននរណាក្នុងវេន
   គ្មានវេនបើកទេ ហើយផ្ទាំងគិតលុយនាំទៅទំព័របើកវេន។ */

/* អ្នកគ្រប់គ្រងសាខាសម្រាប់ទិន្នន័យគំរូ (អ្នកបើកប្រាក់បាតថត ទទួលស្តុក រាប់ស្តុក) */
function demoManagerId() {
    return (MANAGERS[0] || ADMINS[0] || { id: 'MGR-01' }).id;
}

function ensurePosSeed() {
    ensureDemoTransfers();
    ensureDemoMarkdowns();
    ensureDemoOps();
    ensureDemoPurchasing();
    if (!IS_DEMO_DATA || posRead(POS_KEYS.seed, null)) return;
    const now = new Date();
    const tpl = templateAt(now) || lastStartedTemplate(now);
    const crew = tpl ? rosterFor(templateDateFor(tpl, now), tpl.code) : [];
    const seats = tpl ? rosterSeats(templateDateFor(tpl, now), tpl.code) : [];
    const lead = seats.find(a => a.register === 'POS-01') || seats[0];
    if (tpl && lead) {
        const dateStr = templateDateFor(tpl, now);
        const rng = rngFor(`live|${dateStr}|${tpl.code}`);
        const openedAt = new Date(dateAt(dateStr, tpl.start).getTime() - (2 + Math.floor(rng() * 8)) * 60000);
        const rate = Number(posSettings().fxRate) || POS_SETTINGS_DEFAULTS.fxRate;
        const shift = {
            id: `SHIFT-${dateStr.replace(/-/g, '')}-${lead.register.replace('-', '')}-${tpl.code}`,
            date: dateStr,
            register: lead.register,
            cashierId: lead.cashierId,
            templateCode: tpl.code,
            templateName: tpl.name,
            start: tpl.start,
            end: tpl.end,
            openedAt: isoLocal(openedAt),
            fxRate: rate,
            floatUSD: 200,
            floatKHR: 400000,
            floatIssuedUSD: 200,
            floatIssuedKHR: 400000,
            floatApprovedBy: demoManagerId(),
            status: 'open'
        };
        // ការលក់ឈប់ត្រឹមម៉ោងបិទវេន ទោះហួសម៉ោងក៏ដោយ
        const endMs = Math.min(now.getTime() - 3 * 60000, shiftEndDate(shift).getTime());
        const dow = now.getDay();
        const times = genSaleTimes(rng, openedAt.getTime() + 4 * 60000, endMs, dow === 6 ? 1.15 : dow === 0 ? 1.1 : 1);
        if (!times.length && endMs > openedAt.getTime() + 2 * 60000) {
            times.push(Math.min(endMs - 30000, openedAt.getTime() + (3 + Math.floor(rng() * 10)) * 60000));
        }
        const prefix = receiptPrefix(lead.register, now);
        const sales = times.map((t, i) => {
            const items = genBasket(rng).map(l => priceLine(l, new Date(t), null, l.price));
            const due = saleTotals(items, 0).gross;
            const pay = genPay(rng, due, rate);
            const sale = {
                id: prefix + String(i + 1).padStart(4, '0'),
                time: isoLocal(new Date(t)),
                shiftId: shift.id,
                cashierId: lead.cashierId,
                register: lead.register,
                fxRate: rate,
                items,
                pay,
                discountPercent: 0,
                customerId: '',
                status: 'completed'
            };
            sale.change = splitChange(paidTotal(pay, rate) - due, rate, defaultChangeMode(pay));
            return sale;
        });
        posWrite(POS_KEYS.shifts, [shift]);
        posWrite(POS_KEYS.sales, sales);
        posWrite(POS_KEYS.movements, [{
            id: 'MV-SEED-FLOAT', type: 'float', register: lead.register, shiftId: shift.id,
            usd: 200, khr: 400000, reason: '', ref: '', createdBy: demoManagerId(), createdAt: shift.openedAt,
            status: 'confirmed', confirmedBy: lead.cashierId, confirmedAt: shift.openedAt
        }]);
    }
    posWrite(POS_KEYS.seed, { at: isoLocal(now) });
}

/* ប្រើដោយប៊ូតុង «កំណត់ទិន្នន័យគំរូឡើងវិញ» នៅទំព័រដើម */
function resetDemoData() {
    try {
        Object.keys(localStorage).filter(k => k.startsWith('pos_')).forEach(k => localStorage.removeItem(k));
        Object.keys(sessionStorage).filter(k => k.startsWith('pos_')).forEach(k => sessionStorage.removeItem(k));
    } catch (e) {
        // មិនអាចសម្អាត
    }
}

/* ===== ការចូលប្រើ =====
   ទំព័រដើម (index.html) ជាទំព័រចូលប្រើ៖ ជ្រើសរើសអ្នកប្រើ ហើយវាយលេខសម្ងាត់។
   អ្នកគ្រប់គ្រងអាចប្តូរទៅផ្ទាំងគិតលុយ ហើយលក់លើបញ្ជរផ្ទាល់ខ្លួន (POS-03)
   ព្រោះអ្នកគ្រប់គ្រងមិនអាចអនុម័តការលក់របស់ខ្លួនឯងបានទេ (ច្បាប់ M-RULE 3)។ */

const SESSION_KEY = 'pos_session';

/* វគ្គចូលប្រើ { userId, shopId, via: 'password'|'pin', deviceId, at } · ផុតពេលគណនីផ្អាក ឬលែងជាសមាជិកហាង */
function posSession() {
    const s = posRead(SESSION_KEY, null);
    if (!s || !s.userId) return null;
    // គណនីផ្អាក ឬលែងជាបុគ្គលិកហាង → ចេញពីប្រព័ន្ធនៅទំព័របន្ទាប់
    if (!isMemberOf(s.userId, s.shopId || 'SHOP-01')) return null;
    // ច្បាប់ចូលប្រើដដែលគ្រប់ទំព័រ៖ បញ្ជរត្រូវបានដកចេញ ឬប្តូរហាង → អ្នកគិតលុយត្រូវចូលម្តងទៀត
    const p = personById(s.userId);
    // តួនាទីមិនស្គាល់៖ រក្សាវគ្គ ដើម្បីឱ្យ guardPage ចាកចេញ ហើយបង្ហាញសារ (មិនបញ្ជូនទៅទំព័រចូលដោយស្ងាត់)
    const why = loginBlockReason(p, thisDevice());
    return (why && why !== 'role') || tillBusyFor(p, thisDevice()) ? null : s;
}

/* សាខានៃវគ្គចូលប្រើ និងវិសាលភាពមើល (viewScope)៖
   · ម្ចាស់ក្រុមហ៊ុន៖ ចូលម្តងណាក៏ចូល «ទិដ្ឋភាពរួម · ទាំងអស់» ជានិច្ច (មិនស្តារសាខាចុងក្រោយពេលចូលប្រើ)
   · អ្នកគ្រប់គ្រងតំបន់ (សាខាច្រើន)៖ ចូល «សាខារបស់ខ្ញុំទាំងអស់» ជានិច្ច (ត្រឹមសាខារបស់ខ្លួន)
   · អ្នកគ្រប់គ្រងសាខា អ្នកគិតលុយ ឃ្លាំង ផ្ទះបាយ៖ ដូចមុន (សាខារបស់ខ្លួន)
   · branchId ក្នុងវគ្គជានិច្ចជាសាខាពិត (មិនដែលជា "ALL") */
function posLogin(userId, shopId, via, branchId) {
    const dev = thisDevice();
    const shop = shopId || 'SHOP-01';
    const p = personById(userId) || {};
    const lastBranch = (posRead('pos_last_branch', {}) || {})[`${userId}|${shop}`];
    const scope = branchesOf(p);
    const ok = b => b && String(b).toUpperCase() !== 'ALL' && (!scope.length || scope.includes(b));
    const devBranch = dev && dev.shopId === shop && via === 'pin' ? dev.branchId || 'BR-01' : '';
    const overviewMulti = isMultiBranchOverviewUser(userId) && scope.length > 1;
    // ម្ចាស់ក្រុមហ៊ុន និងអ្នកគ្រប់គ្រងតំបន់៖ មិនស្តារសាខាចុងក្រោយពេលចូលប្រើទេ (ចាប់ផ្តើមពី All ជានិច្ច)
    const branch = overviewMulti
        ? ([branchId, devBranch].find(ok) || scope[0] || 'BR-01')
        : ([branchId, devBranch, lastBranch].find(ok) || scope[0] || 'BR-01');
    const vs = overviewMulti && !branchId
        ? { level: 'all' }
        : { level: 'branch', branchId: branch };
    posWrite(SESSION_KEY, { userId, shopId: shop, branchId: branch, viewScope: vs, via: via || 'password', deviceId: dev ? dev.id : null, at: isoLocal(new Date()) });
    returnScopeClear();
    const last = posRead('pos_last_shop', {});
    last[userId] = shop;
    posWrite('pos_last_shop', last);
    if (!overviewMulti || branchId) {
        const lb = posRead('pos_last_branch', {}) || {};
        lb[`${userId}|${shop}`] = branch;
        posWrite('pos_last_branch', lb);
    }
}

/* ម្ចាស់ក្រុមហ៊ុនប្តូរសាខា (រក្សាវិសាលភាពជា branch នៃសាខានោះ) */
function posSwitchBranch(branchId) {
    const s = posRead(SESSION_KEY, null);
    if (!s || !branchId || String(branchId).toUpperCase() === 'ALL') return;
    if (!branchesOf(personById(s.userId)).includes(branchId)) return;
    s.branchId = branchId;
    s.viewScope = { level: 'branch', branchId };
    posWrite(SESSION_KEY, s);
    recordRecentBranch(branchId, s.userId, s.shopId);
    const lb = posRead('pos_last_branch', {}) || {};
    lb[`${s.userId}|${s.shopId}`] = branchId;
    posWrite('pos_last_branch', lb);
}

/* ===== វិសាលភាពមើល (viewScope) · អត្តសញ្ញាណប្រភេទអាជីវកម្ម · សាខាថ្មីៗ · ការងារត្រូវពិនិត្យឆ្លងសាខា ===== */
const BIZ_IDENTITY = {
    all: { label: 'ទាំងអស់', short: 'ទាំងអស់', icon: 'mdi:domain', fa: 'fa-building', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', strip: 'bg-emerald-700', dot: 'bg-emerald-500', pill: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    mart: { label: 'ម៉ាត', short: 'ម៉ាត', icon: 'mdi:cart-outline', fa: 'fa-cart-shopping', bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-200', strip: 'bg-sky-600', dot: 'bg-sky-500', pill: 'bg-sky-50 text-sky-700 border-sky-200' },
    clinic: { label: 'គ្លីនិក', short: 'គ្លីនិក', icon: 'mdi:hospital-box-outline', fa: 'fa-hospital', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', strip: 'bg-emerald-600', dot: 'bg-emerald-500', pill: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    restaurant: { label: 'ភោជនីយដ្ឋាន', short: 'ភោជនីយដ្ឋាន', icon: 'mdi:bowl-mix-outline', fa: 'fa-bowl-food', bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', strip: 'bg-orange-600', dot: 'bg-orange-500', pill: 'bg-orange-50 text-orange-700 border-orange-200' },
    warehouse: { label: 'ឃ្លាំងកណ្តាល', short: 'ឃ្លាំងកណ្តាល', icon: 'mdi:package-variant-closed', fa: 'fa-box-open', bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-300', strip: 'bg-slate-600', dot: 'bg-slate-500', pill: 'bg-slate-100 text-slate-700 border-slate-300' },
    online: { label: 'អនឡាញ', short: 'អនឡាញ', icon: 'mdi:send-outline', fa: 'fa-paper-plane', bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200', strip: 'bg-violet-600', dot: 'bg-violet-500', pill: 'bg-violet-50 text-violet-700 border-violet-200' }
};
function bizIdentityOf(typeOrBranchId) {
    if (!typeOrBranchId) return BIZ_IDENTITY.all;
    if (BIZ_IDENTITY[typeOrBranchId]) return BIZ_IDENTITY[typeOrBranchId];
    const bz = businessById(typeOrBranchId);
    if (bz) return BIZ_IDENTITY[bz.type] || BIZ_IDENTITY.mart;
    return BIZ_IDENTITY[branchTypeOf(typeOrBranchId)] || BIZ_IDENTITY.mart;
}
function bizShortName(biz) {
    if (!biz) return '';
    return (BIZ_IDENTITY[biz.type] && BIZ_IDENTITY[biz.type].short) || biz.name;
}
function branchShortName(branchId) {
    const raw = branchName(branchId);
    return raw.replace(/^ម៉ាត\s+/, '');
}

function viewScope(personId) {
    const id = personId || sessionUserId();
    const p = personById(id);
    if (!p) return { level: 'branch', branchId: ACTIVE_BRANCH_ID };
    const mine = branchesOf(p);
    if (mine.length <= 1 || !isMultiBranchOverviewUser(id)) {
        return { level: 'branch', branchId: mine.includes(ACTIVE_BRANCH_ID) ? ACTIVE_BRANCH_ID : (mine[0] || ACTIVE_BRANCH_ID) };
    }
    const sess = lsGet(SESSION_KEY, null);
    const raw = sess && sess.userId === id ? sess.viewScope : null;
    if (!raw || !raw.level) return { level: 'all' };
    if (raw.level === 'all') return { level: 'all' };
    if (raw.level === 'business') {
        const brs = businessBranches(raw.businessId).filter(b => mine.includes(b.id));
        if (!brs.length) return { level: 'all' };
        if (brs.length === 1 && (businessById(raw.businessId) || {}).type === 'warehouse') {
            return { level: 'branch', branchId: brs[0].id };
        }
        return { level: 'business', businessId: raw.businessId };
    }
    if (raw.level === 'custom') {
        const ids = (raw.branchIds || []).filter(b => mine.includes(b));
        return ids.length ? { level: 'custom', branchIds: ids } : { level: 'all' };
    }
    if (raw.level === 'branch') {
        const bid = mine.includes(raw.branchId) ? raw.branchId : (mine.includes(ACTIVE_BRANCH_ID) ? ACTIVE_BRANCH_ID : mine[0]);
        return { level: 'branch', branchId: bid };
    }
    return { level: 'all' };
}

/* បញ្ជីលេខសម្គាល់សាខាក្នុងវិសាលភាពបច្ចុប្បន្ន (កំណត់ត្រឹម branchesOf(me) ជានិច្ច · គ្មាន "ALL") */
function scopeBranchIds(scopeArg, personId) {
    const id = personId || sessionUserId();
    const p = personById(id);
    const existing = new Set(shopBranches().map(b => b.id));
    const mine = (p ? branchesOf(p) : [ACTIVE_BRANCH_ID]).filter(b => existing.has(b));
    if (!mine.length) return existing.has(ACTIVE_BRANCH_ID) ? [ACTIVE_BRANCH_ID] : [];
    const sc = scopeArg || viewScope(id);
    if (sc.level === 'all') return mine.slice();
    if (sc.level === 'business') {
        const ids = businessBranches(sc.businessId).map(b => b.id).filter(b => mine.includes(b));
        return ids.length ? ids : mine.slice();
    }
    if (sc.level === 'custom') {
        const ids = (sc.branchIds || []).filter(b => mine.includes(b));
        return ids.length ? ids : mine.slice();
    }
    const bid = sc.branchId && mine.includes(sc.branchId) ? sc.branchId : mine[0];
    return bid ? [bid] : [];
}

function scopeBusinesses(scopeArg, personId) {
    const ids = new Set(scopeBranchIds(scopeArg, personId));
    return shopBusinesses().filter(z => businessBranches(z.id).some(b => ids.has(b.id)));
}

function isAllScope(sc) { return (sc || viewScope()).level === 'all'; }
function isBusinessScope(sc) { return (sc || viewScope()).level === 'business'; }
function isBranchScope(sc) { return (sc || viewScope()).level === 'branch'; }

function allScopeTitle(personId) {
    const id = personId || sessionUserId();
    return isAreaManagerId(id) ? 'សាខារបស់ខ្ញុំទាំងអស់' : 'ទាំងអស់';
}

function scopeChipLabel(sc, personId) {
    const s = sc || viewScope(personId);
    if (s.level === 'all') return allScopeTitle(personId);
    if (s.level === 'business') {
        const bz = businessById(s.businessId);
        const cnt = scopeBranchIds(s, personId).length;
        const unit = bz && bz.type === 'warehouse' ? 'ឃ្លាំង' : 'សាខា';
        return `${bizShortName(bz)} · ${cnt} ${unit}`;
    }
    if (s.level === 'custom') return (s.branchIds || []).length === 1 ? branchShortName(s.branchIds[0]) : `ជ្រើសរើស · ${(s.branchIds || []).length} ទីតាំង`;
    return branchShortName(s.branchId);
}

function scopeNavSuffix(sc, personId) {
    const s = sc || viewScope(personId);
    if (s.level === 'all') return allScopeTitle(personId);
    if (s.level === 'business') return bizShortName(businessById(s.businessId));
    if (s.level === 'custom') return (s.branchIds || []).length === 1 ? branchShortName(s.branchIds[0]) : `${(s.branchIds || []).length} សាខា`;
    return branchShortName(s.branchId);
}

function scopeMetaSubtitle(sc, personId) {
    const id = personId || sessionUserId();
    const s = sc || viewScope(id);
    const brs = scopeBranchIds(s, id).map(b => branchById(b)).filter(Boolean);
    const bizs = scopeBusinesses(s, id);
    if (s.level === 'all') {
        return bizs.length > 1 ? `${bizs.length} អាជីវកម្ម · ${brs.length} ទីតាំង` : siteCountText(brs);
    }
    if (s.level === 'business') {
        const bz = businessById(s.businessId);
        return `${bz ? bz.name : ''} · ${siteCountText(brs)}`;
    }
    if (s.level === 'branch' || (s.level === 'custom' && brs.length === 1)) {
        const bz = businessOf(s.level === 'branch' ? s.branchId : brs[0].id);
        return bz ? bz.name : '';
    }
    return siteCountText(brs);
}

function recentBranches(personId, shopId) {
    const id = personId || sessionUserId();
    const shop = shopId || ACTIVE_SHOP_ID;
    const mine = new Set(branchesOf(personById(id)));
    const all = lsGet('pos_recent_branches', {}) || {};
    return (all[`${id}|${shop}`] || []).filter(b => mine.has(b) && branchById(b)).slice(0, 3);
}
function recordRecentBranch(branchId, personId, shopId) {
    const id = personId || sessionUserId();
    const shop = shopId || ACTIVE_SHOP_ID;
    if (!id || !branchId || String(branchId).toUpperCase() === 'ALL') return;
    const all = lsGet('pos_recent_branches', {}) || {};
    const key = `${id}|${shop}`;
    all[key] = [branchId].concat((all[key] || []).filter(x => x !== branchId)).slice(0, 3);
    lsSet('pos_recent_branches', all);
}

function returnScopeGet() { return sessRead('pos_return_scope', null); }
function returnScopeSet(sc) { if (sc) sessWrite('pos_return_scope', sc); }
function returnScopeClear() { sessRemove('pos_return_scope'); }

/* ===== សំណើអនុម័ត និងការងារត្រូវយកចិត្តទុកដាក់ឆ្លងសាខា (ប្រើ posReadAt មិនដែលប្រើ ALL) ===== */
function pendingApprovalsAt(branchId) {
    return (posReadAt(POS_KEYS.approvals, [], branchId) || [])
        .filter(a => a.status === 'pending')
        .map(a => Object.assign({ branchId }, a));
}

function pendingApprovalsInScope(branchIds) {
    const ids = branchIds || scopeBranchIds();
    return ids.flatMap(bid => pendingApprovalsAt(bid))
        .sort((a, b) => (a.raisedAt || '').localeCompare(b.raisedAt || ''));
}

/* សម្រេចលើសំណើអនុម័តនៅសាខាណាមួយ (អនុម័ត/បដិសេធដោយផ្ទាល់ពីទិដ្ឋភាពរួម ឬបញ្ជីឆ្លងសាខា)
   រក្សាច្បាប់តឹងរ៉ឹងទាំងអស់៖ PIN (pinProofFresh) · មិនអនុម័តខ្លួនឯង · សិទ្ធិតាមសាខា (canFor) · ដែនកំណត់ · សវនកម្ម */
function decideApprovalAt(branchId, reqId, approve, approverId, note, extra) {
    if (!branchId || String(branchId).toUpperCase() === 'ALL') return null;
    if (!branchesOf(personById(approverId)).includes(branchId)) return null;
    if (branchId === ACTIVE_BRANCH_ID && typeof decideApproval === 'function') {
        return decideApproval(reqId, approve, approverId, note, extra);
    }
    const list = posReadAt(POS_KEYS.approvals, [], branchId) || [];
    const idx = list.findIndex(a => a.id === reqId);
    if (idx < 0) return null;
    const req = Object.assign({ branchId }, list[idx]);
    if (req.status !== 'pending') return null;
    if (!pinProofFresh(approverId)) return null;
    if (!approve && !String(note || '').trim()) return null;
    if (approve ? approverMayDecide(approverId, req) : [req.cashierId, req.requestedBy].includes(approverId)) return null;
    const at = isoLocal(new Date());
    const rec = Object.assign({}, req, extra || {}, { status: approve ? 'approved' : 'rejected', decidedBy: approverId, decidedAt: at, decisionNote: note || '' });
    if (approve && isOwnerId(approverId) && req.cashierId !== approverId) rec.flags = (rec.flags || []).concat(['owner_approved']);
    list[idx] = rec;
    posWriteAt(POS_KEYS.approvals, list, branchId);
    approvalAudit(rec, approve ? 'អនុម័ត' : 'បដិសេធ', approverId);
    // អនុវត្តលទ្ធផលលើការលក់ ឬចលនាស្តុក/សាច់ប្រាក់ នៅសាខានោះផ្ទាល់
    if (approve) {
        if (rec.type === 'payout' && rec.movement) {
            const mvs = posReadAt(POS_KEYS.movements, [], branchId) || [];
            mvs.push(Object.assign({}, rec.movement, { approvedBy: approverId, approvedAt: at }));
            posWriteAt(POS_KEYS.movements, mvs, branchId);
        } else if (rec.type === 'stock_adjust' && (rec.lines || []).length) {
            const moves = (rec.lines || []).map(l => ({ id: newId('SM'), type: 'adjust', sku: l.sku, qty: l.qty, at, by: rec.cashierId, approvedBy: approverId, reason: l.reason, ref: rec.id, note: l.note || '' }));
            appendStockMovesAt(branchId, moves);
        } else if (rec.saleId) {
            const sale = findSaleForApproval(rec.saleId, branchId);
            if (sale) appendStockMovesAt(branchId, buildApprovalStockMoves(rec, sale, approverId, at));
            const sales = posReadAt(POS_KEYS.sales, [], branchId) || [];
            const si = sales.findIndex(s => s.id === rec.saleId);
            const voidPatch = Object.assign(
                { status: 'voided', voidedBy: approverId, voidedAt: at, voidReason: rec.reason },
                typeof rec.recipeMade === 'boolean' ? { recipeMade: rec.recipeMade } : {}
            );
            const patch = rec.type === 'void'
                ? voidPatch
                : rec.type === 'return'
                    ? { returns: ((si >= 0 ? sales[si].returns : (sale && sale.returns)) || []).concat([{ id: rec.id, lines: rec.lines || [], amount: rec.amount, method: rec.method || 'usdCash', amountKHR: rec.amountKHR || 0, reason: rec.reason, approvedBy: approverId, at, restock: rec.restock !== false }]) }
                    : null;
            if (patch) {
                if (si >= 0) { sales[si] = Object.assign({}, sales[si], patch); posWriteAt(POS_KEYS.sales, sales, branchId); }
                else {
                    const ov = posReadAt('pos_overlay', { sales: {}, shifts: {}, movements: {} }, branchId) || { sales: {}, shifts: {}, movements: {} };
                    ov.sales = ov.sales || {};
                    ov.sales[rec.saleId] = Object.assign({}, ov.sales[rec.saleId] || {}, patch);
                    posWriteAt('pos_overlay', ov, branchId);
                }
            }
        }
    }
    const evs = posReadAt(POS_KEYS.events, [], branchId) || [];
    evs.push({ id: newId('EV'), type: approve ? 'request_approved' : 'request_rejected', at, shiftId: req.shiftId || '', register: req.register || '', actorId: approverId, cashierId: req.cashierId || '', approverId, saleId: req.saleId || '', sku: '', amount: req.amount || 0, reason: note || req.reason || '', note: (APPROVAL_TYPE[req.type] || {}).label || req.type });
    posWriteAt(POS_KEYS.events, evs.slice(-3000), branchId);
    return rec;
}

/* អនុម័ត/បដិសេធសំណើស្តុកពីឃ្លាំង (ដោយផ្ទាល់ពីទិដ្ឋភាពរួម · ត្រូវការ stock.request.approve + PIN) */
function decideStockRequestInline(reqId, approve, approverId, note) {
    const r0 = stockRequestById(reqId);
    if (!r0 || r0.status !== 'requested') return { error: 'បានសម្រេចរួចហើយ' };
    if (!canFor(approverId, 'stock.request.approve', { branchId: r0.to })) return { error: 'គ្មានសិទ្ធិអនុម័តសំណើស្តុក' };
    if (!pinProofFresh(approverId)) return { error: 'ត្រូវការបញ្ជាក់លេខសម្ងាត់ PIN' };
    if (!approve && !String(note || '').trim()) return { error: 'សូមបញ្ចូលមូលហេតុបដិសេធ' };
    const r = patchStockRequest(reqId, x => {
        x.lines.forEach(l => {
            l.approvedQty = approve ? l.qty : 0;
            l.decision = approve ? 'approve' : 'reject';
        });
        x.status = approve ? 'approved' : 'rejected';
        Object.assign(x, { decidedBy: approverId, decidedAt: isoLocal(new Date()), decisionNote: note || '' });
    });
    approvalAudit({ id: r0.id, type: 'stock_request', ref: `${r0.id} · ${branchName(r0.from)}`, amount: 0, reason: note || '', branchId: r0.from }, approve ? 'អនុម័តសំណើស្តុក' : 'បដិសេធសំណើស្តុក', approverId);
    return r;
}

/* បញ្ជាក់ការទទួលស្គាល់ទំនិញមិនបានរាប់ (បិទស្តុកប្រចាំថ្ងៃ ឬរាប់ស្តុក) · កត់សវនកម្ម និងមិនសម្រេចម្តងទៀត */
function ackNotCounted(branchId, docId, storeName, approve, approverId, note) {
    if (!branchId || String(branchId).toUpperCase() === 'ALL') return { error: 'សាខាមិនត្រឹមត្រូវ' };
    if (!pinProofFresh(approverId)) return { error: 'ត្រូវការបញ្ជាក់លេខសម្ងាត់ PIN' };
    if (!approve && !String(note || '').trim()) return { error: 'សូមបញ្ចូលមូលហេតុ' };
    const key = storeName === 'count' ? STOCK_KEYS.counts : 'pos_ops_closes';
    const list = posReadAt(key, [], branchId) || [];
    const doc = list.find(x => x.id === docId);
    if (!doc || doc.notCountedAck) return { error: 'បានសម្រេចរួចហើយ' };
    // ច្បាប់ដូចក្នុងប្រអប់សំណើ (ត្រូវអនុវត្តនៅទីនេះផងដែរ មិនមែនតែលាក់ប៊ូតុង)៖ មិនសម្រេចលើការរាប់របស់ខ្លួនឯង · ត្រូវមានសិទ្ធិរាប់ស្តុកនៅសាខានោះ
    const ownerOk = isOwnerId(approverId);
    if (!ownerOk && doc.by === approverId) return { error: 'លោកអ្នកមិនអាចសម្រេចលើការរាប់របស់ខ្លួនឯងបានទេ' };
    if (!ownerOk && !canFor(approverId, 'stock.count', { branchId })) return { error: 'គ្មានសិទ្ធិសម្រេចលើការរាប់ស្តុកនៅសាខានេះ' };
    doc.notCountedAck = { status: approve ? 'approved' : 'rejected', by: approverId, at: isoLocal(new Date()), note: note || '' };
    posWriteAt(key, list, branchId);
    const skipped = (doc.lines || []).filter(l => l.notCounted).length;
    approvalAudit({ id: doc.id, type: 'not_counted', ref: `${branchShortName(branchId)} · មិនបានរាប់ ${skipped} មុខ`, amount: 0, reason: note || '', branchId }, approve ? 'អនុម័តបិទស្តុកមិនបានរាប់' : 'តម្រូវឱ្យរាប់ឡើងវិញ', approverId);
    return doc;
}

/* ទម្រង់រយៈពេលរង់ចាំ (ឧ. «រង់ចាំ 25 នាទី» · «រង់ចាំ 2 ម៉ោង» · «រង់ចាំ 3 ថ្ងៃ») */
function fmtWaitingSince(iso) {
    if (!iso) return 'រង់ចាំ';
    const ms = Math.max(0, Date.now() - new Date(iso).getTime());
    const mins = Math.floor(ms / 60000);
    if (mins < 60) return `រង់ចាំ ${Math.max(1, mins)} នាទី`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `រង់ចាំ ${hrs} ម៉ោង`;
    const days = Math.floor(hrs / 24);
    return `រង់ចាំ ${days} ថ្ងៃ`;
}

/* ប្រភេទធំទាំង 6 នៃប្រអប់សំណើរួម («ត្រូវអនុម័ត») */
const INBOX_CATEGORIES = [
    { id: 'all', label: 'ទាំងអស់' },
    { id: 'sale', label: 'ការលក់' },
    { id: 'cash', label: 'សាច់ប្រាក់' },
    { id: 'stock', label: 'ស្តុក' },
    { id: 'purchase', label: 'ការទិញ' },
    { id: 'price', label: 'តម្លៃ' },
    { id: 'wholesale', label: 'លក់ដុំ' },
    { id: 'payroll', label: 'ប្រាក់ខែ' }
];
const INBOX_REVIEW_FILTERS = [
    { id: 'todo', status: 'pending', label: 'ត្រូវពិនិត្យ' },
    { id: 'asked', status: 'asked', label: 'បានសួរមូលហេតុ' },
    { id: 'done', status: 'reviewed', label: 'បានពិនិត្យ' },
    { id: 'auto', status: 'auto', label: 'ទទួលដោយស្វ័យប្រវត្តិ' },
    { id: 'owner', status: 'none', label: 'ម្ចាស់ក្រុមហ៊ុនធ្វើ' },
    { id: 'expired', status: 'expired', label: 'ផុតកំណត់' }
];

function approvalCategoryOf(type) {
    if (['discount', 'void', 'return', 'dish_cancel', 'zero_stock', 'line_after_print'].includes(type)) return 'sale';
    if (['payout', 'float_diff', 'cod_diff'].includes(type)) return 'cash';
    if (['stock_adjust', 'count_diff', 'transfer_variance', 'stock_request', 'not_counted'].includes(type)) return 'stock';
    if (['po', 'bill', 'po_diff', 'supplier_pay'].includes(type)) return 'purchase';
    if (['markdown', 'price_change'].includes(type)) return 'price';
    if (['credit_limit', 'invoice_cancel', 'payment_void'].includes(type)) return 'wholesale';
    if (type === 'payroll') return 'payroll';
    return 'sale';
}

/* អ្នកប្រើនេះមើលផ្ទាំង «ត្រូវពិនិត្យ» បានទេ (ម្ចាស់ក្រុមហ៊ុន + អ្នកគ្រប់គ្រងតំបន់ · អ្នកគ្រប់គ្រងសាខា លាក់ជានិច្ច) */
function canSeeReviewTab(personId) {
    const me = personId || sessionUserId();
    if (!me) return false;
    return isOwnerId(me) || isAreaManagerId(me) || canFor(me, 'shift.review');
}

/* សាខាដែលប្រអប់សំណើត្រូវបង្ហាញសម្រាប់អ្នកប្រើបច្ចុប្បន្ន */
function inboxScopeBranches(personId) {
    const me = personId || sessionUserId();
    if (!me) return [ACTIVE_BRANCH_ID];
    if (isMultiBranchOverviewUser(me)) return scopeBranchIds(null, me);
    return [ACTIVE_BRANCH_ID];
}

/* សំណើបើកប្រាក់ខែ (ហិរញ្ញវត្ថុស្នើ → ម្ចាស់ក្រុមហ៊ុនអនុម័តក្នុង «សំណើ និងការពិនិត្យ»)
   { id, periodKey, periodLabel, items: [{ staffId, staffName, role, baseSalaryUSD, grossUSD, deductionsUSD, netUSD, method }], totalUSD, note,
     requestedBy, requestedAt, status: pending|approved|rejected|cancelled, decidedBy, decidedAt, decisionNote }
   ការបង្កើត/សម្រេច៖ createPayrollRequest / decidePayrollRequest ក្នុង admin-data.js
   ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេពិនិត្យ payroll.request / payroll.pay ហើយបើកប្រាក់ក្នុងប្រតិបត្តិការតែមួយជាមួយការអនុម័ត */
const PAYROLL_REQUESTS_KEY = 'pos_payroll_requests';
function payrollRequests() { return posRead(PAYROLL_REQUESTS_KEY, []) || []; }
/* រង់ចាំ = មិនទាន់សម្រេច ហើយនៅមានបុគ្គលិកម្នាក់មិនទាន់បានបើក (ម្ចាស់ក្រុមហ៊ុនបើកផ្ទាល់រួចអស់ → លែងរង់ចាំ) */
function pendingPayrollRequests() {
    const paid = typeof getPayrollDisbursements === 'function' ? getPayrollDisbursements() : [];
    return payrollRequests().filter(r => (r.status === 'pending' || r.status === 'hold')
        && (r.items || []).some(i => !paid.some(d => d.staffId === i.staffId && d.periodKey === r.periodKey)));
}
/* សំណើរង់ចាំដែលគ្របដណ្ដប់បុគ្គលិកម្នាក់ក្នុងអំឡុងនោះ (បង្ហាញ «រង់ចាំម្ចាស់អនុម័ត» ហើយការពារស្នើស្ទួន) */
function pendingPayrollRequestFor(staffId, periodKey) {
    return pendingPayrollRequests().find(r => r.periodKey === periodKey && (r.items || []).some(i => i.staffId === staffId)) || null;
}

/* ===== ការឈប់សម្រាករបស់បុគ្គលិក (ទម្រង់ Monthly Staff Roster របស់ SP Group) =====
   បញ្ជីតែមួយទូទាំងក្រុមហ៊ុន៖ { id, staffId, code, from, to, note, by, at } · from/to = YYYY-MM-DD (រាប់ទាំងពីរថ្ងៃ)
   កូដដូចតារាងវេនរបស់អតិថិជន · paid = គិតប្រាក់ខែពេញ · days = ចំនួនថ្ងៃក្នុងមួយថ្ងៃប្រតិទិន (R = កន្លះថ្ងៃ)
   បៀវត្សរ៍៖ ច្បាប់គ្មានប្រាក់ខែ (UL) កាត់ = ថ្ងៃ × ប្រាក់ខែគោល ÷ 26 · ថ្ងៃមានច្បាប់មិនរាប់ជាអវត្តមាន
   ប្រព័ន្ធពិត៖ តារាង staff_leave · ម្ចាស់ក្រុមហ៊ុនកំណត់ប្រភេទណាបានប្រាក់ខែ និងចំនួនថ្ងៃច្បាប់ប្រចាំឆ្នាំ */
const STAFF_LEAVE_KEY = 'pos_staff_leave';
const LEAVE_TYPES = [
    { code: 'AL', label: 'ច្បាប់ប្រចាំឆ្នាំ', en: 'Annual leave', paid: true, days: 1, icon: 'fa-umbrella-beach' },
    { code: 'R', label: 'ច្បាប់ប្រចាំឆ្នាំ កន្លះថ្ងៃ', en: 'Half annual leave', paid: true, days: 0.5, icon: 'fa-circle-half-stroke' },
    { code: 'SL', label: 'ច្បាប់ឈឺ', en: 'Sick leave', paid: true, days: 1, icon: 'fa-notes-medical' },
    { code: 'ML', label: 'ច្បាប់សម្រាលកូន (50%)', en: 'Maternity leave (50%)', paid: true, payRate: 0.5, noLunch: true, days: 1, icon: 'fa-baby' },
    { code: 'PL', label: 'ច្បាប់ឪពុក (ប្រពន្ធសម្រាលកូន)', en: 'Paternity leave', paid: true, days: 1, icon: 'fa-baby-carriage' },
    { code: 'CL', label: 'ច្បាប់កិច្ចការគ្រួសារ', en: 'Compassionate leave', paid: true, days: 1, icon: 'fa-hand-holding-heart' },
    { code: 'V', label: 'វិស្សមកាល', en: 'Vacation', paid: true, days: 1, icon: 'fa-plane' },
    { code: 'H', label: 'ថ្ងៃបុណ្យ', en: 'Holiday', paid: true, days: 1, icon: 'fa-calendar-day' },
    { code: 'UL', label: 'ច្បាប់គ្មានប្រាក់ខែ', en: 'Unpaid leave', paid: false, days: 1, icon: 'fa-user-clock' }
];
function leaveType(code) { return LEAVE_TYPES.find(t => t.code === code) || LEAVE_TYPES[0]; }
const ANNUAL_LEAVE_QUOTA = 18;
const MONTHLY_ATTENDANCE_KEY = 'pos_monthly_attendance';

const LEAVE_STAGES = {
    requested: { label: '1. ស្នើសុំ', next: 'manager_ok', nextAction: 'ប្រធានផ្នែកឯកភាព', tone: 'amber' },
    manager_ok: { label: '2. ប្រធានផ្នែកឯកភាព', next: 'hr_ok', nextAction: 'រដ្ឋបាល/HR ផ្ទៀងផ្ទាត់', tone: 'amber' },
    hr_ok: { label: '3. រដ្ឋបាល/HR ពិនិត្យរួច', next: 'approved', nextAction: 'CEO អនុម័តចុងក្រោយ', tone: 'amber' },
    approved: { label: '4. CEO អនុម័តរួច', next: '', nextAction: '', tone: 'emerald' },
    rejected: { label: 'បដិសេធ', next: '', nextAction: '', tone: 'rose' }
};

const ROSTER_DAY_CODES = [
    { code: 'W', label: 'ធ្វើការពេញថ្ងៃ', en: 'Working', work: 1, cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
    { code: 'OFF', label: 'ថ្ងៃឈប់ប្រចាំសប្តាហ៍', en: 'Day Off', work: 0, cls: 'bg-slate-100 text-slate-500 border-slate-200' },
    { code: 'OT', label: 'ធ្វើការថែមម៉ោង/ថ្ងៃឈប់', en: 'Overtime', work: 1, ot: 1, cls: 'bg-blue-50 text-blue-800 border-blue-200 font-bold' },
    { code: 'AL', label: 'ច្បាប់ប្រចាំឆ្នាំ', en: 'Annual Leave', work: 0, cls: 'bg-sky-50 text-sky-800 border-sky-200 font-semibold' },
    { code: 'R', label: 'ច្បាប់កន្លះថ្ងៃ', en: 'Half Day', work: 0.5, cls: 'bg-sky-50 text-sky-700 border-sky-200 font-semibold' },
    { code: 'SL', label: 'ច្បាប់ឈឺ', en: 'Sick Leave', work: 0, cls: 'bg-amber-50 text-amber-800 border-amber-200 font-semibold' },
    { code: 'ML', label: 'ច្បាប់សម្រាលកូន (50%)', en: 'Maternity 50%', work: 0, cls: 'bg-pink-50 text-pink-800 border-pink-200 font-semibold' },
    { code: 'PL', label: 'ច្បាប់ឪពុក', en: 'Paternity', work: 0, cls: 'bg-indigo-50 text-indigo-800 border-indigo-200 font-semibold' },
    { code: 'CL', label: 'ច្បាប់កិច្ចការគ្រួសារ', en: 'Compassionate', work: 0, cls: 'bg-purple-50 text-purple-800 border-purple-200 font-semibold' },
    { code: 'UL', label: 'ច្បាប់គ្មានប្រាក់ខែ', en: 'Unpaid Leave', work: 0, cls: 'bg-rose-50 text-rose-800 border-rose-200 font-bold' },
    { code: 'V', label: 'វិស្សមកាល', en: 'Vacation', work: 0, cls: 'bg-teal-50 text-teal-800 border-teal-200 font-semibold' },
    { code: 'H', label: 'ថ្ងៃបុណ្យជាតិ', en: 'Public Holiday', work: 0, cls: 'bg-amber-100/80 text-amber-900 border-amber-300 font-semibold' }
];
function rosterCodeMeta(code) { return ROSTER_DAY_CODES.find(c => c.code === code) || ROSTER_DAY_CODES[0]; }

function staffLeaveSeed() {
    if (ACTIVE_SHOP_ID !== 'SHOP-01') return [];
    const now = new Date();
    const maxD = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const d = n => isoDate(new Date(now.getFullYear(), now.getMonth(), Math.min(n, maxD)));
    const at = isoLocal(new Date(now.getFullYear(), now.getMonth(), 1, 9, 0));
    const mk = (i, staffId, code, from, to, note, extra) => Object.assign({
        id: `LV-${String(i).padStart(3, '0')}`, staffId, code, from, to, note,
        handoverPersonId: '', halfPeriod: '', stage: 'approved', status: 'approved',
        managerBy: 'MGR-01', hrBy: 'FIN-01', ceoBy: 'ADM-01',
        by: 'MGR-01', at, seeded: true, seedVer: 2
    }, extra || {});
    return [
        mk(1, 'MGR-02', 'AL', d(4), d(5), 'ទៅលេងស្រុកកំណើត', { handoverPersonId: 'MGR-01' }),
        mk(2, 'SLS-01', 'UL', d(8), d(8), 'កិច្ចការផ្ទាល់ខ្លួនបន្ទាន់', { handoverPersonId: 'MGR-01' }),
        mk(3, 'FIN-01', 'R', d(10), d(10), 'ទៅធនាគារពេលព្រឹក', { halfPeriod: 'morning', handoverPersonId: 'PUR-01' }),
        mk(4, 'PUR-01', 'SL', d(2), d(3), 'គ្រុនក្តៅ · មានលិខិតបញ្ជាក់ពេទ្យ', { handoverPersonId: 'STK-01' }),
        mk(5, 'CAS-04', 'ML', d(12), d(17), 'ច្បាប់សម្រាលកូន (ទទួលប្រាក់ខែ 50% · គ្មានថ្លៃបាយ)', { handoverPersonId: 'CAS-01' }),
        mk(6, 'CAS-02', 'AL', d(22), d(23), 'ចូលរួមពិធីមង្គលការបងប្អូន', { handoverPersonId: 'CAS-03', stage: 'hr_ok', status: 'pending', ceoBy: '' })
    ];
}

function staffLeaves(staffId) {
    let list = posRead(STAFF_LEAVE_KEY, null);
    if (!list || (list.length && list.every(x => x.seeded && !x.seedVer))) {
        list = staffLeaveSeed();
        posWrite(STAFF_LEAVE_KEY, list);
    }
    return staffId ? list.filter(l => l.staffId === staffId) : list;
}

function annualLeaveBalance(staffId, year) {
    const yr = String(year || new Date().getFullYear());
    let used = 0;
    staffLeaves(staffId).forEach(l => {
        if (l.status === 'rejected' || !['AL', 'R'].includes(l.code)) return;
        const step = l.code === 'R' || l.halfPeriod ? 0.5 : 1;
        for (let x = new Date(l.from + 'T12:00'); isoDate(x) <= l.to; x.setDate(x.getDate() + 1)) {
            if (isoDate(x).startsWith(yr)) used += step;
        }
    });
    return { quota: ANNUAL_LEAVE_QUOTA, used, remaining: Math.max(0, ANNUAL_LEAVE_QUOTA - used) };
}

function addStaffLeave(entry) {
    const list = staffLeaves();
    const me = sessionUserId();
    const isCeo = isOwnerId(me);
    const defaultStage = entry.stage || (isCeo ? 'approved' : 'manager_ok');
    const rec = Object.assign({
        id: newId('LV'),
        note: '',
        handoverPersonId: '',
        halfPeriod: '',
        stage: defaultStage,
        status: defaultStage === 'approved' ? 'approved' : 'pending',
        managerBy: defaultStage !== 'requested' ? me : '',
        hrBy: defaultStage === 'approved' ? me : '',
        ceoBy: defaultStage === 'approved' ? me : '',
        by: me,
        at: isoLocal(new Date()),
        seedVer: 2
    }, entry);
    posWrite(STAFF_LEAVE_KEY, list.concat(rec));
    return rec;
}

function removeStaffLeave(id) {
    posWrite(STAFF_LEAVE_KEY, staffLeaves().filter(l => l.id !== id));
}

function advanceStaffLeaveStage(id, approve, note) {
    const list = staffLeaves();
    const rec = list.find(l => l.id === id);
    if (!rec || rec.status === 'rejected' || rec.stage === 'approved') return { error: 'បានសម្រេចរួចហើយ' };
    const me = sessionUserId();
    if (!approve) {
        Object.assign(rec, { stage: 'rejected', status: 'rejected', rejectedBy: me, rejectNote: note || '', decidedAt: isoLocal(new Date()) });
        posWrite(STAFF_LEAVE_KEY, list);
        return rec;
    }
    if (isOwnerId(me)) {
        Object.assign(rec, { stage: 'approved', status: 'approved', managerBy: rec.managerBy || me, hrBy: rec.hrBy || me, ceoBy: me, approvalNote: note || '', decidedAt: isoLocal(new Date()) });
    } else if (rec.stage === 'requested') {
        Object.assign(rec, { stage: 'manager_ok', managerBy: me, approvalNote: note || '' });
    } else if (rec.stage === 'manager_ok') {
        Object.assign(rec, { stage: 'hr_ok', hrBy: me, approvalNote: note || '' });
    } else {
        return { error: 'ត្រូវការអគ្គនាយក (CEO) អនុម័តជំហានចុងក្រោយ' };
    }
    posWrite(STAFF_LEAVE_KEY, list);
    return rec;
}

function monthlyAttendanceOverrides() { return posRead(MONTHLY_ATTENDANCE_KEY, {}) || {}; }
function setMonthlyDayCode(staffId, dateStr, code) {
    const map = monthlyAttendanceOverrides();
    const k = `${staffId}|${dateStr}`;
    if (!code) delete map[k];
    else map[k] = code;
    posWrite(MONTHLY_ATTENDANCE_KEY, map);
}
function monthlyDayCodeFor(staffId, dateStr) {
    // 1. ច្បាប់ឈប់សម្រាកដែលមិនត្រូវបានបដិសេធ
    const lv = staffLeaves(staffId).find(l => l.status !== 'rejected' && l.from <= dateStr && l.to >= dateStr);
    if (lv) return lv.code;
    // 2. ការកំណត់ផ្ទាល់លើតារាង 1–31
    const ov = monthlyAttendanceOverrides()[`${staffId}|${dateStr}`];
    if (ov) return ov;
    // 3. តាមថ្ងៃឈប់សម្រាកប្រចាំសប្តាហ៍របស់បុគ្គលិក (លំនាំដើម៖ អាទិត្យ = OFF · ថ្ងៃផ្សេង = W)
    const defs = (posSettings().staffDefaults || {})[staffId] || {};
    const dayOff = defs.dayOff != null && defs.dayOff !== '' ? Number(defs.dayOff) : 0;
    const dow = new Date(dateStr + 'T12:00').getDay();
    return dow === dayOff ? 'OFF' : 'W';
}

/* ផ្ទាំងដាក់ពាក្យសុំច្បាប់ឈប់សម្រាក 4 ដំណាក់កាល (មានកូតា 18 ថ្ងៃ/ឆ្នាំ · អ្នកទទួលបន្ទុកជំនួស · កន្លះថ្ងៃព្រឹក/រសៀល) */
async function askStaffLeave(personId, prefillDate) {
    const name = personName(personId);
    const bal = annualLeaveBalance(personId);
    const code = await showOptionDialog({
        title: `ពាក្យសុំច្បាប់ឈប់សម្រាក · ${name}`,
        message: `កូតាច្បាប់ប្រចាំឆ្នាំ (AL)៖ ${bal.quota} ថ្ងៃ/ឆ្នាំ · បានប្រើ ${bal.used} ថ្ងៃ · នៅសល់ ${bal.remaining} ថ្ងៃ`,
        options: LEAVE_TYPES.map(t => ({
            value: t.code,
            icon: t.icon,
            label: `${t.code} · ${t.label}`,
            desc: t.payRate === 0.5 ? 'បានប្រាក់ខែ 50% · គ្មានប្រាក់ឧបត្ថម្ភថ្លៃបាយថ្ងៃឈប់' : t.paid ? (t.days < 1 ? 'បានប្រាក់ខែ · រាប់កន្លះថ្ងៃ (ព្រឹក ឬ រសៀល)' : 'បានប្រាក់ខែពេញ 100%') : 'កាត់ប្រាក់ខែតាមអត្រាប្រចាំថ្ងៃ (÷26 ឬ ÷22)'
        }))
    });
    if (!code) return null;
    const t = leaveType(code);
    const today = prefillDate || isoDate(new Date());
    let halfPeriod = '';
    if (t.days < 1) {
        halfPeriod = await showOptionDialog({
            title: `ជ្រើសវេនឈប់កន្លះថ្ងៃ · ${name}`,
            options: [
                { value: 'morning', icon: 'fa-sun', label: 'ពេលព្រឹក (08:00 – 12:00)', desc: 'ធ្វើការពេលរសៀលធម្មតា' },
                { value: 'afternoon', icon: 'fa-cloud-sun', label: 'ពេលរសៀល (13:00 – 17:00)', desc: 'ធ្វើការពេលព្រឹកធម្មតា' }
            ]
        });
        if (!halfPeriod) return null;
    }
    const colleagues = loadStaff().filter(p => p.active && p.id !== personId && p.role !== 'admin');
    const handoverId = colleagues.length ? await showOptionDialog({
        title: `អ្នកទទួលបន្ទុកការងារជំនួស (Handover)`,
        message: `ជ្រើសសហសេវិកដែលទទួលបន្ទុកជំនួស ${name} ពេលឈប់សម្រាក`,
        options: colleagues.slice(0, 12).map(c => ({ value: c.id, icon: 'fa-user-check', label: c.name, desc: roleNameOf(c) }))
            .concat([{ value: 'NONE', icon: 'fa-minus', label: 'មិនចាំបាច់មានអ្នកជំនួស', desc: '' }])
    }) : 'NONE';
    if (!handoverId) return null;

    const fields = [{ key: 'from', label: t.days < 1 ? 'ថ្ងៃឈប់ (YYYY-MM-DD)' : 'ចាប់ពីថ្ងៃ (YYYY-MM-DD)', value: today, type: 'text' }];
    if (t.days >= 1) fields.push({ key: 'to', label: 'ដល់ថ្ងៃ (YYYY-MM-DD)', value: today, type: 'text' });
    fields.push({ key: 'note', label: 'មូលហេតុលម្អិត', value: '', type: 'text' });
    const okDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(new Date(s + 'T12:00').getTime());
    const vals = await showFormDialog({
        title: `${t.code} · ${t.label} · ${name}`,
        message: `${handoverId !== 'NONE' ? `អ្នកជំនួស៖ ${personName(handoverId)} · ` : ''}ដំណើរការអនុម័ត 4 ជំហាន (ស្នើសុំ → ប្រធានផ្នែក → រដ្ឋបាល/HR → CEO)`,
        fields,
        confirmText: 'ដាក់ពាក្យសុំច្បាប់',
        validate: v => {
            const to = t.days < 1 ? v.from : v.to;
            if (!okDate(v.from) || !okDate(to)) return 'សូមវាយកាលបរិច្ឆេទជា YYYY-MM-DD ឧ. ' + today;
            if (to < v.from) return '«ដល់ថ្ងៃ» ត្រូវនៅក្រោយ «ចាប់ពីថ្ងៃ»';
            const clash = staffLeaves(personId).find(l => l.status !== 'rejected' && l.from <= to && l.to >= v.from);
            return clash ? `មានច្បាប់ ${clash.code} រួចហើយ ${fmtDate(clash.from)}–${fmtDate(clash.to)}` : '';
        }
    });
    if (!vals) return null;
    return addStaffLeave({
        staffId: personId,
        code,
        from: vals.from,
        to: t.days < 1 ? vals.from : vals.to,
        halfPeriod,
        handoverPersonId: handoverId === 'NONE' ? '' : handoverId,
        note: (vals.note || '').trim()
    });
}

/* បោះពុម្ពពាក្យសុំច្បាប់ឈប់សម្រាកផ្លូវការ 4 ហត្ថលេខា (Evidence Aug 2026.pdf pages 2–7) */
function spgPrintLeaveForm(leave) {
    if (!leave || typeof spgOpenPrintSheet !== 'function') return;
    const p = personById(leave.staffId) || { name: leave.staffId };
    const t = leaveType(leave.code);
    const esc = s => escapeText(s == null ? '' : String(s));
    const bal = annualLeaveBalance(leave.staffId, leave.from ? leave.from.slice(0, 4) : undefined);
    const daySpan = Math.max(1, Math.round((new Date(leave.to + 'T12:00') - new Date(leave.from + 'T12:00')) / 86400000) + 1);
    const totalDays = leave.code === 'R' || leave.halfPeriod ? 0.5 : daySpan;
    const halfTxt = leave.halfPeriod === 'morning' ? 'កន្លះថ្ងៃ (ពេលព្រឹក 08:00–12:00)' : leave.halfPeriod === 'afternoon' ? 'កន្លះថ្ងៃ (ពេលរសៀល 13:00–17:00)' : 'ពេញថ្ងៃ (Full Day)';
    const handoverName = leave.handoverPersonId ? personName(leave.handoverPersonId) : '—';
    const st = LEAVE_STAGES[leave.stage || 'approved'] || LEAVE_STAGES.approved;
    const checks = LEAVE_TYPES.map(lt => `<span style="display:inline-flex;align-items:center;gap:4px;margin-right:12px;margin-bottom:4px;font-size:11.5px"><span style="display:inline-block;width:13px;height:13px;border:1px solid #222;text-align:center;line-height:12px;font-weight:700">${lt.code === leave.code ? '✓' : ''}</span>${esc(lt.code)} · ${esc(lt.label)}</span>`).join('');
    const html = `
        ${spgFormHeaderHtml('spg', 'ពាក្យសុំច្បាប់ឈប់សម្រាក', 'STAFF LEAVE REQUEST FORM', leave.id, fmtDate(leave.at || leave.from))}
        <div class="meta-grid">
            <div class="meta-box">
                <div><span class="lbl">ឈ្មោះបុគ្គលិក / Employee:</span> <strong>${esc(p.name)}</strong></div>
                <div><span class="lbl">អត្តលេខ / Staff ID:</span> ${esc(leave.staffId)}</div>
                <div><span class="lbl">តួនាទី / Position:</span> ${esc(roleNameOf(p))}</div>
                <div><span class="lbl">អ្នកទទួលបន្ទុកជំនួស / Handover:</span> <strong>${esc(handoverName)}</strong></div>
            </div>
            <div class="meta-box">
                <div><span class="lbl">កូតាច្បាប់ប្រចាំឆ្នាំ / Annual Quota:</span> <strong>${bal.quota} ថ្ងៃ/ឆ្នាំ</strong></div>
                <div><span class="lbl">បានប្រើប្រាស់រួច / Used (YTD):</span> ${bal.used} ថ្ងៃ</div>
                <div><span class="lbl">សមតុល្យនៅសល់ / Remaining AL:</span> <strong>${bal.remaining} ថ្ងៃ</strong></div>
                <div><span class="lbl">ស្ថានភាពអនុម័ត / Status:</span> <strong>${esc(st.label)}</strong></div>
            </div>
        </div>
        <div style="border:1px solid #222;border-radius:8px;padding:10px 12px;margin-bottom:10px">
            <div style="font-weight:700;font-size:12px;margin-bottom:6px">ប្រភេទច្បាប់ឈប់សម្រាក / Type of Leave:</div>
            <div>${checks}</div>
        </div>
        <table>
            <thead><tr>
                <th>ចាប់ពីថ្ងៃ / From Date</th>
                <th>ដល់ថ្ងៃ / To Date</th>
                <th>វេនឈប់ / Session</th>
                <th style="text-align:right">ចំនួនថ្ងៃសរុប / Total Days</th>
                <th>លក្ខខណ្ឌប្រាក់ខែ / Pay Rule</th>
            </tr></thead>
            <tbody>
                <tr>
                    <td><strong>${esc(fmtDate(leave.from))}</strong></td>
                    <td><strong>${esc(fmtDate(leave.to))}</strong></td>
                    <td>${esc(halfTxt)}</td>
                    <td class="num"><strong>${totalDays} ថ្ងៃ</strong></td>
                    <td>${leave.code === 'ML' ? 'ប្រាក់ខែ 50% (គ្មានថ្លៃបាយ)' : t.paid ? 'មានប្រាក់ខែ 100%' : 'កាត់ប្រាក់ខែតាមថ្ងៃ (UL)'}</td>
                </tr>
            </tbody>
        </table>
        <div style="border:1px solid #ccc;border-radius:8px;padding:10px 12px;margin-top:10px;min-height:52px;font-size:12px">
            <strong>មូលហេតុនៃការសុំច្បាប់ / Reason for Leave:</strong>
            <div style="margin-top:4px">${esc(leave.note || '—')}</div>
        </div>
        <div class="sig-grid" style="grid-template-columns:repeat(4,1fr);margin-top:34px">
            <div><div class="sig-line">1. បុគ្គលិកស្នើសុំ / Employee<br><span style="font-weight:400">${esc(p.name)}</span></div></div>
            <div><div class="sig-line">2. ប្រធានផ្នែក / Line Manager<br><span style="font-weight:400">${esc(leave.managerBy ? personName(leave.managerBy) : '................')}</span></div></div>
            <div><div class="sig-line">3. រដ្ឋបាល & HR / Admin & HR<br><span style="font-weight:400">${esc(leave.hrBy ? personName(leave.hrBy) : '................')}</span></div></div>
            <div><div class="sig-line">4. អនុម័តដោយអគ្គនាយក / CEO<br><span style="font-weight:400">${esc(leave.ceoBy ? personName(leave.ceoBy) : 'ហេង ចាន់ថា')}</span></div></div>
        </div>`;
    spgOpenPrintSheet(`${leave.id} · ${p.name}`, html, { size: 'A4 portrait' });
}

/* បោះពុម្ពតារាងវត្តមានបុគ្គលិកប្រចាំខែ 1–31 ថ្ងៃ A4 Landscape (12-SPG - HQ-SPG team Dec.xlsx) */
function spgPrintMonthlyRoster(year, month0, staffList, scopeLabel) {
    if (typeof spgOpenPrintSheet !== 'function') return;
    const daysInMonth = new Date(year, month0 + 1, 0).getDate();
    const esc = s => escapeText(s == null ? '' : String(s));
    const ym = `${year}-${pad2(month0 + 1)}`;
    const dayNums = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const dailyWork = dayNums.map(() => 0);
    const rows = (staffList || []).map((p, idx) => {
        let wCount = 0, otCount = 0, lvCount = 0;
        const cells = dayNums.map((d, di) => {
            const dStr = `${ym}-${pad2(d)}`;
            const code = monthlyDayCodeFor(p.id, dStr);
            if (code === 'W') { wCount += 1; dailyWork[di] += 1; }
            else if (code === 'OT') { wCount += 1; otCount += 1; dailyWork[di] += 1; }
            else if (code === 'R') { wCount += 0.5; lvCount += 0.5; dailyWork[di] += 0.5; }
            else if (code !== 'OFF') { lvCount += 1; }
            const bg = code === 'OFF' ? '#f4f4f4;color:#777' : code === 'OT' ? '#dcfce7;font-weight:700' : code === 'UL' ? '#ffe4e6;color:#9f1239;font-weight:700' : code !== 'W' ? '#fef3c7;font-weight:700' : '#fff';
            return `<td style="text-align:center;padding:3px 1px;font-size:9px;background:${bg}">${esc(code)}</td>`;
        }).join('');
        const lastLv = staffLeaves(p.id).filter(l => l.status !== 'rejected' && l.from.startsWith(ym)).pop();
        const ho = lastLv && lastLv.handoverPersonId ? personName(lastLv.handoverPersonId) : '—';
        return `<tr>
            <td class="num" style="font-size:9.5px;padding:3px 4px">${idx + 1}</td>
            <td style="font-size:10px;padding:3px 5px;white-space:nowrap"><strong>${esc(p.name)}</strong><div style="font-size:8.5px;color:#555">${esc(roleNameOf(p))}</div></td>
            <td style="font-size:9px;padding:3px 4px;white-space:nowrap">${esc(ho)}</td>
            ${cells}
            <td class="num" style="font-size:9.5px;padding:3px 4px;font-weight:700">${wCount}</td>
            <td class="num" style="font-size:9.5px;padding:3px 4px">${otCount || '—'}</td>
            <td class="num" style="font-size:9.5px;padding:3px 4px">${lvCount || '—'}</td>
        </tr>`;
    }).join('');
    const footCells = dailyWork.map(n => `<td style="text-align:center;padding:3px 1px;font-size:9px;font-weight:700;background:#f4f4f4">${n}</td>`).join('');
    const legend = ROSTER_DAY_CODES.map(c => `<span style="margin-right:10px"><strong>${c.code}</strong>=${esc(c.label)}</span>`).join('');
    const html = `
        ${spgFormHeaderHtml('spg', 'តារាងវត្តមានបុគ្គលិកប្រចាំខែ (1–' + daysInMonth + ')', 'MONTHLY STAFF ATTENDANCE ROSTER', 'ROSTER-' + ym, ym)}
        <div style="font-size:10.5px;margin-bottom:6px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">
            <span><strong>វិសាលភាព៖</strong> ${esc(scopeLabel || MERCHANT.nameKh)} · បុគ្គលិកសរុប ${(staffList || []).length} នាក់</span>
            <span>${legend}</span>
        </div>
        <table>
            <thead><tr>
                <th style="width:22px;padding:3px">#</th>
                <th style="min-width:115px;padding:3px 5px">បុគ្គលិក / Staff</th>
                <th style="min-width:75px;padding:3px 4px">អ្នកជំនួស</th>
                ${dayNums.map(d => `<th style="width:20px;text-align:center;padding:3px 1px;font-size:9px">${d}</th>`).join('')}
                <th style="width:32px;text-align:right;padding:3px">W</th>
                <th style="width:28px;text-align:right;padding:3px">OT</th>
                <th style="width:30px;text-align:right;padding:3px">ច្បាប់</th>
            </tr></thead>
            <tbody>${rows}</tbody>
            <tfoot><tr>
                <td colspan="3" style="padding:4px 6px;font-size:9.5px;font-weight:700;background:#f4f4f4">ចំនួនបុគ្គលិកធ្វើការប្រចាំថ្ងៃ (Daily Manpower)</td>
                ${footCells}
                <td colspan="3" style="background:#f4f4f4"></td>
            </tr></tfoot>
        </table>
        <div class="sig-grid" style="grid-template-columns:1fr 1fr 1fr;margin-top:22px">
            <div><div class="sig-line">រៀបចំដោយ រដ្ឋបាល & HR / Prepared By</div></div>
            <div><div class="sig-line">ផ្ទៀងផ្ទាត់ដោយ ប្រធានផ្នែក / Verified By</div></div>
            <div><div class="sig-line">អនុម័តដោយ អគ្គនាយក / Approved By CEO</div></div>
        </div>`;
    spgOpenPrintSheet(`Roster-${ym}`, html, { size: 'A4 landscape' });
}
/* ថ្ងៃច្បាប់របស់បុគ្គលិកម្នាក់ក្នុងចន្លោះ start…end → { days: { 'YYYY-MM-DD': code }, paid, unpaid, byCode: { AL: 2, … } } */
function leaveDaysFor(staffId, start, end) {
    const out = { days: {}, paid: 0, unpaid: 0, maternity: 0, byCode: {} };
    staffLeaves(staffId).forEach(l => {
        if (l.status === 'rejected') return;
        const t = leaveType(l.code);
        const step = l.halfPeriod ? 0.5 : t.days;
        for (let x = new Date(l.from + 'T12:00'); isoDate(x) <= l.to; x.setDate(x.getDate() + 1)) {
            const day = isoDate(x);
            if (day < start || day > end || out.days[day]) continue;
            out.days[day] = t.code;
            out.byCode[t.code] = (out.byCode[t.code] || 0) + step;
            if (t.payRate === 0.5) out.maternity += step;
            else if (t.paid) out.paid += step;
            else out.unpaid += step;
        }
    });
    const ovMap = monthlyAttendanceOverrides();
    const prefix = `${staffId}|`;
    Object.keys(ovMap).forEach(k => {
        if (!k.startsWith(prefix)) return;
        const day = k.slice(prefix.length);
        if (day < start || day > end || out.days[day]) return;
        const code = ovMap[k];
        if (!LEAVE_TYPES.some(x => x.code === code)) return;
        const t = leaveType(code);
        const step = t.days;
        out.days[day] = t.code;
        out.byCode[t.code] = (out.byCode[t.code] || 0) + step;
        if (t.payRate === 0.5) out.maternity += step;
        else if (t.paid) out.paid += step;
        else out.unpaid += step;
    });
    return out;
}

/* ប្រមូលសំណើ «ត្រូវអនុម័ត» ទាំង 6 ប្រភេទពីគ្រប់សាខាក្នុងវិសាលភាព · តម្រៀប៖ ទឹកប្រាក់ធំមុន រួចចាស់មុន */
function inboxApprovalItems(branchIds, personId) {
    const me = personId || sessionUserId();
    const ids = (branchIds && branchIds.length) ? branchIds : inboxScopeBranches(me);
    const idSet = new Set(ids);
    const owner = isOwnerId(me);
    const out = [];

    // 1. សំណើ POS / វេន / ស្តុក / លក់ដុំ ក្នុង pos_approvals តាមសាខា
    ids.forEach(bid => {
        pendingApprovalsAt(bid).forEach(a => {
            const t = APPROVAL_TYPE[a.type] || { label: a.type, icon: 'fa-shield-halved' };
            const reqBy = a.cashierId || a.requestedBy || '';
            const selfBlocked = !!me && [a.cashierId, a.requestedBy].includes(me);
            const why = approverMayDecide(me, a);
            const overLimit = !owner && !selfBlocked && !!why && why.includes('ម្ចាស់ក្រុមហ៊ុន');
            const amt = Number(a.amount) || 0;
            const amountLabel = a.type === 'discount' && a.pct ? `${a.pct}% · ${fmtUSD(amt)}` : fmtUSD(amt);
            out.push({
                uid: `apr:${bid}:${a.id}`, source: 'approval', id: a.id, branchId: bid,
                category: approvalCategoryOf(a.type), type: a.type, typeLabel: t.label, icon: t.icon,
                title: `${t.label}${approvalRef(a) ? ` · ${approvalRef(a)}` : ''}`,
                requesterId: reqBy, requesterName: personName(reqBy),
                amount: amt, amountLabel, reason: a.reason || '', at: a.raisedAt || '',
                selfBlocked, overLimit, blockReason: selfBlocked ? 'សំណើរបស់អ្នក · រង់ចាំអ្នកផ្សេង' : (why || ''),
                canDecide: !selfBlocked && !why,
                detailHref: `manager/approvals/view-request.html?id=${encodeURIComponent(a.id)}`,
                raw: a
            });
        });
    });

    // 2. សំណើស្តុកពីសាខា → ឃ្លាំង (stockRequests status=requested)
    stockRequests().filter(r => r.status === 'requested' && (idSet.has(r.from) || idSet.has(r.to))).forEach(r => {
        const bid = idSet.has(r.from) ? r.from : r.to;
        const selfBlocked = !!me && r.requestedBy === me && !owner;
        const canApp = canFor(me, 'stock.request.approve', { branchId: r.to });
        if (!owner && !canApp && !selfBlocked) return;
        const units = (r.lines || []).reduce((n, l) => n + (Number(l.qty) || 0), 0);
        const estVal = (r.lines || []).reduce((n, l) => n + (Number(l.qty) || 0) * ((getProduct(l.sku) || {}).price || 0), 0);
        out.push({
            uid: `sr:${r.id}`, source: 'stock_request', id: r.id, branchId: bid, actionBranchId: r.to,
            category: 'stock', type: 'stock_request', typeLabel: 'សំណើស្តុកពីសាខា', icon: 'fa-clipboard-list',
            title: `សំណើស្តុក ${r.id} (${branchShortName(r.from)} → ${branchShortName(r.to)})`,
            requesterId: r.requestedBy || '', requesterName: personName(r.requestedBy),
            // តម្រៀបតាមតម្លៃប៉ាន់ស្មាន ដូច្នេះបង្ហាញតម្លៃនោះ (ឯកតានៅក្នុងមូលហេតុ)
            amount: Math.round(estVal * 100) / 100, amountLabel: `≈ ${fmtUSD(estVal)}`,
            reason: `${units} ឯកតា · ${r.lines.length} មុខ${r.note ? ` · ${r.note}` : ''}`, at: r.requestedAt || '',
            selfBlocked, overLimit: false, blockReason: selfBlocked ? 'សំណើរបស់អ្នក · រង់ចាំអ្នកផ្សេង' : (!canApp ? 'ត្រូវការសិទ្ធិឃ្លាំង' : ''),
            canDecide: !selfBlocked && canApp,
            detailHref: `manager/warehouse/request.html?id=${encodeURIComponent(r.id)}`,
            raw: r
        });
    });

    // 3. ភាពខុសគ្នាផ្ទេរស្តុក (transfers variance.status=pending)
    shopTransfers().filter(t => t.variance && t.variance.status === 'pending' && (idSet.has(t.from) || idSet.has(t.to))).forEach(t => {
        const bid = idSet.has(t.from) ? t.from : t.to;
        const value = Math.round((t.variance.lines || []).reduce((n, l) => n + Math.abs(l.diff || 0) * (l.cost || ((getProduct(l.sku) || {}).price || 0)), 0) * 100) / 100;
        const shortQty = (t.variance.lines || []).reduce((n, l) => n + Math.abs(l.diff || 0), 0);
        const selfBlocked = !owner && !!me && t.receivedBy === me;
        const overLimit = !owner && !selfBlocked && value > approvalRules().transferUSD + 1e-9;
        const maySender = owner || (branchesOf(personById(me)).includes(t.from) && (canFor(me, 'stock.transfer', { branchId: t.from }) || canFor(me, 'stock.request.approve', { branchId: t.from })));
        out.push({
            uid: `tr:${t.id}`, source: 'transfer_variance', id: t.id, branchId: bid, actionBranchId: t.from,
            category: 'stock', type: 'transfer_variance', typeLabel: 'ភាពខុសគ្នាផ្ទេរស្តុក', icon: 'fa-truck-ramp-box',
            title: `ផ្ទេរ ${t.id} ខុស ${shortQty} ឯកតា (${branchShortName(t.from)} → ${branchShortName(t.to)})`,
            requesterId: t.receivedBy || '', requesterName: personName(t.receivedBy),
            amount: value, amountLabel: value > 0 ? fmtUSD(value) : `${shortQty} ឯកតា`,
            reason: t.receiveNote || ((t.variance.lines[0] || {}).reason) || 'ខុសចំនួនពេលទទួល',
            at: t.variance.raisedAt || t.receivedAt || t.sentAt || '',
            selfBlocked, overLimit,
            blockReason: selfBlocked ? 'សំណើរបស់អ្នក · រង់ចាំអ្នកផ្សេង' : overLimit ? 'ត្រូវការម្ចាស់ក្រុមហ៊ុន' : (!maySender ? `រង់ចាំ ${branchShortName(t.from)} បញ្ជាក់` : ''),
            canDecide: !selfBlocked && !overLimit && maySender,
            detailHref: `manager/stock-transfer/view-transfer.html?id=${encodeURIComponent(t.id)}`,
            raw: t
        });
    });

    // 4. ទំនិញមិនបានរាប់ (daily close / stock count notCounted)
    ids.forEach(bid => {
        if (featureOn('recipe', bid)) {
            const closes = (posReadAt('pos_ops_closes', [], bid) || []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
            const latest = closes[0];
            const skipped = latest && !latest.notCountedAck ? (latest.lines || []).filter(l => l.notCounted) : [];
            if (skipped.length) {
                const selfBlocked = !owner && !!me && latest.by === me;
                out.push({
                    uid: `nc:${bid}:${latest.id}`, source: 'not_counted', storeName: 'close', id: latest.id, branchId: bid,
                    category: 'stock', type: 'not_counted', typeLabel: 'ទំនិញមិនបានរាប់', icon: 'fa-clipboard-question',
                    title: `មិនបានរាប់ ${skipped.length} មុខ · បិទស្តុក ${fmtDate(latest.date)}`,
                    requesterId: latest.by || '', requesterName: personName(latest.by),
                    amount: 0, amountLabel: `${skipped.length} មុខ`,
                    reason: skipped.slice(0, 3).map(l => (companyItem(l.sku) || { name: l.sku }).name).join(', '),
                    at: latest.at || latest.date || '',
                    selfBlocked, overLimit: !owner && !canFor(me, 'stock.count', { branchId: bid }),
                    blockReason: selfBlocked ? 'សំណើរបស់អ្នក · រង់ចាំអ្នកផ្សេង' : '',
                    canDecide: !selfBlocked && (owner || canFor(me, 'stock.count', { branchId: bid })),
                    detailHref: 'manager/daily-close/daily-close.html',
                    raw: latest
                });
            }
        } else if (featureOn('cycleCount', bid)) {
            const counts = (posReadAt(STOCK_KEYS.counts, [], bid) || []).slice().sort((a, b) => (b.at || '').localeCompare(a.at || ''));
            const latest = counts[0];
            const skipped = latest && !latest.notCountedAck ? (latest.lines || []).filter(l => l.notCounted) : [];
            if (skipped.length) {
                const selfBlocked = !owner && !!me && latest.by === me;
                out.push({
                    uid: `ncm:${bid}:${latest.id}`, source: 'not_counted', storeName: 'count', id: latest.id, branchId: bid,
                    category: 'stock', type: 'not_counted', typeLabel: 'ទំនិញមិនបានរាប់', icon: 'fa-clipboard-question',
                    title: `រាប់ស្តុករំលង ${skipped.length} មុខ · ${fmtDate(latest.at)}`,
                    requesterId: latest.by || '', requesterName: personName(latest.by),
                    amount: 0, amountLabel: `${skipped.length} មុខ`,
                    reason: `រំលង ${skipped.length} មុខពេលរាប់ស្តុក`,
                    at: latest.at || '',
                    selfBlocked, overLimit: false, blockReason: selfBlocked ? 'សំណើរបស់អ្នក · រង់ចាំអ្នកផ្សេង' : '',
                    canDecide: !selfBlocked && (owner || canFor(me, 'stock.count', { branchId: bid })),
                    detailHref: 'manager/stock-count/stock-count.html',
                    raw: latest
                });
            }
        }
    });

    // 5. ការបញ្ជាទិញលើសដែន (PO status=approval)
    poApprovalsAll().filter(po => idSet.has(po.branchId)).forEach(po => {
        const total = (po.lines || []).reduce((n, l) => n + (Number(l.qty) || 0) * (Number(l.price) || 0), 0);
        const selfBlocked = !owner && !!me && po.createdBy === me;
        const overLimit = !owner;
        out.push({
            uid: `po:${po.branchId}:${po.id}`, source: 'po', id: po.id, branchId: po.branchId,
            category: 'purchase', type: 'po', typeLabel: 'ការបញ្ជាទិញលើសដែន', icon: 'fa-cart-flatbed',
            title: `ការបញ្ជាទិញ ${po.id} (${(po.lines || []).length} មុខ)`,
            requesterId: po.createdBy || '', requesterName: personName(po.createdBy),
            amount: Math.round(total * 100) / 100, amountLabel: fmtUSD(total),
            reason: po.note || `លើសដែន ${fmtUSD(approvalRules().poUSD)}`,
            at: po.createdAt || '',
            selfBlocked, overLimit,
            blockReason: selfBlocked ? 'សំណើរបស់អ្នក · រង់ចាំអ្នកផ្សេង' : (overLimit ? 'ត្រូវការម្ចាស់ក្រុមហ៊ុន' : ''),
            canDecide: owner,
            detailHref: `manager/purchase/view-order.html?id=${encodeURIComponent(po.id)}`,
            raw: po
        });
    });

    // 6. វិក្កយបត្រអ្នកផ្គត់ផ្គង់ខុសពី PO (ops_bills check.status=pending)
    const allBills = (posRead('pos_ops_bills', []) || []).filter(b => b.status !== 'cancelled' && b.check && b.check.status === 'pending');
    allBills.forEach(b => {
        const bid = b.branchId && idSet.has(b.branchId) ? b.branchId : (idSet.has(warehouseBranchId()) ? warehouseBranchId() : ids[0]);
        if (!bid || !idSet.has(bid)) return;
        const total = (b.lines || []).reduce((n, l) => n + (Number(l.qty) || 0) * (Number(l.cost) || 0), 0);
        const selfBlocked = !owner && !!me && b.createdBy === me;
        const overLimit = !owner;
        const flagDesc = (b.check.flags || []).map(f => f.kind === 'price' ? `តម្លៃ ${fmtUSD(f.expected)} → ${fmtUSD(f.billed)}` : `ចំនួន ${f.expected} → ${f.billed}`).join(' · ');
        out.push({
            uid: `bill:${b.id}`, source: 'bill', id: b.id, branchId: bid,
            category: 'purchase', type: 'bill', typeLabel: 'វិក្កយបត្រអ្នកផ្គត់ផ្គង់ខុស PO', icon: 'fa-file-invoice-dollar',
            title: `វិក្កយបត្រ ${b.supplierInvoice || b.id} · ${b.supplierName || ''}`,
            requesterId: b.createdBy || '', requesterName: b.createdBy ? personName(b.createdBy) : (b.supplierName || '—'),
            amount: Math.round(total * 100) / 100, amountLabel: fmtUSD(total),
            reason: flagDesc || 'ខុសពីការបញ្ជាទិញ / ទំនិញទទួល',
            at: (b.check && b.check.at) || b.date || '',
            selfBlocked, overLimit,
            blockReason: selfBlocked ? 'សំណើរបស់អ្នក · រង់ចាំអ្នកផ្សេង' : (overLimit ? 'ត្រូវការម្ចាស់ក្រុមហ៊ុន' : ''),
            canDecide: owner,
            detailHref: `admin/bills/view-bill.html?id=${encodeURIComponent(b.id)}`,
            raw: b
        });
    });

    // 7. ការបញ្ចុះតម្លៃទំនិញដែលអ្នកគ្រប់គ្រងស្នើ (pos_markdowns status=pending)
    ids.forEach(bid => {
        (posReadAt(MARKDOWN_KEY, [], bid) || []).filter(md => md.status === 'pending').forEach(md => {
            const p = getProduct(md.sku) || { name: md.sku, price: md.listPrice || 0 };
            const listP = markdownListPrice(md) || p.price || 0;
            const newP = markdownPrice(md, listP);
            const pct = markdownPct(md, listP);
            const diff = Math.max(0, (listP - newP) * (md.kind === 'sticker' ? (md.qty || 1) : 1));
            const selfBlocked = !owner && !!me && md.by === me;
            const overLimit = !owner;
            out.push({
                uid: `md:${bid}:${md.id}`, source: 'markdown', id: md.id, branchId: bid,
                category: 'price', type: 'markdown', typeLabel: 'បញ្ចុះតម្លៃទំនិញ', icon: 'fa-tag',
                title: `${p.name} · បញ្ចុះ ${pct}% (${fmtUSD(listP)} → ${fmtUSD(newP)})`,
                requesterId: md.by || '', requesterName: personName(md.by),
                amount: Math.round(diff * 100) / 100, amountLabel: `−${pct}% · ${fmtUSD(newP)}`,
                reason: md.reason || 'អ្នកគ្រប់គ្រងស្នើបញ្ចុះតម្លៃ',
                at: md.at || '',
                selfBlocked, overLimit,
                blockReason: selfBlocked ? 'សំណើរបស់អ្នក · រង់ចាំអ្នកផ្សេង' : (overLimit ? 'ត្រូវការម្ចាស់ក្រុមហ៊ុន' : ''),
                canDecide: owner,
                detailHref: `manager/discounts/view-discount.html?id=${encodeURIComponent(md.id)}&branch=${encodeURIComponent(bid)}`,
                raw: md
            });
        });
    });

    // 8. លក់ដុំលើសដែនជំពាក់ (pos_ops_invoices status=draft && creditHold)
    (posRead('pos_ops_invoices', []) || []).filter(inv => inv.status === 'draft' && inv.creditHold).forEach(inv => {
        const bid = inv.branchId || 'BR-01';
        if (!idSet.has(bid)) return;
        const total = (inv.items || []).reduce((n, l) => n + (Number(l.qty) || 0) * (Number(l.price) || 0), 0);
        const custs = posRead('pos_ops_customers', []) || [];
        const cust = custs.find(c => c.id === inv.customerId);
        const selfBlocked = !owner && !!me && inv.createdBy === me;
        const canOver = owner || canFor(me, 'invoice.overCredit', { branchId: bid });
        const overLimit = !canOver;
        out.push({
            uid: `inv:${inv.id}`, source: 'credit_invoice', id: inv.id, branchId: bid,
            category: 'wholesale', type: 'credit_limit', typeLabel: 'លក់ដុំត្រូវម្ចាស់អនុម័ត', icon: 'fa-file-invoice',
            title: `វិក្កយបត្រ ${inv.no || inv.id}${cust ? ` · ${cust.name}` : ''}`,
            requesterId: inv.createdBy || '', requesterName: personName(inv.createdBy),
            amount: Math.round(total * 100) / 100, amountLabel: fmtUSD(total),
            reason: typeof opsInvoiceOwnerReasons === 'function' && opsInvoiceOwnerReasons(inv).length ? opsInvoiceOwnerReasons(inv).join(' · ')
                : cust && cust.creditLimit ? `លើសដែនជំពាក់ ${fmtUSD(cust.creditLimit)}` : 'លើសដែនកំណត់ជំពាក់',
            at: inv.createdAt || inv.date || '',
            selfBlocked, overLimit,
            blockReason: selfBlocked ? 'សំណើរបស់អ្នក · រង់ចាំអ្នកផ្សេង' : (overLimit ? 'ត្រូវការម្ចាស់ក្រុមហ៊ុន' : ''),
            canDecide: !selfBlocked && canOver,
            detailHref: `manager/invoices/view-invoice.html?id=${encodeURIComponent(inv.id)}`,
            raw: inv
        });
    });

    // 9. សំណើបើកប្រាក់ខែពីហិរញ្ញវត្ថុ (pos_payroll_requests status=pending) · ម្ចាស់ក្រុមហ៊ុនតែប៉ុណ្ណោះដែលអនុម័តបាន
    const payBid = idSet.has(warehouseBranchId()) ? warehouseBranchId() : ids[0];
    if (payBid) pendingPayrollRequests().filter(r => owner || (!!me && r.requestedBy === me)).forEach(r => {
        const selfBlocked = !owner && !!me && r.requestedBy === me;
        const names = (r.items || []).slice(0, 3).map(i => i.staffName).join(', ');
        out.push({
            uid: `pay:${r.id}`, source: 'payroll', id: r.id, branchId: payBid,
            category: 'payroll', type: 'payroll', typeLabel: 'ស្នើបើកប្រាក់ខែ', icon: 'fa-money-bill-wave',
            title: `បើកប្រាក់ខែ ${r.periodLabel} · ${(r.items || []).length} នាក់`,
            requesterId: r.requestedBy || '', requesterName: personName(r.requestedBy),
            amount: Math.round((Number(r.totalUSD) || 0) * 100) / 100, amountLabel: fmtUSD(r.totalUSD || 0),
            reason: r.note ? `${r.note} · ${names}` : `${names}${(r.items || []).length > 3 ? ` និង ${(r.items || []).length - 3} នាក់ទៀត` : ''}`,
            at: r.requestedAt || '',
            selfBlocked, overLimit: false,
            blockReason: selfBlocked ? 'សំណើរបស់អ្នក · រង់ចាំម្ចាស់ក្រុមហ៊ុន' : '',
            canDecide: owner && canFor(me, 'payroll.pay'),
            detailHref: 'admin/reports/payroll.html',
            raw: r
        });
    });

    // 10. ស្នើលុបចោលវិក្កយបត្រលក់ដុំបានបញ្ជាក់ (inv.cancelRequest pending) · ម្ចាស់ក្រុមហ៊ុនតែប៉ុណ្ណោះ
    (posRead('pos_ops_invoices', []) || []).filter(inv => inv.status === 'confirmed' && inv.cancelRequest && inv.cancelRequest.status === 'pending').forEach(inv => {
        const bid = inv.branchId || 'BR-01';
        if (!idSet.has(bid)) return;
        const rq = inv.cancelRequest;
        if (!owner && rq.by !== me) return;
        const total = (inv.items || []).reduce((n, l) => n + (Number(l.qty) || 0) * (Number(l.price) || 0), 0);
        const selfBlocked = !owner && rq.by === me;
        out.push({
            uid: `invc:${inv.id}`, source: 'invoice_cancel', id: inv.id, branchId: bid,
            category: 'wholesale', type: 'invoice_cancel', typeLabel: 'ស្នើលុបចោលវិក្កយបត្រ', icon: 'fa-file-circle-xmark',
            title: `លុបចោលវិក្កយបត្រ ${inv.no || inv.id}`,
            requesterId: rq.by || '', requesterName: personName(rq.by),
            amount: Math.round(total * 100) / 100, amountLabel: fmtUSD(total),
            reason: rq.reason || '', at: rq.at || '',
            selfBlocked, overLimit: !owner,
            blockReason: selfBlocked ? 'សំណើរបស់អ្នក · រង់ចាំម្ចាស់ក្រុមហ៊ុន' : '',
            canDecide: owner,
            detailHref: `manager/invoices/view-invoice.html?id=${encodeURIComponent(inv.id)}`,
            raw: inv
        });
    });

    // 11. ទូទាត់អ្នកផ្គត់ផ្គង់លើសដែនហិរញ្ញវត្ថុ (bill.payRequests pending) · ម្ចាស់ក្រុមហ៊ុនតែប៉ុណ្ណោះ
    (posRead('pos_ops_bills', []) || []).filter(b => b.status !== 'cancelled').forEach(b => {
        (b.payRequests || []).filter(r => r.status === 'pending' && (owner || r.by === me)).forEach(r => {
            const bid = b.branchId && idSet.has(b.branchId) ? b.branchId : (idSet.has(warehouseBranchId()) ? warehouseBranchId() : ids[0]);
            if (!bid) return;
            const selfBlocked = !owner && r.by === me;
            out.push({
                uid: `spay:${b.id}:${r.id}`, source: 'supplier_pay', id: r.id, billId: b.id, branchId: bid,
                category: 'purchase', type: 'supplier_pay', typeLabel: 'ទូទាត់អ្នកផ្គត់ផ្គង់លើសដែន', icon: 'fa-money-check-dollar',
                title: `ទូទាត់ ${b.supplierName || ''} · វិក្កយបត្រ ${b.supplierInvoice || b.id}`,
                requesterId: r.by || '', requesterName: personName(r.by),
                amount: r.amount, amountLabel: fmtUSD(r.amount),
                reason: `លើសដែន ${fmtUSD(Number(approvalRules().supplierPayUSD) || 500)}${r.ref ? ` · ${r.ref}` : ''}`,
                at: r.at || '',
                selfBlocked, overLimit: !owner,
                blockReason: selfBlocked ? 'សំណើរបស់អ្នក · រង់ចាំម្ចាស់ក្រុមហ៊ុន' : '',
                canDecide: owner,
                detailHref: `admin/bills/view-bill.html?id=${encodeURIComponent(b.id)}`,
                raw: r
            });
        });
    });

    // 12. ពាក្យសុំច្បាប់ឈប់សម្រាក 4 ដំណាក់កាល (pos_staff_leave stage != approved/rejected)
    staffLeaves().filter(l => l.status !== 'rejected' && l.stage && l.stage !== 'approved').forEach(l => {
        const emp = personById(l.staffId);
        const bid = (emp && emp.branchId) || 'BR-01';
        if (!idSet.has(bid) && !owner) return;
        const st = LEAVE_STAGES[l.stage] || LEAVE_STAGES.requested;
        const t = leaveType(l.code);
        const daySpan = l.code === 'R' || l.halfPeriod ? 0.5 : Math.max(1, Math.round((new Date(l.to + 'T12:00') - new Date(l.from + 'T12:00')) / 86400000) + 1);
        const needOwner = l.stage === 'hr_ok';
        const selfBlocked = !owner && (l.staffId === me || l.by === me);
        out.push({
            uid: `lv:${l.id}`, source: 'leave_request', id: l.id, branchId: bid,
            category: 'payroll', type: 'leave_request', typeLabel: `ពាក្យសុំច្បាប់ (${st.label})`, icon: t.icon || 'fa-bed',
            title: `${emp ? emp.name : l.staffId} · ${l.code} (${t.label}) · ${fmtDate(l.from)}${l.to !== l.from ? '–' + fmtDate(l.to) : ''}`,
            requesterId: l.staffId, requesterName: emp ? emp.name : l.staffId,
            amount: 0, amountLabel: `${daySpan} ថ្ងៃ`,
            reason: `${l.note || ''}${l.handoverPersonId ? ` · ជំនួសដោយ ${personName(l.handoverPersonId)}` : ''}`,
            at: l.at || l.from,
            selfBlocked, overLimit: needOwner && !owner,
            blockReason: selfBlocked ? 'សំណើរបស់អ្នក · រង់ចាំអ្នកផ្សេង' : (needOwner && !owner ? 'រង់ចាំ CEO អនុម័តចុងក្រោយ' : ''),
            canDecide: owner || (!needOwner && !selfBlocked),
            detailHref: 'manager/roster/roster.html?view=monthly',
            raw: l
        });
    });

    // 13. សំណើចំណាយប្រតិបត្តិការ OBM (pos_obm_expenses status=pending) · CEO អនុម័ត
    (posRead('pos_obm_expenses', []) || []).filter(e => e.status === 'pending' && (owner || e.by === me)).forEach(e => {
        const bid = e.branchId && idSet.has(e.branchId) ? e.branchId : ids[0];
        if (!bid) return;
        const selfBlocked = !owner && e.by === me;
        out.push({
            uid: `exp:${e.id}`, source: 'cash_out', id: e.id, branchId: bid,
            category: 'cash', type: 'cash_out', typeLabel: 'សំណើចំណាយប្រតិបត្តិការ (Cash Out)', icon: 'fa-Wallet' in {} ? 'fa-wallet' : 'fa-money-bill-transfer',
            title: `${e.categoryLabel || e.category} · ${e.title || e.id}`,
            requesterId: e.by || '', requesterName: personName(e.by),
            amount: Number(e.amountUSD) || 0, amountLabel: fmtUSD(e.amountUSD || 0),
            reason: [e.brandName || '', e.payMethodLabel || '', e.note || ''].filter(Boolean).join(' · '),
            at: e.at || e.date || '',
            selfBlocked, overLimit: !owner,
            blockReason: selfBlocked ? 'សំណើរបស់អ្នក · រង់ចាំម្ចាស់ក្រុមហ៊ុន' : (!owner ? 'ត្រូវការម្ចាស់ក្រុមហ៊ុន' : ''),
            canDecide: owner,
            detailHref: 'admin/reports/obm-report.html?tab=expenses',
            raw: e
        });
    });

    // តម្រៀបលំនាំដើម៖ ទឹកប្រាក់ធំមុន រួចចាស់មុន
    return out.sort((a, b) => (b.amount - a.amount) || (a.at || '').localeCompare(b.at || ''));
}

/* ប្រមូលធាតុ «ត្រូវពិនិត្យ» (អ្នកគ្រប់គ្រងសាខា លាក់ · អ្នកគ្រប់គ្រងតំបន់ ឃើញតែអ្នកផ្សេង · ម្ចាស់ក្រុមហ៊ុន ឃើញទាំងអស់ក្នុងវិសាលភាព) */
function inboxReviewItems(branchIds, personId) {
    const me = personId || sessionUserId();
    if (!canSeeReviewTab(me)) return [];
    const ids = (branchIds && branchIds.length) ? branchIds : inboxScopeBranches(me);
    const owner = isOwnerId(me);
    let list = reviewItems(ids);
    if (!owner) {
        // អ្នកគ្រប់គ្រងសាខា / តំបន់៖ មិនដែលឃើញការងាររបស់ខ្លួនឯង ឬធាតុដែលត្រូវការម្ចាស់ក្រុមហ៊ុនក្នុង «ត្រូវពិនិត្យ»
        const area = isAreaManagerId(me);
        list = list.filter(a => ![a.cashierId, a.decidedBy].includes(me)
            && !(a.flags || []).includes('needs_owner')
            && !(a.flags || []).includes('by_owner')
            && (area || !(a.flags || []).includes('manager_on_till')));
    }
    return list.sort((a, b) => ((Number(b.amount) || 0) - (Number(a.amount) || 0)) || (a.raisedAt || '').localeCompare(b.raisedAt || ''));
}

/* ពិនិត្យទាំងអស់ថ្ងៃនេះ (គ្រប់សាខាក្នុងវិសាលភាព · កត់សវនកម្ម 1 កំណត់ត្រាក្នុង 1 ធាតុ) */
function markAllTodayReviewed(branchIds, reviewerId) {
    const me = reviewerId || sessionUserId();
    if (!canSeeReviewTab(me)) return 0;
    const today = isoDate(new Date());
    const todo = inboxReviewItems(branchIds, me).filter(a =>
        a.reviewStatus === 'pending' && (a.raisedAt || '').slice(0, 10) === today && !reviewBlock(a, me)
    );
    let count = 0;
    todo.forEach(a => {
        const r = markReviewed(a.branchId, a.id, me, 'reviewed', '');
        if (r && !r.error) count += 1;
    });
    return count;
}

/* ផ្លាកលេខរួមតែមួយ៖ សំណើរង់ចាំអនុម័ត + ធាតុត្រូវពិនិត្យ (ប្រើគ្រប់កន្លែង៖ របារចំហៀង · ក្បាលទំព័រ · ទូរស័ព្ទ · ផ្ទាំងវិសាលភាព) */
function inboxBadgeCount(branchIds, personId) {
    const me = personId || sessionUserId();
    if (!me) return 0;
    const ids = (branchIds && branchIds.length) ? branchIds : inboxScopeBranches(me);
    const approvals = inboxApprovalItems(ids, me).filter(x => !x.selfBlocked).length;
    const reviews = inboxReviewItems(ids, me).filter(a => a.reviewStatus === 'pending' && !reviewBlock(a, me)).length;
    return approvals + reviews;
}
function branchInboxBadgeCount(branchId, personId) {
    return inboxBadgeCount([branchId], personId);
}
function businessInboxBadgeCount(bizId, allowedBranchIds, personId) {
    const me = personId || sessionUserId();
    const allowed = new Set(allowedBranchIds || branchesOf(personById(me)));
    const ids = businessBranches(bizId).map(b => b.id).filter(id => allowed.has(id));
    return ids.length ? inboxBadgeCount(ids, me) : 0;
}

/* ប្រមូលការងារ «ត្រូវការការយកចិត្តទុកដាក់» គ្រប់ប្រភេទ តាមវិសាលភាពសាខា (6 ប្រភេទ) */
function scopeAttentionItems(branchIds, personId) {
    const me = personId || sessionUserId();
    const ids = branchIds || scopeBranchIds(null, me);
    const idSet = new Set(ids);
    const out = [];
    const today = isoDate(new Date());
    const nowH = new Date().getHours();

    // 1. សំណើរង់ចាំអនុម័ត (approvals)
    ids.forEach(bid => {
        pendingApprovalsAt(bid).forEach(a => {
            const t = APPROVAL_TYPE[a.type] || { label: a.type, icon: 'fa-shield-halved', tone: 'amber' };
            const amt = a.type === 'discount' && a.pct ? `${a.pct}% · ${fmtUSD(a.amount || 0)}` : fmtUSD(a.amount || 0);
            out.push({
                id: `apr:${bid}:${a.id}`, kind: 'approval', branchId: bid, businessId: branchBusinessId(branchById(bid)),
                title: `${t.label} · ${amt}`,
                detail: `${approvalRef(a)} · ${personName(a.cashierId)}${a.reason ? ` · ${a.reason}` : ''}`,
                at: a.raisedAt || '', urgent: (a.amount || 0) >= 20 || a.type === 'void',
                inlineable: true, data: a, href: `manager/approvals/view-request.html?id=${encodeURIComponent(a.id)}`
            });
        });
    });

    // 2. ត្រូវពិនិត្យ (reviews: manager on till, cash diff, count diff + PO approvals)
    if (me) {
        reviewItems(ids).filter(a => !reviewBlock(a, me)).forEach(a => {
            const t = APPROVAL_TYPE[a.type] || { label: a.type, icon: 'fa-clipboard-check', tone: 'amber' };
            const amt = a.type === 'discount' && a.pct ? `${a.pct}% · ${fmtUSD(a.amount || 0)}` : fmtUSD(a.amount || 0);
            out.push({
                id: `rev:${a.branchId}:${a.id}`, kind: 'review', branchId: a.branchId, businessId: branchBusinessId(branchById(a.branchId)),
                title: `ត្រូវពិនិត្យ · ${t.label} · ${amt}`,
                detail: `${personName(a.cashierId)}${a.reason ? ` · ${a.reason}` : ''}`,
                at: a.raisedAt || '', urgent: (a.flags || []).includes('needs_owner') || a.type === 'cash_diff',
                inlineable: true, data: a, href: 'manager/reviews/reviews.html'
            });
        });
        if (isOwnerId(me)) {
            poApprovalsAll().filter(po => idSet.has(po.branchId)).forEach(po => {
                out.push({
                    id: `po:${po.branchId}:${po.id}`, kind: 'review', branchId: po.branchId, businessId: branchBusinessId(branchById(po.branchId)),
                    title: `អនុម័តការបញ្ជាទិញ ${po.id}`,
                    detail: `${personName(po.createdBy)} · ${po.lines.length} មុខ`,
                    at: po.createdAt || '', urgent: true,
                    inlineable: false, data: po, href: 'manager/reviews/reviews.html'
                });
            });
        }
    }

    // 3. ទំនិញមិនបានរាប់ (items not counted: restaurant daily close / mart stock count)
    ids.forEach(bid => {
        if (featureOn('recipe', bid)) {
            const closes = (posReadAt('pos_ops_closes', [], bid) || []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
            const latest = closes[0];
            if (latest) {
                const skipped = (latest.lines || []).filter(l => l.notCounted);
                if (skipped.length) {
                    out.push({
                        id: `nc:${bid}:${latest.id}`, kind: 'not_counted', branchId: bid, businessId: branchBusinessId(branchById(bid)),
                        title: `មិនបានរាប់ ${skipped.length} មុខ · បិទស្តុក ${fmtDate(latest.date)}`,
                        detail: skipped.slice(0, 3).map(l => (companyItem(l.sku) || { name: l.sku }).name).join(', ') + (skipped.length > 3 ? '…' : ''),
                        at: latest.at || latest.date, urgent: true,
                        inlineable: false, data: latest, href: 'manager/daily-close/daily-close.html'
                    });
                }
            }
            if (!closes.some(c => c.date === today) && nowH >= 17) {
                out.push({
                    id: `nct:${bid}:${today}`, kind: 'not_counted', branchId: bid, businessId: branchBusinessId(branchById(bid)),
                    title: 'មិនទាន់បិទស្តុកប្រចាំថ្ងៃ',
                    detail: `ថ្ងៃនេះ ${fmtDate(today)} · ត្រូវរាប់គ្រឿងផ្សំមុនបិទហាង`,
                    at: today + 'T17:00', urgent: false,
                    inlineable: false, data: null, href: 'manager/daily-close/daily-close.html'
                });
            }
        } else if (featureOn('cycleCount', bid)) {
            const counts = (posReadAt(STOCK_KEYS.counts, [], bid) || []).slice().sort((a, b) => (b.at || '').localeCompare(a.at || ''));
            const latest = counts[0];
            const skipped = latest ? (latest.lines || []).filter(l => l.notCounted) : [];
            if (skipped.length) {
                out.push({
                    id: `ncm:${bid}:${latest.id}`, kind: 'not_counted', branchId: bid, businessId: branchBusinessId(branchById(bid)),
                    title: `រាប់ស្តុកមិនទាន់គ្រប់ · មិនបានរាប់ ${skipped.length} មុខ`,
                    detail: `${fmtDate(latest.at)} · រំលង ${skipped.length} មុខ`,
                    at: latest.at || '', urgent: false,
                    inlineable: false, data: latest, href: 'manager/stock-count/stock-count.html'
                });
            }
        }
    });

    // 4. ការផ្ទេរទទួលខ្វះ / ខុសចំនួន (transfers received short)
    shopTransfers().filter(t => t.variance && t.variance.status === 'pending' && (idSet.has(t.from) || idSet.has(t.to))).forEach(t => {
        const bid = idSet.has(t.from) ? t.from : t.to;
        const shortQty = (t.variance.lines || []).reduce((n, l) => n + Math.abs(l.diff || 0), 0);
        out.push({
            id: `tr:${t.id}`, kind: 'short_transfer', branchId: bid, businessId: branchBusinessId(branchById(bid)),
            title: `ការផ្ទេរ ${t.id} ទទួលខ្វះ ${shortQty} ឯកតា`,
            detail: `${branchShortName(t.from)} → ${branchShortName(t.to)} · រង់ចាំ ${branchShortName(t.from)} បញ្ជាក់`,
            at: t.variance.raisedAt || t.receivedAt || t.sentAt || '', urgent: true,
            inlineable: false, data: t, href: `manager/stock-transfer/view-transfer.html?id=${encodeURIComponent(t.id)}`
        });
    });

    // 5. វិក្កយបត្រអ្នកផ្គត់ផ្គង់ខុសពីការបញ្ជាទិញ (supplier bills not matching)
    if (me && canFor(me, 'bill.pay')) {
        const bills = (posRead('pos_ops_bills', []) || []).filter(b => b.status !== 'cancelled' && b.check && b.check.status === 'pending');
        bills.forEach(b => {
            const bid = b.branchId && idSet.has(b.branchId) ? b.branchId : (idSet.has(warehouseBranchId()) ? warehouseBranchId() : ids[0]);
            if (!bid || !idSet.has(bid)) return;
            const total = (b.lines || []).reduce((n, l) => n + (Number(l.qty) || 0) * (Number(l.cost) || 0), 0);
            out.push({
                id: `bill:${b.id}`, kind: 'bill_mismatch', branchId: bid, businessId: branchBusinessId(branchById(bid)),
                title: `វិក្កយបត្រ ${b.supplierInvoice || b.id} ខុសពីការបញ្ជាទិញ · ${fmtUSD(total)}`,
                detail: `${b.supplierName || ''}${b.poId ? ` · ${b.poId}` : ''} · ត្រូវអនុម័តមុនបង់`,
                at: (b.check && b.check.at) || b.date || '', urgent: true,
                inlineable: false, data: b, href: `admin/bills/view-bill.html?id=${encodeURIComponent(b.id)}`
            });
        });
    }

    // 6. សំណើស្តុករង់ចាំឃ្លាំងអនុម័ត (stock requests waiting)
    stockRequests().filter(r => r.status === 'requested' && (idSet.has(r.from) || idSet.has(r.to))).forEach(r => {
        const bid = idSet.has(r.from) ? r.from : r.to;
        const canApproveReq = me && canFor(me, 'stock.request.approve', { branchId: r.to });
        out.push({
            id: `sr:${r.id}`, kind: 'stock_request', branchId: bid, businessId: branchBusinessId(branchById(bid)),
            title: `សំណើស្តុក ${r.id} ពី ${branchShortName(r.from)}`,
            detail: `${r.lines.length} មុខ · ${r.lines.reduce((n, l) => n + l.qty, 0)} ឯកតា · ដោយ ${personName(r.requestedBy)}`,
            at: r.requestedAt || '', urgent: false,
            inlineable: !!canApproveReq, data: r,
            actionBranchId: r.to,
            href: `manager/warehouse/request.html?id=${encodeURIComponent(r.id)}`
        });
    });

    return out.sort((a, b) => (b.urgent ? 1 : 0) - (a.urgent ? 1 : 0) || (b.at || '').localeCompare(a.at || ''));
}

function branchAttentionCount(branchId, personId) {
    return typeof branchInboxBadgeCount === 'function' ? branchInboxBadgeCount(branchId, personId) : scopeAttentionItems([branchId], personId).length;
}
function businessAttentionCount(bizId, allowedBranchIds, personId) {
    return typeof businessInboxBadgeCount === 'function' ? businessInboxBadgeCount(bizId, allowedBranchIds, personId) : 0;
}
function scopeAttentionCount(branchIds, personId) {
    return typeof inboxBadgeCount === 'function' ? inboxBadgeCount(branchIds, personId) : scopeAttentionItems(branchIds, personId).length;
}
function ownerPendingBadgeCount() {
    return typeof inboxBadgeCount === 'function' ? inboxBadgeCount() : 0;
}

/* ទិន្នន័យគំរូសម្រាប់ទិដ្ឋភាពរួម ប្រអប់សំណើគ្រប់ប្រភេទ កំណត់ហេតុសវនកម្ម និងប្រវត្តិការកំណត់ (សរសេរចូលតែសាខាពិត · មិនដែលបង្កើត ALL) */
function ensureDemoOverviewAttention() {
    if (!IS_DEMO_SHOP || posRead('pos_demo_overview_v1', '')) return;
    const ago = m => isoLocal(new Date(Date.now() - m * 60000));
    const ymd = d => isoDate(new Date(Date.now() - d * 86400000)).replace(/-/g, '').slice(2);
    // 1. សាខាទួលគោក (BR-02)៖ សំណើប្រគល់ប្រាក់រង់ចាំអនុម័ត + ការងារអ្នកគ្រប់គ្រងនៅបញ្ជរត្រូវពិនិត្យ
    const br2Aprs = posReadAt(POS_KEYS.approvals, [], 'BR-02') || [];
    if (!br2Aprs.some(a => a.id === 'REQ-DEMO-BR02-REF')) {
        br2Aprs.push({
            id: 'REQ-DEMO-BR02-REF', type: 'return', saleId: `RCP-04-${ymd(0)}-0003`, branchId: 'BR-02',
            lines: [{ sku: 'SPG-042', qty: 2 }], amount: 160.00, method: 'usdCash',
            reason: 'ទំនិញខូច ឬមានបញ្ហា', shiftId: '', register: 'POS-04', cashierId: 'CAS-07',
            raisedAt: ago(18), status: 'pending', approvalMode: 'gate', mode: 'remote'
        });
    }
    posWriteAt(POS_KEYS.approvals, br2Aprs, 'BR-02');

    // 2. សាខាកណ្តាល (BR-01)៖ សំណើរង់ចាំអនុម័ត (ប្រគល់ប្រាក់) បើមិនទាន់មាន
    const br1Aprs = posReadAt(POS_KEYS.approvals, [], 'BR-01') || [];
    if (!br1Aprs.some(a => a.status === 'pending')) {
        br1Aprs.push({
            id: 'REQ-DEMO-BR01-REF', type: 'return', saleId: `RCP-01-${ymd(0)}-0002`, branchId: 'BR-01',
            lines: [{ sku: 'SPG-003', qty: 1 }], amount: 39.00, method: 'usdCash',
            reason: 'អតិថិជនប្តូរចិត្ត', shiftId: '', register: 'POS-01', cashierId: 'CAS-01',
            raisedAt: ago(12), status: 'pending', approvalMode: 'gate', mode: 'remote'
        });
        posWriteAt(POS_KEYS.approvals, br1Aprs, 'BR-01');
    }

    // 3. ភោជនីយដ្ឋាន (BR-04)៖ មានទំនិញមិនបានរាប់ 2 មុខក្នុងការបិទស្តុកចុងក្រោយ
    const closes = posReadAt('pos_ops_closes', [], 'BR-04') || [];
    if (closes.length) {
        const last = closes[closes.length - 1];
        if (last && (last.lines || []).length >= 2 && !last.lines.some(l => l.notCounted)) {
            last.lines[0].notCounted = true;
            last.lines[1].notCounted = true;
            posWriteAt('pos_ops_closes', closes, 'BR-04');
        }
    } else {
        posWriteAt('pos_ops_closes', [{
            id: 'DC-DEMO-04', date: addDaysIso(-1), at: addDaysIso(-1) + 'T21:40', by: 'MGR-07', seeded: true,
            lines: [
                { sku: '2015', opening: 9000, received: 0, used: 1800, waste: 0, other: 0, expected: 7200, counted: 7200, diff: 0, notCounted: true },
                { sku: '2001', opening: 13000, received: 0, used: 900, waste: 0, other: 0, expected: 12100, counted: 12100, diff: 0, notCounted: true }
            ]
        }], 'BR-04');
    }

    // 4. ការផ្ទេរទទួលខ្វះ (រង់ចាំបញ្ជាក់)
    const trs = posRead(TRANSFERS_KEY, []) || [];
    if (!trs.some(t => t.variance && t.variance.status === 'pending')) {
        trs.push({
            id: `TR-${ymd(1)}-99`, from: 'BR-06', to: 'BR-03', status: 'received_diff',
            note: 'ខ្វះពេលទទួលនៅសាខាសែនសុខ', driver: 'សុខ ពិសិដ្ឋ',
            lines: [{ sku: 'SPG-078', qty: 48, received: 46, cost: 5, reason: 'ខូចតាមផ្លូវ' }],
            sentBy: 'STK-01', sentAt: ago(1440), receivedBy: 'MGR-05', receivedAt: ago(1200),
            receiveNote: 'បែក 2 ដបពេលដឹក',
            variance: { status: 'pending', raisedAt: ago(1200), raisedBy: 'MGR-05', lines: [{ sku: 'SPG-078', sent: 48, received: 46, diff: -2, reason: 'ខូចតាមផ្លូវ', cost: 5 }] }
        });
        posWrite(TRANSFERS_KEY, trs);
    }

    // 5. វិក្កយបត្រអ្នកផ្គត់ផ្គង់ខុសពីការបញ្ជាទិញ
    const bills = posRead('pos_ops_bills', []) || [];
    if (!bills.some(b => b.check && b.check.status === 'pending')) {
        bills.push({
            id: 'BILL-DEMO-MISMATCH', supplierId: 'SUP-01', supplierName: 'ក្រុមហ៊ុន ភេសជ្ជៈកម្ពុជា',
            poId: 'PO-DEMO-WH', supplierInvoice: 'KB-99210', branchId: 'BR-06',
            date: addDaysIso(-1), due: addDaysIso(13), status: 'open', seeded: true,
            lines: [{ sku: 'SPG-026', qty: 120, cost: 1.20 }], payments: [],
            check: { status: 'pending', flags: [{ sku: 'SPG-026', kind: 'price', billed: 1.20, expected: 1.00, extra: 24.00 }], at: ago(95) }
        });
        posWrite('pos_ops_bills', bills);
    }

    posWrite('pos_demo_overview_v1', 'v1');
}

/* ===== ឧបករណ៍បញ្ជរដែលបានចុះឈ្មោះ =====
   ម្ចាស់ក្រុមហ៊ុនចុះឈ្មោះកុំព្យូទ័របញ្ជរម្តង (ការកំណត់ → ឧបករណ៍បញ្ជរ)។ ឧបករណ៍ចងចាំហាង និងបញ្ជររបស់ខ្លួន
   ដូច្នេះអ្នកគិតលុយចូលដោយលេខកូដ PIN 6 ខ្ទង់តែប៉ុណ្ណោះ (PIN ត្រូវមិនជាន់គ្នាតែក្នុងហាងមួយ)។
   ឧបករណ៍ដែលមិនបានចុះឈ្មោះ (ទូរស័ព្ទ ឬកុំព្យូទ័រផ្ទាល់ខ្លួន) ចូលបានតែដោយអ៊ីមែល ឬលេខទូរស័ព្ទ + ពាក្យសម្ងាត់។
   ដកឧបករណ៍ចេញ (ឧ. បាត់) = ការចូលដោយ PIN លើឧបករណ៍នោះឈប់ភ្លាម។
   ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេផ្តល់សោឧបករណ៍ · គំរូនេះ៖ pos_devices (បញ្ជី) + pos_device (ឧបករណ៍នេះ) */
const DEVICES_KEY = 'pos_devices';
const THIS_DEVICE_KEY = 'pos_device';

function deviceList() {
    return posRead(DEVICES_KEY, []);
}

function thisDevice() {
    const id = posRead(THIS_DEVICE_KEY, null);
    return id ? deviceList().find(d => d.id === id) || null : null;
}

/* បញ្ជរមួយ = ឧបករណ៍មួយ · ចុះឈ្មោះថ្មីលើបញ្ជរដដែល ជំនួសឧបករណ៍ចាស់ */
function registerThisDevice(shopId, register, byId, branchId) {
    const old = thisDevice();
    const list = deviceList().filter(d => !(old && d.id === old.id) && !(d.shopId === shopId && d.register === register));
    const dev = { id: newId('DEV'), shopId, branchId: branchId || (shopId === ACTIVE_SHOP_ID ? ACTIVE_BRANCH_ID : 'BR-01'), register, at: isoLocal(new Date()), by: byId };
    list.push(dev);
    posWrite(DEVICES_KEY, list);
    posWrite(THIS_DEVICE_KEY, dev.id);
    return dev;
}

function removeDevice(id) {
    posWrite(DEVICES_KEY, deviceList().filter(d => d.id !== id));
}

/* ចូលដោយ PIN លើឧបករណ៍ដែលបានចុះឈ្មោះ៖ រកតែក្នុងចំណោមសមាជិកហាងរបស់ឧបករណ៍ */
/* បញ្ជរនៃសាខាមួយ៖ បុគ្គលិកនៃសាខានោះ ឬម្ចាស់ក្រុមហ៊ុន */
/* បញ្ជរកំពុងប្រើ៖ ថតប្រាក់បើកលើបញ្ជរនេះដោយអ្នកផ្សេង → មានតែម្ចាស់ថតប្រាក់ចូលបាន (រួមទាំងអ្នកគ្រប់គ្រង និងម្ចាស់ក្រុមហ៊ុន)
   អ្នកផ្សេងប្រើបញ្ជរទំនេរ · ការអនុម័តនៅបញ្ជរនេះប្រើផ្ទាំង PIN អ្នកគ្រប់គ្រង មិនមែនការចូលប្រើ */
function tillBusyFor(p, dev) {
    if (!p || !dev) return null;
    const open = (posReadAt('pos_shifts', [], dev.branchId || 'BR-01', dev.shopId) || [])
        .find(s => s.status === 'open' && s.register === dev.register);
    return open && open.cashierId !== p.id ? open : null;
}

/* បញ្ជរទំនេរក្នុងសាខានៃបញ្ជរនេះ (គ្មានថតប្រាក់បើក) */
function freeTillsNear(dev) {
    if (!dev) return [];
    const busy = (posReadAt('pos_shifts', [], dev.branchId || 'BR-01', dev.shopId) || []).filter(s => s.status === 'open').map(s => s.register);
    return branchRegisters(dev.branchId || 'BR-01').filter(r => r !== dev.register && !busy.includes(r));
}

function verifyPinLogin(pin, shopId, branchId) {
    const dev = { shopId, branchId: branchId || 'BR-01' };
    return ALL_STAFF.find(p => p.active && !loginBlockReason(p, dev) && verifyPin(p.id, pin)) || null;
}

/* ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម (BMS)៖ ចាប់ផ្តើមជាទំព័រចូលប្រើទូទៅ (មិនចាក់សោជាបញ្ជរ POS-01 ទេ)
   បញ្ជរ DEV-01 នៅតែបានចុះឈ្មោះក្នុងបញ្ជីឧបករណ៍ហាង · អាចជ្រើសរបៀបបញ្ជរក្នុងផ្ទាំងគំរូ ដើម្បីសាកល្បង PIN */
(function seedDevice() {
    const devSeeds = [
        { id: 'DEV-01', shopId: 'SHOP-01', branchId: 'BR-01', register: 'POS-01', at: addDaysIso(-25) + 'T08:30', by: 'ADM-01' },
        { id: 'DEV-02', shopId: 'SHOP-01', branchId: 'BR-01', register: 'POS-02', at: addDaysIso(-24) + 'T09:00', by: 'ADM-01' },
        { id: 'DEV-04', shopId: 'SHOP-01', branchId: 'BR-02', register: 'POS-04', at: addDaysIso(-20) + 'T09:15', by: 'ADM-01' },
        { id: 'DEV-06', shopId: 'SHOP-01', branchId: 'BR-03', register: 'POS-06', at: addDaysIso(-18) + 'T10:00', by: 'ADM-01' },
        { id: 'DEV-07', shopId: 'SHOP-01', branchId: 'BR-04', register: 'POS-07', at: addDaysIso(-15) + 'T08:45', by: 'ADM-01' }
    ];
    if (posRead(DEVICES_KEY, null) === null) {
        posWrite(DEVICES_KEY, devSeeds);
        posWrite(THIS_DEVICE_KEY, null);
        posWrite('pos_devices_seed_v2', true);
    } else if (!posRead('pos_devices_seed_v2', false)) {
        const cur = posRead(DEVICES_KEY, []) || [];
        const regs = new Set(cur.map(d => `${d.shopId}|${d.register}`));
        posWrite(DEVICES_KEY, cur.concat(devSeeds.filter(d => !regs.has(`${d.shopId}|${d.register}`))));
        posWrite('pos_devices_seed_v2', true);
    }
    if (!posRead('pos_bms_login_v1', false)) {
        posWrite('pos_bms_login_v1', true);
        if (posRead(THIS_DEVICE_KEY, null) === 'DEV-01') posWrite(THIS_DEVICE_KEY, null);
    }
})();

function posLogout() {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* មិនអាចសម្អាត */ }
    returnScopeClear();
}

function isManagerId(id) {
    const p = personById(id);
    return !!p && p.role === 'manager';
}

function isAdminId(id) {
    const p = personById(id);
    return !!p && p.role === 'admin';
}

/* ប្រភេទតួនាទី (admin manager cashier …) សម្រាប់រូបរាង · '' = តួនាទីមិនស្គាល់ (គ្មានសិទ្ធិ) · សិទ្ធិពិតពិនិត្យដោយ can() */
function roleOf(id) {
    const p = personById(id);
    return p ? p.role || '' : '';
}

/* ផ្ទាំងកម្មវិធី (ជម្រើសបន្ថែមនៅរបារខាងលើសម្រាប់តួនាទីដែលប្រើម៉ូឌុលច្រើន)
   បន្ទាប់ពីចូលប្រើ ប្រព័ន្ធបញ្ជូនទៅផ្ទាំងដើមរបស់តួនាទីនីមួយៗដោយផ្ទាល់ (ROLE_HOME / roleHomeOf) */
const APP_HOME = 'apps/home/home.html';

/* ===== កាលវិភាគវេន =====
   កាលវិភាគកំណត់តែ «អ្នកណាធ្វើវេនណា» (អតិបរមា = ចំនួនបញ្ជរ)។ អ្នកគិតលុយជ្រើសបញ្ជរទំនេរណាមួយ
   ពេលបើកវេន ហើយបញ្ជរនោះជាប់នឹងគាត់រហូតដល់បិទវេន (មួយថត មួយអ្នកទទួលខុសត្រូវ — ស្រាវជ្រាវ §11)។
   អ្នកគ្រប់គ្រងអាចភ្ជាប់បុគ្គលិកម្នាក់ទៅបញ្ជរជាក់លាក់ (pin: true, register) ពេលចាំបាច់។ */

const ROSTER_KEY = 'pos_roster';

function rosterKey(dateStr, code) {
    return `${dateStr}|${code}`;
}

/* កាលវិភាគលំនាំដើមនៃថ្ងៃមួយ = បុគ្គលិកដែលមានវេនប្រចាំជាវេននេះ ហើយមិនមែនថ្ងៃឈប់ */
function defaultRoster(dateStr, code) {
    const dow = new Date(dateStr + 'T12:00').getDay();
    const defs = posSettings().staffDefaults || {};
    const owners = CASHIERS.concat(MANAGERS).filter(p => defs[p.id] && defs[p.id].template === code);
    const list = owners.filter(p => Number(defs[p.id].dayOff) !== dow)
        .map(p => ({ cashierId: p.id }));
    // ថ្ងៃឈប់សម្រាករបស់អ្នកគិតលុយ៖ អ្នកគ្រប់គ្រងឈរបញ្ជរជំនួស (ហាងតូចមិនទុកវេនទទេ)
    // ឆ្លាស់គ្នារវាងអ្នកគ្រប់គ្រង · ថ្ងៃមួយមានតែម្នាក់ជំនួស ដូច្នេះមិនលើស 12 ម៉ោង
    if (!list.length && owners.length && MANAGERS.length) {
        const off = owners[0];
        const day = Math.floor(new Date(dateStr + 'T12:00').getTime() / 86400000);
        list.push({ cashierId: MANAGERS[day % MANAGERS.length].id, cover: true });
    }
    return list;
}

/* បញ្ជរដើមរបស់បុគ្គលិក (តាមលំដាប់បុគ្គលិក) · ថេរ ដើម្បីឱ្យប្រវត្តិគំរូមិនផ្លាស់ប្តូរ */
function homeRegister(personId) {
    const i = CASHIERS.concat(MANAGERS).findIndex(p => p.id === personId);
    return REGISTERS[Math.max(0, i) % REGISTERS.length];
}

/* បញ្ជរដែលបុគ្គលិកប្រើជាធម្មតា៖ បញ្ជរចុងក្រោយដែលបានបើក បើគ្មាន បញ្ជរដើម */
function usualRegister(personId) {
    const last = posRead(POS_KEYS.shifts, []).filter(s => s.cashierId === personId)
        .sort((a, b) => b.openedAt.localeCompare(a.openedAt))[0];
    return last ? last.register : homeRegister(personId);
}

/* កន្លែងអង្គុយនៃវេនមួយ៖ ថតប្រាក់ដែលបើករួច → បញ្ជរដែលភ្ជាប់ → បញ្ជរធម្មតា → បញ្ជរទំនេរដំបូង
   ប្រើសម្រាប់ប្រវត្តិគំរូ និងការបង្ហាញ · កាលវិភាគខ្លួនឯងមិនរក្សាបញ្ជរទេ លើកលែងតែភ្ជាប់ */
function rosterSeats(dateStr, code) {
    const list = rosterFor(dateStr, code);
    const drawers = posRead(POS_KEYS.shifts, []).filter(s => s.date === dateStr && s.templateCode === code);
    const used = new Set();
    const seat = {};
    list.forEach(a => {
        const d = drawers.find(s => s.cashierId === a.cashierId);
        if (d) { seat[a.cashierId] = d.register; used.add(d.register); }
    });
    list.forEach(a => {
        if (!seat[a.cashierId] && a.pin && a.register && !used.has(a.register)) { seat[a.cashierId] = a.register; used.add(a.register); }
    });
    list.forEach(a => {
        if (seat[a.cashierId]) return;
        const u = homeRegister(a.cashierId);
        const r = !used.has(u) ? u : REGISTERS.find(x => !used.has(x));
        if (r) { seat[a.cashierId] = r; used.add(r); }
    });
    return list.filter(a => seat[a.cashierId]).map(a => Object.assign({}, a, { register: seat[a.cashierId] }));
}

/* ផ្លាស់បុគ្គលិកទៅវេនផ្សេងសម្រាប់ថ្ងៃមួយ (ជំនួសវេន)៖ ដកចេញពីវេនផ្សេងទៀតក្នុងថ្ងៃនោះ
   ហើយបន្ថែមទៅវេនថ្មី ជាមួយសញ្ញា cover ដើម្បីបង្ហាញថាមិនមែនវេនប្រចាំ
   pin = បញ្ជរភ្ជាប់ (មិនចាំបាច់) · meta.replace = អ្នកដែលត្រូវដកចេញ ពេលវេនពេញ */
function assignShift(dateStr, code, personId, pin, meta) {
    let movedFrom = '';
    shiftTemplates().forEach(t => {
        if (t.code === code) return;
        const list = rosterFor(dateStr, t.code);
        if (list.some(a => a.cashierId === personId)) {
            // P21: វេនដែលចាប់ផ្តើមរួច (កំពុងធ្វើ ឬជាប្រវត្តិ) មិនត្រូវដកចេញឡើយ · នេះជាវេនទ្វេ មិនមែនការផ្លាស់
            const hasDrawer = posRead(POS_KEYS.shifts, []).some(s => s.cashierId === personId && s.date === dateStr && s.templateCode === t.code);
            if (!hasDrawer && dateAt(dateStr, t.start) > new Date()) {
                saveRoster(dateStr, t.code, list.filter(a => a.cashierId !== personId));
                movedFrom = t.code;
            }
        }
    });
    const def = (posSettings().staffDefaults || {})[personId];
    const isDefault = def && def.template === code;
    const curList = rosterFor(dateStr, code);
    const replaced = meta && meta.replace && curList.some(a => a.cashierId === meta.replace && a.cashierId !== personId) ? meta.replace : '';
    // មួយបញ្ជរ មួយអ្នកក្នុងវេន៖ មិនអាចភ្ជាប់បញ្ជរដែលអ្នកផ្សេងកំពុងប្រើ ឬបានភ្ជាប់រួច (លើកលែងអ្នកដែលត្រូវជំនួស)
    const owner = pin ? rosterTakenRegisters(dateStr, code, personId)[pin] : '';
    if (owner && owner !== replaced) return { error: `${pin} ជារបស់ ${personName(owner)} ក្នុងវេននេះ` };
    const list = curList.filter(a => a.cashierId !== personId && a.cashierId !== replaced);
    const extra = Object.assign({}, meta || {});
    delete extra.replace;
    const entry = Object.assign({ cashierId: personId }, pin ? { register: pin, pin: true } : {}, isDefault ? {} : { cover: true }, extra, { at: isoLocal(new Date()) });
    list.push(entry);
    saveRoster(dateStr, code, list);
    const actorId = (meta && meta.by) || currentActorId();
    const tpl = shiftTemplates().find(t => t.code === code);
    logPosEvent('roster_assign', {
        date: dateStr,
        templateCode: code,
        templateName: tpl ? tpl.name : code,
        personId,
        register: pin || '',
        reason: (meta && meta.reason) || '',
        movedFrom,
        replaced,
        actorId
    });
    return { movedFrom, replaced };
}

function unassignShift(dateStr, code, personId, meta) {
    const list = rosterFor(dateStr, code).slice();
    const idx = list.findIndex(a => a.cashierId === personId);
    if (idx < 0) return null;
    const [removed] = list.splice(idx, 1);
    saveRoster(dateStr, code, list);
    const actorId = (meta && meta.by) || currentActorId();
    const tpl = shiftTemplates().find(t => t.code === code);
    logPosEvent('roster_remove', {
        date: dateStr,
        templateCode: code,
        templateName: tpl ? tpl.name : code,
        personId,
        register: removed.pin ? removed.register : '',
        actorId
    });
    return { removed };
}

function undoRosterAction(action) {
    if (!action) return;
    if (action.type === 'remove' && action.entry) {
        const list = rosterFor(action.date, action.code).slice();
        if (!list.some(a => a.cashierId === action.entry.cashierId)) {
            list.push(action.entry);
            saveRoster(action.date, action.code, list);
            logPosEvent('roster_undo', {
                date: action.date,
                templateCode: action.code,
                personId: action.entry.cashierId,
                note: `បានដាក់ ${personName(action.entry.cashierId)} ចូលកាលវិភាគវិញ`
            });
        }
    } else if (action.type === 'assign') {
        const list = rosterFor(action.date, action.code).filter(a => a.cashierId !== action.personId);
        if (action.replaced) {
            list.push({ cashierId: action.replaced, cover: true });
        }
        saveRoster(action.date, action.code, list);
        if (action.movedFrom) {
            const prevList = rosterFor(action.date, action.movedFrom).slice();
            if (!prevList.some(a => a.cashierId === action.personId)) {
                prevList.push({ cashierId: action.personId, cover: true });
                saveRoster(action.date, action.movedFrom, prevList);
            }
        }
        logPosEvent('roster_undo', {
            date: action.date,
            templateCode: action.code,
            personId: action.personId,
            note: `បានលុបចោលការចាត់តាំង ${personName(action.personId)}`
        });
    }
}

function rosterFor(dateStr, code) {
    const all = posRead(ROSTER_KEY, {});
    const k = rosterKey(dateStr, code);
    if (!Object.prototype.hasOwnProperty.call(all, k)) return defaultRoster(dateStr, code);
    // កាលវិភាគចាស់រក្សាបញ្ជរគ្រប់ធាតុ · ឥឡូវរក្សាតែបញ្ជរដែលភ្ជាប់
    return all[k].map(a => (a.register && !a.pin) ? Object.assign({}, a, { register: undefined }) : a);
}

/* បញ្ជរដែលជាប់ក្នុងវេនមួយ៖ ថតប្រាក់កំពុងបើកក្នុងវេននោះ ឬអ្នកដែលភ្ជាប់ · { register: personId }
   មួយបញ្ជរ មួយអ្នកក្នុងវេនមួយ */
function rosterTakenRegisters(dateStr, code, exceptPersonId) {
    const drawers = typeof mgrAllShifts === 'function' ? mgrAllShifts() : posRead(POS_KEYS.shifts, []);
    const taken = {};
    drawers.filter(s => s.status === 'open' && s.date === dateStr && s.templateCode === code && s.cashierId !== exceptPersonId)
        .forEach(s => { taken[s.register] = s.cashierId; });
    rosterFor(dateStr, code).filter(a => a.pin && a.register && a.cashierId !== exceptPersonId && !taken[a.register])
        .forEach(a => { taken[a.register] = a.cashierId; });
    return taken;
}

function isRosterFull(dateStr, code) {
    return rosterFor(dateStr, code).length >= REGISTERS.length;
}

function isRosterCustom(dateStr, code) {
    return Object.prototype.hasOwnProperty.call(posRead(ROSTER_KEY, {}), rosterKey(dateStr, code));
}

function saveRoster(dateStr, code, list) {
    const all = posRead(ROSTER_KEY, {});
    all[rosterKey(dateStr, code)] = list;
    posWrite(ROSTER_KEY, all);
}

/* វេនបច្ចុប្បន្ន ឬវេនបន្ទាប់ដែលត្រូវប្រើកាលវិភាគ */
function rosterSlotNow() {
    const now = new Date();
    const tpl = templateAt(now) || shiftTemplates().find(t => minutesOf(t.start) > now.getHours() * 60 + now.getMinutes()) || lastStartedTemplate(now) || shiftTemplates()[0];
    return tpl ? { date: templateDateFor(tpl, now), template: tpl } : null;
}

function assignmentFor(personId) {
    const slot = rosterSlotNow();
    if (!slot) return null;
    const a = rosterFor(slot.date, slot.template.code).find(x => x.cashierId === personId);
    return a ? Object.assign({ date: slot.date, template: slot.template }, a) : null;
}

/* បញ្ជររបស់អ្នកចូលប្រើ៖ ថតប្រាក់ដែលកំពុងបើកផ្ទាល់ខ្លួន → បញ្ជរដែលស្នើ (អ្នកគិតលុយអាចប្តូរនៅទំព័របើកវេន) */
/* កុំព្យូទ័របញ្ជរដែលបានចុះឈ្មោះក្នុងហាង និងសាខានេះ = បញ្ជរមួយថេរ (មួយកុំព្យូទ័រ មួយថតប្រាក់)
   '' = មិនមែនបញ្ជរ (ឧ. អ្នកគ្រប់គ្រងលើកុំព្យូទ័រផ្ទាល់ខ្លួន) → ជ្រើសបញ្ជរបាន */
function deviceRegister() {
    const d = thisDevice();
    return d && d.shopId === ACTIVE_SHOP_ID && (d.branchId || 'BR-01') === ACTIVE_BRANCH_ID && REGISTERS.includes(d.register) ? d.register : '';
}

function resolveRegister(personId) {
    // នៅលើបញ្ជរ៖ ទំព័រអ្នកគិតលុយធ្វើការតែលើថតប្រាក់នៃបញ្ជរនេះ មិនមែនវេនដែលបើកនៅបញ្ជរផ្សេង
    const devReg = deviceRegister();
    if (devReg) return devReg;
    const open = posRead(POS_KEYS.shifts, []).find(s => s.status === 'open' && s.cashierId === personId);
    if (open) return open.register;
    return suggestRegister(personId);
}

/* បញ្ជរដែលអាចបើកបាន = គ្មានថតប្រាក់កំពុងបើក */
function busyRegisters() {
    return posRead(POS_KEYS.shifts, []).filter(s => s.status === 'open');
}

/* បញ្ជរដែលស្នើ៖ បញ្ជរភ្ជាប់ → បញ្ជរធម្មតា → បញ្ជរទំនេរដែលអ្នកផ្សេងក្នុងវេនមិនភ្ជាប់ → បញ្ជរទំនេរដំបូង */
function suggestRegister(personId, dateStr, code) {
    const slot = dateStr ? { date: dateStr, template: { code } } : rosterSlotNow();
    const list = slot ? rosterFor(slot.date, slot.template.code) : [];
    const busy = busyRegisters().map(s => s.register);
    const free = r => r && !busy.includes(r);
    // ឧបករណ៍ដែលបានចុះឈ្មោះ = បញ្ជរពិតដែលអ្នកចូលប្រើកំពុងឈរ · បើកវេនបានតែលើបញ្ជរនេះ (ទោះកំពុងប្រើក៏ដោយ → បង្ហាញថាជាប់)
    const me = posRead(SESSION_KEY, null) || {};
    const devReg = deviceRegister();
    if (devReg && me.userId === personId) return devReg;
    const mine = list.find(a => a.cashierId === personId);
    if (mine && mine.pin && free(mine.register)) return mine.register;
    const pinnedByOthers = list.filter(a => a.pin && a.cashierId !== personId).map(a => a.register);
    const u = usualRegister(personId);
    if (free(u) && !pinnedByOthers.includes(u)) return u;
    return REGISTERS.find(r => free(r) && !pinnedByOthers.includes(r))
        || REGISTERS.find(free) || REGISTERS[REGISTERS.length - 1];
}

const SESSION = posSession();
/* ហាងដែលកំពុងប្រើ៖ វគ្គចូលប្រើ → ឧបករណ៍បញ្ជរ → ហាងទីមួយ · ឈ្មោះ សាខា ឡូហ្គោលើគ្រប់ទំព័រមកពី MERCHANT */
const CURRENT_SHOP_ID = (SESSION && SESSION.shopId) || (thisDevice() || {}).shopId || 'SHOP-01';
Object.assign(MERCHANT, shopById(CURRENT_SHOP_ID) || {});
MERCHANT.logo = (shopById(CURRENT_SHOP_ID) || {}).logo || '';
// សាខាដែលកំពុងប្រើ៖ ឈ្មោះលើវិក្កយបត្រ អេក្រង់អតិថិជន និងរបារចំហៀង
if (CURRENT_SHOP_ID === ACTIVE_SHOP_ID) {
    const br = currentBranch();
    MERCHANT.branchId = br.id;
    MERCHANT.branch = br.name;
    if (br.phone) MERCHANT.phone = br.phone;
}
const ME_CASHIER = SESSION ? SESSION.userId : 'CAS-01';
// ម្ចាស់ក្រុមហ៊ុន អ្នកគ្រប់គ្រង និងតួនាទីឯកទេស (Sales · Purchaser · Finance) កត់ត្រាសកម្មភាពក្នុងនាមខ្លួនឯង
const ME_MANAGER = SESSION ? SESSION.userId : 'MGR-01';
let MY_REGISTER = resolveRegister(ME_CASHIER); // គណនាឡើងវិញក្រោយ ensurePosSeed() ខាងក្រោម

/* ការពារទំព័រតាមសិទ្ធិ (PAGE_PERMS + can)៖
   មិនទាន់ចូលប្រើ → ទំព័រចូលប្រើ · តួនាទីមិនស្គាល់ → ចាកចេញ + សារ · គ្មានសិទ្ធិ → ផ្ទាំងដើម + សារពន្យល់
   ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេបដិសេធ API (403) មិនមែនតែបញ្ជូនទំព័រចេញទេ */
const PAGE_ALLOWED = (function guardPage() {
    const path = location.pathname;
    const perms = pagePerms(path);
    if (perms === null) return true;
    if (!SESSION) {
        location.replace(`../../index.html?next=${encodeURIComponent(path.split('/').slice(-3).join('/'))}`);
        return false;
    }
    if (!roleOfPerson(personById(SESSION.userId))) {
        posLogout();
        flashToast('តួនាទីរបស់លោកអ្នកមិនត្រឹមត្រូវ ឬត្រូវបានលុប · សូមទាក់ទងម្ចាស់ក្រុមហ៊ុន', 'error');
        location.replace('../../index.html?denied=role');
        return false;
    }
    if (!canOpenPathFor(SESSION.userId, path)) {
        // iframe (សង្ខេបសាខា)៖ គ្មានសិទ្ធិលើសាខានោះ → ឈប់ស្ងាត់ៗ កុំបញ្ជូនទៅទំព័រដើមក្នុង iframe (ជៀសវាង iframe ជាន់គ្នាគ្មានទីបញ្ចប់)
        if (window !== window.top || /\/admin\/branches\/branch-summary\.html$/.test(path)) {
            document.documentElement.innerHTML = '';
            return false;
        }
        const f = pageFeature(path);
        const off = f && typeof featureOn === 'function' && !featureOn(f);
        if (ownerBlockedPath(SESSION.userId, path)) flashToast(OWNER_POS_BLOCKED_MSG, 'info');
        else flashToast(off ? 'មុខងារនេះមិនបានបើកនៅសាខានេះទេ' : `លោកអ្នកគ្មានសិទ្ធិបើកទំព័រនេះ · ត្រូវការសិទ្ធិ «${perms.map(permLabel).join(' ឬ ')}»`, 'error');
        location.replace(`../../${homeOf(SESSION.userId)}`);
        return false;
    }
    // ហាងថ្មីដែលមិនទាន់រៀបចំ៖ ម្ចាស់ក្រុមហ៊ុនទៅជំនួយការរៀបចំមុន
    if (/(^|\/)admin\//.test(pagePathKey(path)) && !path.includes('/setup/') && can('settings.manage') && !shopSetup(CURRENT_SHOP_ID).done && !setupLater()) {
        location.replace('../../admin/setup/setup.html');
    }
    return true;
})();

/* ប៊ូតុងសកម្មភាព៖ ពិនិត្យសិទ្ធិម្តងទៀតពេលចុច (ទំព័របើកបានដោយសិទ្ធិផ្សេង) */
function requirePerm(perm, msg) {
    if (can(perm)) return true;
    if (typeof showToast === 'function') showToast(msg || `លោកអ្នកគ្មានសិទ្ធិ «${permLabel(perm)}»`, 'error');
    return false;
}


ensurePosSeed();
ensureDemoOverviewAttention();
/* ការបើកលើកដំបូង៖ ទិន្នន័យគំរូ (វេនដែលកំពុងបើក) ទើបបង្កើតខាងលើ · គណនាបញ្ជរម្តងទៀត
   កុំឱ្យអ្នកគិតលុយទទួលបញ្ជរដែលវេនគំរូទើបតែយក (ឧ. POS-01 ខណៈ POS-02 ទំនេរ) */
MY_REGISTER = resolveRegister(ME_CASHIER);
stockOpeningAt();
