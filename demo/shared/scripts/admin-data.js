/* ===== ទិន្នន័យម្ចាស់ក្រុមហ៊ុន (ផ្ទុកតែលើទំព័រ admin/* ប៉ុណ្ណោះ) =====
   ឯកសាររចនាលេខ 03៖ ថ្លៃដើម និងប្រាក់ចំណេញ មានតែម្ចាស់ក្រុមហ៊ុនប៉ុណ្ណោះដែលឃើញ។
   data.js និង manager-data.js មិនដែលផ្ទុកថ្លៃដើមទេ ដូច្នេះអ្នកគិតលុយ និងអ្នកគ្រប់គ្រងមិនអាចមើលឃើញ។
   លំដាប់ស្គ្រីប៖ ui-components → data → manager-data → admin-data → portal */

/* ថ្លៃដើមក្នុងមួយឯកតា (ដុល្លារ) — ប្រហែល 55–75% នៃតម្លៃលក់ តាមប្រភេទទំនិញ */
const COST_SEED = {
    // Cost_USD ពីឯកសារ CEO (01_Product_Master) សម្រាប់ទាំង 89 មុខ (SPG-001…SPG-089)
    'SPG-001': 5.00, 'SPG-002': 5.00, 'SPG-003': 5.00, 'SPG-004': 5.00, 'SPG-005': 5.00, 'SPG-006': 5.00,
    'SPG-007': 3.00, 'SPG-008': 5.00, 'SPG-009': 5.00, 'SPG-010': 5.00, 'SPG-011': 5.00, 'SPG-012': 5.00,
    'SPG-013': 5.00, 'SPG-014': 5.00, 'SPG-015': 5.00, 'SPG-016': 5.00, 'SPG-017': 5.00, 'SPG-018': 5.00,
    'SPG-019': 5.00, 'SPG-020': 5.00, 'SPG-021': 5.00, 'SPG-022': 2.00, 'SPG-023': 3.00, 'SPG-024': 4.00,
    'SPG-025': 1.00, 'SPG-026': 1.00, 'SPG-027': 1.00, 'SPG-028': 3.00, 'SPG-029': 3.00, 'SPG-030': 3.00,
    'SPG-031': 3.00, 'SPG-032': 5.00, 'SPG-033': 5.00, 'SPG-034': 5.00, 'SPG-035': 3.00, 'SPG-036': 5.00,
    'SPG-037': 5.00, 'SPG-038': 10.00, 'SPG-039': 5.00, 'SPG-040': 5.00, 'SPG-041': 5.00, 'SPG-042': 10.00,
    'SPG-043': 10.00, 'SPG-044': 5.00, 'SPG-045': 5.00, 'SPG-046': 5.00, 'SPG-047': 10.00, 'SPG-048': 10.00,
    'SPG-049': 10.00, 'SPG-050': 5.00, 'SPG-051': 5.00, 'SPG-052': 10.00, 'SPG-053': 10.00, 'SPG-054': 5.00,
    'SPG-055': 5.00, 'SPG-056': 5.00, 'SPG-057': 3.00, 'SPG-058': 1.00, 'SPG-059': 10.00, 'SPG-060': 10.00,
    'SPG-061': 10.00, 'SPG-062': 10.00, 'SPG-063': 10.00, 'SPG-064': 10.00, 'SPG-065': 10.00, 'SPG-066': 10.00,
    'SPG-067': 10.00, 'SPG-068': 5.00, 'SPG-069': 0.10, 'SPG-070': 5.00, 'SPG-071': 5.00, 'SPG-072': 5.00,
    'SPG-073': 5.00, 'SPG-074': 5.00, 'SPG-075': 5.00, 'SPG-076': 5.00, 'SPG-077': 5.00, 'SPG-078': 5.00,
    'SPG-079': 3.00, 'SPG-080': 10.00, 'SPG-081': 1.00, 'SPG-082': 10.00, 'SPG-083': 0.10, 'SPG-084': 0.50,
    'SPG-085': 0.50, 'SPG-086': 0.50, 'SPG-087': 7.00, 'SPG-088': 5.00, 'SPG-089': 5.00
};
if (typeof SHOP_COST_SEED !== 'undefined') Object.assign(COST_SEED, SHOP_COST_SEED);
const COSTS_KEY = 'pos_costs';
const STOCK_COSTS_KEY = 'pos_stock_costs';
const ADMIN_LOG_KEY = 'pos_admin_log';

function getStockCosts() {
    return posRead(STOCK_COSTS_KEY, {});
}

function isStockMoveConfirmed(move) {
    if (!move) return false;
    const costs = getStockCosts();
    return Boolean(costs[move.id] || move.costConfirmed);
}

/* ថ្លៃក្នុងមួយឯកតានៃចលនាស្តុក៖ ការទទួលដែលបានបញ្ជាក់ = ថ្លៃតាមវិក្កយបត្រ · ផ្សេងទៀត = ថ្លៃដើមមធ្យមនៅពេលនោះ */
function stockMoveUnitCost(move) {
    if (!move) return 0;
    const costs = getStockCosts();
    if (costs[move.id] && costs[move.id].cost != null) {
        return Number(costs[move.id].cost);
    }
    return costAt(move.sku, move.at);
}

/* ===== ថ្លៃដើមមធ្យម (មធ្យមភាគថ្លឹងទម្ងន់) =====
   ពេលម្ចាស់ក្រុមហ៊ុនបញ្ជាក់ថ្លៃដើមការទទួលស្តុក៖
   មធ្យមថ្មី = (ស្តុកមុនទទួល × មធ្យមចាស់ + ចំនួនទទួល × ថ្លៃទិញ) ÷ (ស្តុកមុនទទួល + ចំនួនទទួល)
   គណនាឡើងវិញពីប្រវត្តិរាល់ពេល (មិនរក្សាទុកលទ្ធផល) ដូច្នេះការបញ្ជាក់វិក្កយបត្រចាស់ក្រោយ ក៏នៅត្រឹមត្រូវ។
   ការលក់នីមួយៗប្រើថ្លៃដើមនៅពេលលក់ (costAt) → ការកែថ្លៃដើមថ្ងៃនេះ មិនប្តូរប្រាក់ចំណេញខែមុនទេ។
   • ការទទួលដែលមិនទាន់បញ្ជាក់ មិនប្តូរមធ្យម (ប្រើមធ្យមបច្ចុប្បន្នជាបណ្តោះអាសន្ន)
   • ម្ចាស់ក្រុមហ៊ុនកែថ្លៃដើមដោយដៃ (pos_cost_edits) = មធ្យមថ្មីចាប់ពីពេលនោះទៅ
   • ការផ្ទេររវាងសាខាមិនប្តូរមធ្យមរបស់សាខាទទួលទេ */
const COST_EDITS_KEY = 'pos_cost_edits';
let COST_TL_CACHE = null;

/* ថ្លៃដើមមុនព្រឹត្តិការណ៍ទាំងអស់៖ ថ្លៃដែលកែតាមរបៀបចាស់ (pos_costs) ឬថ្លៃគំរូ */
function baseCost(sku) {
    const legacy = posRead(COSTS_KEY, {}) || {};
    return legacy[sku] != null ? Number(legacy[sku]) : (COST_SEED[sku] || 0);
}

function costEdits() {
    return posRead(COST_EDITS_KEY, {}) || {};
}

/* { sku: [{ at, cost }] } តាមលំដាប់ពេល — រក្សាទុកក្នុង cache រហូតដល់ទិន្នន័យថ្លៃដើម ឬស្តុកប្រែប្រួល */
function costTimelines() {
    const now = Date.now();
    if (COST_TL_CACHE && now - COST_TL_CACHE.checkedAt < 500) return COST_TL_CACHE.map;
    const raw = k => { try { return localStorage.getItem(storeKey(k)) || ''; } catch (e) { return ''; } };
    const sig = [raw(STOCK_COSTS_KEY), raw(COST_EDITS_KEY), raw(COSTS_KEY),
        raw(STOCK_KEYS.moves).length, raw('pos_shift_sales').length, ACTIVE_SHOP_ID, ACTIVE_BRANCH_ID].join('|');
    if (COST_TL_CACHE && COST_TL_CACHE.sig === sig) {
        COST_TL_CACHE.checkedAt = now;
        return COST_TL_CACHE.map;
    }
    const stockCosts = getStockCosts();
    const events = {};
    const push = (sku, e) => (events[sku] = events[sku] || []).push(e);
    allStockMovesList().forEach(m => {
        // ទទួលស្តុក (ថ្លៃដើមបញ្ជាក់) ឬទទួលពីការផ្ទេរ (ថ្លៃដើមមធ្យមរបស់សាខាផ្ញើ) → មធ្យមថ្មី
        const c = m.type === 'stock_in' ? stockCosts[m.id] : m.type === 'transfer_in' && m.cost != null ? { cost: m.cost } : null;
        if (!c || c.cost == null) return;
        const qty = Number(m.qty) || 0;
        push(m.sku, { at: m.at, kind: 'in', qty, before: m.balanceAfter != null ? m.balanceAfter - qty : 0, cost: Number(c.cost) });
    });
    const edits = costEdits();
    Object.keys(edits).forEach(sku => (edits[sku] || []).forEach(e => push(sku, { at: e.at, kind: 'set', cost: Number(e.cost) })));
    const map = {};
    Object.keys(events).forEach(sku => {
        let avg = baseCost(sku);
        map[sku] = events[sku].sort((a, b) => a.at.localeCompare(b.at)).map(e => {
            if (e.kind === 'set' || !(avg > 0)) avg = e.cost;
            else {
                const before = Math.max(0, e.before);
                avg = before + e.qty > 0 ? (before * avg + e.qty * e.cost) / (before + e.qty) : e.cost;
            }
            return { at: e.at, cost: avg, kind: e.kind };
        });
    });
    COST_TL_CACHE = { sig, map, checkedAt: now };
    return map;
}

/* ថ្លៃដើមមធ្យមនៅពេលមួយ (ឧ. ពេលលក់) */
function costAt(sku, at) {
    // ភេសជ្ជៈមានរូបមន្ត = ថ្លៃគ្រឿងផ្សំនៅពេលនោះ (គ្រាប់កាហ្វេ 18 ក្រាម + ទឹកដោះគោ + កែវ)
    const p = getProduct(sku);
    if (isRecipe(p)) return p.recipe.reduce((n, r) => n + (r.qty || 0) * costAt(r.sku, at), 0);
    const tl = costTimelines()[sku];
    let cost = baseCost(sku);
    if (tl) for (const e of tl) { if (e.at <= at) cost = e.cost; else break; }
    return cost;
}

/* ថ្លៃទិញចុងក្រោយតាមវិក្កយបត្រដែលបានបញ្ជាក់ (តម្លៃដើមលំនាំដើមពេលបញ្ជាក់ការទទួលថ្មី) */
function lastPurchaseCost(sku) {
    const costs = getStockCosts();
    const last = allStockMovesList().filter(m => m.type === 'stock_in' && m.sku === sku && costs[m.id] && costs[m.id].cost != null)
        .sort((a, b) => b.at.localeCompare(a.at))[0];
    return last ? Number(costs[last.id].cost) : costOf(sku);
}

/* ថ្លៃដើមមធ្យមមុនពេលមួយ (មិនរាប់ព្រឹត្តិការណ៍នៅពេលនោះ) */
function costBefore(sku, at) {
    const tl = costTimelines()[sku];
    let cost = baseCost(sku);
    if (tl) for (const e of tl) { if (e.at < at) cost = e.cost; else break; }
    return cost;
}

/* មធ្យមថ្មីបើបញ្ជាក់ការទទួលនេះ (មើលជាមុនលើទំព័របញ្ជាក់ថ្លៃដើម) */
function previewAverage(move, unitCost) {
    const qty = Number(move.qty) || 0;
    const before = Math.max(0, move.balanceAfter != null ? move.balanceAfter - qty : 0);
    const avg = costBefore(move.sku, move.at);
    if (!(avg > 0)) return unitCost;
    return before + qty > 0 ? (before * avg + qty * unitCost) / (before + qty) : unitCost;
}

function allStockMovesList() {
    if (typeof mgrStockMoves === 'function') {
        return mgrStockMoves();
    }
    const stored = typeof storedStockMoves === 'function' ? storedStockMoves() : [];
    const histGen = typeof generateStockHistory === 'function' ? generateStockHistory() : null;
    const hist = histGen && histGen.historicMoves ? histGen.historicMoves : (Array.isArray(histGen) ? histGen : []);
    return stored.concat(hist);
}

/* លេខសម្គាល់ការទទួលស្តុកមួយ = អ្នកផ្គត់ផ្គង់ + លេខវិក្កយបត្រ
   (អ្នកផ្គត់ផ្គង់ពីរអាចប្រើលេខវិក្កយបត្រដូចគ្នា ឧ. «001» ដូច្នេះលេខវិក្កយបត្រតែឯងមិនគ្រប់គ្រាន់) */
function stockInShipmentKey(m) {
    const inv = m.invoice || m.ref || ('IN-' + (m.date || m.at.slice(0, 10)));
    return `${(m.supplier || '').trim().toLowerCase()}|${inv.trim().toLowerCase()}`;
}

/* ប្រមូលការទទួលស្តុកចូលទាំងអស់ (ទាំងទិន្នន័យផ្ទុក និងប្រវត្តិ) ចងក្រងតាមអ្នកផ្គត់ផ្គង់ + វិក្កយបត្រ */
function allStockInShipments() {
    const all = allStockMovesList().filter(m => m.type === 'stock_in');
    const groups = {};

    all.forEach(m => {
        const inv = m.invoice || m.ref || ('IN-' + (m.date || m.at.slice(0, 10)));
        const key = stockInShipmentKey(m);
        if (!groups[key]) {
            groups[key] = {
                id: key,
                invoice: inv,
                supplier: m.supplier || 'អ្នកផ្គត់ផ្គង់ទូទៅ',
                date: m.date || m.at.slice(0, 10),
                at: m.at,
                by: m.by || ME_MANAGER,
                note: m.note || '',
                lines: [],
                totalQty: 0,
                totalCost: 0,
                confirmed: true,
                unconfirmedCount: 0
            };
        }
        const g = groups[key];
        g.lines.push(m);
        g.totalQty += Number(m.qty) || 0;
        const unitCost = stockMoveUnitCost(m);
        g.totalCost += (Number(m.qty) || 0) * unitCost;
        if (!isStockMoveConfirmed(m)) {
            g.confirmed = false;
            g.unconfirmedCount += 1;
        }
        if (m.at > g.at) g.at = m.at;
    });

    return Object.values(groups).sort((a, b) => b.at.localeCompare(a.at));
}

function unconfirmedStockInCount() {
    return allStockInShipments().filter(s => !s.confirmed).length;
}

/* រកតាមលេខសម្គាល់ (អ្នកផ្គត់ផ្គង់ + វិក្កយបត្រ) · តំណចាស់ ?invoice= នៅតែដំណើរការបើវិក្កយបត្រនោះមានតែមួយ */
function findStockInShipment(id) {
    const list = allStockInShipments();
    const byId = list.find(s => s.id === id);
    if (byId) return byId;
    const byInvoice = list.filter(s => s.invoice === id);
    return byInvoice.length === 1 ? byInvoice[0] : null;
}

/* បញ្ជាក់ថ្លៃដើមសម្រាប់ការទទួលស្តុកមួយ (អ្នកផ្គត់ផ្គង់ + វិក្កយបត្រ) */
function confirmStockInShipment(id, lineCostMap, note) {
    const costs = getStockCosts();
    const shipment = findStockInShipment(id);
    const invoice = shipment ? shipment.invoice : id;
    const nowIso = isoLocal(new Date());
    const actor = typeof currentActorId === 'function' ? currentActorId() : ME_MANAGER;

    if (shipment) {
        shipment.lines.forEach(line => {
            const unitCost = Number(lineCostMap[line.id] != null ? lineCostMap[line.id] : (lineCostMap[line.sku] != null ? lineCostMap[line.sku] : stockMoveUnitCost(line)));
            // ថ្លៃដើមមធ្យមគណនាឡើងវិញពីការទទួលនេះ (costTimelines) · មិនសរសេរជាន់ថ្លៃដើមទំនិញទេ
            costs[line.id] = { cost: unitCost, by: actor, at: nowIso };
        });
    } else {
        Object.keys(lineCostMap).forEach(k => {
            const unitCost = Number(lineCostMap[k]);
            costs[k] = { cost: unitCost, by: actor, at: nowIso };
        });
    }

    posWrite(STOCK_COSTS_KEY, costs);
    COST_TL_CACHE = null;

    // កត់ត្រា costConfirmed: true តែលើបន្ទាត់នៃការទទួលនេះ (មិនមែនគ្រប់បន្ទាត់ដែលមានលេខវិក្កយបត្រដូចគ្នាទេ)
    const lineIds = new Set(shipment ? shipment.lines.map(l => l.id) : Object.keys(lineCostMap));
    const stored = typeof storedStockMoves === 'function' ? storedStockMoves() : [];
    let storedChanged = false;
    stored.forEach(m => {
        if (m.type === 'stock_in' && lineIds.has(m.id)) {
            m.costConfirmed = true;
            storedChanged = true;
        }
    });
    if (storedChanged && typeof STOCK_KEYS !== 'undefined') {
        posWrite(STOCK_KEYS.moves, stored);
    }

    adminLog('stock_cost', note || `បញ្ជាក់ថ្លៃដើមវិក្កយបត្រ ${invoice} (${Object.keys(lineCostMap).length} មុខ)`, { invoice });
}

/* គណនាតម្លៃស្តុកសរុបគិតជាថ្លៃដើម ($) */
function totalStockValueAtCost() {
    const levels = typeof onHandLevels === 'function' ? onHandLevels() : {};
    let totalValue = 0;
    let totalUnits = 0;
    let unconfirmedCount = 0;
    const negative = [];   // ស្តុកក្រោម 0 ក្នុងប្រព័ន្ធ (លក់លើសស្តុក) → មិនរាប់ក្នុងតម្លៃ ប៉ុន្តែត្រូវរាប់ស្តុក
    const byCategory = {};
    const productList = [];

    CATEGORIES.filter(c => c.id !== 'all').forEach(c => {
        byCategory[c.id] = { id: c.id, label: c.label, units: 0, value: 0, products: 0 };
    });

    // ភេសជ្ជៈមានរូបមន្តគ្មានស្តុកផ្ទាល់ខ្លួន (តម្លៃនៅក្នុងគ្រឿងផ្សំរួចហើយ)
    PRODUCTS.filter(p => !isRecipe(p)).forEach(p => {
        const qty = levels[p.sku] != null ? levels[p.sku] : (p.opening || 0);
        const cost = costOf(p.sku);
        const val = Math.max(0, qty) * cost;
        const status = typeof stockStatusOf === 'function' ? stockStatusOf(p, qty) : 'ok';
        // គ្មានថ្លៃដើម = តម្លៃស្តុកមិនពេញលេញ (ម្ចាស់ក្រុមហ៊ុនត្រូវបញ្ចូលថ្លៃដើម)
        const confirmed = cost > 0;

        totalValue += val;
        totalUnits += Math.max(0, qty);
        if (!confirmed) unconfirmedCount += 1;
        if (qty < 0) negative.push({ sku: p.sku, name: p.name, qty, unit: p.unit });

        if (byCategory[p.category]) {
            byCategory[p.category].units += Math.max(0, qty);
            byCategory[p.category].value += val;
            byCategory[p.category].products += 1;
        }

        productList.push({
            sku: p.sku,
            name: p.name,
            category: p.category,
            unit: p.unit,
            price: p.price,
            cost,
            qty,
            value: val,
            status,
            confirmed,
            minStock: p.minStock || 5,
            reorderQty: p.reorderQty || 12
        });
    });

    return {
        totalValue,
        totalUnits,
        productCount: PRODUCTS.length,
        unconfirmedCount,
        negative,
        byCategory: Object.values(byCategory),
        products: productList
    };
}

function shrinkReasonLabel(rk) {
    if (rk === 'count_shortage') return 'ខ្វះពេលរាប់ស្តុក';
    if (rk === 'transfer_short') return 'ខ្វះពេលផ្ទេរ';
    if (rk === 'count_surplus') return 'រាប់លើសពេលរាប់ស្តុក';
    if (rk === 'damaged_return') return 'ទំនិញប្រគល់វិញខូច';
    return STOCK_ADJUST_REASONS[rk] ? STOCK_ADJUST_REASONS[rk].label : rk;
}

/* របាយការណ៍ការខាតបង់ស្តុក ($) តាមចន្លោះកាលបរិច្ឆេទ */
function shrinkageStats(range) {
    const all = allStockMovesList();
    const startStr = toIsoDateStr(range && range.start);
    const endStr = toIsoDateStr(range && range.end);

    const list = [];
    const gains = [];   // រកឃើញវិញ · រាប់លើស → កាត់បន្ថយការខាតបង់សុទ្ធ
    // ទំនិញប្រគល់វិញខូច៖ ទទួលខុសត្រូវដោយអ្នកគិតលុយដែលលក់ (មិនមែនអ្នកគ្រប់គ្រងដែលអនុម័ត)
    let saleById = null;
    // លេខវិក្កយបត្រអាចដដែលក្នុងវេនផ្សេងគ្នា → រកតាមវិក្កយបត្រ + វេន
    const saleCashier = (id, shiftId) => {
        if (!saleById) {
            saleById = {};
            (typeof mgrAllSales === 'function' ? mgrAllSales() : liveSales()).forEach(x => { saleById[`${x.id}|${x.shiftId}`] = x; });
        }
        return (saleById[`${id}|${shiftId}`] || {}).cashierId || '';
    };
    all.forEach(m => {
        const mDate = (m.date || m.at.slice(0, 10));
        if (startStr && mDate < startStr) return;
        if (endStr && mDate > endStr) return;

        let isShrink = false;
        let shrinkReason = m.reason || '';
        let by = m.by || ME_MANAGER;

        if (m.type === 'adjust' && STOCK_ADJUST_REASONS[m.reason] && STOCK_ADJUST_REASONS[m.reason].shrink) {
            isShrink = true;
            if (m.reason === 'damaged' && m.saleId) {
                shrinkReason = 'damaged_return';
                by = saleCashier(m.saleId, m.shiftId) || by;
            }
        } else if (m.type === 'count' && m.qty < 0) {
            isShrink = true;
            shrinkReason = 'count_shortage';
        } else if ((m.type === 'adjust' && m.reason === 'found') || (m.type === 'count' && m.qty > 0)) {
            const p = getProduct(m.sku);
            const unitCost = stockMoveUnitCost(m);
            gains.push({ id: m.id, sku: m.sku, name: p ? p.name : m.sku, unit: p ? p.unit : 'ឯកតា', qty: Math.abs(m.qty), unitCost,
                costValue: Math.abs(m.qty) * unitCost, reason: m.type === 'count' ? 'count_surplus' : 'found', by, at: m.at });
        }

        if (isShrink) {
            const p = getProduct(m.sku);
            const unitCost = stockMoveUnitCost(m);
            const qty = Math.abs(m.qty);
            const costValue = qty * unitCost;
            const retailValue = qty * (p ? p.price : 0);

            list.push({
                id: m.id,
                sku: m.sku,
                name: p ? p.name : m.sku,
                category: p ? p.category : '',
                unit: p ? p.unit : 'ឯកតា',
                qty,
                unitCost,
                costValue,
                retailValue,
                reason: shrinkReason,
                by,
                at: m.at,
                ref: m.ref || '',
                note: m.note || ''
            });
        }
    });

    // ខ្វះពេលផ្ទេរ: ស្តុកចេញពីសាខានេះ តែសាខាទទួលរាប់បានតិចជាង → ខាតរបស់សាខាផ្ញើ
    if (typeof shopTransfers === 'function') {
        shopTransfers().filter(t => t.from === ACTIVE_BRANCH_ID && t.status === 'received').forEach(t => {
            const tDate = (t.receivedAt || t.sentAt).slice(0, 10);
            if ((startStr && tDate < startStr) || (endStr && tDate > endStr)) return;
            t.lines.forEach(l => {
                const qty = l.qty - (l.received || 0);
                if (qty <= 0) return;
                const p = getProduct(l.sku);
                const unitCost = costOf(l.sku);
                list.push({ id: `${t.id}-${l.sku}`, sku: l.sku, name: p ? p.name : l.sku, category: p ? p.category : '', unit: p ? p.unit : 'ឯកតា',
                    qty, unitCost, costValue: qty * unitCost, retailValue: qty * (p ? p.price : 0), reason: 'transfer_short',
                    by: t.sentBy, at: t.receivedAt || t.sentAt, ref: t.id, note: `ផ្ទេរទៅ ${branchName(t.to)}` });
            });
        });
    }

    list.sort((a, b) => b.at.localeCompare(a.at));

    const totalValue = list.reduce((s, x) => s + x.costValue, 0);
    const totalQty = list.reduce((s, x) => s + x.qty, 0);
    const totalRetail = list.reduce((s, x) => s + x.retailValue, 0);

    const byReason = {};
    const byStaff = {};
    const byCategory = {};
    const byProduct = {};

    list.forEach(x => {
        // មូលហេតុ
        const rk = x.reason || 'other';
        const rLabel = shrinkReasonLabel(rk);
        byReason[rk] = byReason[rk] || { key: rk, label: rLabel, count: 0, qty: 0, value: 0 };
        byReason[rk].count += 1;
        byReason[rk].qty += x.qty;
        byReason[rk].value += x.costValue;

        // បុគ្គលិក
        const sk = x.by || ME_MANAGER;
        byStaff[sk] = byStaff[sk] || { key: sk, label: personName(sk), count: 0, qty: 0, value: 0 };
        byStaff[sk].count += 1;
        byStaff[sk].qty += x.qty;
        byStaff[sk].value += x.costValue;

        // ប្រភេទ
        const ck = x.category || 'other';
        byCategory[ck] = byCategory[ck] || { key: ck, label: categoryLabel(ck), count: 0, qty: 0, value: 0 };
        byCategory[ck].count += 1;
        byCategory[ck].qty += x.qty;
        byCategory[ck].value += x.costValue;

        // មុខទំនិញ
        byProduct[x.sku] = byProduct[x.sku] || { sku: x.sku, name: x.name, count: 0, qty: 0, value: 0, unit: x.unit };
        byProduct[x.sku].count += 1;
        byProduct[x.sku].qty += x.qty;
        byProduct[x.sku].value += x.costValue;
    });

    // រកឃើញវិញ តាមមូលហេតុ (បង្ហាញជាបន្ទាត់កាត់បន្ថយ)
    const gainByReason = {};
    gains.forEach(g => {
        const r = gainByReason[g.reason] = gainByReason[g.reason] || { key: g.reason, label: shrinkReasonLabel(g.reason), count: 0, qty: 0, value: 0 };
        r.count += 1;
        r.qty += g.qty;
        r.value += g.costValue;
    });
    const gainValue = gains.reduce((n, g) => n + g.costValue, 0);

    return {
        totalValue,
        totalQty,
        totalRetail,
        gainValue,
        netValue: totalValue - gainValue,
        gains,
        gainByReason: Object.values(gainByReason).sort((a, b) => b.value - a.value),
        eventsCount: list.length,
        byReason: Object.values(byReason).sort((a, b) => b.value - a.value),
        byStaff: Object.values(byStaff).sort((a, b) => b.value - a.value),
        byCategory: Object.values(byCategory).sort((a, b) => b.value - a.value),
        byProduct: Object.values(byProduct).sort((a, b) => b.value - a.value),
        list
    };
}

/* ===== កំណត់ហេតុសវនកម្ម — រួមបញ្ចូលការអនុម័ត ការកំណត់ បុគ្គលិក ទំនិញ ស្តុក និងព្រឹត្តិការណ៍សំខាន់ៗ ===== */

const AUDIT_KINDS = {
    approval: { label: 'ការអនុម័ត', icon: 'fa-shield-halved', tone: 'slate' },
    settings: { label: 'ការកំណត់', icon: 'fa-sliders', tone: 'slate' },
    staff: { label: 'បុគ្គលិក', icon: 'fa-user-gear', tone: 'slate' },
    catalog: { label: 'ទំនិញ និងតម្លៃ', icon: 'fa-tag', tone: 'slate' },
    stock: { label: 'ស្តុកទំនិញ', icon: 'fa-boxes-stacked', tone: 'slate' },
    shift: { label: 'វេន', icon: 'fa-cash-register', tone: 'slate' },
    roster: { label: 'កាលវិភាគ', icon: 'fa-calendar-days', tone: 'slate' },
    security: { label: 'សុវត្ថិភាព', icon: 'fa-key', tone: 'rose' }
};

function auditTrail() {
    const out = [];
    // វេនជាពាក្យ «វេនរសៀល · POS-02 · 13/10/2026» ជំនួសលេខកូដ SHIFT-…
    const shiftById = {};
    mgrAllShifts().forEach(s => { shiftById[s.id] = s; });
    const shiftText = id => { const s = shiftById[id]; return s ? `${s.templateName || 'វេន'} · ${s.register} · ${fmtDate(s.date)}` : (id || ''); };
    adminLogList().forEach(x => out.push({
        at: x.at, by: x.by, branchId: x.branchId || ACTIVE_BRANCH_ID, flags: x.flags || [],
        kind: x.type === 'pin' || x.type === 'device' || x.type === 'support' ? 'security' : x.type === 'cost' || x.type === 'stock_cost' ? 'stock' : x.type,
        title: x.note, detail: x.extra && x.extra.invoice ? `វិក្កយបត្រ: ${x.extra.invoice}` : ''
    }));
    settingsHistory().forEach(h => h.changes.forEach(c => out.push(c.key === 'pin'
        ? { at: h.at, by: h.by, branchId: ACTIVE_BRANCH_ID, kind: 'security', title: `កំណត់លេខសម្ងាត់ថ្មីឱ្យ ${personName(c.who)}`, detail: '' }
        : { at: h.at, by: h.by, branchId: ACTIVE_BRANCH_ID, kind: 'settings', title: SETTING_LABELS[c.key] || c.key, detail: typeof c.to === 'object' ? 'បានកែ' : `${c.from} → ${c.to}` })));
    mgrAllApprovals().filter(a => a.decidedBy).forEach(a => out.push({
        at: a.decidedAt, by: a.decidedBy, branchId: a.branchId || ACTIVE_BRANCH_ID, flags: a.flags || [], kind: 'approval',
        title: `${a.status === 'approved' ? 'អនុម័ត' : 'បដិសេធ'}${(APPROVAL_TYPE[a.type] || { label: a.type }).label} ${a.saleId || approvalRef(a) || ''}`.trim(),
        detail: `${fmtUSD(a.amount)} · ${personName(a.cashierId)}${a.reason ? ` · ${a.reason}` : ''}`, tone: a.status === 'approved' ? '' : 'rose'
    }));
    mgrAllEvents().forEach(e => {
        if (e.type === 'override_denied') out.push({ at: e.at, by: e.approverId || e.actorId, kind: 'security', title: 'លេខសម្ងាត់អ្នកគ្រប់គ្រងខុស', detail: `${e.register || ''} · ${personName(e.cashierId)}` });
        if (e.type === 'shift_reviewed') out.push({ at: e.at, by: e.actorId, kind: 'shift', title: `ចុះហត្ថលេខាត្រួតពិនិត្យ ${shiftText(e.shiftId)}`, detail: personName(e.cashierId) });
        if (e.type === 'discount' && e.approverId) out.push({ at: e.at, by: e.approverId, kind: 'approval', title: `អនុម័តបញ្ចុះតម្លៃ ${e.note}`, detail: `${e.saleId} · ${e.reason}` });
        if (/^markdown_/.test(e.type)) out.push({ at: e.at, by: e.actorId, kind: 'catalog', title: EVENT_LABEL[e.type] || e.type,
            detail: `${e.note || ''}${e.reason ? ' · ' + e.reason : ''}`, tone: e.type === 'markdown_rejected' ? 'rose' : '' });
        if (e.type === 'roster_assign') out.push({ at: e.at, by: e.actorId, kind: 'roster', title: `ចាត់តាំង ${personName(e.personId)} ទៅ ${e.templateName || e.templateCode}`, detail: `${e.date} · ${e.register}${e.reason ? ' · ' + e.reason : ''}${e.movedFrom ? ' · ផ្លាស់ពី ' + e.movedFrom : ''}${e.replaced ? ' · ជំនួស ' + personName(e.replaced) : ''}` });
        if (e.type === 'roster_remove') out.push({ at: e.at, by: e.actorId, kind: 'roster', title: `ដក ${personName(e.personId)} ចេញពី ${e.templateName || e.templateCode}`, detail: `${e.date} · ${e.register}` });
        if (e.type === 'roster_undo') out.push({ at: e.at, by: e.actorId, kind: 'roster', title: 'មិនធ្វើវិញនូវការកែប្រែកាលវិភាគ', detail: `${e.date || ''} · ${e.note || ''}` });
        if (e.type === 'roster_default') out.push({ at: e.at, by: e.actorId, kind: 'roster', title: `កែវេនប្រចាំរបស់ ${personName(e.personId)}`, detail: `${e.note || ''}` });
        if (e.type === 'shift_blocked') out.push({ at: e.at, by: e.actorId || e.cashierId, kind: 'shift', title: `រារាំងការបើកវេន (លើស 12 ម៉ោង)`, detail: `${personName(e.cashierId)} · ${e.templateCode} · ធ្វើការរួច ${e.workedHours || ''} ម៉ោង`, tone: 'rose' });
        if (e.type === 'shift_short') out.push({ at: e.at, by: e.approverId || e.actorId, kind: 'shift', title: `បើកវេនខ្លី (អនុម័ត)`, detail: `${shiftText(e.shiftId)} · បញ្ចប់ ${e.end}` });
    });
    mgrAllShifts().filter(s => s.status === 'reviewed' && s.reviewedBy && s.generated).forEach(s => out.push({
        at: s.reviewedAt, by: s.reviewedBy, kind: 'shift', title: `ចុះហត្ថលេខាត្រួតពិនិត្យ ${shiftText(s.id)}`, detail: personName(s.cashierId)
    }));

    // បន្ថែមចលនាស្តុកទាំងអស់ក្នុងសវនកម្ម (គ្មានដែនកំណត់ 14 ថ្ងៃ)
    allStockMovesList().forEach(m => {
        const p = getProduct(m.sku);
        const pName = p ? p.name : m.sku;
        let title = '';
        let detail = '';

        if (m.type === 'stock_in') {
            title = `ទទួលទំនិញចូលស្តុក ${m.invoice || m.ref || ''}`;
            detail = `${m.supplier ? m.supplier + ' · ' : ''}${pName} +${m.qty} · ${m.by ? personName(m.by) : ''}`;
        } else if (m.type === 'adjust') {
            const rLabel = STOCK_ADJUST_REASONS[m.reason] ? STOCK_ADJUST_REASONS[m.reason].label : m.reason;
            title = `កែតម្រូវស្តុក (${rLabel})`;
            detail = `${pName} ${m.qty > 0 ? '+' : ''}${m.qty} · ${m.note || ''}`;
        } else if (m.type === 'count') {
            title = `រាប់ស្តុក ${m.ref || ''}`;
            detail = `${pName} ${m.qty > 0 ? '+' : ''}${m.qty} · ${m.note || ''}`;
        } else if (m.type === 'void') {
            title = `លុបចោលវិក្កយបត្រ ${m.ref || ''}`;
            detail = `${pName} +${m.qty}`;
        } else if (m.type === 'return') {
            title = `ប្រគល់ទំនិញវិញ ${m.ref || ''}`;
            detail = `${pName} +${m.qty}`;
        }

        if (title) {
            out.push({
                at: m.at,
                by: m.by || ME_MANAGER,
                kind: 'stock',
                title,
                detail
            });
        }
    });

    return out.filter(x => x.at).sort((a, b) => b.at.localeCompare(a.at));
}

/* ថ្លៃដើមមធ្យមបច្ចុប្បន្ន */
function costOf(sku) {
    return costAt(sku, '9999-12-31T23:59');
}

/* តម្លៃមិនរួមអាករ (តម្លៃលក់រួមអាករ 10%) */
function exVat(amount) {
    return amount / 1.10;
}

function marginOf(p) {
    const net = exVat(p.price);
    return net > 0 ? (net - costOf(p.sku)) / net * 100 : 0;
}

/* ចំណូល ថ្លៃដើម និងប្រាក់ចំណេញដុល នៃការលក់មួយ (ដកការប្រគល់វិញ · វិក្កយបត្រលុបចោល = 0) */
function saleProfit(s) {
    if (isVoided(s)) return { net: 0, cost: 0, profit: 0, qty: 0 };
    const keep = 1 - (Math.min(Math.max(Number(s.discountPercent) || 0, 0), 100) / 100);
    let net = 0;
    let cost = 0;
    let qty = 0;
    s.items.forEach(l => {
        const q = l.qty - returnedQty(s, l);
        if (q <= 0) return;
        net += exVat(linePrice(l) * q * keep);
        cost += costAt(l.sku, s.time) * q;   // ថ្លៃដើមនៅពេលលក់ មិនមែនថ្ងៃនេះ
        qty += q;
    });
    return { net, cost, profit: net - cost, qty };
}

function profitOf(sales) {
    const acc = { tx: 0, net: 0, cost: 0, profit: 0, qty: 0, gross: 0, voids: 0 };
    sales.forEach(s => {
        if (isVoided(s)) { acc.voids += 1; return; }
        const p = saleProfit(s);
        acc.tx += 1;
        acc.net += p.net;
        acc.cost += p.cost;
        acc.profit += p.profit;
        acc.qty += p.qty;
        acc.gross += p.net * 1.10;
    });
    acc.margin = acc.net > 0 ? acc.profit / acc.net * 100 : 0;
    acc.avg = acc.tx ? acc.gross / acc.tx : 0;
    return acc;
}

/* ថ្ងៃប្រតិបត្តិការ n ចុងក្រោយ (ចាស់ → ថ្មី) ជាមួយលក់ ប្រាក់ចំណេញ និងភាពខុសគ្នាសាច់ប្រាក់ */
function adminDays(n) {
    const today = businessDate();
    const byDay = {};
    mgrAllSales().forEach(s => {
        const d = saleBizDate(s);
        (byDay[d] = byDay[d] || []).push(s);
    });
    const variance = {};
    mgrAllShifts().forEach(sh => {
        const v = shiftVariance(sh);
        if (v) variance[sh.date] = (variance[sh.date] || 0) + v.diff;
    });
    const out = [];
    for (let i = n - 1; i >= 0; i--) {
        const d = isoDate(addDays(new Date(today + 'T12:00'), -i));
        out.push(Object.assign({ date: d, variance: variance[d] || 0 }, profitOf(byDay[d] || [])));
    }
    return out;
}

function sumDays(days) {
    const acc = { tx: 0, net: 0, cost: 0, profit: 0, gross: 0, variance: 0, voids: 0 };
    days.forEach(d => Object.keys(acc).forEach(k => { acc[k] += d[k] || 0; }));
    acc.margin = acc.net > 0 ? acc.profit / acc.net * 100 : 0;
    acc.avg = acc.tx ? acc.gross / acc.tx : 0;
    return acc;
}

function pctChange(now, before) {
    if (!before) return null;
    return (now - before) / Math.abs(before) * 100;
}

/* ===== ការកែប្រែដោយម្ចាស់ក្រុមហ៊ុន (បុគ្គលិក ទំនិញ) — រាល់ការកែត្រូវកត់ត្រាក្នុងកំណត់ហេតុសវនកម្ម ===== */

function adminLog(type, note, extra) {
    const list = posRead(ADMIN_LOG_KEY, []);
    list.unshift(Object.assign({ id: newId('AL'), type, note, at: isoLocal(new Date()), by: ME_MANAGER }, extra || {}));
    posWrite(ADMIN_LOG_KEY, list); // សវនកម្ម៖ មិនកាត់ចោល មិនលុប (ប្រព័ន្ធពិត៖ តារាង append-only)
}

function adminLogList() {
    return posRead(ADMIN_LOG_KEY, []);
}

function updateStaff(id, patch, note) {
    const st = staffStore();
    st.changes = st.changes || {};
    st.changes[id] = Object.assign({}, st.changes[id] || {}, patch);
    posWrite(STAFF_KEY, st);
    adminLog('staff', note, { target: id });
}

function nextStaffId(role) {
    const prefix = (typeof roleConfig === 'function' && roleConfig(role).prefix) || { cashier: 'CAS', manager: 'MGR', admin: 'ADM', kitchen: 'KIT', delivery: 'DEL', waiter: 'WTR', sales: 'SLS', storekeeper: 'STK' }[role] || 'STF';
    // លេខសម្គាល់មិនជាន់គ្នាទូទាំងប្រព័ន្ធ (គ្រប់ហាង)
    const used = loadAllPeople().filter(p => p.id.startsWith(prefix + '-')).map(p => Number(p.id.split('-')[1]) || 0);
    return `${prefix}-${String(Math.max(0, ...used) + 1).padStart(2, '0')}`;
}

function addStaff(person) {
    const st = staffStore();
    // បុគ្គលិកថ្មីជាសមាជិកនៃហាងដែលម្ចាស់ក្រុមហ៊ុនកំពុងប្រើ
    // បុគ្គលិក (មិនមែនម្ចាស់ក្រុមហ៊ុន) ធ្វើការនៅសាខាដែលកំពុងប្រើ លុះត្រាជ្រើសសាខាផ្សេង
    st.added = (st.added || []).concat([Object.assign({ shopId: ACTIVE_SHOP_ID }, person.role === 'admin' ? {} : { branchId: ACTIVE_BRANCH_ID }, person)]);
    posWrite(STAFF_KEY, st);
    adminLog('staff', `បន្ថែម${(roleById(person.roleId) || {}).name || ROLE_NAME[person.role] || ''} ${person.name}`, { target: person.id });
}

function setStaffPin(id, pin) {
    const pins = posRead('pos_pins', {});
    pins[id] = pin;
    posWrite('pos_pins', pins);
    const p = loadStaff().find(x => x.id === id);
    adminLog('pin', `កំណត់លេខសម្ងាត់ថ្មីឱ្យ ${p ? p.name : id}`, { target: id });
}

/* ពាក្យសម្ងាត់ចូលប្រើ (ទំព័រចូលប្រើ) — រក្សាក្នុង pos_passwords ឈ្នះលើតម្លៃលំនាំដើម */
function setStaffPassword(id, password) {
    const pw = posRead('pos_passwords', {});
    pw[id] = password;
    posWrite('pos_passwords', pw);
    const p = loadStaff().find(x => x.id === id);
    adminLog('pin', `កំណត់ពាក្យសម្ងាត់ចូលប្រើថ្មីឱ្យ ${p ? p.name : id}`, { target: id });
}

/* អ៊ីមែល ឬលេខទូរស័ព្ទដែលបុគ្គលិកសកម្មផ្សេងប្រើរួច (ប្រើសម្រាប់ចូលប្រើ ដូច្នេះមិនអាចជាន់គ្នា) */
function accountTaken(field, value, exceptId) {
    if (!value) return false;
    const norm = field === 'phone' ? normPhone : v => String(v).trim().toLowerCase();
    // មនុស្សម្នាក់ គណនីមួយ៖ ពិនិត្យទូទាំងប្រព័ន្ធ មិនមែនតែហាងនេះ (P0-09)
    return loadAllPeople().some(p => p.id !== exceptId && p.active !== false && p[field] && norm(p[field]) === norm(value));
}

function pinTaken(pin, exceptId) {
    const custom = posRead('pos_pins', {});
    return loadStaff().some(p => p.id !== exceptId && p.active && (custom[p.id] || p.pin) === pin);
}

/* កែទំនិញតាមស្រទាប់ (ដំណាក់កាលទី 2)៖ រូបមន្ត កេស ឯកតា → ទំនិញក្រុមហ៊ុន · តម្លៃ ប្រភេទ ឈ្មោះបង្ហាញ ផ្អាក → កាតាឡុកអាជីវកម្ម
   ដែនស្តុក អស់ → ការកំណត់សាខា · opts.bizId / opts.branchId = អាជីវកម្ម/សាខាផ្សេងពីសាខាដែលកំពុងប្រើ
   ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេពិនិត្យ product.manage ហើយកត់សវនកម្មមុន/ក្រោយ */
const ITEM_FIELDS = ['recipe', 'packQty', 'packUnit', 'unit', 'barcode', 'kind', 'supplierId', 'itemName', 'wholesalePrice', 'brandId', 'expiryDate', 'expireAlertDays', 'unpackTo', 'isGiftSku'];
const BIZ_FIELDS = ['price', 'active', 'category', 'name', 'sellUnit', 'sellQty', 'photo', 'removed'];
const BRANCH_FIELDS = ['minStock', 'maxStock', 'reorderQty', 'soldOut', 'buyDirect'];
function updateCatalog(sku, patch, note, opts) {
    opts = opts || {};
    const pick = keys => { const r = {}; keys.forEach(k => { if (patch[k] !== undefined) r[k] = patch[k]; }); return Object.keys(r).length ? r : null; };
    const ip = pick(ITEM_FIELDS);
    if (ip) {
        if (ip.recipe) ip.kind = ip.recipe.length ? 'recipe' : 'goods';
        if (ip.itemName) { ip.name = ip.itemName; delete ip.itemName; }
        updateItem(sku, ip);
    }
    const bp = pick(BIZ_FIELDS);
    if (bp) updateBizItem(opts.bizId || ACTIVE_BUSINESS_ID, sku, bp);
    const sp = pick(BRANCH_FIELDS);
    if (sp) updateBranchItem(opts.branchId || ACTIVE_BRANCH_ID, sku, sp);
    adminLog('catalog', note, { target: sku });
}

/* កែថ្លៃដើមដោយដៃ = ថ្លៃដើមមធ្យមថ្មីចាប់ពីពេលនេះ (ការលក់មុននេះរក្សាថ្លៃដើមចាស់) */
function setCost(sku, cost, note) {
    const edits = costEdits();
    (edits[sku] = edits[sku] || []).push({ at: isoLocal(new Date()), cost: Number(cost), by: typeof currentActorId === 'function' ? currentActorId() : '' });
    posWrite(COST_EDITS_KEY, edits);
    COST_TL_CACHE = null;
    adminLog('cost', note, { target: sku });
}

/* ===== គ្រប់គ្រងកម្រៃ ម៉ោងធ្វើការ និងប្រាក់បៀវត្សរ៍បុគ្គលិក (Staff Work Time & Payroll) ===== */
const COMPENSATION_KEY = 'pos_staff_compensation';
const PAYROLL_DISBURSEMENTS_KEY = 'pos_payroll_disbursements';

const SPG_PAYROLL_ENTITIES = [
    { id: 'SP-HQ', label: 'SP GROUP BUSINESS (SP-HQ)', fullName: 'SP GROUP BUSINESS (SP-HQ)', brandId: 'spg' },
    { id: 'SP-VS', label: 'SP Clinic (SP-VS)', fullName: 'SP Clinic & Aesthetic (SP-VS)', brandId: 'sp_clinic' },
    { id: 'SP-PVT', label: 'SP Prevention (SP-PVT)', fullName: 'SP Health Prevention Center (SP-PVT)', brandId: 'sp_clinic' }
];
const SPG_PAYOUT_CHANNELS = {
    rhb: { id: 'rhb', label: 'RHB Bank', bankName: 'RHB Bank (Cambodia) Plc.' },
    aba: { id: 'aba', label: 'ABA Bank', bankName: 'ABA Bank' },
    cash: { id: 'cash', label: 'សាច់ប្រាក់ (Cash)', bankName: 'សាច់ប្រាក់សុទ្ធ (Cash)' }
};
function spgEntityMeta(id) { return SPG_PAYROLL_ENTITIES.find(e => e.id === id) || SPG_PAYROLL_ENTITIES[0]; }

const DEFAULT_STAFF_COMPENSATION = {
    'CAS-01': {
        employeeCode: 'SPG-001', phone: '012 345 678', joinedDate: '2026-01-15', contractDate: '2026-04-15',
        payrollEntity: 'SP-HQ', brandDept: 'FENNA', employmentStatus: 'regular', standardWorkDays: 26, dailyLunchUSD: 1.25,
        payType: 'monthly', baseSalaryUSD: 260, allowanceBonusUSD: 20, attendanceBonusUSD: 15,
        payoutChannel: 'rhb', bankName: 'RHB Bank', accountName: 'CHAN MAKARA', accountNumber: '105-00-11234-1'
    },
    'CAS-02': {
        employeeCode: 'SPG-002', phone: '098 765 432', joinedDate: '2026-02-01', contractDate: '2026-05-01',
        payrollEntity: 'SP-HQ', brandDept: 'LUMIGLOW', employmentStatus: 'regular', standardWorkDays: 26, dailyLunchUSD: 1.25,
        payType: 'monthly', baseSalaryUSD: 260, allowanceBonusUSD: 15, attendanceBonusUSD: 15,
        payoutChannel: 'rhb', bankName: 'RHB Bank', accountName: 'SOK DARA', accountNumber: '105-00-11235-9'
    },
    'CAS-03': {
        employeeCode: 'SPG-003', phone: '015 888 999', joinedDate: '2026-03-10', contractDate: '2026-06-10',
        payrollEntity: 'SP-HQ', brandDept: 'OCM', employmentStatus: 'regular', standardWorkDays: 26, dailyLunchUSD: 1.25,
        payType: 'monthly', baseSalaryUSD: 250, allowanceBonusUSD: 20, attendanceBonusUSD: 15,
        payoutChannel: 'aba', bankName: 'ABA Bank', accountName: 'LY SOPHEA', accountNumber: '000 345 678'
    },
    'MGR-01': {
        employeeCode: 'SPG-004', phone: '077 222 333', joinedDate: '2025-11-01', contractDate: '2026-02-01',
        payrollEntity: 'SP-HQ', brandDept: 'SP-HQ', employmentStatus: 'regular', standardWorkDays: 26, dailyLunchUSD: 1.25,
        payType: 'monthly', baseSalaryUSD: 520, allowanceBonusUSD: 40, attendanceBonusUSD: 20, taxNssfUSD: 12,
        payoutChannel: 'rhb', bankName: 'RHB Bank', accountName: 'SOK VANNA', accountNumber: '105-00-10042-3'
    },
    'MGR-02': {
        employeeCode: 'SPG-005', phone: '089 444 555', joinedDate: '2026-01-05', contractDate: '2026-04-05',
        payrollEntity: 'SP-VS', brandDept: 'SP-VS', employmentStatus: 'regular', standardWorkDays: 26, dailyLunchUSD: 1.25,
        payType: 'monthly', baseSalaryUSD: 480, allowanceBonusUSD: 35, attendanceBonusUSD: 15, taxNssfUSD: 9,
        payoutChannel: 'rhb', bankName: 'RHB Bank', accountName: 'MAO SREYNANG', accountNumber: '105-00-10088-1'
    },
    'CAS-04': {
        employeeCode: 'SPG-007', phone: '016 727 340', joinedDate: '2026-04-20', contractDate: '2026-07-20',
        payrollEntity: 'SP-VS', brandDept: 'SP-VS', employmentStatus: 'regular', standardWorkDays: 26, dailyLunchUSD: 1.25,
        payType: 'monthly', baseSalaryUSD: 260, allowanceBonusUSD: 15, attendanceBonusUSD: 15,
        payoutChannel: 'rhb', bankName: 'RHB Bank', accountName: 'PECH SOVANNARY', accountNumber: '105-00-11890-4'
    },
    'CAS-05': {
        employeeCode: 'SPG-008', phone: '070 515 662', joinedDate: '2026-06-01', contractDate: '2026-09-01',
        payrollEntity: 'SP-PVT', brandDept: 'SP-PVT', employmentStatus: 'regular', standardWorkDays: 26, dailyLunchUSD: 1.25,
        payType: 'monthly', baseSalaryUSD: 250, allowanceBonusUSD: 15, attendanceBonusUSD: 15,
        payoutChannel: 'aba', bankName: 'ABA Bank', accountName: 'KIM VISAL', accountNumber: '000 789 012'
    },
    'CAS-06': {
        employeeCode: 'SPG-009', phone: '096 330 184', joinedDate: '2026-10-15', probationEndDate: '2027-01-15',
        payrollEntity: 'SP-PVT', brandDept: 'NUTRAGLOW', employmentStatus: 'probation', standardWorkDays: 26, dailyLunchUSD: 1.25,
        payType: 'monthly', baseSalaryUSD: 230, allowanceBonusUSD: 0, attendanceBonusUSD: 10,
        payoutChannel: 'cash', bankName: 'សាច់ប្រាក់សុទ្ធ (Cash)', accountName: 'CHHIM RATANA', accountNumber: 'CASH'
    },
    'MGR-08': {
        employeeCode: 'SPG-024', phone: '012 889 701', joinedDate: '2025-10-01', contractDate: '2026-01-01',
        payrollEntity: 'SP-VS', brandDept: 'SP-VS', employmentStatus: 'regular', standardWorkDays: 22, dailyLunchUSD: 1.25,
        payType: 'monthly', baseSalaryUSD: 650, allowanceBonusUSD: 50, attendanceBonusUSD: 0, taxNssfUSD: 15,
        payoutChannel: 'rhb', bankName: 'RHB Bank', accountName: 'SOK CHANNY', accountNumber: '105-00-12088-2'
    },
    'CAS-18': {
        employeeCode: 'SPG-025', phone: '093 889 702', joinedDate: '2026-03-01', contractDate: '2026-06-01',
        payrollEntity: 'SP-VS', brandDept: 'SP-VS', employmentStatus: 'regular', standardWorkDays: 26, dailyLunchUSD: 1.25,
        payType: 'monthly', baseSalaryUSD: 260, allowanceBonusUSD: 20, attendanceBonusUSD: 15, taxNssfUSD: 9,
        payoutChannel: 'rhb', bankName: 'RHB Bank', accountName: 'HENG SREYPICH', accountNumber: '105-00-12091-6'
    },
    'CAS-19': {
        employeeCode: 'SPG-026', phone: '096 889 703', joinedDate: '2026-05-01', contractDate: '2026-08-01',
        payrollEntity: 'SP-PVT', brandDept: 'SP-PVT', employmentStatus: 'regular', standardWorkDays: 26, dailyLunchUSD: 1.25,
        payType: 'monthly', baseSalaryUSD: 250, allowanceBonusUSD: 15, attendanceBonusUSD: 15, taxNssfUSD: 9,
        payoutChannel: 'aba', bankName: 'ABA Bank', accountName: 'LY MONICA', accountNumber: '000 891 442'
    },
    'MGR-03': {
        employeeCode: 'SPG-010', phone: '011 606 275', joinedDate: '2026-05-10', contractDate: '2026-08-10',
        payrollEntity: 'SP-PVT', brandDept: 'VETRA', employmentStatus: 'regular', standardWorkDays: 26, dailyLunchUSD: 1.25,
        payType: 'monthly', baseSalaryUSD: 450, allowanceBonusUSD: 30, attendanceBonusUSD: 15, taxNssfUSD: 8,
        payoutChannel: 'rhb', bankName: 'RHB Bank', accountName: 'NUON SOKLY', accountNumber: '105-00-12045-7'
    },
    'SLS-01': {
        employeeCode: 'SPG-011', phone: '012 710 225', joinedDate: '2026-01-10', contractDate: '2026-04-10',
        payrollEntity: 'SP-HQ', brandDept: 'OCM', employmentStatus: 'regular', standardWorkDays: 26, dailyLunchUSD: 1.25,
        payType: 'monthly', baseSalaryUSD: 350, allowanceBonusUSD: 45, attendanceBonusUSD: 20,
        payoutChannel: 'rhb', bankName: 'RHB Bank', accountName: 'LIM SREYMOM', accountNumber: '105-00-12301-8'
    },
    'FIN-01': {
        employeeCode: 'SPG-012', phone: '011 830 445', joinedDate: '2025-10-01', contractDate: '2026-01-01',
        payrollEntity: 'SP-HQ', brandDept: 'SP-HQ', employmentStatus: 'regular', standardWorkDays: 22, dailyLunchUSD: 1.25,
        payType: 'monthly', baseSalaryUSD: 550, allowanceBonusUSD: 40, attendanceBonusUSD: 20, taxNssfUSD: 15,
        payoutChannel: 'rhb', bankName: 'RHB Bank', accountName: 'SOK SOVANNA', accountNumber: '105-00-10019-9'
    },
    'PUR-01': {
        employeeCode: 'SPG-013', phone: '017 620 334', joinedDate: '2026-01-20', contractDate: '2026-04-20',
        payrollEntity: 'SP-HQ', brandDept: 'SP-HQ', employmentStatus: 'regular', standardWorkDays: 26, dailyLunchUSD: 1.25,
        payType: 'monthly', baseSalaryUSD: 380, allowanceBonusUSD: 25, attendanceBonusUSD: 15,
        payoutChannel: 'aba', bankName: 'ABA Bank', accountName: 'KONG BUNTHOEUN', accountNumber: '001 445 882'
    },
    'MGR-06': {
        employeeCode: 'SPG-014', phone: '012 810 442', joinedDate: '2025-09-15', contractDate: '2025-12-15',
        payrollEntity: 'SP-VS', brandDept: 'SP-VS', employmentStatus: 'regular', standardWorkDays: 22, dailyLunchUSD: 1.25,
        payType: 'monthly', baseSalaryUSD: 660, allowanceBonusUSD: 50, attendanceBonusUSD: 25, taxNssfUSD: 18,
        payoutChannel: 'rhb', bankName: 'RHB Bank', accountName: 'SOK SOVANN', accountNumber: '105-00-10008-4'
    },
    'MGR-09': {
        employeeCode: 'SPG-015', phone: '012 535 909', joinedDate: '2025-12-01', contractDate: '2026-03-01',
        payrollEntity: 'SP-HQ', brandDept: 'SP-HQ', employmentStatus: 'regular', standardWorkDays: 26, dailyLunchUSD: 1.25,
        payType: 'monthly', baseSalaryUSD: 460, allowanceBonusUSD: 30, attendanceBonusUSD: 15, taxNssfUSD: 9,
        payoutChannel: 'rhb', bankName: 'RHB Bank', accountName: 'CHEA VIREAK', accountNumber: '105-00-11902-5'
    },
    'KIT-02': {
        employeeCode: 'SPG-016', phone: '016 515 702', joinedDate: '2026-02-15', contractDate: '2026-05-15',
        payrollEntity: 'SP-HQ', brandDept: 'H4-Cook', employmentStatus: 'regular', standardWorkDays: 26, dailyLunchUSD: 1.25,
        payType: 'monthly', baseSalaryUSD: 300, allowanceBonusUSD: 20, attendanceBonusUSD: 15,
        payoutChannel: 'aba', bankName: 'ABA Bank', accountName: 'MEAS VUTHY', accountNumber: '002 515 702'
    },
    'ADM-01': {
        employeeCode: 'SPG-000', phone: '012 999 000', joinedDate: '2025-08-01',
        payType: 'none', baseSalaryUSD: 0, foodAllowanceUSD: 0, attendanceBonusUSD: 0,
        bankName: '', accountName: '', accountNumber: ''
    }
};

/* ទិន្នន័យគំរូបើកប្រាក់បៀវត្សរ៍ (គណនាតាមខែមុន និងខែបច្ចុប្បន្នដោយស្វ័យប្រវត្តិ ដើម្បីកុំឱ្យហួសសម័យ) */
const SEED_PAYROLL_DISBURSEMENTS = (() => {
    const now = new Date();
    const prevStart = isoDate(new Date(now.getFullYear(), now.getMonth() - 1, 1));
    const prevEnd = isoDate(new Date(now.getFullYear(), now.getMonth(), 0));
    const prevKey = `${prevStart}_${prevEnd}`;
    const prevLabel = `${fmtDate(prevStart)} ដល់ ${fmtDate(prevEnd)}`;
    const prevTag = prevStart.slice(0, 7).replace('-', '');

    const curStart = isoDate(new Date(now.getFullYear(), now.getMonth(), 1));
    const curEnd = isoDate(new Date(now.getFullYear(), now.getMonth() + 1, 0));
    const curKey = `${curStart}_${curEnd}`;
    const curLabel = `${fmtDate(curStart)} ដល់ ${fmtDate(curEnd)}`;
    const curTag = curStart.slice(0, 7).replace('-', '');
    const curPayDate = isoDate(new Date(now.getFullYear(), now.getMonth(), Math.max(1, Math.min(now.getDate(), 5))));

    const prevList = [
        ['CAS-01', 'ចន្ទ មករា', 'cashier', 250, 318.80, 'ABA Bank (ផ្ទេរ)', '17:15:00'],
        ['CAS-02', 'សុខ ដារ៉ា', 'cashier', 250, 338.20, 'ABA Bank (ផ្ទេរ)', '17:18:00'],
        ['CAS-03', 'លី សុភា', 'cashier', 250, 418.60, 'ABA Bank (ផ្ទេរ)', '17:20:00'],
        ['CAS-04', 'ពេជ្រ សុវណ្ណារី', 'cashier', 250, 326.40, 'ACLEDA Bank (ផ្ទេរ)', '17:24:00'],
        ['CAS-05', 'គឹម វិសាល', 'cashier', 240, 296.70, 'ABA Bank (ផ្ទេរ)', '17:27:00'],
        ['CAS-06', 'ឈឹម រតនា', 'cashier', 240, 312.40, 'Wing Bank (ផ្ទេរ)', '17:30:00'],
        ['MGR-01', 'សុខ វណ្ណា', 'manager', 450, 495.00, 'ABA Bank (ផ្ទេរ)', '17:32:00'],
        ['MGR-02', 'ម៉ៅ ស្រីនាង', 'manager', 450, 520.92, 'ABA Bank (ផ្ទេរ)', '17:35:00'],
        ['MGR-03', 'នួន សុខលី', 'manager', 420, 465.00, 'ABA Bank (ផ្ទេរ)', '17:38:00'],
        ['MGR-04', 'ហ៊ុន សុផល', 'manager', 450, 495.00, 'ABA Bank (ផ្ទេរ)', '17:40:00'],
        ['CAS-07', 'ស៊ាង ស្រីល័ក្ខ', 'cashier', 250, 295.00, 'ABA Bank (ផ្ទេរ)', '17:42:00'],
        ['MGR-05', 'កែវ ចិន្តា', 'manager', 450, 495.00, 'ABA Bank (ផ្ទេរ)', '17:45:00'],
        ['MGR-07', 'ទេព សុជាតា', 'manager', 450, 495.00, 'ABA Bank (ផ្ទេរ)', '17:48:00'],
        ['CAS-16', 'យឹម សុខណា', 'cashier', 250, 298.50, 'ABA Bank (ផ្ទេរ)', '17:50:00'],
        ['KIT-02', 'មាស វុទ្ធី', 'kitchen', 280, 325.00, 'ABA Bank (ផ្ទេរ)', '17:52:00'],
        ['MGR-09', 'ជា វិរៈ', 'manager', 450, 495.00, 'ABA Bank (ផ្ទេរ)', '17:54:00'],
        ['FIN-01', 'សុខ សុវណ្ណា', 'finance', 420, 465.00, 'ABA Bank (ផ្ទេរ)', '17:56:00'],
        ['PUR-01', 'គង់ ប៊ុនធឿន', 'purchaser', 350, 395.00, 'ABA Bank (ផ្ទេរ)', '17:58:00'],
        ['SLS-01', 'លឹម ស្រីមុំ', 'sales', 320, 365.00, 'ABA Bank (ផ្ទេរ)', '18:00:00'],
        ['DEL-01', 'ស៊ុន វិបុល', 'delivery', 260, 305.00, 'ABA Bank (ផ្ទេរ)', '18:02:00']
    ].map(([staffId, staffName, role, baseSalaryUSD, netUSD, method, hhmm]) => ({
        id: `PAY-${staffId}-${prevTag}`, staffId, staffName, role,
        periodKey: prevKey, periodLabel: prevLabel,
        baseSalaryUSD, grossUSD: netUSD, deductionsUSD: 0, netUSD,
        method, at: `${prevEnd}T${hhmm}`, by: 'ADM-01'
    }));

    const curList = [
        ['MGR-01', 'សុខ វណ្ណា', 'manager', 450, 495.00, 'ABA Bank (ផ្ទេរ)', '09:30:00'],
        ['MGR-04', 'ហ៊ុន សុផល', 'manager', 450, 495.00, 'ABA Bank (ផ្ទេរ)', '09:35:00'],
        ['MGR-07', 'ទេព សុជាតា', 'manager', 450, 495.00, 'ABA Bank (ផ្ទេរ)', '09:40:00'],
        ['MGR-09', 'ជា វិរៈ', 'manager', 450, 495.00, 'ABA Bank (ផ្ទេរ)', '09:45:00'],
        ['STK-01', 'ប៊ុន សារ៉េត', 'storekeeper', 250, 295.00, 'ABA Bank (ផ្ទេរ)', '09:50:00']
    ].map(([staffId, staffName, role, baseSalaryUSD, netUSD, method, hhmm]) => ({
        id: `PAY-${staffId}-${curTag}`, staffId, staffName, role,
        periodKey: curKey, periodLabel: curLabel,
        baseSalaryUSD, grossUSD: netUSD, deductionsUSD: 0, netUSD,
        method, at: `${curPayDate}T${hhmm}`, by: 'ADM-01'
    }));

    return prevList.concat(curList);
})();

function getStaffCompensationStore() {
    return posRead(COMPENSATION_KEY, {});
}

function getStaffCompensation(id) {
    const store = getStaffCompensationStore();
    const p = typeof personById === 'function' ? personById(id) : null;
    const br = (p && p.branchId) || '';
    const autoEntity = br === 'BR-07' ? 'SP-VS' : br === 'BR-08' ? 'SP-PVT' : 'SP-HQ';
    const autoDept = br === 'BR-04' || br === 'BR-05' ? 'H4-Cook' : br === 'BR-07' ? 'SP-VS' : br === 'BR-08' ? 'SP-PVT' : 'SP-HQ';
    const defaults = DEFAULT_STAFF_COMPENSATION[id] || {
        employeeCode: 'SPG-' + id,
        phone: (p && p.phone) || '012 345 678',
        joinedDate: '2026-01-01',
        payrollEntity: autoEntity,
        brandDept: autoDept,
        employmentStatus: 'regular',
        standardWorkDays: 26,
        dailyLunchUSD: id.startsWith('ADM') ? 0 : 1.25,
        payType: 'monthly',
        baseSalaryUSD: id.startsWith('ADM') ? 0 : id.startsWith('MGR') ? 450 : id.startsWith('FIN') ? 450 : id.startsWith('PUR') ? 350 : id.startsWith('SLS') ? 340 : id.startsWith('KIT') ? 280 : id.startsWith('DEL') ? 260 : 250,
        allowanceBonusUSD: id.startsWith('ADM') ? 0 : 15,
        attendanceBonusUSD: id.startsWith('ADM') ? 0 : 15,
        taxNssfUSD: 0,
        payoutChannel: 'aba',
        bankName: 'ABA Bank',
        accountName: (p && p.name) || '',
        accountNumber: '001 230 ' + String(id).replace(/[^0-9]/g, '').padStart(3, '0')
    };
    const comp = Object.assign({
        payrollEntity: autoEntity,
        brandDept: autoDept,
        employmentStatus: 'regular',
        standardWorkDays: 26,
        dailyLunchUSD: 1.25,
        allowanceBonusUSD: 0,
        taxNssfUSD: 0,
        payoutChannel: 'aba'
    }, defaults, store[id] || {});
    if (!store[id] || store[id].payoutChannel == null) {
        const bn = String(comp.bankName || '').toLowerCase();
        if (bn.includes('rhb')) comp.payoutChannel = 'rhb';
        else if (bn.includes('cash') || bn.includes('សាច់ប្រាក់')) comp.payoutChannel = 'cash';
    }
    const base = Number(comp.baseSalaryUSD) || 0;
    const stdDays = Number(comp.standardWorkDays) === 22 ? 22 : 26;
    const monthHrs = stdDays * 8;
    comp.standardWorkDays = stdDays;
    comp.hourlyRateUSD = +(base / monthHrs).toFixed(2);
    comp.overtimeRateUSD = +(comp.hourlyRateUSD * 1.5).toFixed(2);
    comp.nightRateUSD = +(comp.hourlyRateUSD * 2.0).toFixed(2);
    comp.holidayRateUSD = +(comp.hourlyRateUSD * 2.0).toFixed(2);
    return comp;
}

function saveStaffCompensation(id, patch, note) {
    const store = getStaffCompensationStore();
    store[id] = Object.assign({}, store[id] || DEFAULT_STAFF_COMPENSATION[id] || {}, patch);
    posWrite(COMPENSATION_KEY, store);
    const p = loadStaff().find(x => x.id === id);
    adminLog('staff_compensation', note || `កែប្រែកម្រៃ និងប្រាក់ខែ ${p ? p.name : id}`, { target: id });
}

function getPayrollDisbursements() {
    const stored = (posRead(PAYROLL_DISBURSEMENTS_KEY, null) || []).filter(d => d.role !== 'admin'); // ម្ចាស់ក្រុមហ៊ុនមិនបើកប្រាក់ខែ
    if (!stored.length) {
        return SEED_PAYROLL_DISBURSEMENTS.slice();
    }
    const map = {};
    SEED_PAYROLL_DISBURSEMENTS.forEach(s => {
        map[`${s.staffId}_${s.periodKey}`] = s;
    });
    stored.forEach(s => {
        map[`${s.staffId}_${s.periodKey}`] = s;
    });
    return Object.values(map);
}

function recordPayrollDisbursement(item, note) {
    const list = getPayrollDisbursements();
    const existingIdx = list.findIndex(d => d.staffId === item.staffId && d.periodKey === item.periodKey);
    const nowIso = isoLocal(new Date());
    const record = Object.assign({
        id: item.id || `PAY-${item.staffId}-${item.periodKey.replace(/[^A-Za-z0-9]/g, '')}`,
        at: nowIso,
        by: ME_MANAGER
    }, item);
    if (existingIdx >= 0) {
        list[existingIdx] = record;
    } else {
        list.push(record);
    }
    posWrite(PAYROLL_DISBURSEMENTS_KEY, list);
    const p = loadStaff().find(x => x.id === item.staffId);
    adminLog('payroll_disbursement', note || `បើកប្រាក់បៀវត្សរ៍ ${p ? p.name : item.staffId} ចំនួន $${Number(item.netUSD).toFixed(2)} (${item.periodLabel || item.periodKey})`, {
        target: item.staffId,
        amount: item.netUSD,
        voucherId: record.id
    });
    return record;
}

function disburseAllPendingPayroll(payrollList, periodKey, periodLabel) {
    const records = [];
    payrollList.forEach(item => {
        if (item.status === 'pending') {
            const rec = recordPayrollDisbursement({
                staffId: item.staff.id,
                staffName: item.staff.name,
                role: item.staff.role,
                periodKey: periodKey,
                periodLabel: periodLabel,
                baseSalaryUSD: item.baseSalaryUSD,
                grossUSD: item.grossUSD,
                deductionsUSD: item.deductionsUSD,
                netUSD: item.netUSD,
                method: item.banking.bankName ? `${item.banking.bankName} (ផ្ទេរ)` : 'សាច់ប្រាក់សុទ្ធ'
            });
            records.push(rec);
        }
    });
    return records;
}

/* ===== សំណើបើកប្រាក់ខែ៖ ហិរញ្ញវត្ថុស្នើ → ម្ចាស់ក្រុមហ៊ុនអនុម័ត (ប្រអប់ «សំណើ និងការពិនិត្យ») =====
   ហិរញ្ញវត្ថុ (payroll.request) ស្នើបានតែលើបុគ្គលិកដែលនៅរង់ចាំបើក · ម្ចាស់ក្រុមហ៊ុន (payroll.pay) បើកផ្ទាល់ ឬអនុម័តសំណើ
   អនុម័ត = បើកប្រាក់ទាំងអស់ក្នុងសំណើ (ប្រើ recordPayrollDisbursement តែមួយ) · បដិសេធ = មិនប្តូរអ្វី ហើយត្រូវមានមូលហេតុ */
function createPayrollRequest(payrollList, periodKey, periodLabel, note, extra) {
    const me = sessionUserId();
    const ex = extra || {};
    if (!can('payroll.request') && !can('payroll.pay')) return { error: 'លោកអ្នកគ្មានសិទ្ធិស្នើបើកប្រាក់ខែ' };
    const items = (payrollList || []).filter(p => p.status === 'pending' && !pendingPayrollRequestFor(p.staff.id, periodKey)).map(p => ({
        staffId: p.staff.id, staffName: p.staff.name, role: p.staff.role,
        payrollEntity: p.comp ? p.comp.payrollEntity : 'SP-HQ',
        brandDept: p.comp ? p.comp.brandDept : 'SP-HQ',
        payoutChannel: p.comp ? p.comp.payoutChannel : 'aba',
        accountNumber: p.banking ? p.banking.accountNumber : '',
        baseSalaryUSD: p.baseSalaryUSD, grossUSD: p.grossUSD, deductionsUSD: p.deductionsUSD, netUSD: p.netUSD,
        method: p.banking && p.banking.bankName ? `${p.banking.bankName} (ផ្ទេរ)` : 'សាច់ប្រាក់សុទ្ធ'
    }));
    if (!items.length) return { error: 'គ្មានបុគ្គលិកដែលអាចស្នើបាន (បានបើករួច ឬមានសំណើរង់ចាំរួចហើយ)' };
    const total = Math.round(items.reduce((n, i) => n + (Number(i.netUSD) || 0), 0) * 100) / 100;
    const req = {
        id: newId('PRQ'),
        periodKey,
        periodLabel,
        payrollEntity: ex.payrollEntity || 'ALL',
        priority: ex.priority || 'normal',
        requiredByDate: ex.requiredByDate || isoDate(new Date()),
        items,
        totalUSD: total,
        note: String(note || '').trim(),
        requestedBy: me,
        requestedAt: isoLocal(new Date()),
        status: 'pending'
    };
    posWrite(PAYROLL_REQUESTS_KEY, payrollRequests().concat(req));
    adminLog('payroll_request', `ស្នើបើកប្រាក់ខែ ${periodLabel} (${req.payrollEntity}) · ${items.length} នាក់ · $${total.toFixed(2)}`, { by: me, target: req.id, amount: total });
    return req;
}

function holdPayrollRequest(id, note) {
    const list = payrollRequests();
    const req = list.find(r => r.id === id);
    const me = sessionUserId();
    if (!req || !['pending', 'hold'].includes(req.status)) return { error: 'បានសម្រេចរួចហើយ' };
    if (!isOwnerId(me)) return { error: 'ត្រូវការម្ចាស់ក្រុមហ៊ុន (CEO)' };
    Object.assign(req, { status: 'hold', heldBy: me, heldAt: isoLocal(new Date()), holdNote: String(note || '').trim() });
    posWrite(PAYROLL_REQUESTS_KEY, list);
    adminLog('payroll_request', `ពន្យារសំណើបើកប្រាក់ខែបណ្តោះអាសន្ន (Hold) ${req.periodLabel} · ${note || ''}`, { by: me, target: req.id, amount: req.totalUSD });
    return req;
}

/* អ្នកស្នើដកសំណើវិញ (មុនម្ចាស់សម្រេច) */
function cancelPayrollRequest(id) {
    const list = payrollRequests();
    const req = list.find(r => r.id === id);
    const me = sessionUserId();
    if (!req || req.status !== 'pending') return { error: 'បានសម្រេចរួចហើយ' };
    if (req.requestedBy !== me) return { error: 'មានតែអ្នកស្នើដកសំណើបាន' };
    Object.assign(req, { status: 'cancelled', decidedBy: me, decidedAt: isoLocal(new Date()) });
    posWrite(PAYROLL_REQUESTS_KEY, list);
    adminLog('payroll_request', `ដកសំណើបើកប្រាក់ខែ ${req.periodLabel} · $${Number(req.totalUSD).toFixed(2)}`, { by: me, target: req.id, amount: req.totalUSD });
    return req;
}

function decidePayrollRequest(id, approve, note) {
    const list = payrollRequests();
    const req = list.find(r => r.id === id);
    if (!req || !['pending', 'hold'].includes(req.status)) return { error: 'បានសម្រេចរួចហើយ' };
    const me = sessionUserId();
    if (!isOwnerId(me) || !can('payroll.pay')) return { error: 'ត្រូវការម្ចាស់ក្រុមហ៊ុន' };
    if (!pinProofFresh(me)) return { error: 'ត្រូវការបញ្ជាក់លេខសម្ងាត់ PIN' };
    if (!approve && !String(note || '').trim()) return { error: 'សូមបញ្ចូលមូលហេតុបដិសេធ' };
    const at = isoLocal(new Date());
    if (approve) {
        const paid = getPayrollDisbursements();
        req.items.forEach(i => {
            // បើកផ្ទាល់រួចហើយ (ម្ចាស់ក្រុមហ៊ុន) → មិនបើកស្ទួន
            if (paid.some(d => d.staffId === i.staffId && d.periodKey === req.periodKey)) return;
            recordPayrollDisbursement(Object.assign({}, i, { periodKey: req.periodKey, periodLabel: req.periodLabel, requestId: req.id, by: me }));
        });
    }
    Object.assign(req, { status: approve ? 'approved' : 'rejected', decidedBy: me, decidedAt: at, decisionNote: String(note || '').trim() });
    posWrite(PAYROLL_REQUESTS_KEY, list);
    adminLog('payroll_request', `${approve ? 'អនុម័ត និងបើកប្រាក់ខែ' : 'បដិសេធសំណើបើកប្រាក់ខែ'} ${req.periodLabel} · ${req.items.length} នាក់ · $${Number(req.totalUSD).toFixed(2)}${note ? ` · ${note}` : ''}`, { by: me, target: req.id, amount: req.totalUSD });
    return req;
}

/* ===== ម៉ោងធ្វើការពិត និងប្រាក់បៀវត្សរ៍ (docs/spec/04-staff-worktime-payroll.md) =====
   ម៉ោងពិត = ពេលបើកថតប្រាក់ → ពេលបិទ (វេនកំពុងបើក គិតដល់ឥឡូវ) · មិនប្រើម៉ោងតាមកាលវិភាគទេ
   អ្នកគិតលុយ៖ គិតម៉ោងពិតលម្អិត · អ្នកគ្រប់គ្រង៖ ប្រាក់ខែថេរ (ការងារភាគច្រើនមិនមែនលើបញ្ជរ)
   ម្ចាស់ក្រុមហ៊ុន៖ មិនស្ថិតក្នុងតារាងបៀវត្សរ៍ */
const PAY_RULES = {
    dayHours: 8,          // ម៉ោងធម្មតាក្នុងមួយថ្ងៃ
    weekHours: 48,        // ម៉ោងធម្មតាក្នុងមួយសប្តាហ៍ (ច័ន្ទ → អាទិត្យ)
    workDays: 26,         // ថ្ងៃធ្វើការក្នុងមួយខែ (ប្រាក់ខែ ÷ 26 = ប្រាក់មួយថ្ងៃ)
    monthHours: 208,      // 26 × 8
    otMult: 1.5,          // ម៉ោងបន្ថែមពេលថ្ងៃ
    nightOtMult: 2.0,     // ម៉ោងបន្ថែមពេលយប់
    nightMult: 1.3,       // ម៉ោងយប់ធម្មតា 22:00–05:00 = 130% (ប្រកាសលេខ 80 ឆ្នាំ 1999) · ម៉ោងបន្ថែមពេលយប់ = nightOtMult 200%
    dayOffMult: 2.0,      // ធ្វើការថ្ងៃឈប់សម្រាកប្រចាំសប្តាហ៍
    graceMin: 10,         // យឺត ឬចេញមុន លើសពីនេះទើបរាប់
    bonusMaxLate: 3       // រង្វាន់ឧស្សាហ៍ព្យាយាម៖ គ្មានអវត្តមាន និងយឺតមិនលើស 3 ដង
};

/* ===== ប្រាក់បុរេប្រទាន (Advance) · ជួរ «ប្រាក់បុរេប្រទាន» ក្នុងតារាងបៀវត្សរ៍របស់ SP Group =====
   { id, staffId, date, amount, note, by, at } · កាត់ពីប្រាក់ខែក្នុងចន្លោះដែលមានថ្ងៃផ្តល់
   ហិរញ្ញវត្ថុ ឬម្ចាស់ក្រុមហ៊ុនកត់ · ចូលកំណត់ហេតុសវនកម្ម · ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេពិនិត្យ payroll.request/payroll.pay */
const PAYROLL_ADVANCES_KEY = 'pos_payroll_advances';
function payrollAdvances() {
    let list = posRead(PAYROLL_ADVANCES_KEY, null);
    if (!list) {
        const now = new Date();
        const day = isoDate(new Date(now.getFullYear(), now.getMonth(), Math.min(5, now.getDate())));
        list = ACTIVE_SHOP_ID !== 'SHOP-01' ? [] : [
            { id: 'ADV-001', staffId: 'CAS-02', date: day, amount: 50, note: 'ថ្លៃព្យាបាលឪពុក', by: 'FIN-01', at: day + 'T10:00:00', seeded: true },
            { id: 'ADV-002', staffId: 'DEL-01', date: day, amount: 80, note: 'ជួសជុលម៉ូតូ', by: 'FIN-01', at: day + 'T10:05:00', seeded: true }
        ];
        posWrite(PAYROLL_ADVANCES_KEY, list);
    }
    return list;
}
function payrollAdvancesFor(staffId, start, end) {
    return payrollAdvances().filter(a => a.staffId === staffId && a.date >= start && a.date <= end);
}
function addPayrollAdvance(staffId, date, amount, note) {
    const rec = { id: newId('ADV'), staffId, date, amount: Math.round(Number(amount) * 100) / 100, note: note || '', by: sessionUserId(), at: isoLocal(new Date()) };
    posWrite(PAYROLL_ADVANCES_KEY, payrollAdvances().concat(rec));
    adminLog('payroll_advance', `កត់ប្រាក់បុរេប្រទាន ${personName(staffId)} ${fmtUSD(rec.amount)}${rec.note ? ` · ${rec.note}` : ''}`, { target: staffId });
    return rec;
}

function payWeekStart(dateStr) {
    const d = new Date(dateStr + 'T12:00');
    return isoDate(addDays(d, -((d.getDay() + 6) % 7)));
}

function payIsNight(ms) {
    const h = new Date(ms).getHours();
    return h >= 22 || h < 5;
}

/* វេនបញ្ជររបស់បុគ្គលិកម្នាក់ (ថ្ងៃប្រតិបត្តិការ from…to) តាមលំដាប់ពេលបើក (គាំទ្រគ្រប់សាខារបស់បុគ្គលិក) */
function workSessions(personId, from, to) {
    const now = Date.now();
    const shifts = typeof mgrShiftsOfPerson === 'function' ? mgrShiftsOfPerson(personId) : mgrAllShifts().filter(s => s.cashierId === personId);
    return shifts
        .filter(s => s.cashierId === personId && s.openedAt && s.date >= from && s.date <= to)
        .map(s => ({ shift: s, open: new Date(s.openedAt).getTime(), close: s.closedAt ? new Date(s.closedAt).getTime() : now, live: !s.closedAt }))
        .filter(x => x.close > x.open)
        .sort((a, b) => a.open - b.open);
}

/* បែងចែកនាទីធ្វើការនីមួយៗជាប្រភេទ៖ ធម្មតា · យប់ · បន្ថែម · បន្ថែមពេលយប់ · ថ្ងៃឈប់
   ម៉ោងបន្ថែម = លើស 8 ម៉ោងក្នុងថ្ងៃ ឬលើស 48 ម៉ោងក្នុងសប្តាហ៍ (មិនរាប់ពីរដង) */
function classifyWork(personId, start, end) {
    const def = (posSettings().staffDefaults || {})[personId] || {};
    const dayOff = def.dayOff != null && def.dayOff !== '' ? Number(def.dayOff) : null;
    const STEP = 5 * 60000;
    const dayMin = {};
    const weekMin = {};
    const empty = () => ({ regular: 0, night: 0, ot: 0, otNight: 0, dayOff: 0, total: 0 });
    const totals = empty();
    const perShift = {};
    // ចាប់ពីថ្ងៃច័ន្ទនៃសប្តាហ៍ដំបូង ដើម្បីឱ្យកំណត់ 48 ម៉ោងត្រឹមត្រូវ
    workSessions(personId, payWeekStart(start), end).forEach(x => {
        const b = empty();
        const dk = x.shift.date;
        const wk = payWeekStart(dk);
        const off = dayOff !== null && new Date(dk + 'T12:00').getDay() === dayOff;
        for (let t = x.open; t < x.close; t += STEP) {
            const m = Math.min(STEP, x.close - t) / 60000;
            const night = payIsNight(t);
            let cat;
            if (off) cat = 'dayOff';
            else {
                dayMin[dk] = (dayMin[dk] || 0) + m;
                weekMin[wk] = (weekMin[wk] || 0) + m;
                const over = dayMin[dk] > PAY_RULES.dayHours * 60 || weekMin[wk] > PAY_RULES.weekHours * 60;
                cat = over ? (night ? 'otNight' : 'ot') : (night ? 'night' : 'regular');
            }
            b[cat] += m;
            b.total += m;
        }
        perShift[x.shift.id] = b;
        if (dk >= start) Object.keys(totals).forEach(k => { totals[k] += b[k]; });
    });
    return { totals, perShift };
}

/* កាលវិភាគធៀបនឹងវត្តមានពិត៖ ថ្ងៃនីមួយៗ វេននីមួយៗ (រួមទាំងវេនដែលមិនមានក្នុងកាលវិភាគ · គាំទ្រសាខាផ្ទាល់របស់បុគ្គលិក) */
function attendanceRows(personId, start, end) {
    const now = new Date();
    const sessions = workSessions(personId, start, end);
    const used = new Set();
    const rows = [];
    const person = personById(personId);
    const pBranch = (person && person.branchId) || (person && branchesOf(person)[0]) || ACTIVE_BRANCH_ID;
    const tpls = typeof mgrShiftTemplatesForBranch === 'function' ? mgrShiftTemplatesForBranch(pBranch) : shiftTemplates();
    const getRoster = (date, code) => typeof mgrRosterForBranch === 'function' ? mgrRosterForBranch(pBranch, date, code) : rosterFor(date, code);
    for (let d = new Date(start + 'T12:00'); isoDate(d) <= end; d = addDays(d, 1)) {
        const date = isoDate(d);
        tpls.forEach(t => {
            const a = getRoster(date, t.code).find(x => x.cashierId === personId);
            if (!a) return;
            const planStart = dateAt(date, a.from || t.start);
            let planEnd = a.until ? dateAt(date, a.until) : shiftEndDate({ date, start: t.start, end: t.end });
            if (planEnd <= planStart) planEnd = addDays(planEnd, 1);
            const x = sessions.find(s => !used.has(s) && s.shift.date === date && s.shift.templateCode === t.code);
            if (x) used.add(x);
            rows.push({ date, template: t, register: x ? x.shift.register : '', cover: !!a.cover, planStart, planEnd, session: x || null });
        });
    }
    sessions.filter(s => !used.has(s)).forEach(x => {
        const t = tpls.find(y => y.code === x.shift.templateCode) || { code: x.shift.templateCode, name: x.shift.templateName, start: x.shift.start, end: x.shift.end };
        rows.push({ date: x.shift.date, template: t, register: x.shift.register, cover: true, unplanned: true, planStart: null, planEnd: null, session: x });
    });
    const grace = PAY_RULES.graceMin * 60000;
    rows.forEach(r => {
        const s = r.session;
        r.future = !s && r.planStart > now;
        r.absent = !s && !!r.planEnd && r.planEnd < now;
        r.lateMin = s && r.planStart && s.open - r.planStart > grace ? Math.round((s.open - r.planStart) / 60000) : 0;
        r.earlyMin = s && !s.live && r.planEnd && r.planEnd - s.close > grace ? Math.round((r.planEnd - s.close) / 60000) : 0;
    });
    return rows.sort((a, b) => a.date.localeCompare(b.date) || (a.planStart || a.session.open) - (b.planStart || b.session.open));
}

/* គណនាប្រាក់បៀវត្សរ៍តាមរូបមន្ត SP Group (÷26 ឬ ÷22 · ថ្លៃបាយ $1.25/ថ្ងៃធ្វើការពិត · ML 50% គ្មានថ្លៃបាយ · កាត់គ្រប់ខ្ទង់) */
function calculateStaffPayroll(range) {
    const today = isoDate(new Date());
    const start = toIsoDateStr(range && range.start) || isoDate(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
    const end = toIsoDateStr(range && range.end) || today;
    const periodKey = `${start}_${end}`;
    const periodLabel = `${fmtDate(start)} ដល់ ${fmtDate(end)}`;
    const disbursements = getPayrollDisbursements();

    const s0 = new Date(start + 'T12:00');
    const days = Math.max(1, Math.round((new Date(end + 'T12:00') - s0) / 86400000) + 1);
    const monthDays = new Date(s0.getFullYear(), s0.getMonth() + 1, 0).getDate();
    const fullMonth = start.slice(8) === '01' && days === monthDays;
    const share = fullMonth ? 1 : Math.min(1, days / monthDays);
    const r2 = n => Math.round(n * 100) / 100;
    const h1 = m => Math.round(m / 6) / 10;

    const staffPayrolls = loadStaff().filter(p => p.active && p.role !== 'admin').map(person => {
        const comp = getStaffCompensation(person.id);
        const base = Number(comp.baseSalaryUSD) || 0;
        const stdDays = Number(comp.standardWorkDays) === 22 ? 22 : 26;
        const perDay = base / stdDays;
        const hourly = base / (stdDays * PAY_RULES.dayHours);
        const tracked = person.role === 'cashier';
        const work = classifyWork(person.id, start, end);
        const w = work.totals;
        const att = attendanceRows(person.id, start, end);
        const shiftsWorked = att.filter(r => r.session).length;
        const leave = leaveDaysFor(person.id, start, end);
        const absentDays = tracked ? new Set(att.filter(r => r.absent && !leave.days[r.date]).map(r => r.date)).size : 0;
        const lateCount = att.filter(r => r.lateMin).length;
        const lateMinutes = att.reduce((n, r) => n + r.lateMin, 0);
        const earlyCount = att.filter(r => r.earlyMin).length;
        const live = att.some(r => r.session && r.session.live);

        // គណនាថ្ងៃធ្វើការពិតពីតារាង 1–31 (សម្រាប់ថ្លៃបាយ $1.25/ថ្ងៃ, Proration ថ្ងៃចូលធ្វើការថ្មី និង OT លើតារាង)
        let rosterWorkDays = 0, rosterOtDays = 0, preJoinWorkDays = 0;
        const joined = comp.joinedDate || '';
        for (let d = new Date(start + 'T12:00'); isoDate(d) <= end; d = addDays(d, 1)) {
            const dStr = isoDate(d);
            const code = typeof monthlyDayCodeFor === 'function' ? monthlyDayCodeFor(person.id, dStr) : (d.getDay() === 0 ? 'OFF' : 'W');
            if (joined && dStr < joined) {
                if (code === 'W' || code === 'OT') preJoinWorkDays += 1;
                continue;
            }
            if (code === 'W') rosterWorkDays += 1;
            else if (code === 'OT') { rosterWorkDays += 1; rosterOtDays += 1; }
            else if (code === 'R') rosterWorkDays += 0.5;
        }
        const actualWorkDays = Math.max(0, Math.min(stdDays, Math.round((rosterWorkDays - absentDays) * 10) / 10));

        const basePay = r2(base * share);
        const joinProrationUSD = preJoinWorkDays > 0 ? r2(Math.min(basePay, preJoinWorkDays * perDay)) : 0;
        const otPay = tracked
            ? r2(h1(w.ot) * hourly * PAY_RULES.otMult + h1(w.otNight) * hourly * PAY_RULES.nightOtMult)
            : r2(rosterOtDays * perDay);
        const nightPay = tracked ? r2(h1(w.night) * hourly * (PAY_RULES.nightMult - 1)) : 0;
        const dayOffPay = tracked ? r2(h1(w.dayOff) * hourly * PAY_RULES.dayOffMult) : 0;

        // ថ្លៃបាយ SP Group = $1.25 × ចំនួនថ្ងៃធ្វើការពិតប្រាកដ (ថ្ងៃឈប់ AL/SL/ML/UL មិនគិតថ្លៃបាយ)
        const dailyLunch = comp.dailyLunchUSD != null ? Number(comp.dailyLunchUSD) : 1.25;
        const foodAllowance = dailyLunch > 0
            ? r2(actualWorkDays * dailyLunch)
            : r2((Number(comp.foodAllowanceUSD) || 0) * share);

        const allowanceBonus = r2((Number(comp.allowanceBonusUSD) || 0) * share);
        const bonusOk = absentDays === 0 && leave.unpaid === 0 && lateCount <= PAY_RULES.bonusMaxLate;
        const attendanceBonus = bonusOk ? r2((Number(comp.attendanceBonusUSD) || 0) * share) : 0;

        const absencePay = r2(absentDays * perDay);
        const unpaidLeavePay = r2(leave.unpaid * perDay);
        // ច្បាប់សម្រាលកូន (ML) = ទទួលបាន 50% នៃប្រាក់ប្រចាំថ្ងៃ → កាត់ 50% ពីប្រាក់ខែគោលពេញ និងគ្មានថ្លៃបាយថ្ងៃ ML
        const maternityDays = leave.maternity || 0;
        const maternityHalfCutUSD = r2(maternityDays * perDay * 0.5);

        const advances = payrollAdvancesFor(person.id, start, end);
        const advanceUSD = r2(advances.reduce((n, a) => n + (Number(a.amount) || 0), 0));
        const taxNssfUSD = r2((Number(comp.taxNssfUSD) || 0) * share);
        const paidDays = Math.max(0, Math.round((stdDays * share - preJoinWorkDays - absentDays - leave.unpaid - maternityDays * 0.5) * 10) / 10);
        const cashShortage = r2(att.reduce((n, r) => n + (r.session && r.session.shift.variance < -Number(posSettings().varianceTolerance || 5) ? -r.session.shift.variance : 0), 0));

        const grossUSD = r2(basePay + otPay + nightPay + dayOffPay + foodAllowance + allowanceBonus + attendanceBonus);
        // កាត់គ្រប់ខ្ទង់ទាំងអស់ (Proration + អវត្តមាន + UL + ML 50% + បុរេប្រទាន + ពន្ធ/បេឡាជាតិ)
        const deductionsUSD = r2(joinProrationUSD + absencePay + unpaidLeavePay + maternityHalfCutUSD + advanceUSD + taxNssfUSD);
        const netUSD = Math.max(0, r2(grossUSD - deductionsUSD));

        const sameMonthFromFirst = start.slice(8) === '01' && end.slice(0, 7) === start.slice(0, 7);
        const disb = disbursements.find(d => d.staffId === person.id && (d.periodKey === periodKey || ((fullMonth || sameMonthFromFirst) && d.periodKey.startsWith(start.slice(0, 7) + '-01_'))));
        return {
            staff: person,
            role: person.role,
            comp,
            payrollEntity: comp.payrollEntity || 'SP-HQ',
            brandDept: comp.brandDept || 'SP-HQ',
            employmentStatus: comp.employmentStatus || 'regular',
            standardWorkDays: stdDays,
            dailyLunchUSD: dailyLunch,
            actualWorkDays,
            rosterOtDays,
            preJoinWorkDays,
            joinProrationUSD,
            payoutChannel: comp.payoutChannel || 'aba',
            tracked,
            banking: { bankName: comp.bankName || '', accountName: comp.accountName || person.name, accountNumber: comp.accountNumber || '—' },
            employeeCode: comp.employeeCode || person.id,
            phone: comp.phone || '',
            joinedDate: comp.joinedDate || '',
            baseSalaryUSD: base,
            hourlyRateUSD: r2(hourly),
            share,
            realHours: h1(w.total),
            shiftsWorked,
            live,
            regularHours: h1(w.regular + w.night),
            regularPay: basePay,
            otHours: tracked ? h1(w.ot + w.otNight) : rosterOtDays * 8,
            otPay,
            nightHours: h1(w.night + w.otNight),
            nightPay,
            dayOffHours: h1(w.dayOff),
            dayOffDays: new Set(att.filter(r => r.session && work.perShift[r.session.shift.id] && work.perShift[r.session.shift.id].dayOff).map(r => r.date)).size,
            dayOffPay,
            foodAllowance,
            allowanceBonus,
            attendanceBonus,
            bonusLost: !bonusOk && (Number(comp.attendanceBonusUSD) || 0) > 0,
            absentDays,
            absencePay,
            perDayUSD: r2(perDay),
            paidDays,
            leaveByCode: leave.byCode,
            paidLeaveDays: leave.paid,
            maternityDays,
            maternityHalfCutUSD,
            unpaidLeaveDays: leave.unpaid,
            unpaidLeavePay,
            advanceUSD,
            advances,
            taxNssfUSD,
            lateCount,
            lateMinutes,
            earlyCount,
            cashShortage,
            deductionsUSD,
            grossUSD,
            netUSD,
            status: disb ? 'disbursed' : 'pending',
            disbursement: disb || null
        };
    });

    const sum = k => staffPayrolls.reduce((n, p) => n + p[k], 0);
    const summary = {
        staffCount: staffPayrolls.length,
        totalHours: Math.round(sum('realHours') * 10) / 10,
        totalOT: Math.round(sum('otHours') * 10) / 10,
        totalNight: Math.round(sum('nightHours') * 10) / 10,
        totalGross: r2(sum('grossUSD')),
        totalDeductions: r2(sum('deductionsUSD')),
        totalNet: r2(sum('netUSD')),
        absentDays: sum('absentDays'),
        lateCount: sum('lateCount'),
        paidLeaveDays: sum('paidLeaveDays'),
        unpaidLeaveDays: sum('unpaidLeaveDays'),
        totalAdvance: r2(sum('advanceUSD')),
        pendingCount: staffPayrolls.filter(p => p.status === 'pending').length,
        disbursedCount: staffPayrolls.filter(p => p.status === 'disbursed').length,
        fullMonth,
        days,
        monthDays,
        periodKey,
        periodLabel
    };
    return { staffPayrolls, summary };
}

/* តារាងម៉ោងការងារលម្អិតរបស់បុគ្គលិកម្នាក់៖ កាលវិភាគធៀបនឹងម៉ោងពិត ថ្ងៃនីមួយៗ */
function getStaffTimesheet(staffId, range) {
    const start = toIsoDateStr(range && range.start) || isoDate(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
    const end = toIsoDateStr(range && range.end) || isoDate(new Date());
    const work = classifyWork(staffId, start, end);
    const DOW = ['អាទិត្យ', 'ច័ន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហស្បតិ៍', 'សុក្រ', 'សៅរ៍'];
    const h1 = m => Math.round(m / 6) / 10;
    const hm = ms => `${pad2(new Date(ms).getHours())}:${pad2(new Date(ms).getMinutes())}`;
    return attendanceRows(staffId, start, end).filter(r => !r.future).map(r => {
        const s = r.session;
        const b = s ? (work.perShift[s.shift.id] || {}) : {};
        const parts = [];
        if (b.regular) parts.push({ label: `ធម្មតា ${h1(b.regular)}`, tone: 'slate' });
        if (b.night) parts.push({ label: `យប់ ${h1(b.night)}`, tone: 'slate' });
        if (b.ot || b.otNight) parts.push({ label: `បន្ថែម ${h1((b.ot || 0) + (b.otNight || 0))}`, tone: 'amber' });
        if (b.dayOff) parts.push({ label: `ថ្ងៃឈប់ ${h1(b.dayOff)}`, tone: 'emerald' });
        const flags = [];
        if (r.absent) flags.push({ label: 'អវត្តមាន', tone: 'rose' });
        if (r.unplanned) flags.push({ label: 'មិនមានក្នុងកាលវិភាគ', tone: 'amber' });
        else if (r.cover) flags.push({ label: 'ជំនួស', tone: 'amber' });
        if (r.lateMin) flags.push({ label: `យឺត ${r.lateMin} នាទី`, tone: 'amber' });
        if (r.earlyMin) flags.push({ label: `ចេញមុន ${r.earlyMin} នាទី`, tone: 'amber' });
        if (s && s.live) flags.push({ label: 'កំពុងធ្វើការ', tone: 'emerald' });
        return {
            shiftId: s ? s.shift.id : '',
            date: r.date,
            dayName: DOW[new Date(r.date + 'T12:00').getDay()],
            templateName: r.template.name,
            plan: r.planStart ? `${hm(r.planStart)}–${hm(r.planEnd)}` : '—',
            actual: s ? `${hm(s.open)}–${s.live ? 'ឥឡូវ' : hm(s.close)}` : '—',
            register: r.register,
            hours: s ? h1(b.total || 0) : 0,
            parts,
            flags,
            variance: s && typeof s.shift.variance === 'number' ? s.shift.variance : 0
        };
    });
}

/* ===== ការលក់ថ្ងៃនេះតាមសាខា (ផ្ទាំងគ្រប់គ្រង · ទំព័រសាខា) =====
   សាខាដែលកំពុងមើល៖ ទិន្នន័យពេញ (mgrAllSales) · សាខាផ្សេង៖ iframe លាក់ admin/branches/branch-summary.html
   ផ្ញើលទ្ធផលមកវិញ · មុនវាមកដល់ អានពីការកត់ត្រាផ្ទាល់របស់សាខានោះ */
const BRANCH_SUMMARIES = {};

function branchTodayFor(branchId) {
    const sum = BRANCH_SUMMARIES[branchId];
    if (sum) return { total: sum.total, count: sum.count, open: sum.open };
    const today = businessDate();
    const here = branchId === ACTIVE_BRANCH_ID;
    const sales = (here ? mgrAllSales() : posReadAt('pos_shift_sales', [], branchId) || [])
        .filter(s => s.time && s.time.startsWith(today) && !isVoided(s));
    const shifts = here ? mgrAllShifts() : posReadAt('pos_shifts', [], branchId) || [];
    return {
        total: sales.reduce((n, s) => n + saleTotals(s.items, s.discountPercent).gross, 0),
        count: sales.length,
        open: shifts.filter(s => s.status === 'open').length
    };
}

function loadBranchSummaries(root, onUpdate) {
    window.addEventListener('message', e => {
        if (e.origin !== location.origin || !e.data || !e.data.branchId || !e.data.stock) return;
        BRANCH_SUMMARIES[e.data.branchId] = e.data;
        onUpdate();
    });
    // តែសាខាក្នុងវិសាលភាពរបស់អ្នកមើល (អ្នកគ្រប់គ្រងតំបន់មិនឃើញសាខាផ្សេង)
    const mine = branchesOf(personById(sessionUserId()));
    shopBranches().filter(b => b.id !== ACTIVE_BRANCH_ID && mine.includes(b.id)).forEach(b => {
        const f = document.createElement('iframe');
        f.src = `${root}/admin/branches/branch-summary.html?summaryBranch=${encodeURIComponent(b.id)}`;
        f.setAttribute('aria-hidden', 'true');
        f.tabIndex = -1;
        f.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
        f.onload = () => setTimeout(() => f.remove(), 0);
        document.body.appendChild(f);
    });
}


/* ===== SP Group Payroll Exports & Official Documents (Summary 4-Sig, Request Sheet, CSV, RHB Bank Letter) ===== */
function numberToEnglishWordsUSD(amount) {
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const under1000 = n => {
        if (n === 0) return '';
        if (n < 20) return ones[n];
        if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
        return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + under1000(n % 100) : '');
    };
    const toWords = n => {
        if (n === 0) return 'Zero';
        const parts = [];
        const mil = Math.floor(n / 1000000);
        const tho = Math.floor((n % 1000000) / 1000);
        const rem = n % 1000;
        if (mil) parts.push(under1000(mil) + ' Million');
        if (tho) parts.push(under1000(tho) + ' Thousand');
        if (rem) parts.push(under1000(rem));
        return parts.join(' ');
    };
    const clean = Math.max(0, Math.round(Number(amount || 0) * 100) / 100);
    const whole = Math.floor(clean);
    const cents = Math.round((clean - whole) * 100);
    return `US Dollars ${toWords(whole)}${cents > 0 ? ` and Cents ${toWords(cents)}` : ''} Only`;
}

function spgExportPayrollCsv(list, channel, periodKey) {
    const rows = (list || []).filter(p => !channel || channel === 'all' || p.payoutChannel === channel);
    if (!rows.length) { showToast('គ្មានបុគ្គលិកក្នុងក្រុមទូទាត់នេះទេ', 'warning'); return; }
    const escCsv = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const header = ['No', 'Employee_ID', 'Company', 'Brand_Dept', 'Employee_Name', 'Account_Name', 'Bank_Name', 'Account_Number', 'Base_Salary_USD', 'Work_Days', 'Lunch_USD', 'Allowance_Bonus_USD', 'Good_Perf_USD', 'Deductions_USD', 'Net_Pay_USD', 'Status'];
    const lines = [header.join(',')].concat(rows.map((p, idx) => [
        idx + 1,
        p.employeeCode,
        p.payrollEntity,
        p.brandDept,
        p.staff.name,
        p.banking.accountName,
        p.banking.bankName,
        p.banking.accountNumber,
        p.baseSalaryUSD.toFixed(2),
        p.actualWorkDays,
        p.foodAllowance.toFixed(2),
        (p.allowanceBonus + p.otPay + p.nightPay + p.dayOffPay).toFixed(2),
        p.attendanceBonus.toFixed(2),
        p.deductionsUSD.toFixed(2),
        p.netUSD.toFixed(2),
        p.status
    ].map(escCsv).join(',')));
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `SPG_Payroll_${(channel || 'ALL').toUpperCase()}_${periodKey || isoDate(new Date())}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast(`បានទាញយកឯកសារ CSV (${rows.length} នាក់)`, 'success');
}

function spgPrintPayrollSummary(list, summary, entityFilter) {
    if (typeof spgOpenPrintSheet !== 'function') return;
    const esc = s => escapeText(s == null ? '' : String(s));
    const ent = entityFilter && entityFilter !== 'all' ? spgEntityMeta(entityFilter) : { fullName: 'SP GROUP BUSINESS (SP-HQ · SP Clinic · SP Prevention)', brandId: 'spg', label: 'ALL' };
    const sum = fn => (list || []).reduce((n, x) => n + fn(x), 0);
    const rows = (list || []).map((p, i) => `<tr>
        <td class="num">${i + 1}</td>
        <td>${esc(p.employeeCode)}</td>
        <td><strong>${esc(p.staff.name)}</strong><div style="font-size:9.5px;color:#555">${esc(roleNameOf(p.staff))}</div></td>
        <td>${esc(p.payrollEntity)} · ${esc(p.brandDept)}<div style="font-size:9.5px;color:#555">${p.employmentStatus === 'probation' ? 'សាកល្បង / Probation' : 'ពេញសិទ្ធិ / Regular'}</div></td>
        <td class="num">${fmtUSD(p.baseSalaryUSD)}<div style="font-size:9px;color:#666">÷${p.standardWorkDays} (${fmtUSD(p.perDayUSD)}/ថ្ងៃ)</div></td>
        <td class="num">${p.actualWorkDays}</td>
        <td class="num">${fmtUSD(p.foodAllowance)}</td>
        <td class="num">${fmtUSD(p.otPay + p.nightPay + p.dayOffPay)}</td>
        <td class="num">${fmtUSD(p.allowanceBonus)}</td>
        <td class="num">${fmtUSD(p.attendanceBonus)}</td>
        <td class="num"><strong>${fmtUSD(p.grossUSD)}</strong></td>
        <td class="num" style="${p.deductionsUSD > 0 ? 'color:#b91c1c' : ''}">${p.deductionsUSD > 0 ? '-' + fmtUSD(p.deductionsUSD) : '$0.00'}</td>
        <td class="num"><strong style="font-size:12px">${fmtUSD(p.netUSD)}</strong></td>
        <td style="font-size:9.5px">${esc(p.banking.bankName)}<div style="color:#444">${esc(p.banking.accountNumber)}</div></td>
    </tr>`).join('');
    const totalNet = sum(x => x.netUSD);
    const html = `
        ${spgFormHeaderHtml(ent.brandId || 'spg', 'តារាងសង្ខេបប្រាក់បៀវត្សរ៍ប្រចាំខែ', 'MONTHLY PAYROLL SUMMARY SHEET', 'PAY-' + (summary.periodKey || ''), summary.periodLabel || '')}
        <div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:8px">
            <span><strong>ក្រុមហ៊ុន / Entity:</strong> ${esc(ent.fullName)} · បុគ្គលិក ${(list || []).length} នាក់</span>
            <span><strong>សរុបត្រូវបើកពិតប្រាកដ (Total Net Pay):</strong> ${fmtUSD(totalNet)} (${esc(numberToEnglishWordsUSD(totalNet))})</span>
        </div>
        <table>
            <thead><tr>
                <th style="width:24px">#</th>
                <th style="width:62px">កូដ</th>
                <th>បុគ្គលិក</th>
                <th style="width:96px">ក្រុមហ៊ុន/ប្រេន</th>
                <th style="width:76px;text-align:right">ប្រាក់ខែគោល</th>
                <th style="width:44px;text-align:right">ថ្ងៃធ្វើ</th>
                <th style="width:58px;text-align:right">បាយ $1.25</th>
                <th style="width:56px;text-align:right">OT/យប់</th>
                <th style="width:58px;text-align:right">ឧបត្ថម្ភ</th>
                <th style="width:58px;text-align:right">ស្នាដៃល្អ</th>
                <th style="width:68px;text-align:right">សរុបដុល</th>
                <th style="width:64px;text-align:right">កាត់កង</th>
                <th style="width:74px;text-align:right">ត្រូវបើក</th>
                <th style="width:98px">ធនាគារ & គណនី</th>
            </tr></thead>
            <tbody>${rows}</tbody>
            <tfoot><tr>
                <td colspan="4"><strong>សរុបរួម (${(list || []).length} នាក់)</strong></td>
                <td class="num"><strong>${fmtUSD(sum(x => x.baseSalaryUSD))}</strong></td>
                <td class="num"><strong>${Math.round(sum(x => x.actualWorkDays) * 10) / 10}</strong></td>
                <td class="num"><strong>${fmtUSD(sum(x => x.foodAllowance))}</strong></td>
                <td class="num"><strong>${fmtUSD(sum(x => x.otPay + x.nightPay + x.dayOffPay))}</strong></td>
                <td class="num"><strong>${fmtUSD(sum(x => x.allowanceBonus))}</strong></td>
                <td class="num"><strong>${fmtUSD(sum(x => x.attendanceBonus))}</strong></td>
                <td class="num"><strong>${fmtUSD(sum(x => x.grossUSD))}</strong></td>
                <td class="num"><strong>-${fmtUSD(sum(x => x.deductionsUSD))}</strong></td>
                <td class="num"><strong>${fmtUSD(totalNet)}</strong></td>
                <td></td>
            </tr></tfoot>
        </table>
        <div class="sig-grid" style="grid-template-columns:repeat(4,1fr);margin-top:26px">
            <div><div class="sig-line">1. រៀបចំដោយ / Prepared By<br><span style="font-weight:400">រដ្ឋបាល & HR</span></div></div>
            <div><div class="sig-line">2. ពិនិត្យដោយ / Checked By<br><span style="font-weight:400">ផ្នែកគណនេយ្យ</span></div></div>
            <div><div class="sig-line">3. ផ្ទៀងផ្ទាត់ដោយ / Verified By<br><span style="font-weight:400">ប្រធានហិរញ្ញវត្ថុ</span></div></div>
            <div><div class="sig-line">4. អនុម័តដោយ / Approved By CEO<br><span style="font-weight:400">ហេង ចាន់ថា</span></div></div>
        </div>`;
    spgOpenPrintSheet(`Payroll-Summary-${summary.periodKey || ''}`, html, { size: 'A4 landscape' });
}

function spgPrintPayrollRequest(req) {
    if (!req || typeof spgOpenPrintSheet !== 'function') return;
    const esc = s => escapeText(s == null ? '' : String(s));
    const byChannel = { rhb: 0, aba: 0, cash: 0 };
    (req.items || []).forEach(i => {
        const ch = i.payoutChannel || (String(i.method || '').toLowerCase().includes('rhb') ? 'rhb' : String(i.method || '').toLowerCase().includes('aba') ? 'aba' : 'cash');
        byChannel[ch] = (byChannel[ch] || 0) + (Number(i.netUSD) || 0);
    });
    const stLbl = req.status === 'approved' ? 'APPROVED / អនុម័តរួច' : req.status === 'hold' ? 'ON HOLD / ពន្យារបណ្តោះអាសន្ន' : req.status === 'rejected' ? 'REJECTED / បដិសេធ' : 'PENDING CEO APPROVAL';
    const html = `
        ${spgFormHeaderHtml('spg', 'សំណើសុំអនុម័តបើកប្រាក់បៀវត្សរ៍', 'PAYROLL REQUEST FOR APPROVAL', req.id, fmtDate(req.requestedAt))}
        <div class="meta-grid">
            <div class="meta-box">
                <div><span class="lbl">ក្រុមហ៊ុន / Company Entity:</span> <strong>${esc(req.payrollEntity === 'ALL' ? 'SP GROUP BUSINESS (SP-HQ · SP Clinic · SP Prevention)' : req.payrollEntity || 'SP GROUP BUSINESS (SP-HQ)')}</strong></div>
                <div><span class="lbl">ការិយបរិច្ឆេទបៀវត្សរ៍ / Period:</span> <strong>${esc(req.periodLabel)}</strong></div>
                <div><span class="lbl">ចំនួនបុគ្គលិកសរុប / Headcount:</span> ${(req.items || []).length} នាក់</div>
                <div><span class="lbl">ស្នើសុំដោយ / Requested By:</span> ${esc(personName(req.requestedBy))}</div>
            </div>
            <div class="meta-box">
                <div><span class="lbl">កម្រិតអាទិភាព / Priority:</span> <strong>${req.priority === 'urgent' ? 'បន្ទាន់ (URGENT)' : 'ធម្មតា (NORMAL)'}</strong></div>
                <div><span class="lbl">កាលបរិច្ឆេទត្រូវបើក / Required By:</span> <strong>${esc(fmtDate(req.requiredByDate || req.requestedAt))}</strong></div>
                <div><span class="lbl">ស្ថានភាព / Decision Status:</span> <strong>${esc(stLbl)}</strong></div>
                <div><span class="lbl">ទឹកប្រាក់សរុប / Total Net USD:</span> <strong style="font-size:14px">${fmtUSD(req.totalUSD)}</strong></div>
            </div>
        </div>
        <table>
            <thead><tr>
                <th>ច្រកទូទាត់ប្រាក់បៀវត្សរ៍ / Disbursement Channel</th>
                <th style="width:140px;text-align:right">ចំនួនបុគ្គលិក</th>
                <th style="width:160px;text-align:right">ទឹកប្រាក់សរុប (USD)</th>
            </tr></thead>
            <tbody>
                <tr><td><strong>RHB Bank Payroll Transfer</strong></td><td class="num">${(req.items || []).filter(i => i.payoutChannel === 'rhb' || String(i.method || '').includes('RHB')).length} នាក់</td><td class="num"><strong>${fmtUSD(byChannel.rhb)}</strong></td></tr>
                <tr><td><strong>ABA Bank Transfer</strong></td><td class="num">${(req.items || []).filter(i => i.payoutChannel === 'aba' || String(i.method || '').includes('ABA')).length} នាក់</td><td class="num"><strong>${fmtUSD(byChannel.aba)}</strong></td></tr>
                <tr><td><strong>សាច់ប្រាក់ / ផ្សេងៗ (Cash / Other)</strong></td><td class="num">${(req.items || []).filter(i => !['rhb', 'aba'].includes(i.payoutChannel) && !String(i.method || '').includes('RHB') && !String(i.method || '').includes('ABA')).length} នាក់</td><td class="num"><strong>${fmtUSD(byChannel.cash)}</strong></td></tr>
            </tbody>
            <tfoot><tr><td><strong>សរុបរួម / Total Payroll Disbursement</strong></td><td class="num"><strong>${(req.items || []).length} នាក់</strong></td><td class="num"><strong>${fmtUSD(req.totalUSD)}</strong></td></tr></tfoot>
        </table>
        <div style="margin-top:8px;font-size:12px"><strong>ជាអក្សរ / Amount in Words:</strong> ${esc(numberToEnglishWordsUSD(req.totalUSD))}</div>
        ${req.note ? `<div style="margin-top:6px;font-size:12px"><strong>កំណត់ចំណាំ / Remarks:</strong> ${esc(req.note)}</div>` : ''}
        ${req.holdNote ? `<div style="margin-top:6px;font-size:12px;color:#b45309"><strong>មូលហេតុពន្យារ (CEO Hold):</strong> ${esc(req.holdNote)}</div>` : ''}
        <div style="margin-top:14px;border:1px solid #222;border-radius:8px;padding:10px 12px;font-size:12px">
            <strong>ការសម្រេចរបស់អគ្គនាយក (CEO Decision):</strong>
            <div style="margin-top:6px;display:flex;gap:28px">
                <span>[ ${req.status === 'approved' ? '✓' : ' '} ] អនុម័ត (Approve)</span>
                <span>[ ${req.status === 'hold' ? '✓' : ' '} ] ពន្យារបណ្តោះអាសន្ន (Hold)</span>
                <span>[ ${req.status === 'rejected' ? '✓' : ' '} ] បដិសេធ (Reject)</span>
            </div>
        </div>
        <div class="sig-grid" style="grid-template-columns:1fr 1fr 1fr">
            <div><div class="sig-line">ស្នើសុំដោយ / Requested By<br><span style="font-weight:400">${esc(personName(req.requestedBy))}</span></div></div>
            <div><div class="sig-line">ផ្ទៀងផ្ទាត់ដោយ / Finance & HR</div></div>
            <div><div class="sig-line">អនុម័តដោយអគ្គនាយក / CEO<br><span style="font-weight:400">ហេង ចាន់ថា</span></div></div>
        </div>`;
    spgOpenPrintSheet(`${req.id} · Payroll Request`, html, { size: 'A4 portrait' });
}

function spgPrintRhbBankLetter(list, summary) {
    if (typeof spgOpenPrintSheet !== 'function') return;
    const rhbStaff = (list || []).filter(p => p.payoutChannel === 'rhb' || String((p.banking || {}).bankName || '').toLowerCase().includes('rhb'));
    if (!rhbStaff.length) { showToast('គ្មានបុគ្គលិកប្រើគណនី RHB Bank ក្នុងតម្រងបច្ចុប្បន្នទេ', 'warning'); return; }
    const esc = s => escapeText(s == null ? '' : String(s));
    const totalUSD = Math.round(rhbStaff.reduce((n, p) => n + (Number(p.netUSD) || 0), 0) * 100) / 100;
    const words = numberToEnglishWordsUSD(totalUSD);
    const todayEn = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
    const refNo = `SPG/RHB/${isoDate(new Date()).slice(0, 7).replace('-', '')}/01`;
    const rows = rhbStaff.map((p, idx) => `<tr>
        <td class="num">${idx + 1}</td>
        <td>${esc(p.employeeCode)}</td>
        <td><strong>${esc(p.banking.accountName || p.staff.name)}</strong></td>
        <td>${esc(p.payrollEntity)} (${esc(p.brandDept)})</td>
        <td style="font-family:monospace;font-size:12px">${esc(p.banking.accountNumber)}</td>
        <td class="num"><strong>${fmtUSD(p.netUSD)}</strong></td>
    </tr>`).join('');
    const html = `
        ${spgFormHeaderHtml('spg', 'លិខិតបញ្ជាផ្ទេរប្រាក់បៀវត្សរ៍ធនាគារ RHB', 'BANK DEBIT & PAYROLL TRANSFER AUTHORIZATION', refNo, todayEn)}
        <div style="font-size:12.5px;line-height:1.55;margin-bottom:12px">
            <div><strong>To:</strong> The Branch Manager, <strong>RHB Bank (Cambodia) Plc.</strong>, Phnom Penh, Cambodia</div>
            <div style="margin-top:6px"><strong>Subject:</strong> <u>Authorization to Debit Corporate Account for Monthly Staff Payroll Disbursement (${esc(summary.periodLabel || '')})</u></div>
            <p style="margin:8px 0">Dear Sir / Madam,</p>
            <p style="margin:6px 0">We, <strong>SP GROUP BUSINESS</strong>, hereby authorize <strong>RHB Bank (Cambodia) Plc.</strong> to debit our Corporate USD Account No. <strong>105-00-00988-0 (SP GROUP BUSINESS)</strong> for the total sum of <strong>${fmtUSD(totalUSD)}</strong> (<em>${esc(words)}</em>) and credit the respective RHB Bank accounts of our <strong>${rhbStaff.length}</strong> employees as detailed in the schedule below:</p>
        </div>
        <table>
            <thead><tr>
                <th style="width:36px;text-align:right">No.</th>
                <th style="width:82px">Staff ID</th>
                <th>Beneficiary Account Name</th>
                <th style="width:125px">Entity / Dept</th>
                <th style="width:145px">RHB Account Number</th>
                <th style="width:110px;text-align:right">Amount (USD)</th>
            </tr></thead>
            <tbody>${rows}</tbody>
            <tfoot><tr>
                <td colspan="5" style="text-align:right"><strong>TOTAL RHB PAYROLL TRANSFER (${rhbStaff.length} Employees)</strong></td>
                <td class="num"><strong style="font-size:13.5px">${fmtUSD(totalUSD)}</strong></td>
            </tr></tfoot>
        </table>
        <div style="margin-top:10px;font-size:12px"><strong>Amount in Words:</strong> ${esc(words)}</div>
        <p style="margin-top:10px;font-size:12px">Please process this payroll transfer at your earliest convenience and debit any applicable bank charges from our corporate account above. Thank you for your continued cooperation.</p>
        <div class="sig-grid" style="grid-template-columns:1fr 1fr;margin-top:38px">
            <div><div class="sig-line">Prepared & Verified By<br><span style="font-weight:400">Finance & HR Department · SP GROUP BUSINESS</span></div></div>
            <div><div class="sig-line">Authorized Signatory & Company Stamp<br><span style="font-weight:400">HENG CHANTHA · Chief Executive Officer (CEO)</span></div></div>
        </div>`;
    spgOpenPrintSheet(`RHB-Payroll-Letter-${isoDate(new Date())}`, html, { size: 'A4 portrait' });
}
