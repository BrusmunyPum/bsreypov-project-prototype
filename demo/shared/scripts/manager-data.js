/* អ្នកគ្រប់គ្រង — ទិន្នន័យប្រវត្តិ និងការគណនា (ឯកសាររចនាលេខ 02 ផ្នែក 7)

   ផ្ទុកតែលើទំព័រ manager/* ប៉ុណ្ណោះ (បន្ទាប់ពី data.js) ដូច្នេះទំព័រអ្នកគិតលុយមិនដែលទទួលបាន
   ទិន្នន័យវេនផ្សេងឡើយ — ការចាក់សោរត្រឹមវេនពិតប្រាកដ មិនមែនត្រឹមលាក់លើអេក្រង់។

   ប្រភពទិន្នន័យពីរ៖
   • ប្រវត្តិដែលបង្កើតដោយកូដ (14 ថ្ងៃ × 3 បញ្ជរ × គំរូវេន) — ថេរ ព្រោះគ្រាប់ពូជផ្អែកលើកាលបរិច្ឆេទ
     ហើយការសម្រេចរបស់អ្នកគ្រប់គ្រងលើកំណត់ត្រាទាំងនេះរក្សាទុកជា «ស្រទាប់កែប្រែ» (pos_overlay)
   • ទិន្នន័យរស់ពី localStorage (វេន POS-01 ដែលអ្នកគិតលុយកំពុងប្រើ សំណើ ចលនាសាច់ប្រាក់)
   គ្មានថ្លៃដើម ឬប្រាក់ចំណេញនៅទីនេះទេ (ច្បាប់ M-RULE 2)។ */

const HISTORY_DAYS = 14;
const SAFE_START = { usd: 1500, khr: 6000000 };
const OVERLAY_KEY = 'pos_overlay';
const MGR_SEED_KEY = 'pos_mgr_seed_v2';

function addDays(d, n) {
    const x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
}

/* ថ្ងៃប្រតិបត្តិការ — មុនវេនដំបូងនៅព្រឹក ចាត់ទុកថាជាថ្ងៃមុន */
function businessDate() {
    const now = new Date();
    const first = shiftTemplates().map(t => minutesOf(t.start)).sort((a, b) => a - b)[0] || 0;
    const m = now.getHours() * 60 + now.getMinutes();
    return isoDate(m < first ? addDays(now, -1) : now);
}

/* ===== ការបង្កើតប្រវត្តិ =====
   ធ្វើត្រាប់តាមហាងលក់រាយតូចមួយនៅភ្នំពេញ៖ មនុស្សច្រើនពេលព្រឹក ថ្ងៃត្រង់ និងល្ងាច ស្ងាត់ពេលយប់ជ្រៅ
   កន្ត្រកភាគច្រើនមាន 1 ទៅ 2 មុខ ទំនិញលក់ដាច់ (ទឹក កាហ្វេ នំ) លក់ច្រើនជាងគ្រឿងអគ្គិសនីឆ្ងាយ */

/* អត្រាប្តូរប្រាក់ប្រចាំថ្ងៃ៖ ថ្ងៃនេះ = តម្លៃក្នុងការកំណត់ ថ្ងៃមុនៗប្រែប្រួលតិចៗ (ជំហាន 5 រៀល) */
function fxForDate(dateStr) {
    const base = Number(posSettings().fxRate) || 4100;
    if (dateStr >= businessDate()) return base;
    const r = rngFor(`fx|${dateStr}`)();
    return base + Math.round((r - 0.5) * 6) * 5;
}

function genShiftForBranch(branchId, dateStr, register, tpl, cashierId, ctx, bctx) {
    const rng = bctx.rngFor(`${dateStr}|${register}|${tpl.code}`);
    const xrng = bctx.rngFor(`extra|${dateStr}|${register}|${tpl.code}`);
    const id = `SHIFT-${dateStr.replace(/-/g, '')}-${register.replace('-', '')}-${tpl.code}`;
    const start = dateAt(dateStr, tpl.start);
    let end = dateAt(dateStr, tpl.end);
    if (end <= start) end = addDays(end, 1);
    // អ្នកដែលមានករណីមិនប្រក្រតីញឹកជាងគេ (ម្នាក់ក្នុងមួយសាខា ឬហាង)
    const risky = ['CAS-03', 'CAS-09', 'CAS-12', 'CAS-17'].includes(cashierId);
    const managers = bctx.managers.length ? bctx.managers : [demoManagerId()];
    const st = bctx.settings;
    const reasons = st.reasons || POS_SETTINGS_DEFAULTS.reasons;
    const mds = bctx.mds;
    const prods = bctx.sellable;

    const rate = bctx.fxForDate(dateStr);
    // ភាគច្រើនបើកវេនមុនម៉ោង 2 ទៅ 10 នាទី ម្តងម្កាលយឺត (អ្នកមានហានិភ័យយឺតញឹកជាង)
    const late = rng() < (risky ? 0.18 : 0.06);
    let openOffset = late ? 8 + Math.floor(rng() * 20) : -2 - Math.floor(rng() * 9);
    // បញ្ជរដែលអ្នកវេនមុនទើបបិទ៖ បើកចាប់ពីម៉ោងចាប់ផ្តើម (0–4 នាទី)
    if (ctx.notBefore && openOffset < 0) openOffset = Math.floor(rng() * 5);
    const shift = {
        id, branchId, date: dateStr, register, cashierId,
        templateCode: tpl.code, templateName: tpl.name, start: tpl.start, end: tpl.end,
        openedAt: isoLocal(new Date(start.getTime() + openOffset * 60000)),
        fxRate: rate, floatUSD: 200, floatKHR: 400000, floatIssuedUSD: 200, floatIssuedKHR: 400000,
        floatApprovedBy: pick(rng, managers), status: 'open', generated: true
    };

    const nowMs = Date.now();
    // ចំនួនការលក់តាមម៉ោង (ចុងសប្តាហ៍មនុស្សច្រើនជាង) · ម៉ោងលក់ត្រូវគ្នានឹងទម្រង់ម៉ោងមមាញឹក
    const dow = start.getDay();
    const dayFactor = (dow === 6 ? 1.15 : dow === 0 ? 1.1 : 1) * (0.85 + rng() * 0.3);
    const lastSaleMs = Math.min(end.getTime() - 5 * 60000, ctx.closeBy ? ctx.closeBy - 2 * 60000 : Infinity);
    const times = bctx.genSaleTimes(rng, new Date(shift.openedAt).getTime() + 2 * 60000, lastSaleMs, dayFactor);
    const prefix = receiptPrefix(register, start);
    const sales = [];
    const events = [];
    const approvals = [];
    const ev = (type, at, extra) => events.push(Object.assign({
        id: `EVG-${id}-${events.length}`, type, at: isoLocal(new Date(at)), shiftId: id, register,
        actorId: cashierId, cashierId, approverId: '', saleId: '', amount: 0, reason: '', note: ''
    }, extra || {}));

    times.forEach((t, i) => {
        if (t > nowMs || !prods.length) return;
        // អ្នកគិតលុយមិនបញ្ចុះតម្លៃទេ · ការបញ្ចុះតម្លៃទំនិញរបស់អ្នកគ្រប់គ្រងអនុវត្តតាមម៉ោងលក់
        const lines = bctx.genBasket(rng).map(l => bctx.priceLine(l, new Date(t), mds, l.price));
        if (!lines.length) return;
        let discountPercent = 0;
        let due = saleTotals(lines).gross;
        let pay = genPay(rng, due, rate);
        const sale = {
            id: prefix + String(i + 1).padStart(4, '0'), time: isoLocal(new Date(t)), shiftId: id, branchId, cashierId, register,
            fxRate: rate, items: lines, pay, discountPercent, customerId: '',
            status: 'completed', generated: true
        };
        sale.change = splitChange(paidTotal(pay, rate) - due, rate, defaultChangeMode(pay));

        if (rng() < (risky ? 0.12 : 0.05)) ev('line_removed', t - 60000, { amount: pick(rng, prods).price });
        if (rng() < 0.012) ev('cart_cleared', t - 90000, { amount: 2 + rng() * 10 });
        if (rng() < (risky ? 0.012 : 0.004)) ev('override_denied', t - 45000, { approverId: pick(rng, managers) });
        if (rng() < 0.03) {
            ev('hold', t - 300000, { amount: 3 + rng() * 8 });
            if (rng() < 0.4) ev('hold_discarded', t + 600000, { amount: 3 + rng() * 8, reason: pick(rng, reasons.holdDiscard) });
        }

        const vr = rng();
        const otherMgrs = managers.filter(m => m !== cashierId);
        const approver = pick(rng, otherMgrs.length ? otherMgrs : managers);
        const mode = rng() < 0.6 ? 'onsite' : 'remote';
        const decidedAt = isoLocal(new Date(t + (mode === 'onsite' ? 60000 : (5 + rng() * 30) * 60000)));
        if (vr < (risky ? 0.045 : 0.012)) {
            const reason = pick(rng, reasons.void);
            Object.assign(sale, { status: 'voided', voidedBy: approver, voidedAt: decidedAt, voidReason: reason });
            approvals.push({ id: `REQG-${sale.id}`, type: 'void', saleId: sale.id, branchId, amount: due, reason, shiftId: id, register, cashierId,
                raisedAt: isoLocal(new Date(t + 30000)), status: 'approved', decidedBy: approver, decidedAt, mode, generated: true });
            ev(mode === 'onsite' ? 'override_approved' : 'request_approved', t + 60000, { saleId: sale.id, approverId: approver, actorId: approver, amount: due, reason, note: 'លុបចោលវិក្កយបត្រ' });
        } else if (vr < (risky ? 0.06 : 0.022)) {
            const line = lines[0];
            const amount = Math.round(linePrice(line) * (1 - discountPercent / 100) * 100) / 100;
            const method = methodOf(sale) === 'split' ? 'usdCash' : methodOf(sale);
            const reason = pick(rng, reasons.return);
            sale.returns = [{ id: `REQG-${sale.id}`, lines: [{ sku: line.sku, qty: 1 }], amount, method,
                amountKHR: method === 'khrCash' ? Math.round(amount * rate / 100) * 100 : 0, reason, approvedBy: approver, at: decidedAt }];
            approvals.push({ id: `REQG-${sale.id}`, type: 'return', saleId: sale.id, branchId, lines: [{ sku: line.sku, qty: 1 }], amount, method, reason,
                shiftId: id, register, cashierId, raisedAt: isoLocal(new Date(t + 30000)), status: 'approved', decidedBy: approver, decidedAt, mode, generated: true });
            ev(mode === 'onsite' ? 'override_approved' : 'request_approved', t + 60000, { saleId: sale.id, approverId: approver, actorId: approver, amount, reason, note: 'ប្រគល់ទំនិញវិញ' });
        } else if (vr < 0.026) {
            approvals.push({ id: `REQG-R-${sale.id}`, type: 'void', saleId: sale.id, branchId, amount: due, reason: pick(rng, reasons.void),
                shiftId: id, register, cashierId, raisedAt: isoLocal(new Date(t + 30000)), status: 'rejected', decidedBy: approver,
                decidedAt, decisionNote: 'អតិថិជនបានយកទំនិញទៅហើយ', mode: 'remote', generated: true });
            ev('request_rejected', t + 90000, { saleId: sale.id, approverId: approver, actorId: approver, amount: due });
        }
        if (xrng() < (risky ? 0.03 : 0.012)) {
            const ml = lines[0];
            const mp = bctx.productMap[ml.sku] || getProduct(ml.sku);
            ev('stock_mismatch', t - 10000, {
                saleId: sale.id, sku: ml.sku, amount: Math.round(linePrice(ml) * ml.qty * 100) / 100,
                reason: 'លក់ពេលស្តុកក្នុងប្រព័ន្ធបង្ហាញ 0', note: mp ? mp.name : ml.sku
            });
        }
        sales.push(sale);
    });

    const movements = [{
        id: `MVG-${id}-F`, type: 'float', register, shiftId: id, usd: 200, khr: 400000, reason: '', ref: '',
        createdBy: shift.floatApprovedBy, createdAt: shift.openedAt, status: 'confirmed', confirmedBy: cashierId, confirmedAt: shift.openedAt,
        receivedUSD: 200, receivedKHR: 400000, generated: true
    }];
    const usdIn = sales.filter(s => !isVoided(s)).reduce((n, s) => n + s.pay.usdCash, 0);
    const dropMinUSD = bctx.scale < 0.6 ? 45 : 120;
    const dropMinSales = bctx.scale < 0.6 ? 4 : 6;
    if (usdIn > dropMinUSD && sales.length > dropMinSales) {
        const at = new Date(sales[Math.floor(sales.length * 0.7)].time).getTime();
        const pending = !ctx.closed && rng() < 0.7;
        const dropUSD = Math.max(Math.floor((usdIn * 0.7 - 20) / 50) * 50, 50);
        movements.push({
            id: `MVG-${id}-D`, type: 'drop', register, shiftId: id, usd: dropUSD, khr: 0, reason: '', ref: '',
            createdBy: cashierId, createdAt: isoLocal(new Date(at)), status: pending ? 'pending' : 'confirmed', generated: true,
            confirmedBy: pending ? '' : pick(rng, managers), confirmedAt: pending ? '' : isoLocal(new Date(at + 15 * 60000)),
            receivedUSD: pending ? 0 : dropUSD, receivedKHR: 0
        });
    }
    if (rng() < 0.15 && sales.length) {
        const at = new Date(sales[Math.floor(sales.length / 2)].time).getTime();
        const usd = 2 + Math.floor(rng() * 7);
        movements.push({
            id: `MVG-${id}-P`, type: 'payout', register, shiftId: id, usd, khr: 0, reason: pick(rng, reasons.payout), ref: `PO-${Math.floor(rng() * 900 + 100)}`,
            createdBy: pick(rng, managers), createdAt: isoLocal(new Date(at)), status: 'confirmed', generated: true
        });
    }
    if (xrng() < 0.22 && sales.length > 3) {
        const atIn = new Date(sales[Math.floor(sales.length * 0.35)].time).getTime();
        movements.push({
            id: `MVG-${id}-I`, type: 'payin', register, shiftId: id, usd: 20, khr: 80000,
            reason: 'បន្ថែមប្រាក់អាប់ក្រដាសតូច', ref: '',
            createdBy: pick(xrng, managers), createdAt: isoLocal(new Date(atIn)), status: 'confirmed', generated: true
        });
    }

    if (ctx.closed) {
        const s = summarizeShift(shift, sales, movements);
        const vr = rng();
        let dUSD = 0;
        let dKHR = 0;
        if (vr < (risky ? 0.15 : 0.04)) dUSD = -(6 + Math.floor(rng() * 10));
        else if (vr < 0.18) dUSD = -(1 + Math.floor(rng() * 3));
        else if (vr < 0.26) dUSD = 1;
        if (rng() < 0.2) dKHR = pick(rng, [-1000, -500, 500, 1000]);
        const countedUSD = Math.round(s.expectedUSD) + dUSD;
        const countedKHR = Math.round(s.expectedKHR / 100) * 100 + dKHR;
        const v = varianceOf(countedUSD, countedKHR, s.expectedUSD, s.expectedKHR, rate);
        let closedAt = new Date(end.getTime() + (3 + Math.floor(rng() * 15)) * 60000);
        // បិទមុនថតប្រាក់បន្ទាប់លើបញ្ជរដដែល ឬមុនអ្នកដដែលបើកវេនបន្ទាប់
        if (ctx.closeBy && closedAt.getTime() > ctx.closeBy) closedAt = new Date(ctx.closeBy);
        Object.assign(shift, {
            status: 'closed', closedAt: isoLocal(closedAt), countedUSD, countedKHR,
            expectedUSD: s.expectedUSD, expectedKHR: s.expectedKHR, variance: v.diff,
            reason: v.level === 'large' ? pick(rng, ['អាប់ប្រាក់ខុសពេលមនុស្សច្រើន មិនដឹងថាវិក្កយបត្រណា', 'ប្រហែលជាទទួលក្រដាសប្រាក់ក្លែងក្លាយមួយសន្លឹក', 'ភ្លេចកត់ត្រាប្រាក់ចំណាយទិញទឹកកកពីថត'])
                : v.level === 'small' ? 'ទទួលស្គាល់ភាពខុសគ្នាតូច' : ''
        });
        if (ctx.reviewed) {
            const reviewer = pick(rng, managers);
            Object.assign(shift, {
                status: 'reviewed', reviewedBy: reviewer,
                reviewedAt: isoLocal(new Date(closedAt.getTime() + (20 + rng() * 600) * 60000)),
                reviewNote: v.level === 'large' ? 'បានជជែកជាមួយអ្នកគិតលុយ · តាមដានវេនបន្ទាប់' : ''
            });
        }
        if (rng() < 0.5) ev('reprint', end.getTime() - 3600000);
    }

    return { shift, sales, events, approvals, movements };
}

function genShift(dateStr, register, tpl, cashierId, ctx) {
    return genShiftForBranch(ACTIVE_BRANCH_ID, dateStr, register, tpl, cashierId, ctx, branchHistoryContext(ACTIVE_BRANCH_ID));
}

let MGR_CACHE = null;
let MGR_BRANCH_CACHE = {};

function mgrShiftTemplatesForBranch(branchId) {
    const bid = branchId || ACTIVE_BRANCH_ID;
    if (bid === ACTIVE_BRANCH_ID) return shiftTemplates();
    const rawSet = posReadAt(POS_KEYS.settings, null, bid);
    const all = ((rawSet && rawSet.values && rawSet.values.shiftTemplates) || posSettings().shiftTemplates || []);
    const b = branchById(bid);
    return b && b.shiftCodes && b.shiftCodes.length ? all.filter(t => b.shiftCodes.includes(t.code)) : all;
}

function mgrRosterForBranch(branchId, dateStr, code) {
    const bid = branchId || ACTIVE_BRANCH_ID;
    if (bid === ACTIVE_BRANCH_ID) return rosterFor(dateStr, code);
    const all = posReadAt(ROSTER_KEY, {}, bid) || {};
    const k = rosterKey(dateStr, code);
    if (Object.prototype.hasOwnProperty.call(all, k)) {
        return all[k].map(a => (a.register && !a.pin) ? Object.assign({}, a, { register: undefined }) : a);
    }
    const dow = new Date(dateStr + 'T12:00').getDay();
    const rawSet = posReadAt(POS_KEYS.settings, null, bid);
    const defs = Object.assign({}, posSettings().staffDefaults || {}, (rawSet && rawSet.values && rawSet.values.staffDefaults) || {});
    const bStaff = SHOP_STAFF.filter(p => p.active && (p.role === 'cashier' || p.role === 'manager') && branchesOf(p).includes(bid));
    const bManagers = bStaff.filter(p => p.role === 'manager');
    const owners = bStaff.filter(p => defs[p.id] && defs[p.id].template === code);
    const list = owners.filter(p => Number(defs[p.id].dayOff) !== dow).map(p => ({ cashierId: p.id }));
    if (!list.length && owners.length && bManagers.length) {
        const day = Math.floor(new Date(dateStr + 'T12:00').getTime() / 86400000);
        list.push({ cashierId: bManagers[day % bManagers.length].id, cover: true });
    }
    return list;
}

function mgrRosterSeatsForBranch(branchId, dateStr, code) {
    const bid = branchId || ACTIVE_BRANCH_ID;
    if (bid === ACTIVE_BRANCH_ID) return rosterSeats(dateStr, code);
    const regs = branchRegisters(bid);
    if (!regs.length) return [];
    const list = mgrRosterForBranch(bid, dateStr, code);
    const drawers = (posReadAt(POS_KEYS.shifts, [], bid) || []).filter(s => s.date === dateStr && s.templateCode === code);
    const bStaff = SHOP_STAFF.filter(p => p.active && (p.role === 'cashier' || p.role === 'manager') && branchesOf(p).includes(bid));
    const homeReg = pid => {
        const i = bStaff.findIndex(p => p.id === pid);
        return regs[Math.max(0, i) % regs.length];
    };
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
        const u = homeReg(a.cashierId);
        const r = !used.has(u) ? u : regs.find(x => !used.has(x));
        if (r) { seat[a.cashierId] = r; used.add(r); }
    });
    return list.filter(a => seat[a.cashierId]).map(a => Object.assign({}, a, { register: seat[a.cashierId] }));
}

function branchHistoryContext(branchId) {
    const bid = branchId || ACTIVE_BRANCH_ID;
    const scale = DEMO_SCOPES[`${ACTIVE_SHOP_ID}|${bid}`] || 0;
    const salt = ACTIVE_SHOP_ID === 'SHOP-01' && bid === 'BR-01' ? '' : `|${ACTIVE_SHOP_ID}|${bid}`;
    const brRngFor = key => {
        let a = hashStr(key.startsWith('fx|') ? key : key + salt);
        return () => {
            a |= 0; a = a + 0x6D2B79F5 | 0;
            let t = Math.imul(a ^ a >>> 15, 1 | a);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
    };
    const rawSet = bid === ACTIVE_BRANCH_ID ? null : posReadAt(POS_KEYS.settings, null, bid);
    const settings = bid === ACTIVE_BRANCH_ID ? posSettings() : Object.assign(clone(POS_SETTINGS_DEFAULTS), (rawSet && rawSet.values) || {});
    const prods = bid === ACTIVE_BRANCH_ID ? PRODUCTS : catalogFor(bid);
    const sellable = prods.filter(p => !p.ingredient && p.kind !== 'service');
    const productMap = {};
    prods.forEach(p => { productMap[p.sku] = p; });
    const managers = SHOP_STAFF.filter(p => p.active && p.role === 'manager' && branchesOf(p).includes(bid)).map(m => m.id);
    const mds = (posReadAt(MARKDOWN_KEY, [], bid) || []).filter(m => m.kind === 'date');
    const bType = typeof branchTypeOf === 'function' ? branchTypeOf(bid) : activeBusinessType();
    const bSalesPerHour = ['mart', 'clinic'].includes(bType) ? 0.72 : 2.1;
    const brBrand = (typeof spgBrandOfBranch === 'function' ? (spgBrandOfBranch(bid) || {}).id : '') || '';
    const focusBrand = ['fenna', 'lumiglow', 'nutraglow', 'thura', 'vetra', 'h4_shop'].includes(brBrand) ? brBrand : '';
    return {
        bid, scale, settings, sellable, productMap, managers, mds,
        rngFor: brRngFor,
        fxForDate: dStr => {
            const base = Number(settings.fxRate) || 4100;
            if (dStr >= businessDate()) return base;
            const r = brRngFor(`fx|${dStr}`)();
            return base + Math.round((r - 0.5) * 6) * 5;
        },
        genSaleTimes: (rng, fromMs, toMs, dayFactor) => {
            const times = [];
            const first = new Date(fromMs);
            first.setMinutes(0, 0, 0);
            for (let h = first.getTime(); h < toMs; h += 3600000) {
                const exp = HOUR_WEIGHT[new Date(h).getHours()] * bSalesPerHour * (scale || 1) * (dayFactor || 1) * (0.7 + rng() * 0.6);
                const n = Math.floor(exp) + (rng() < (exp - Math.floor(exp)) ? 1 : 0);
                for (let k = 0; k < n; k++) {
                    const t = h + rng() * 3600000;
                    if (t > fromMs && t < toMs) times.push(t);
                }
            }
            return times.sort((a, b) => a - b);
        },
        genBasket: rng => {
            if (!sellable.length) return [];
            const lines = [];
            const br = rng();
            const n = br < 0.45 ? 1 : br < 0.75 ? 2 : br < 0.9 ? 3 : br < 0.97 ? 4 : 5;
            for (let k = 0; k < n; k++) {
                const p = pickWeighted(rng, sellable, x => {
                    const baseW = PRODUCT_WEIGHT[x.sku] !== undefined ? PRODUCT_WEIGHT[x.sku] : 1;
                    return focusBrand && x.brandId === focusBrand ? baseW * 6 : baseW;
                });
                if (lines.some(l => l.sku === p.sku)) continue;
                const qr = rng();
                let qty = qr < 0.8 ? 1 : qr < 0.95 ? 2 : 3;
                if (p.category === 'stationery' && rng() < 0.25) qty = 2 + Math.floor(rng() * 9);
                lines.push({ sku: p.sku, qty, price: p.basePrice });
            }
            return lines;
        },
        priceLine: (line, at, list, basePrice) => {
            const p = productMap[line.sku] || getProduct(line.sku);
            const base = basePrice != null ? basePrice : (p ? p.price : 0);
            const md = (list || mds).filter(m => m.kind === 'date' && m.sku === line.sku && markdownLiveAt(m, at))
                .sort((a, b) => markdownPrice(a, base) - markdownPrice(b, base))[0] || null;
            if (!md) { line.price = base; return line; }
            line.listPrice = base;
            line.price = markdownPrice(md, base);
            line.mdId = md.id;
            return line;
        }
    };
}

function generateHistoryForBranch(branchId) {
    const bid = branchId || ACTIVE_BRANCH_ID;
    if (bid === ACTIVE_BRANCH_ID && MGR_CACHE) return MGR_CACHE;
    if (MGR_BRANCH_CACHE[bid]) return MGR_BRANCH_CACHE[bid];
    const out = { shifts: [], sales: [], events: [], approvals: [], movements: [] };
    const bctx = branchHistoryContext(bid);
    if (!bctx.scale || !branchHasTill(bid)) {
        MGR_BRANCH_CACHE[bid] = out;
        if (bid === ACTIVE_BRANCH_ID) MGR_CACHE = out;
        return out;
    }
    const live = bid === ACTIVE_BRANCH_ID ? liveShifts() : (posReadAt(POS_KEYS.shifts, [], bid) || []);
    const liveKeys = new Set();
    live.forEach(s => { liveKeys.add(`${s.date}|${s.templateCode}|${s.cashierId}`); liveKeys.add(`${s.date}|${s.templateCode}|${s.register}`); });
    const now = new Date();
    const bdate = businessDate();
    const tpls = mgrShiftTemplatesForBranch(bid);
    const regs = branchRegisters(bid);
    const spanEnd = s => s.closedAt ? new Date(s.closedAt).getTime() : Infinity;
    const taken = live.map(s => ({ register: s.register, from: new Date(s.openedAt).getTime(), to: spanEnd(s), live: true }));
    const regTaken = (r, from, to) => taken.some(x => x.register === r && x.from < to && from < x.to && !(x.live && x.from >= from + 60 * 60000));
    const nextOnRegister = (r, from) => {
        const nxt = taken.filter(x => x.live && x.register === r && x.from >= from + 60 * 60000).map(x => x.from - 60000);
        return nxt.length ? Math.min(...nxt) : 0;
    };

    for (let d = HISTORY_DAYS; d >= 0; d--) {
        const date = addDays(new Date(bdate + 'T12:00'), -d);
        const dateStr = isoDate(date);
        tpls.forEach(tpl => {
            mgrRosterSeatsForBranch(bid, dateStr, tpl.code).forEach(a => {
                if (liveKeys.has(`${dateStr}|${tpl.code}|${a.cashierId}`)) return;
                const start = dateAt(dateStr, tpl.start);
                let end = dateAt(dateStr, tpl.end);
                if (end <= start) end = addDays(end, 1);
                if (start > now) return;
                if (a.at && new Date(a.at) > start) return;
                const from = start.getTime();
                const own = live.filter(s => s.cashierId === a.cashierId && spanEnd(s) > from && new Date(s.openedAt).getTime() < end.getTime() + 20 * 60000);
                if (own.some(s => new Date(s.openedAt).getTime() <= from)) return;
                let closeBy = own.length ? Math.min(...own.map(s => new Date(s.openedAt).getTime() - 60000)) : 0;
                if (closeBy && closeBy < from + 60 * 60000) return;
                const closed = !!closeBy || now >= end;
                const to = closed ? (closeBy || end.getTime()) : Infinity;
                const register = [a.register].concat(regs).find(r => !regTaken(r, from, to));
                if (!register) return;
                if (!closeBy) closeBy = nextOnRegister(register, from);
                const closedFinal = closed || (!!closeBy && now.getTime() >= closeBy);
                const prev = taken.filter(x => x.gen && x.register === register && x.to <= from + 60000 && x.to >= from - 60 * 60000).pop();
                const reviewed = closedFinal && end.getTime() < now.getTime() - 14 * 3600000;
                const g = genShiftForBranch(bid, dateStr, register, tpl, a.cashierId, { closed: closedFinal, reviewed, closeBy: closeBy || (closedFinal ? now.getTime() - 60000 : 0), notBefore: prev ? from : 0 }, bctx);
                if (prev) {
                    const openMs = new Date(g.shift.openedAt).getTime();
                    if (prev.shift.closedAt && new Date(prev.shift.closedAt).getTime() >= openMs) prev.shift.closedAt = isoLocal(new Date(openMs - 60000));
                }
                taken.push({ register, from, to: closedFinal ? end.getTime() : Infinity, gen: true, shift: g.shift });
                out.shifts.push(g.shift);
                out.sales.push(...g.sales);
                out.events.push(...g.events);
                out.approvals.push(...g.approvals);
                out.movements.push(...g.movements);
            });
        });
        if (d >= 1 && bctx.managers.length) {
            const ids = new Set(out.shifts.filter(x => x.date === dateStr).map(x => x.id));
            let usd = 0;
            let khr = 0;
            out.sales.filter(x => ids.has(x.shiftId) && !isVoided(x)).forEach(x => {
                const ch = saleChange(x);
                usd += x.pay.usdCash - ch.usd;
                khr += x.pay.khrCash - ch.khr;
            });
            const at = isoLocal(new Date(addDays(date, 1).setHours(9, 30, 0, 0)));
            const depUSD = Math.floor(usd * 0.9 / 50) * 50;
            const depKHR = Math.floor(khr * 0.9 / 100000) * 100000;
            if (new Date(at) <= now && (depUSD || depKHR)) {
                const r = bctx.rngFor(`bank|${dateStr}`);
                out.movements.push({
                    id: `MVG-BANK-${dateStr}`, type: 'bank', register: '', shiftId: '', usd: depUSD, khr: depKHR,
                    reason: 'ដាក់ប្រាក់ប្រចាំថ្ងៃ', ref: `ACLEDA-${dateStr.replace(/-/g, '')}`, createdBy: pick(r, bctx.managers),
                    createdAt: at, status: 'confirmed', generated: true
                });
            }
        }
    }
    MGR_BRANCH_CACHE[bid] = out;
    if (bid === ACTIVE_BRANCH_ID) MGR_CACHE = out;
    return out;
}

function generateHistory() {
    return generateHistoryForBranch(ACTIVE_BRANCH_ID);
}

/* ===== ស្រទាប់កែប្រែ និងការចូលប្រើរួម ===== */

function overlay() {
    return posRead(OVERLAY_KEY, { sales: {}, shifts: {}, movements: {} });
}

function setOverlay(kind, id, patch) {
    const o = overlay();
    o[kind] = o[kind] || {};
    o[kind][id] = Object.assign({}, o[kind][id] || {}, patch);
    posWrite(OVERLAY_KEY, o);
}

function withOverlay(list, kind) {
    const o = overlay()[kind] || {};
    return list.map(x => o[x.id] ? Object.assign({}, x, o[x.id]) : x);
}

function mgrAllShifts() {
    return withOverlay(generateHistory().shifts, 'shifts').concat(liveShifts())
        .sort((a, b) => b.openedAt.localeCompare(a.openedAt));
}

function mgrAllSales() {
    return withOverlay(generateHistory().sales, 'sales').concat(liveSales());
}

function mgrAllMovements() {
    return withOverlay(generateHistory().movements, 'movements').concat(liveMovements())
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function mgrAllApprovals() {
    return generateHistory().approvals.concat(liveApprovals())
        .sort((a, b) => b.raisedAt.localeCompare(a.raisedAt));
}

function mgrAllEvents() {
    return generateHistory().events.concat(liveEvents());
}

function findAnySale(id) {
    return mgrAllSales().find(s => s.id === id) || null;
}

function findAnyShift(id) {
    return mgrAllShifts().find(s => s.id === id) || null;
}

function updateAnySale(id, patch) {
    if (findLiveSale(id)) return updateLiveSale(id, patch);
    setOverlay('sales', id, patch);
    return findAnySale(id);
}

function updateAnyShift(id, patch) {
    if (liveShifts().some(s => s.id === id)) return patchById(POS_KEYS.shifts, id, patch);
    setOverlay('shifts', id, patch);
    return findAnyShift(id);
}

function updateAnyMovement(id, patch) {
    if (liveMovements().some(m => m.id === id)) return patchById(POS_KEYS.movements, id, patch);
    setOverlay('movements', id, patch);
    return mgrAllMovements().find(m => m.id === id);
}

function withOverlayAt(branchId, list, kind) {
    const bid = branchId || ACTIVE_BRANCH_ID;
    const ov = bid === ACTIVE_BRANCH_ID ? overlay() : (posReadAt(OVERLAY_KEY, { sales: {}, shifts: {}, movements: {} }, bid) || {});
    const o = ov[kind] || {};
    return list.map(x => o[x.id] ? Object.assign({}, x, o[x.id]) : x);
}

function mgrShiftsForBranch(branchId) {
    const bid = branchId || ACTIVE_BRANCH_ID;
    if (bid === ACTIVE_BRANCH_ID) return mgrAllShifts();
    const live = (posReadAt(POS_KEYS.shifts, [], bid) || []).map(s => Object.assign({ branchId: bid }, s));
    return withOverlayAt(bid, generateHistoryForBranch(bid).shifts, 'shifts').concat(live)
        .sort((a, b) => b.openedAt.localeCompare(a.openedAt));
}

function mgrSalesForBranch(branchId) {
    const bid = branchId || ACTIVE_BRANCH_ID;
    if (bid === ACTIVE_BRANCH_ID) return mgrAllSales();
    return withOverlayAt(bid, generateHistoryForBranch(bid).sales, 'sales').concat(posReadAt(POS_KEYS.sales, [], bid) || []);
}

function mgrMovementsForBranch(branchId) {
    const bid = branchId || ACTIVE_BRANCH_ID;
    if (bid === ACTIVE_BRANCH_ID) return mgrAllMovements();
    return withOverlayAt(bid, generateHistoryForBranch(bid).movements, 'movements').concat(posReadAt(POS_KEYS.movements, [], bid) || [])
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/* វេនរបស់បុគ្គលិកម្នាក់ទូទាំងគ្រប់សាខារបស់គាត់ (សម្រាប់បៀវត្សរ៍ បញ្ជីបុគ្គលិក និងព័ត៌មានបុគ្គលិក) */
function mgrShiftsOfPerson(personId) {
    const p = personById(personId);
    if (!p) return [];
    const bids = branchesOf(p).filter(branchHasTill);
    const seen = new Set();
    return bids.flatMap(bid => mgrShiftsForBranch(bid).filter(s => s.cashierId === personId && s.openedAt))
        .filter(s => { if (seen.has(s.id)) return false; seen.add(s.id); return true; })
        .sort((a, b) => b.openedAt.localeCompare(a.openedAt));
}

function salesOfAnyShift(shiftId, branchId) {
    const src = branchId && branchId !== ACTIVE_BRANCH_ID ? mgrSalesForBranch(branchId) : mgrAllSales();
    return src.filter(s => s.shiftId === shiftId).sort((a, b) => b.time.localeCompare(a.time));
}

function movementsOfAnyShift(shiftId, branchId) {
    const src = branchId && branchId !== ACTIVE_BRANCH_ID ? mgrMovementsForBranch(branchId) : mgrAllMovements();
    return src.filter(m => m.shiftId === shiftId);
}

function summaryOf(shift) {
    const bid = (shift && shift.branchId) || ACTIVE_BRANCH_ID;
    return summarizeShift(shift, salesOfAnyShift(shift.id, bid), movementsOfAnyShift(shift.id, bid));
}

function shiftVariance(shift) {
    if (shift.countedUSD == null) return null;
    const s = summaryOf(shift);
    return varianceOf(shift.countedUSD, shift.countedKHR, s.expectedUSD, s.expectedKHR, shift.fxRate || 4100);
}

/* សំណើទាំងពីរ (ប្រវត្តិ + រស់) — សំណើរង់ចាំអាចមកពីប្រវត្តិ (គំរូ) ឬពីអ្នកគិតលុយផ្ទាល់ */
function pendingApprovals() {
    return liveApprovals().filter(a => a.status === 'pending')
        .sort((a, b) => a.raisedAt.localeCompare(b.raisedAt));
}

/* ===== គំរូសំណើរង់ចាំ (បង្កើតម្តងពេលបើកទំព័រអ្នកគ្រប់គ្រងលើកដំបូង) ===== */

function ensureManagerSeed() {
    if (!IS_DEMO_DATA || posRead(MGR_SEED_KEY, null)) return;
    const shifts = withOverlay(generateHistory().shifts, 'shifts').filter(s => s.register === (REGISTERS[1] || REGISTERS[0]));
    const target = shifts.sort((a, b) => b.openedAt.localeCompare(a.openedAt))[0];
    if (target) {
        const sales = withOverlay(generateHistory().sales, 'sales')
            .filter(s => s.shiftId === target.id && !isVoided(s) && !(s.returns || []).length)
            .sort((a, b) => b.time.localeCompare(a.time));
        const reasons = posSettings().reasons;
        // សំណើគំរូពីកំណែមុនចង្អុលទៅវិក្កយបត្រដែលលែងមាន
        const list = liveApprovals().filter(a => !String(a.id).startsWith('REQ-SEED-'));
        if (sales[1]) {
            const s = sales[1];
            list.push({ id: 'REQ-SEED-01', type: 'void', saleId: s.id, amount: saleTotals(s.items, s.discountPercent).gross,
                reason: reasons.void[0], shiftId: target.id, register: target.register, cashierId: target.cashierId,
                raisedAt: isoLocal(new Date(new Date(s.time).getTime() + 4 * 60000)), status: 'pending', mode: 'remote' });
        }
        if (sales[3]) {
            const s = sales[3];
            const line = s.items[0];
            const amount = Math.round(linePrice(line) * (1 - (s.discountPercent || 0) / 100) * 100) / 100;
            const method = methodOf(s) === 'split' ? 'usdCash' : methodOf(s);
            list.push({ id: 'REQ-SEED-02', type: 'return', saleId: s.id, lines: [{ sku: line.sku, qty: 1 }], amount, method,
                reason: reasons.return[0], shiftId: target.id, register: target.register, cashierId: target.cashierId,
                raisedAt: isoLocal(new Date(new Date(s.time).getTime() + 9 * 60000)), status: 'pending', mode: 'remote' });
        }
        posWrite(POS_KEYS.approvals, list);
    }
    posWrite(MGR_SEED_KEY, { at: isoLocal(new Date()) });
}

/* ===== ការសម្រេចលើសំណើ ===== */

/* extra៖ ព័ត៌មានបន្ថែមពីការសម្រេច (ឧ. restock = ទំនិញប្រគល់វិញចូលស្តុកវិញ ឬខូច) */
/* ច្បាប់តឹងរ៉ឹង៖ អនុម័ត = PIN របស់អ្នកអនុម័ត (pinProofFresh) · បដិសេធ = PIN + មូលហេតុ · មិនអនុម័តខ្លួនឯង · ក្នុងដែន និងសាខា
   ការសម្រេចកត់ក្នុងកំណត់ហេតុសវនកម្ម ហើយកែ ឬលុបមិនបាន · ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេពិនិត្យទាំងអស់នេះម្តងទៀត */
function decideApproval(reqId, approve, approverId, note, extra) {
    const req = liveApprovals().find(a => a.id === reqId);
    if (!req || req.status !== 'pending') return null;
    if (!pinProofFresh(approverId)) return null;
    if (!approve && !String(note || '').trim()) return null;
    if (approve ? approverMayDecide(approverId, req) : [req.cashierId, req.requestedBy].includes(approverId)) return null;
    const at = isoLocal(new Date());
    const rec = Object.assign({}, req, extra || {}, { status: approve ? 'approved' : 'rejected', decidedBy: approverId, decidedAt: at, decisionNote: note || '' });
    if (approve && isOwnerId(approverId) && req.cashierId !== approverId) rec.flags = (rec.flags || []).concat(['owner_approved']);
    saveApproval(rec);
    approvalAudit(rec, approve ? 'អនុម័ត' : 'បដិសេធ', approverId);
    if (approve) applyApprovalToSale(rec, approverId, updateAnySale);
    logPosEvent(approve ? 'request_approved' : 'request_rejected', {
        shiftId: req.shiftId, register: req.register, cashierId: req.cashierId, actorId: approverId,
        approverId, saleId: req.saleId, amount: req.amount, reason: note || req.reason, note: APPROVAL_TYPE[req.type].label
    });
    return rec;
}

/* ===== ទូដែក ===== */

function safeOpsInflows() {
    if (typeof BRANCH_KEYS !== 'undefined' && Array.isArray(BRANCH_KEYS) && !BRANCH_KEYS.includes('pos_ops_cod')) {
        BRANCH_KEYS.push('pos_ops_cod');
    }
    const codRecords = (posRead('pos_ops_cod', []) || []).filter(rec => rec && typeof rec === 'object');
    const codUSD = codRecords.reduce((n, rec) => n + (Number(rec.received) || 0), 0);
    const wholesalePays = [];
    let wholesaleCashUSD = 0;
    (posRead('pos_ops_invoices', []) || []).forEach(inv => {
        if (!inv || inv.status === 'cancelled' || (inv.branchId || 'BR-01') !== ACTIVE_BRANCH_ID) return;
        (inv.payments || []).forEach(p => {
            if (!p || p.voided || p.method !== 'cash') return;
            if (String(p.ref || '').startsWith('COD ')) return;
            const amt = Number(p.amount) || 0;
            wholesaleCashUSD += amt;
            wholesalePays.push({ inv, pay: p, amount: amt });
        });
    });
    return {
        codUSD: Math.round(codUSD * 100) / 100,
        codCount: codRecords.length,
        codRecords,
        wholesaleCashUSD: Math.round(wholesaleCashUSD * 100) / 100,
        wholesaleCashCount: wholesalePays.length,
        wholesalePays
    };
}

function safeBalanceBreakdown() {
    let floatUSD = 0, floatKHR = 0, dropUSD = 0, dropKHR = 0, bankUSD = 0, bankKHR = 0, shiftUSD = 0, shiftKHR = 0;
    mgrAllMovements().forEach(m => {
        if (m.type === 'float') { floatUSD += Number(m.usd) || 0; floatKHR += Number(m.khr) || 0; }
        if (m.type === 'drop' && m.status === 'confirmed') {
            dropUSD += Number(m.receivedUSD != null ? m.receivedUSD : m.usd) || 0;
            dropKHR += Number(m.receivedKHR != null ? m.receivedKHR : m.khr) || 0;
        }
        if (m.type === 'bank') { bankUSD += Number(m.usd) || 0; bankKHR += Number(m.khr) || 0; }
    });
    mgrAllShifts().forEach(s => {
        if (s.countedUSD != null && s.status !== 'open') {
            shiftUSD += Number(s.countedUSD) || 0;
            shiftKHR += Number(s.countedKHR) || 0;
        }
    });
    const ops = safeOpsInflows();
    const usd = Math.round((SAFE_START.usd - floatUSD + dropUSD - bankUSD + shiftUSD + ops.codUSD + ops.wholesaleCashUSD) * 100) / 100;
    const khr = Math.round(SAFE_START.khr - floatKHR + dropKHR - bankKHR + shiftKHR);
    return {
        usd, khr,
        startUSD: SAFE_START.usd, startKHR: SAFE_START.khr,
        floatUSD: Math.round(floatUSD * 100) / 100, floatKHR: Math.round(floatKHR),
        dropUSD: Math.round(dropUSD * 100) / 100, dropKHR: Math.round(dropKHR),
        bankUSD: Math.round(bankUSD * 100) / 100, bankKHR: Math.round(bankKHR),
        shiftUSD: Math.round(shiftUSD * 100) / 100, shiftKHR: Math.round(shiftKHR),
        codUSD: ops.codUSD, codCount: ops.codCount,
        wholesaleCashUSD: ops.wholesaleCashUSD, wholesaleCashCount: ops.wholesaleCashCount
    };
}

function mgrSafeInflowMovements() {
    const ops = safeOpsInflows();
    const staffList = typeof SHOP_STAFF !== 'undefined' && Array.isArray(SHOP_STAFF) ? SHOP_STAFF : [];
    const codRows = ops.codRecords.map(rec => {
        const staff = staffList.find(p => p && p.riderId === rec.riderId);
        const riderLabel = typeof opsRider === 'function' ? opsRider(rec.riderId).name : (staff ? staff.name : (rec.riderId || 'អ្នកដឹកជញ្ជូន'));
        const ordCnt = Array.isArray(rec.orders) ? rec.orders.length : 0;
        const diff = Number(rec.diff) || 0;
        return {
            id: rec.id,
            type: 'cod',
            register: 'ទូដែក · COD',
            shiftId: '',
            usd: Math.round((Number(rec.received) || 0) * 100) / 100,
            khr: 0,
            diffUSD: Math.abs(diff) >= 0.005 ? diff : 0,
            diffKHR: 0,
            reason: [riderLabel, ordCnt ? `${ordCnt} ការកម្មង់` : '', rec.note || ''].filter(Boolean).join(' · '),
            ref: rec.id || '',
            createdBy: staff ? staff.id : '',
            createdByLabel: riderLabel,
            createdAt: rec.at || isoLocal(new Date()),
            confirmedBy: rec.by || '',
            confirmedAt: rec.at || '',
            status: 'confirmed'
        };
    });
    const wsRows = ops.wholesalePays.map(({ inv, pay, amount }) => {
        const cust = typeof opsCustomerById === 'function' ? opsCustomerById(inv.customerId) : null;
        const custName = cust ? cust.name : '';
        const at = pay.at || `${inv.date || businessDate()}T12:00`;
        return {
            id: pay.id || `${inv.id}-cash`,
            type: 'wholesale_cash',
            register: `ទូដែក · ${inv.no || 'OWS'}`,
            shiftId: '',
            invoiceId: inv.id,
            invoiceNo: inv.no || '',
            usd: Math.round(amount * 100) / 100,
            khr: 0,
            diffUSD: 0,
            diffKHR: 0,
            reason: [custName, inv.no || '', pay.ref || ''].filter(Boolean).join(' · '),
            ref: pay.receiptNo || '',
            createdBy: pay.by || inv.createdBy || '',
            createdByLabel: custName,
            createdAt: at,
            confirmedBy: pay.by || '',
            confirmedAt: at,
            status: 'confirmed'
        };
    });
    return codRows.concat(wsRows);
}

function safeBalance() {
    const b = safeBalanceBreakdown();
    return { usd: b.usd, khr: b.khr };
}

/* ===== ជួរកាលបរិច្ឆេទ ===== */

function inRange(iso, range) {
    if (!range || !range.start) return true;
    const d = iso.slice(0, 10);
    const s = toIsoDateStr(range.start);
    const e = toIsoDateStr(range.end || range.start);
    return d >= s && d <= e;
}

function rangeOfDays(n) {
    const end = new Date(businessDate() + 'T12:00');
    return { start: addDays(end, -(n - 1)), end };
}

/* ===== ករណីមិនប្រក្រតី — ប្រៀបធៀបអ្នកគិតលុយនីមួយៗជាមួយមធ្យមក្រុម (ស្រាវជ្រាវ §6) ===== */

const EXCEPTION_COLS = [
    { key: 'voids', label: 'លុបចោល', unit: 'per100' },
    { key: 'returns', label: 'ប្រគល់វិញ', unit: 'per100' },
    { key: 'overrides', label: 'បញ្ចុះលើសកំណត់', unit: 'per100' },
    { key: 'lineRemovals', label: 'ដកទំនិញមុនទូទាត់', unit: 'per100' },
    { key: 'cartCleared', label: 'សម្អាតកន្ត្រក', unit: 'per100' },
    { key: 'holdDiscards', label: 'បោះបង់ការលក់ព្យួរ', unit: 'per100' },
    { key: 'wrongPins', label: 'លេខសម្ងាត់ខុស', unit: 'per100' }
];

function exceptionStats(range) {
    const rows = {};
    CASHIERS.forEach(c => {
        rows[c.id] = { cashierId: c.id, shifts: 0, tx: 0, sales: 0, voids: 0, voidAmount: 0, returns: 0, returnAmount: 0,
            overrides: 0, overrideAmount: 0, lineRemovals: 0, cartCleared: 0, holdDiscards: 0, wrongPins: 0,
            variance: 0, largeVariances: 0, afterHours: 0 };
    });
    mgrAllShifts().filter(s => inRange(s.openedAt, range) && rows[s.cashierId]).forEach(sh => {
        const r = rows[sh.cashierId];
        r.shifts += 1;
        const v = shiftVariance(sh);
        if (v) { r.variance += v.diff; if (v.level === 'large') r.largeVariances += 1; }
        const end = shiftEndDate(sh).getTime();
        const start = dateAt(sh.date, sh.start).getTime();
        salesOfAnyShift(sh.id).forEach(s => {
            const t = saleTotals(s.items, s.discountPercent);
            const at = new Date(s.time).getTime();
            if (at < start || at > end) r.afterHours += 1;
            if (isVoided(s)) { r.voids += 1; r.voidAmount += t.gross; r.tx += 1; return; }
            r.tx += 1;
            r.sales += t.gross;
            if ((s.returns || []).length) { r.returns += s.returns.length; r.returnAmount += returnedAmount(s); }
            if (s.discountApproverId) { r.overrides += 1; r.overrideAmount += t.discount; }
        });
    });
    mgrAllEvents().filter(e => inRange(e.at, range)).forEach(e => {
        const r = rows[e.cashierId];
        if (!r) return;
        if (e.type === 'line_removed') r.lineRemovals += 1;
        if (e.type === 'cart_cleared') r.cartCleared += 1;
        if (e.type === 'hold_discarded') r.holdDiscards += 1;
        if (e.type === 'override_denied') r.wrongPins += 1;
    });
    const list = Object.values(rows).filter(r => r.shifts || r.tx);
    const rate = (r, k) => r.tx ? r[k] / r.tx * 100 : 0;
    const avg = {};
    EXCEPTION_COLS.forEach(c => {
        const tx = list.reduce((n, r) => n + r.tx, 0);
        avg[c.key] = tx ? list.reduce((n, r) => n + r[c.key], 0) / tx * 100 : 0;
    });
    list.forEach(r => {
        r.rates = {};
        r.ratios = {};
        EXCEPTION_COLS.forEach(c => {
            r.rates[c.key] = rate(r, c.key);
            r.ratios[c.key] = avg[c.key] > 0 ? r.rates[c.key] / avg[c.key] : 0;
        });
    });
    return { rows: list, avg };
}

function approverStats(range) {
    const rows = {};
    MANAGERS.forEach(m => { rows[m.id] = { approverId: m.id, approved: 0, rejected: 0, onsite: 0, remote: 0, overrides: 0 }; });
    mgrAllApprovals().filter(a => a.status !== 'pending' && inRange(a.decidedAt || a.raisedAt, range)).forEach(a => {
        const r = rows[a.decidedBy];
        if (!r) return;
        r[a.status] += 1;
        r[a.mode === 'onsite' ? 'onsite' : 'remote'] += 1;
    });
    mgrAllSales().filter(s => s.discountApproverId && inRange(s.time, range)).forEach(s => {
        if (rows[s.discountApproverId]) rows[s.discountApproverId].overrides += 1;
    });
    return Object.values(rows);
}

/* ===== ស្តុកទំនិញ និងប្រវត្តិ 14 ថ្ងៃ (Phase 2) ===== */

/* ===== អ្នកផ្គត់ផ្គង់ (pos_suppliers · រួមទូទាំងហាង) =====
   { id, name, phone, telegram, leadDays, skus, note, active } · ហាងគំរូមាន 6 · ហាងថ្មីចាប់ផ្តើមទទេ */
const SUPPLIERS_KEY = 'pos_suppliers';
const SUPPLIER_SEED = (() => {
    const by = cat => PRODUCTS_SEED_SKUS.filter(s => s.cat === cat).map(s => s.sku);
    const SP_SUPPLEMENT_SKUS = MART_SEED.filter(p => p.category === 'fenna' && /^SP /.test(p.name)).map(p => p.sku);
    return [
        // ម៉ាកផ្ទាល់របស់ SP Group (ឈ្មោះរោងចក្រពិតមិនទាន់មានក្នុងឯកសារអតិថិជន · ប្តូរពេលទទួលបាន)
        { id: 'SUP-01', name: 'រោងចក្រផលិត THURA និង VETRA', phone: '023 880 101', telegram: '', leadDays: 5, skus: by('thura').concat(by('vetra')), active: true },
        { id: 'SUP-02', name: 'រោងចក្រផលិត FENNA', phone: '023 880 202', telegram: '', leadDays: 7, skus: by('fenna').filter(s => !SP_SUPPLEMENT_SKUS.includes(s)), active: true },
        { id: 'SUP-03', name: 'រោងចក្រផលិត LUMIGLOW', phone: '012 660 303', telegram: '', leadDays: 7, skus: by('lumiglow'), active: true },
        { id: 'SUP-04', name: 'រោងចក្រផលិត NUTRAGLOW', phone: '096 440 404', telegram: '', leadDays: 7, skus: by('nutraglow'), active: true },
        { id: 'SUP-05', name: 'អ្នកផ្គត់ផ្គង់ខ្សែដៃថាមពល', phone: '081 550 505', telegram: '', leadDays: 3, skus: by('accessory'), active: true },
        { id: 'SUP-06', name: 'រោងចក្រផលិតវីតាមីន និងតេស្ត SP', phone: '010 770 606', telegram: '', leadDays: 10, skus: SP_SUPPLEMENT_SKUS, active: true },
        // អ្នកផ្គត់ផ្គង់ភោជនីយដ្ឋាន និងហាងអនឡាញ (បញ្ជីតែមួយទូទាំងក្រុមហ៊ុន · ការបញ្ជាទិញនីមួយៗសម្រាប់សាខាមួយ ឬឃ្លាំង)
        { id: 'SUP-07', name: 'រោងកិនកាហ្វេ មណ្ឌលគិរី', phone: '012 735 410', telegram: '@mondulkiri_beans', leadDays: 3, skus: ['2001'], active: true },
        { id: 'SUP-08', name: 'ហាងលក់ដុំ តែ និងទឹកដោះគោ សុខា', phone: '096 520 337', telegram: '', leadDays: 2, skus: ['2002', '2003', '2004', '2005', '2006', '2007', '2008', '2009', '2010', '2011', '2012', '2023'], active: true },
        { id: 'SUP-09', name: 'អ្នកលក់សាច់ និងបន្លែ ផ្សារដើមគរ', phone: '011 902 554', telegram: '@deumkor_fresh', leadDays: 1, skus: ['2013', '2014', '2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022'], active: true },
        { id: 'SUP-10', name: 'ហាងនំ ប៉ាន់ឌីស', phone: '017 448 902', telegram: '@pandis_bakery', leadDays: 1, skus: ['1201', '1202', '1203', '1204', '1205', '1302'], active: true },
        { id: 'SUP-11', name: 'រោងចក្រកាត់ដេរ ស្រីពេជ្រ', phone: '088 610 911', telegram: '@sreypich_garment', leadDays: 7, skus: ['8900101', '8900102', '8900103'], active: true }
    ];
})();
/* អ្នកផ្គត់ផ្គង់គំរូរបស់ក្រុមហ៊ុនផ្សេង */
const SHOP_SUPPLIER_SEED = {};   // v3៖ មានតែក្រុមហ៊ុនគំរូ DIGITECHKH (SUPPLIER_SEED)

function shopSuppliers() {
    const list = posRead(SUPPLIERS_KEY, null);
    return list || (IS_DEMO_SHOP ? SUPPLIER_SEED : SHOP_SUPPLIER_SEED[ACTIVE_SHOP_ID] || []);
}

function saveSuppliers(list) {
    posWrite(SUPPLIERS_KEY, list);
}

function supplierById(id) {
    return shopSuppliers().find(s => s.id === id) || null;
}

/* ===== ការបញ្ជាទិញ (pos_purchase_orders · តាមសាខា) =====
   { id, supplierId, lines: [{ sku, qty, received }], expectedOn, note, status: ordered|partial|received|closed,
     createdBy, createdAt, receipts: [{ at, by, invoice, lines: [{ sku, qty }] }], closeReason }
   ទទួលទំនិញតាមការបញ្ជាទិញ = ទទួលស្តុកធម្មតា (stock_in) ដូច្នេះម្ចាស់ក្រុមហ៊ុនបញ្ជាក់ថ្លៃដើមដូចមុន */
const PO_KEY = 'pos_purchase_orders';
const PO_STATUS = {
    ordered: { label: 'រង់ចាំដឹក', cls: 'bg-slate-50 text-slate-700 border-slate-200' },
    partial: { label: 'ទទួលខ្លះ', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
    received: { label: 'ទទួលគ្រប់', cls: 'bg-slate-50 text-slate-700 border-slate-200' },
    approval: { label: 'រង់ចាំម្ចាស់ក្រុមហ៊ុនអនុម័ត', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
    rejected: { label: 'ម្ចាស់ក្រុមហ៊ុនបដិសេធ', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
    closed: { label: 'បិទ · ទទួលមិនគ្រប់', cls: 'bg-slate-50 text-slate-600 border-slate-200' }
};

function purchaseOrders() {
    return (posRead(PO_KEY, []) || []).slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function poById(id) {
    return purchaseOrders().find(p => p.id === id) || null;
}

function poOpen(po) {
    return po.status === 'ordered' || po.status === 'partial';
}

function poLate(po) {
    return poOpen(po) && po.expectedOn < isoDate(new Date());
}

function lateOrderCount() {
    return purchaseOrders().filter(poLate).length;
}

function poUnits(po, key) {
    return po.lines.reduce((n, l) => n + (Number(l[key]) || 0), 0);
}

function savePOs(list) {
    posWrite(PO_KEY, list);
}

/* ថ្លៃឯកតាព្រមព្រៀង (Phase 4 C)៖ តម្លៃដែលយល់ព្រមជាមួយអ្នកផ្គត់ផ្គង់ពេលបញ្ជាទិញ
   លំនាំដើម = តម្លៃលើការបញ្ជាទិញចុងក្រោយពីអ្នកផ្គត់ផ្គង់នេះ · បើគ្មាន = ថ្លៃដើមបច្ចុប្បន្ន
   មើលឃើញតែអ្នកមាន cost.view ឬ po.create (ប្រព័ន្ធពិត៖ API មិនផ្ញើ price ទៅអ្នកគ្មានសិទ្ធិ) */
function poDefaultPrice(sku, supplierId) {
    const last = purchaseOrders().filter(po => po.supplierId === supplierId).map(po => po.lines.find(l => l.sku === sku && l.price != null)).find(Boolean);
    if (last) return last.price;
    return typeof costOf === 'function' ? Math.round(costOf(sku) * 10000) / 10000 : 0;
}
function canSeePoPrice() { return can('cost.view') || can('po.create'); }
function poSubtotal(po) { return (po.lines || []).reduce((n, l) => n + (Number(l.price) || 0) * l.qty, 0); }
function poTotal(po) { return poSubtotal(po) + Math.max(0, Number(po && po.taxUSD) || 0); }

function createPO(supplierId, lines, expectedOn, note, extra) {
    const ex = extra || {};
    const list = posRead(PO_KEY, []) || [];
    const d = isoDate(new Date()).replace(/-/g, '').slice(2);
    const po = {
        id: `PO-${d}-${pad2(list.filter(x => x.id.includes(d)).length + 1)}`,
        supplierId,
        expectedOn,
        note: note || '',
        brandId: ex.brandId || 'spg',
        paymentTerms: ex.paymentTerms || 'បង់ក្នុង 15 ថ្ងៃ',
        quoteRef: ex.quoteRef || '',
        shipTo: ex.shipTo || (typeof branchName === 'function' ? branchName(ACTIVE_BRANCH_ID) : ''),
        taxUSD: Math.max(0, Number(ex.taxUSD) || 0),
        lines: lines.map(l => ({ sku: l.sku, qty: Number(l.qty), received: 0, price: l.price != null && l.price !== '' ? Number(l.price) : undefined })),
        status: 'ordered',
        createdBy: currentActorId(),
        createdAt: isoLocal(new Date()),
        receipts: []
    };
    // ច្បាប់តឹងរ៉ឹង៖ បញ្ជាទិញលើសដែនកំណត់ = ម្ចាស់ក្រុមហ៊ុនអនុម័តមុនផ្ញើ
    if (!isOwnerId(po.createdBy) && poTotal(po) > approvalRules().poUSD + 1e-9) po.status = 'approval';
    list.push(po);
    savePOs(list);
    logPosEvent('po_created', { ref: po.id, note: `${(supplierById(supplierId) || {}).name || ''} · ${po.lines.length} មុខ` });
    return po;
}

/* ហេតុផលដែលបុគ្គលិកនេះមិនអាចទទួលទំនិញនៃការបញ្ជាទិញ ('' = ទទួលបាន)
   ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេត្រូវពិនិត្យដូចគ្នា ព្រោះអ្នកណាក៏អាចហៅ API បាន */
/* ម្ចាស់ក្រុមហ៊ុនអនុម័ត ឬបដិសេធការបញ្ជាទិញលើសដែន (PIN · បដិសេធត្រូវមានមូលហេតុ · កត់សវនកម្ម) */
function pendingPOApprovals() { return purchaseOrders().filter(po => po.status === 'approval'); }
function decidePO(id, approve, note, branchId) {
    const me = currentActorId();
    const key = storeKey(PO_KEY, branchId || ACTIVE_BRANCH_ID);
    const list = lsGet(key, []) || [];
    const po = list.find(x => x.id === id);
    if (!po || po.status !== 'approval') return { error: 'បានសម្រេចរួចហើយ' };
    if (!isOwnerId(me) || !pinProofFresh(me)) return null;
    if (!approve && !String(note || '').trim()) return null;
    Object.assign(po, { status: approve ? 'ordered' : 'rejected', approvedBy: me, approvedAt: isoLocal(new Date()), approvalNote: note || '' });
    lsSet(key, list);
    approvalAudit({ id: po.id, type: 'po', ref: po.id, amount: poTotal(po), reason: note || '', branchId: branchId || ACTIVE_BRANCH_ID }, approve ? 'អនុម័តការបញ្ជាទិញ' : 'បដិសេធការបញ្ជាទិញ', me);
    return po;
}
function poReceiveBlock(po, personId) {
    if (po && po.status === 'approval') return 'ការបញ្ជាទិញនេះរង់ចាំម្ចាស់ក្រុមហ៊ុនអនុម័ត';
    if (!canFor(personId, 'stock.receive')) return 'គ្មានសិទ្ធិទទួលទំនិញ';
    // អ្នកបង្កើតការបញ្ជាទិញ មិនដែលទទួលទំនិញខ្លួនឯង · គ្មានការលើកលែងសម្រាប់ម្ចាស់ក្រុមហ៊ុន
    if (po.createdBy === personId)
        return 'លោកអ្នកជាអ្នកបង្កើតការបញ្ជាទិញនេះ · សូមឱ្យបុគ្គលិកម្នាក់ទៀតរាប់ និងទទួលទំនិញ';
    return '';
}

function receivePO(id, qtys, invoice, meta) {
    const list = posRead(PO_KEY, []) || [];
    const po = list.find(x => x.id === id);
    if (!po || !poOpen(po)) return null;
    const block = poReceiveBlock(po, currentActorId());
    if (block) { showToast(block, 'error'); return null; }
    const sup = supplierById(po.supplierId) || { name: '' };
    const m = meta || {};
    // គាំទ្រទាំង qtys[sku] = number និង qtys[sku] = { qtyReceived, qtyRejected, qtyAccepted, lotNo, expiryDate, remark }
    const got = po.lines.map(l => {
        const raw = qtys ? qtys[l.sku] : 0;
        const isObj = raw && typeof raw === 'object';
        const qtyReceived = Math.max(0, Number(isObj ? (raw.qtyReceived != null ? raw.qtyReceived : raw.qty) : raw) || 0);
        const qtyRejected = isObj ? Math.max(0, Math.min(qtyReceived, Number(raw.qtyRejected) || 0)) : 0;
        const qtyAccepted = isObj && raw.qtyAccepted != null ? Math.max(0, Math.min(qtyReceived, Number(raw.qtyAccepted) || 0)) : Math.max(0, qtyReceived - qtyRejected);
        const inspectionStatus = qtyReceived <= 0 ? 'none' : qtyAccepted <= 0 ? 'rejected' : qtyRejected > 0 ? 'partial' : 'accepted';
        const lotNo = isObj ? String(raw.lotNo || '').trim() : '';
        const expiryDate = isObj ? String(raw.expiryDate || '').trim() : '';
        const remark = isObj ? String(raw.remark || '').trim() : '';
        return {
            sku: l.sku,
            qty: qtyAccepted,
            qtyReceived,
            qtyAccepted,
            qtyRejected,
            inspectionStatus,
            lotNo,
            expiryDate,
            remark,
            extra: Math.max(0, qtyAccepted - Math.max(0, l.qty - l.received))
        };
    }).filter(l => l.qtyReceived > 0 || l.qty > 0);
    if (!got.length) return null;
    got.forEach(g => { po.lines.find(l => l.sku === g.sku).received += g.qtyAccepted; });
    const at = isoLocal(new Date());
    const dCode = isoDate(new Date()).replace(/-/g, '').slice(2);
    const grrNo = m.grrNo || `GRR-${dCode}-${pad2((po.receipts || []).length + 1)}`;
    // ខុសចំនួនពីការបញ្ជាទិញ ឬមានទំនិញបដិសេធ QC → ដាក់ទង់លើការទទួល
    const short = po.lines.map(l => { const g = got.find(x => x.sku === l.sku); return { sku: l.sku, missing: Math.max(0, l.qty - l.received), got: !!g }; }).filter(x => x.missing > 0).map(({ sku, missing }) => ({ sku, missing }));
    po.receipts.push({
        grrNo,
        at,
        by: currentActorId(),
        invoice: invoice || '',
        deliveryNoteNo: String(m.deliveryNoteNo || '').trim(),
        courierName: String(m.courierName || '').trim(),
        receivingLocation: String(m.receivingLocation || (typeof branchName === 'function' ? branchName(ACTIVE_BRANCH_ID) : '')).trim(),
        checkedBy: String(m.checkedBy || '').trim(),
        note: String(m.note || '').trim(),
        lines: got,
        short
    });
    if (short.length || got.some(g => g.qtyRejected > 0)) po.qtyFlag = true;
    po.status = po.lines.every(l => l.received >= l.qty) ? 'received' : 'partial';
    savePOs(list);
    // មានតែចំនួនជាប់ QC (qtyAccepted > 0) ប៉ុណ្ណោះដែលបូកចូលស្តុកលក់បាន ជាមួយ Lot និងថ្ងៃផុតកំណត់
    const stockLines = got.filter(g => g.qtyAccepted > 0);
    if (stockLines.length) {
        saveStockMoves(stockLines.map(g => stockMove({
            type: 'stock_in',
            sku: g.sku,
            qty: g.qtyAccepted,
            at,
            supplier: sup.name,
            invoice: invoice || grrNo,
            grrNo,
            lotNo: g.lotNo || '',
            expiry: g.expiryDate || '',
            date: isoDate(new Date()),
            costConfirmed: false,
            reason: 'ទទួលតាមការបញ្ជាទិញ (GRR)',
            ref: po.id,
            note: [g.lotNo ? `Lot: ${g.lotNo}` : '', g.expiryDate ? `Exp: ${g.expiryDate}` : '', g.qtyRejected ? `បដិសេធ QC: ${g.qtyRejected}` : ''].filter(Boolean).join(' · ')
        })));
    }
    const extra = got.filter(g => g.extra > 0);
    if (extra.length) recordReview({ type: 'po_diff', ref: po.id, amount: extra.reduce((n, g) => n + g.extra * ((po.lines.find(l => l.sku === g.sku) || {}).price || 0), 0),
        reason: extra.map(g => `${(getProduct(g.sku) || {}).name || g.sku} +${g.extra}`).join(', '), flags: ['needs_owner'] });
    const rejected = got.filter(g => g.qtyRejected > 0);
    if (rejected.length && typeof recordReview === 'function') recordReview({ type: 'po_diff', ref: `${po.id} (${grrNo})`, amount: rejected.reduce((n, g) => n + g.qtyRejected * ((po.lines.find(l => l.sku === g.sku) || {}).price || 0), 0),
        reason: `បដិសេធ QC៖ ${rejected.map(g => `${(getProduct(g.sku) || {}).name || g.sku} × ${g.qtyRejected}${g.remark ? ' (' + g.remark + ')' : ''}`).join(', ')}`, flags: ['needs_owner'] });
    return po;
}

/* បោះពុម្ពប័ណ្ណបញ្ជាទិញផ្លូវការ 9 ប្រេន (SPGB_Purchase_Order.docx) */
function spgPrintPurchaseOrder(po) {
    if (!po || typeof spgOpenPrintSheet !== 'function') return;
    const sup = supplierById(po.supplierId) || { name: '—', phone: '', address: '', telegram: '' };
    const esc = s => escapeText(s == null ? '' : String(s));
    const showPrice = canSeePoPrice();
    const sub = poSubtotal(po);
    const tax = Math.max(0, Number(po.taxUSD) || 0);
    const grand = sub + tax;
    const rows = (po.lines || []).map((l, idx) => {
        const p = getProduct(l.sku) || { name: l.sku, unit: '' };
        const pk = packText(p, l.qty);
        const amt = (Number(l.price) || 0) * l.qty;
        return `<tr>
            <td class="num">${idx + 1}</td>
            <td>${esc(l.sku)}</td>
            <td><strong>${esc(p.name)}</strong>${pk ? `<div style="font-size:11px;color:#555">= ${esc(pk)}</div>` : ''}</td>
            <td style="text-align:center">${esc(p.unit || '')}</td>
            <td class="num">${l.qty}</td>
            ${showPrice ? `<td class="num">${l.price != null ? fmtUSD(l.price) : '—'}</td><td class="num"><strong>${l.price != null ? fmtUSD(amt) : '—'}</strong></td>` : ''}
        </tr>`;
    }).join('');
    const html = `
        ${spgFormHeaderHtml(po.brandId || 'spg', 'ប័ណ្ណបញ្ជាទិញ', 'PURCHASE ORDER (PO)', po.id, fmtDate(po.createdAt))}
        <div class="meta-grid">
            <div class="meta-box">
                <div><span class="lbl">អ្នកផ្គត់ផ្គង់ / Supplier:</span> <strong>${esc(sup.name)}</strong></div>
                <div><span class="lbl">ទូរស័ព្ទ / Phone:</span> ${esc(sup.phone || '—')}</div>
                <div><span class="lbl">តេឡេក្រាម / Contact:</span> ${esc(sup.telegram || sup.address || '—')}</div>
                ${po.quoteRef ? `<div><span class="lbl">យោងសម្រង់តម្លៃ / Quote Ref:</span> ${esc(po.quoteRef)}</div>` : ''}
            </div>
            <div class="meta-box">
                <div><span class="lbl">ដឹកទៅ / Ship To:</span> <strong>${esc(po.shipTo || branchName(ACTIVE_BRANCH_ID))}</strong></div>
                <div><span class="lbl">ថ្ងៃត្រូវមកដល់ / Expected:</span> ${esc(fmtDate(po.expectedOn))}</div>
                <div><span class="lbl">លក្ខខណ្ឌទូទាត់ / Terms:</span> ${esc(po.paymentTerms || 'បង់ក្នុង 15 ថ្ងៃ')}</div>
                <div><span class="lbl">ស្ថានភាព / Status:</span> ${esc((PO_STATUS[po.status] || {}).label || po.status)}</div>
            </div>
        </div>
        <table>
            <thead><tr>
                <th style="width:36px;text-align:right">#</th>
                <th style="width:92px">កូដ / SKU</th>
                <th>បរិយាយទំនិញ / Description</th>
                <th style="width:74px;text-align:center">ខ្នាត / Unit</th>
                <th style="width:78px;text-align:right">ចំនួន / Qty</th>
                ${showPrice ? `<th style="width:96px;text-align:right">តម្លៃឯកតា</th><th style="width:105px;text-align:right">សរុប / Total</th>` : ''}
            </tr></thead>
            <tbody>${rows}</tbody>
        </table>
        <div style="display:flex;justify-content:space-between;gap:16px;margin-top:10px;align-items:flex-start">
            <div style="flex:1;font-size:11.5px;color:#333">
                ${po.note ? `<div><strong>កំណត់ចំណាំ / Note:</strong> ${esc(po.note)}</div>` : ''}
                <div style="margin-top:4px;color:#555">សូមភ្ជាប់លេខបញ្ជាទិញ <strong>${esc(po.id)}</strong> លើប័ណ្ណដឹកជញ្ជូន និងវិក្កយបត្រទូទាត់។</div>
            </div>
            ${showPrice ? `<div style="min-width:230px;border:1px solid #222;border-radius:8px;padding:8px 12px;font-size:12px">
                <div style="display:flex;justify-content:space-between;padding:2px 0"><span>សរុបរង / Subtotal</span><strong>${fmtUSD(sub)}</strong></div>
                <div style="display:flex;justify-content:space-between;padding:2px 0"><span>ពន្ធ / Tax</span><strong>${fmtUSD(tax)}</strong></div>
                <div style="display:flex;justify-content:space-between;padding:5px 0 2px;border-top:1px solid #ccc;font-size:13.5px"><span><strong>សរុបរួម / Grand Total</strong></span><strong>${fmtUSD(grand)}</strong></div>
            </div>` : ''}
        </div>
        <div class="sig-grid" style="grid-template-columns:1fr 1fr 1fr">
            <div><div class="sig-line">រៀបចំដោយ / Prepared By<br><span style="font-weight:400">${esc(personName(po.createdBy))}</span></div></div>
            <div><div class="sig-line">អ្នកផ្គត់ផ្គង់ទទួលស្គាល់ / Supplier</div></div>
            <div><div class="sig-line">អនុម័តដោយ / Approved By<br><span style="font-weight:400">${esc(po.approvedBy ? personName(po.approvedBy) : 'CEO / ប្រធានក្រុមហ៊ុន')}</span></div></div>
        </div>`;
    spgOpenPrintSheet(`${po.id} · ${sup.name}`, html, { size: 'A4 portrait' });
}

/* បោះពុម្ពបង្កាន់ដៃទទួលទំនិញ និងត្រួតពិនិត្យគុណភាព (SPGB_Goods_Received_Receipt.docx) */
function spgPrintGRR(po, receiptIdx) {
    if (!po || !(po.receipts || []).length || typeof spgOpenPrintSheet !== 'function') return;
    const idx = receiptIdx != null ? receiptIdx : po.receipts.length - 1;
    const r = po.receipts[idx] || po.receipts[po.receipts.length - 1];
    const sup = supplierById(po.supplierId) || { name: '—', phone: '' };
    const esc = s => escapeText(s == null ? '' : String(s));
    const grrNo = r.grrNo || `${po.id}-GRR-${pad2(idx + 1)}`;
    const statusLbl = st => st === 'rejected' ? 'បដិសេធ / Rejected' : st === 'partial' ? 'ទទួលខ្លះ / Partial' : 'ជាប់ QC / Accepted';
    const rows = (r.lines || []).map((l, i) => {
        const p = getProduct(l.sku) || { name: l.sku, unit: '' };
        const poLine = (po.lines || []).find(x => x.sku === l.sku) || { qty: 0 };
        const recv = l.qtyReceived != null ? l.qtyReceived : l.qty;
        const acc = l.qtyAccepted != null ? l.qtyAccepted : l.qty;
        const rej = l.qtyRejected != null ? l.qtyRejected : 0;
        const st = l.inspectionStatus || (rej > 0 ? (acc > 0 ? 'partial' : 'rejected') : 'accepted');
        return `<tr>
            <td class="num">${i + 1}</td>
            <td>${esc(l.sku)}</td>
            <td><strong>${esc(p.name)}</strong>${l.remark ? `<div style="font-size:11px;color:#b45309">ចំណាំ QC: ${esc(l.remark)}</div>` : ''}</td>
            <td>${esc(l.lotNo || '—')}</td>
            <td>${esc(l.expiryDate || '—')}</td>
            <td class="num">${poLine.qty} ${esc(p.unit || '')}</td>
            <td class="num">${recv}</td>
            <td class="num"><strong>${acc}</strong></td>
            <td class="num" style="${rej > 0 ? 'color:#b91c1c;font-weight:700' : ''}">${rej}</td>
            <td>${esc(statusLbl(st))}</td>
        </tr>`;
    }).join('');
    const html = `
        ${spgFormHeaderHtml(po.brandId || 'spg', 'បង្កាន់ដៃទទួលទំនិញ', 'GOODS RECEIVED RECEIPT (GRR)', grrNo, fmtDate(r.at))}
        <div class="meta-grid">
            <div class="meta-box">
                <div><span class="lbl">អ្នកផ្គត់ផ្គង់ / Supplier:</span> <strong>${esc(sup.name)}</strong></div>
                <div><span class="lbl">យោងបញ្ជាទិញ / PO No.:</span> <strong>${esc(po.id)}</strong></div>
                <div><span class="lbl">វិក្កយបត្រអ្នកផ្គត់ផ្គង់ / Sup. Inv:</span> ${esc(r.invoice || '—')}</div>
                <div><span class="lbl">ប័ណ្ណដឹកជញ្ជូន / Delivery Note:</span> ${esc(r.deliveryNoteNo || '—')}</div>
            </div>
            <div class="meta-box">
                <div><span class="lbl">ទីតាំងឃ្លាំង / Warehouse:</span> <strong>${esc(r.receivingLocation || branchName(ACTIVE_BRANCH_ID))}</strong></div>
                <div><span class="lbl">អ្នកដឹកជញ្ជូន / Courier:</span> ${esc(r.courierName || '—')}</div>
                <div><span class="lbl">ទទួលដោយ / Received By:</span> ${esc(personName(r.by))}</div>
                <div><span class="lbl">ត្រួតពិនិត្យ QC / Checked By:</span> ${esc(r.checkedBy || 'ផ្នែកឃ្លាំង / QC')}</div>
            </div>
        </div>
        <table>
            <thead><tr>
                <th style="width:30px;text-align:right">#</th>
                <th style="width:82px">កូដ</th>
                <th>ឈ្មោះទំនិញ / Description</th>
                <th style="width:88px">Lot / Batch</th>
                <th style="width:88px">ថ្ងៃផុតកំណត់</th>
                <th style="width:76px;text-align:right">បញ្ជា</th>
                <th style="width:64px;text-align:right">មកដល់</th>
                <th style="width:68px;text-align:right">ចូលស្តុក</th>
                <th style="width:64px;text-align:right">បដិសេធ</th>
                <th style="width:110px">លទ្ធផល QC</th>
            </tr></thead>
            <tbody>${rows}</tbody>
        </table>
        ${r.note ? `<div style="margin-top:8px;font-size:11.5px"><strong>កំណត់ចំណាំឃ្លាំង / Remarks:</strong> ${esc(r.note)}</div>` : ''}
        ${(r.short || []).length ? `<div style="margin-top:6px;font-size:11.5px;color:#92400e"><strong>សម្គាល់ទំនិញនៅខ្វះ៖</strong> ${r.short.map(x => `${esc((getProduct(x.sku) || {}).name || x.sku)} ខ្វះ ${x.missing}`).join(' · ')}</div>` : ''}
        <div class="sig-grid" style="grid-template-columns:1fr 1fr 1fr">
            <div><div class="sig-line">អ្នកប្រគល់ទំនិញ / Delivered By<br><span style="font-weight:400">${esc(r.courierName || sup.name)}</span></div></div>
            <div><div class="sig-line">អ្នកទទួលទំនិញ / Received By<br><span style="font-weight:400">${esc(personName(r.by))}</span></div></div>
            <div><div class="sig-line">អ្នកត្រួតពិនិត្យផ្ទៀងផ្ទាត់ / Checked By<br><span style="font-weight:400">${esc(r.checkedBy || 'ប្រធានឃ្លាំង / QC')}</span></div></div>
        </div>`;
    spgOpenPrintSheet(`${grrNo} · ${sup.name}`, html, { size: 'A4 landscape' });
}

function closePO(id, reason) {
    const list = posRead(PO_KEY, []) || [];
    const po = list.find(x => x.id === id);
    if (!po) return;
    // បិទដោយទទួលមិនគ្រប់ = ចំនួនខុសពីការបញ្ជាទិញ → ម្ចាស់ក្រុមហ៊ុនពិនិត្យ
    const short = po.lines.filter(l => l.received < l.qty);
    if (short.length) recordReview({ type: 'po_diff', ref: po.id, amount: short.reduce((n, l) => n + (l.qty - l.received) * (l.price || 0), 0), reason: `${reason || ''} · ${short.map(l => `${(getProduct(l.sku) || {}).name || l.sku} −${l.qty - l.received}`).join(', ')}`, flags: ['needs_owner'] });
    Object.assign(po, { status: 'closed', closeReason: reason, closedAt: isoLocal(new Date()), closedBy: currentActorId() });
    savePOs(list);
}

/* សារបញ្ជាទិញជាភាសាខ្មែរ សម្រាប់ចម្លងទៅតេឡេក្រាម ឬសារ SMS */
function poMessage(po) {
    const sup = supplierById(po.supplierId) || { name: '' };
    return [`សួស្តី ${sup.name}`, `${MERCHANT.nameKh}${shopBranches().length > 1 ? ` (${MERCHANT.branch})` : ''} សូមបញ្ជាទិញ៖`]
        .concat(po.lines.map((l, i) => { const p = getProduct(l.sku) || { name: l.sku, unit: '' }; const cases = orderQtyText(p, l.qty); return `${i + 1}. ${p.name} × ${l.qty} ${p.unit}${cases.startsWith(`${l.qty} `) ? '' : ` (${cases})`}`; }))
        .concat([`សូមដឹកមកដល់ថ្ងៃ ${fmtDate(po.expectedOn)}`, `ទំនាក់ទំនង៖ ${MERCHANT.phone || ''}`, `លេខបញ្ជាទិញ៖ ${po.id}`]).join('\n');
}

/* ទំនិញជិតអស់ ឬអស់ ដែលអ្នកផ្គត់ផ្គង់នេះលក់ (មិនរាប់ទំនិញដែលកំពុងបញ្ជាទិញរួច) */
// sku → { qty, expectedOn, poId } still to arrive on open orders
function onOrderBySku() {
    const out = {};
    purchaseOrders().filter(poOpen).forEach(po => po.lines.forEach(l => {
        const left = l.qty - l.received;
        if (left <= 0) return;
        const o = out[l.sku] || (out[l.sku] = { qty: 0, expectedOn: po.expectedOn, poId: po.id });
        o.qty += left;
        if (po.expectedOn < o.expectedOn) { o.expectedOn = po.expectedOn; o.poId = po.id; }
    }));
    return out;
}

/* ===== ចំនួនណែនាំឱ្យបញ្ជាទិញ តាមល្បឿនលក់ =====
   លក់ជាមធ្យមក្នុងមួយថ្ងៃ (14 ថ្ងៃចុងក្រោយ) × (ថ្ងៃដឹកជញ្ជូនរបស់អ្នកផ្គត់ផ្គង់ + 7 ថ្ងៃរហូតដល់ការបញ្ជាទិញបន្ទាប់)
   + ស្តុកអប្បបរមា − ស្តុកមាន − កំពុងបញ្ជាទិញ · ទំនិញមិនទាន់មានការលក់ = ចំនួនបញ្ជាទិញលំនាំដើម (reorderQty) */
const REORDER_CYCLE_DAYS = 7;
const VELOCITY_DAYS = 14;
let VELOCITY_CACHE = null;

function salesVelocity() {
    const now = Date.now();
    if (VELOCITY_CACHE && now - VELOCITY_CACHE.at < 2000) return VELOCITY_CACHE.map;
    const from = isoLocal(new Date(now - VELOCITY_DAYS * 86400000));
    const units = {};
    mgrAllSales().forEach(sale => {
        if (sale.time < from || isVoided(sale)) return;
        // ភេសជ្ជៈមានរូបមន្ត៖ រាប់ទាំងកែវ និងគ្រឿងផ្សំដែលវាប្រើ
        sale.items.forEach(l => {
            const q = Math.max(0, l.qty - returnedQty(sale, l));
            units[l.sku] = (units[l.sku] || 0) + q;
            if (isRecipe(getProduct(l.sku))) expandLine(l.sku, q).forEach(x => { units[x.sku] = (units[x.sku] || 0) + x.qty; });
        });
    });
    const map = {};
    Object.keys(units).forEach(sku => { map[sku] = units[sku] / VELOCITY_DAYS; });
    VELOCITY_CACHE = { at: now, map };
    return map;
}

function supplierOfSku(sku) {
    return shopSuppliers().find(s => s.active !== false && (s.skus || []).includes(sku)) || null;
}

/* → { qty, daily, coverDays } */
function suggestOrderQty(p, levels, onOrder) {
    const daily = salesVelocity()[p.sku] || 0;
    const sup = supplierOfSku(p.sku);
    const coverDays = (Number(sup && sup.leadDays) || 1) + REORDER_CYCLE_DAYS;
    const have = Math.max(0, ((levels || onHandLevels())[p.sku]) || 0) + (((onOrder || {})[p.sku] || {}).qty || 0);
    const need = daily > 0 ? Math.max(1, Math.ceil(daily * coverDays + (p.minStock || 0) - have)) : (p.reorderQty || 12);
    return { qty: roundUpToPack(p, need), daily, coverDays };
}

/* ចំនួនបញ្ជាទិញ ជាកេសបើមាន៖ "6 កេស" + "144 ដប" · គ្មានកេស → "144 ដប" */
function orderQtyText(p, qty) {
    const pk = packOf(p);
    return pk && qty % pk.qty === 0 && qty >= pk.qty ? `${qty / pk.qty} ${pk.unit}` : `${qty} ${p.unit || ''}`;
}

/* ស្តុកគ្រាន់លក់ប៉ុន្មានថ្ងៃទៀត តាមល្បឿនលក់ 14 ថ្ងៃ · null = គ្មានការលក់ (មិនអាចប៉ាន់ស្មាន) */
function daysOfStock(p, levels) {
    const daily = salesVelocity()[p.sku] || 0;
    const have = Math.max(0, ((levels || onHandLevels())[p.sku]) || 0);
    return daily > 0 ? Math.floor(have / daily) : null;
}

/* លក់យឺត៖ មានស្តុក តែមិនបានលក់សោះក្នុង 14 ថ្ងៃ (មិនរាប់ទំនិញថ្មីដែលទើបបន្ថែម) */
function slowMovingProducts(levels) {
    if (!stockTracked()) return [];
    const lv = levels || onHandLevels();
    const vel = salesVelocity();
    const since = isoLocal(new Date(Date.now() - VELOCITY_DAYS * 86400000));
    return stockItems().filter(p => (lv[p.sku] || 0) > 0 && !vel[p.sku] && !(p.addedAt && p.addedAt > since));
}

/* "លក់ ~3.5/ថ្ងៃ · គ្រប់ 9 ថ្ងៃ" — ពន្យល់ពីមូលហេតុនៃចំនួនណែនាំ */
function suggestNote(sg, unit) {
    if (!sg.daily) return 'មិនទាន់មានការលក់ · ចំនួនលំនាំដើម';
    const d = sg.daily >= 10 ? Math.round(sg.daily) : Math.round(sg.daily * 10) / 10;
    return `លក់ ~${d} ${unit || ''}/ថ្ងៃ · គ្រប់ ${sg.coverDays} ថ្ងៃ`;
}

function lowStockForSupplier(sup) {
    const levels = onHandLevels();
    const onOrder = new Set(Object.keys(onOrderBySku()));
    return (sup.skus || []).map(getProduct).filter(p => p && p.active !== false && !onOrder.has(p.sku) && needsOrder(p, levels));
}

let MGR_STOCK_CACHE = null;

function generateStockHistory() {
    if (MGR_STOCK_CACHE) return MGR_STOCK_CACHE;
    // ហាង ឬសាខាថ្មីគ្មានប្រវត្តិស្តុកគំរូ (ការទទួល ការកែតម្រូវ ការរាប់) · មានតែអ្វីដែលបុគ្គលិកពិតជាធ្វើ
    if (!IS_DEMO_DATA) return (MGR_STOCK_CACHE = { historicMoves: [], stockCounts: [] });
    const history = generateHistory();
    const openingAt = stockOpeningAt();
    const pastSales = history.sales.filter(s => s.time < openingAt);
    const pastApprovals = history.approvals.filter(a => (a.decidedAt || a.raisedAt) < openingAt && a.status === 'approved');

    // ប្រមូលចលនាពីប្រវត្តិលក់ និងការអនុម័តមុនពេលស្តុកបើក
    const movesBySku = {};
    PRODUCTS.forEach(p => { movesBySku[p.sku] = []; });

    pastSales.forEach(s => {
        (s.items || []).forEach(l => {
            if (!movesBySku[l.sku]) return;
            movesBySku[l.sku].push({
                id: `SMG-SALE-${s.id}-${l.sku}`,
                type: 'sale',
                sku: l.sku,
                qty: -l.qty,
                at: s.time,
                by: s.cashierId,
                ref: s.id,
                reason: '',
                note: ''
            });
        });
    });

    pastApprovals.forEach(a => {
        if (a.type === 'void') {
            const s = pastSales.find(x => x.id === a.saleId);
            if (s) {
                (s.items || []).forEach(l => {
                    if (!movesBySku[l.sku]) return;
                    movesBySku[l.sku].push({
                        id: `SMG-VOID-${a.id}-${l.sku}`,
                        type: 'void',
                        sku: l.sku,
                        qty: l.qty,
                        at: a.decidedAt || a.raisedAt,
                        by: a.decidedBy,
                        ref: s.id,
                        reason: a.reason || 'លុបចោលវិក្កយបត្រ',
                        note: ''
                    });
                });
            }
        } else if (a.type === 'return') {
            (a.lines || []).forEach(l => {
                if (!movesBySku[l.sku]) return;
                movesBySku[l.sku].push({
                    id: `SMG-RET-${a.id}-${l.sku}`,
                    type: 'return',
                    sku: l.sku,
                    qty: l.qty,
                    at: a.decidedAt || a.raisedAt,
                    by: a.decidedBy,
                    ref: a.saleId,
                    reason: a.reason || 'ប្រគល់ទំនិញវិញ',
                    note: ''
                });
            });
        }
    });

    // បង្កើតការទទួលស្តុក (Stock In) និងការកែតម្រូវ ដើម្បីឱ្យសមតុល្យថយក្រោយមិនធ្លាក់ក្រោម minStock/2
    const allHistoricMoves = [];
    const generatedCounts = [];
    const seedDate = new Date(openingAt);

    // វគ្គរាប់ស្តុកគំរូមួយ 7 ថ្ងៃមុន
    const countSessionDate = addDays(seedDate, -7);
    const countSessionTime = isoLocal(new Date(countSessionDate.setHours(15, 0, 0, 0)));
    const countSessionLines = [];
    // ទំនិញមានថ្ងៃផុតកំណត់ជិតមកដល់ (សម្រាប់ផ្ទាំង «ជិតផុតកំណត់» និង «ត្រូវបញ្ចុះ» គ្រប់សាខា)
    const PERISHABLE_EXPIRY_DAYS = {
        '8850004': 3, '8850011': 4, '8850012': 6, '8860001': 2, '8860004': 3,
        '1201': 2, '1202': 3, '1203': 4, '1302': 5, '2002': 3, '2014': 2, '2015': 3
    };
    const countDiffFor = idx => idx === 0 ? -2 : idx === 3 ? 1 : idx === 5 ? -1 : 0;

    PRODUCTS.filter(p => !isRecipe(p)).forEach((p, idx) => {
        const rng = rngFor(`stock|${p.sku}|v3`);
        const pMoves = movesBySku[p.sku] || [];

        // តម្រៀបពីថ្មីទៅចាស់ (ថយក្រោយពី opening)
        pMoves.sort((a, b) => b.at.localeCompare(a.at));

        let runningBackward = openingQty(p) || 20;
        const reorderQty = p.reorderQty || 24;
        const minStock = p.minStock || 5;
        const safeFloor = Math.max(2, Math.floor(minStock / 2));

        const injectedMoves = [];

        // ដើរថយក្រោយតាមថ្ងៃ (14 ថ្ងៃ)
        for (let d = 1; d <= HISTORY_DAYS; d++) {
            const dayDate = addDays(new Date(openingAt), -d);
            const dayStr = isoDate(dayDate);

            // ពិនិត្យចលនាក្នុងថ្ងៃនេះ
            const dayMoves = pMoves.filter(m => m.at.startsWith(dayStr));
            dayMoves.forEach(m => {
                runningBackward = runningBackward - m.qty;
            });

            // បើកាលបរិច្ឆេទដល់ថ្ងៃរាប់ស្តុក (7 ថ្ងៃមុន)
            const cDiff = countDiffFor(idx);
            if (d === 7 && cDiff !== 0) {
                injectedMoves.push({
                    id: `SMG-COUNT-${dayStr}-${p.sku}`,
                    type: 'count',
                    sku: p.sku,
                    qty: cDiff,
                    at: countSessionTime,
                    by: demoManagerId(),
                    ref: 'SC-SEED-01',
                    reason: 'រាប់ស្តុកជាក់ស្តែង',
                    note: cDiff < 0 ? `រកឃើញខ្វះ ${Math.abs(cDiff)} ឯកតា` : `រាប់ឃើញលើស ${cDiff} ឯកតា`
                });
                runningBackward = runningBackward - cDiff;
            }

            // ករណីកែតម្រូវលើសដែនកំណត់ (> 10 ឯកតា) និងករណីរកឃើញទំនិញវិញ សម្រាប់របាយការណ៍ករណីមិនប្រក្រតី និងខាតបង់
            if (d === 3 && idx === 1) {
                const bigAt = isoLocal(new Date(new Date(dayDate).setHours(17, 15, 0, 0)));
                injectedMoves.push({
                    id: `SMG-BIGADJ-${dayStr}-${p.sku}`,
                    type: 'adjust',
                    sku: p.sku,
                    qty: -12,
                    at: bigAt,
                    by: demoManagerId(),
                    ref: '',
                    reason: 'damaged',
                    note: 'កេសទំនិញទទឹកភ្លៀងពេលដាក់ចុះពីឡាន'
                });
                runningBackward = runningBackward - (-12);
            } else if (d === 5 && idx === 2) {
                const foundAt = isoLocal(new Date(new Date(dayDate).setHours(14, 20, 0, 0)));
                injectedMoves.push({
                    id: `SMG-FOUND-${dayStr}-${p.sku}`,
                    type: 'adjust',
                    sku: p.sku,
                    qty: 2,
                    at: foundAt,
                    by: demoManagerId(),
                    ref: '',
                    reason: 'found',
                    note: 'រកឃើញនៅធ្នើរស្តុកខាងក្រោយពេលរៀបចំ'
                });
                runningBackward = runningBackward - 2;
            }

            // បន្ថែមការកែតម្រូវខូចខាតម្តងម្កាល (ថ្ងៃទី 4 ឬ 10)
            if ((d === 4 || d === 10) && rng() < 0.35) {
                const adjReason = pick(rng, ['damaged', 'expired']);
                const adjAt = isoLocal(new Date(new Date(dayDate).setHours(16, 30, 0, 0)));
                injectedMoves.push({
                    id: `SMG-ADJ-${dayStr}-${p.sku}`,
                    type: 'adjust',
                    sku: p.sku,
                    qty: -1,
                    at: adjAt,
                    by: demoManagerId(),
                    ref: '',
                    reason: adjReason,
                    note: adjReason === 'damaged' ? 'ទំនិញខូចខាតពេលដឹក' : 'ទំនិញជិតផុតកំណត់'
                });
                runningBackward = runningBackward - (-1);
            }

            // បើ runningBackward ឡើងខ្ពស់ ឬរៀងរាល់ 4-5 ថ្ងៃ -> ដាក់ការទទួលស្តុក (stock_in)
            if (d % 5 === 0 || runningBackward > (openingQty(p) + reorderQty * 0.8)) {
                let delivQty = reorderQty;
                if (runningBackward - delivQty < safeFloor) {
                    delivQty = Math.max(6, runningBackward - safeFloor);
                }
                const carriers = shopSuppliers().filter(x => (x.skus || []).includes(p.sku));
                const sup = (carriers[0] || pick(rng, shopSuppliers()) || { name: 'អ្នកផ្គត់ផ្គង់' }).name;
                const invNum = `INV-${dayStr.replace(/-/g, '')}-${Math.floor(rng() * 800 + 100)}`;
                const delivAt = isoLocal(new Date(new Date(dayDate).setHours(8, 30, 0, 0)));
                const expDays = d <= 5 ? PERISHABLE_EXPIRY_DAYS[p.sku] : null;
                injectedMoves.push(Object.assign({
                    id: `SMG-IN-${dayStr}-${p.sku}`,
                    type: 'stock_in',
                    sku: p.sku,
                    qty: delivQty,
                    at: delivAt,
                    by: demoManagerId(),
                    supplier: sup,
                    invoice: invNum,
                    date: dayStr,
                    costConfirmed: dayStr < isoDate(new Date(Date.now() - 3 * 86400000)),
                    ref: invNum,
                    reason: 'ទទួលទំនិញចូលស្តុក',
                    note: ''
                }, expDays != null ? { expiry: addDaysIso(expDays) } : {}));
                runningBackward = runningBackward - delivQty;
            }
        }

        // ចងក្រងចលនាប្រវត្តិទាំងអស់នៃ SKU នេះ ពីចាស់ទៅថ្មី
        const combinedHistoric = pMoves.concat(injectedMoves);
        combinedHistoric.sort((a, b) => a.at.localeCompare(b.at));

        // ដើរទៅមុខពី 14 ថ្ងៃមុន រហូតដល់ openingAt ដើម្បីគណនា balanceAfter
        let runningForward = runningBackward;
        combinedHistoric.forEach(m => {
            runningForward += m.qty;
            m.balanceAfter = runningForward;
        });

        allHistoricMoves.push(...combinedHistoric);

        // កត់ត្រាចូលបន្ទាត់រាប់ស្តុក 7 ថ្ងៃមុន
        const countDiff = countDiffFor(idx);
        const countedUnits = Math.max(0, runningForward + countDiff);
        countSessionLines.push({
            sku: p.sku,
            system: runningForward,
            first: countedUnits,
            counted: countedUnits,
            diff: countDiff
        });
    });

    generatedCounts.push({
        id: 'SC-SEED-01',
        at: countSessionTime,
        by: demoManagerId(),
        status: 'completed',
        lines: countSessionLines,
        generated: true
    });

    MGR_STOCK_CACHE = {
        historicMoves: allHistoricMoves,
        stockCounts: generatedCounts
    };
    return MGR_STOCK_CACHE;
}

function mgrAllStockCounts() {
    const gen = generateStockHistory().stockCounts || [];
    return storedStockCounts().concat(gen).sort((a, b) => b.at.localeCompare(a.at));
}

function mgrStockMoves(range) {
    const openingAt = stockOpeningAt();
    const historic = generateStockHistory().historicMoves;
    const live = liveStockMoves();

    // គណនា balanceAfter សម្រាប់ live moves ទៅមុខពីស្តុកបើករបស់សាខានេះ
    const liveBySku = {};
    PRODUCTS.forEach(p => { liveBySku[p.sku] = []; });
    live.forEach(m => {
        if (liveBySku[m.sku]) liveBySku[m.sku].push(m);
    });

    const liveWithBalance = [];
    PRODUCTS.forEach(p => {
        const moves = liveBySku[p.sku] || [];
        moves.sort((a, b) => a.at.localeCompare(b.at));
        let running = openingQty(p);
        moves.forEach(m => {
            running += m.qty;
            m.balanceAfter = running;
            liveWithBalance.push(m);
        });
    });

    const all = historic.concat(liveWithBalance).sort((a, b) => b.at.localeCompare(a.at));
    return range ? all.filter(m => inRange(m.at, range)) : all;
}

/* ការរាប់មួយប្រភេទ (រាប់ជាផ្នែក) · scope = 'all' ឬ id ប្រភេទ */
function countScopeLabel(scope) {
    if (!scope || scope === 'all') return 'ទំនិញទាំងអស់';
    if (scope === 'daily') return 'រាប់ប្រចាំថ្ងៃ';
    return (CATEGORIES.find(c => c.id === scope) || {}).label || scope;
}

/* កាលវិភាគរាប់ស្តុកគិតតែការរាប់ពេញ (ទំនិញទាំងអស់) · ការរាប់មួយប្រភេទមិនកំណត់ថ្ងៃរាប់ឡើងវិញទេ */
/* ===== រាប់តិចៗរៀងរាល់ថ្ងៃ (ABC) =====
   ទំនិញលក់ច្រើន (A · 20% ដំបូងតាមតម្លៃលក់ 14 ថ្ងៃ) រាប់រៀងរាល់សប្តាហ៍ · B (30% បន្ទាប់) 2 សប្តាហ៍ម្តង · C (នៅសល់) ខែម្តង
   គ្រឿងផ្សំ = A ជានិច្ច · រៀងរាល់ថ្ងៃ ស្នើ DAILY_COUNT_SIZE មុខដែលយូរជាងគេធៀបនឹងរយៈពេលរបស់វា (5 នាទី មិនបិទហាង)
   ការរាប់ប្រចាំថ្ងៃមិនកំណត់ថ្ងៃរាប់ពេញឡើងវិញទេ (scope 'daily') */
const DAILY_COUNT_SIZE = 6;
const ABC_DAYS = { A: 7, B: 14, C: 30 };

function abcClasses() {
    const vel = salesVelocity();
    const worth = p => p.ingredient ? Infinity : (vel[p.sku] || 0) * (p.price || 0);
    const sorted = stockItems().sort((a, b) => worth(b) - worth(a));
    const n = sorted.length;
    const out = {};
    sorted.forEach((p, i) => { out[p.sku] = i < Math.ceil(n * 0.2) ? 'A' : i < Math.ceil(n * 0.5) ? 'B' : 'C'; });
    return out;
}

function lastCountedAt() {
    const last = {};
    mgrAllStockCounts().forEach(c => (c.lines || []).forEach(l => {
        const at = l.countedAt || c.at;
        if (!last[l.sku] || at > last[l.sku]) last[l.sku] = at;
    }));
    return last;
}

/* → [{ p, cls, days }] មុខដែលត្រូវរាប់ថ្ងៃនេះ (days = ថ្ងៃតាំងពីរាប់ចុងក្រោយ) */
function dailyCountItems() {
    if (!stockTracked()) return [];
    const cls = abcClasses();
    const last = lastCountedAt();
    const from = stockOpeningAt();
    const now = Date.now();
    return stockItems().map(p => {
        const days = Math.floor((now - new Date(last[p.sku] || from).getTime()) / 86400000);
        return { p, cls: cls[p.sku], days, due: days / ABC_DAYS[cls[p.sku]] };
    }).filter(x => x.days >= 1).sort((a, b) => b.due - a.due).slice(0, DAILY_COUNT_SIZE);
}

function dailyCountDoneToday() {
    const today = isoDate(new Date());
    return mgrAllStockCounts().some(c => c.scope === 'daily' && c.at.slice(0, 10) === today);
}

function stockCountScheduleStatus() {
    const st = posSettings();
    const sched = st.countSchedule || 'weekly';
    const intervalDays = sched === 'monthly' ? 30 : 7;
    const allCounts = mgrAllStockCounts().filter(c => !c.scope || c.scope === 'all');
    const lastAt = allCounts.length > 0 ? allCounts[0].at : stockOpeningAt();
    const lastDate = new Date(lastAt);
    const nextDueDate = addDays(lastDate, intervalDays);
    const now = new Date();
    const diffMs = now.getTime() - nextDueDate.getTime();
    const diffDays = Math.floor(diffMs / (24 * 3600 * 1000));
    const isDue = now >= nextDueDate;
    const isOverdue = diffDays >= 2;
    return {
        schedule: sched,
        intervalDays,
        lastAt,
        nextDueDate: isoDate(nextDueDate),
        isDue,
        isOverdue,
        overdueDays: Math.max(0, diffDays)
    };
}

function stockExceptionStats(range) {
    const moves = mgrStockMoves(range);
    const events = mgrAllEvents().filter(e => inRange(e.at, range));
    const st = posSettings();
    const limitQty = st.adjustLimitQty || 10;
    const limitUSD = st.adjustLimitUSD || 50;

    const mismatches = events.filter(e => e.type === 'stock_mismatch');
    const mismatchByCashier = {};
    mismatches.forEach(e => {
        const c = e.cashierId || 'unknown';
        mismatchByCashier[c] = mismatchByCashier[c] || { cashierId: c, count: 0, totalAmount: 0, items: [] };
        mismatchByCashier[c].count += 1;
        mismatchByCashier[c].totalAmount += (e.amount || 0);
        mismatchByCashier[c].items.push(e);
    });

    const largeAdjustments = moves.filter(m => {
        if (m.type !== 'adjust') return false;
        const p = getProduct(m.sku);
        const price = p ? p.price : 0;
        const absQty = Math.abs(m.qty);
        return absQty > limitQty || (absQty * price) > limitUSD;
    }).map(m => {
        const p = getProduct(m.sku);
        const price = p ? p.price : 0;
        return Object.assign({}, m, {
            valueUSD: Math.abs(m.qty) * price,
            productName: p ? p.name : m.sku
        });
    });

    const countDifferences = moves.filter(m => m.type === 'count' && m.qty !== 0).map(m => {
        const p = getProduct(m.sku);
        const price = p ? p.price : 0;
        return Object.assign({}, m, {
            valueUSD: Math.abs(m.qty) * price,
            productName: p ? p.name : m.sku
        });
    });

    const sched = stockCountScheduleStatus();

    return {
        mismatches: Object.values(mismatchByCashier),
        mismatchList: mismatches,
        largeAdjustments,
        countDifferences,
        sched
    };
}

/* ===== ការលក់តាមជួរ ===== */

/* ថ្ងៃប្រតិបត្តិការនៃការលក់ = ថ្ងៃដែលវេនចាប់ផ្តើម (ការលក់ក្រោយពាក់កណ្តាលអធ្រាត្រក្នុងវេនយប់ ជារបស់ថ្ងៃមុន) */
let SHIFT_DATE_CACHE = null;
function saleBizDate(sale) {
    if (!SHIFT_DATE_CACHE) {
        SHIFT_DATE_CACHE = {};
        mgrAllShifts().forEach(x => { SHIFT_DATE_CACHE[x.id] = x.date; });
    }
    return SHIFT_DATE_CACHE[sale.shiftId] || sale.time.slice(0, 10);
}
window.addEventListener('bms-store-changed', () => {
    MGR_CACHE = null;
    MGR_BRANCH_CACHE = {};
    SHIFT_DATE_CACHE = null;
    MGR_STOCK_CACHE = null;
});

function salesInRange(range, filter) {
    const f = filter || {};
    return mgrAllSales().filter(s => inRange(saleBizDate(s), range)
        && (!f.register || s.register === f.register)
        && (!f.cashierId || s.cashierId === f.cashierId));
}

function aggregateSales(sales) {
    const acc = { tx: 0, gross: 0, net: 0, vat: 0, discount: 0, qty: 0, returns: 0, voids: 0, usdCash: 0, khrCashUSD: 0, khqr: 0, byBank: {} };
    sales.forEach(s => {
        const t = saleTotals(s.items, s.discountPercent);
        if (isVoided(s)) { acc.voids += 1; return; }
        acc.tx += 1;
        acc.gross += t.gross;
        acc.net += t.net;
        acc.vat += t.vat;
        acc.discount += t.discount;
        acc.qty += t.qty;
        acc.returns += returnedAmount(s);
        // ចែកតាមវិធីទូទាត់ ដោយដកប្រាក់អាប់ចេញពីសាច់ប្រាក់
        const paid = paidTotal(s.pay, s.fxRate);
        const scale = paid > 0 ? t.gross / paid : 0;
        acc.usdCash += s.pay.usdCash * scale;
        acc.khrCashUSD += toUSD(s.pay.khrCash, s.fxRate) * scale;
        acc.khqr += s.pay.khqr * scale;
        if (s.pay.khqr > 0.005) {
            const b = acc.byBank[s.pay.bank || ''] || (acc.byBank[s.pay.bank || ''] = { amount: 0, count: 0 });
            b.amount += s.pay.khqr * scale;
            b.count += 1;
        }
    });
    acc.netSales = acc.gross - acc.returns;
    acc.avg = acc.tx ? acc.gross / acc.tx : 0;
    return acc;
}

/* ===== ផ្លាកលេខ និងការជូនដំណឹងរបស់អ្នកគ្រប់គ្រង ===== */

function mgrPendingApprovalCount() {
    return pendingApprovals().length;
}

function mgrAwaitingReviewCount() {
    return mgrAllShifts().filter(s => s.status === 'closed').length;
}

function mgrPendingDropCount() {
    return mgrAllMovements().filter(m => m.type === 'drop' && m.status === 'pending').length;
}

/* ទំនិញដែលត្រូវបញ្ជាទិញ៖ ជិតអស់ ឬអស់ ហើយមិនទាន់មានក្នុងការបញ្ជាទិញដែលកំពុងរង់ចាំ
   សាខាដែលមិនទាន់កត់ត្រាស្តុកសោះ = គ្មាន (ដូច stockStatus) · ផ្លាកលេខ ផ្ទាំងគ្រប់គ្រង និងផ្ទាំង «ត្រូវបញ្ជាទិញ» ប្រើរួមគ្នា */
function mgrReorderProducts(levels) {
    if (!stockTracked()) return [];
    const lv = levels || onHandLevels();
    const onOrder = onOrderBySku();
    return stockItems().filter(p => !onOrder[p.sku] && needsOrder(p, lv));
}

/* ត្រូវបញ្ជាទិញ៖ ជិតអស់ ឬអស់ ឬនឹងលក់អស់មុនទំនិញថ្មីអាចមកដល់ (ថ្ងៃដឹកជញ្ជូនរបស់អ្នកផ្គត់ផ្គង់) */
function runsOutBeforeDelivery(p, levels) {
    const d = daysOfStock(p, levels);
    const sup = supplierOfSku(p.sku);
    return d != null && d < (Number(sup && sup.leadDays) || 1);
}
function needsOrder(p, levels) {
    return stockStatusOf(p, levels[p.sku] || 0) !== 'ok' || runsOutBeforeDelivery(p, levels);
}

/* ===== ទំនិញជិតផុតកំណត់ =====
   ការទទួលស្តុកអាចមានកាលបរិច្ឆេទផុតកំណត់ (expiry)។ ស្តុកដែលនៅមានសន្មតថាមកពីការទទួលចុងក្រោយ
   (លក់ចាស់មុន) ដូច្នេះការទទួលចាស់ដែលស្តុកលក់អស់ហើយ មិនរំខានទៀតទេ។
   → [{ sku, qty, expiry, daysLeft, moveId }] ផុតកំណត់ក្នុង EXPIRY_WARN_DAYS ថ្ងៃ ឬហួសរួច */
const EXPIRY_WARN_DAYS = 60;

function expiringLots(days) {
    const within = days == null ? EXPIRY_WARN_DAYS : days;
    const today = isoDate(new Date());
    const limit = isoDate(new Date(Date.now() + within * 86400000));
    const ins = mgrStockMoves().filter(m => m.type === 'stock_in');
    const levels = onHandLevels();
    const bySku = {};
    ins.forEach(m => (bySku[m.sku] = bySku[m.sku] || []).push(m));
    const out = [];
    const prods = typeof stockItems === 'function' ? stockItems() : PRODUCTS;
    prods.forEach(p => {
        let left = Math.max(0, levels[p.sku] || 0);
        if (!left) return;
        const moves = (bySku[p.sku] || []).slice().sort((a, b) => b.at.localeCompare(a.at));
        moves.forEach(m => {
            const take = Math.min(left, Number(m.qty) || 0);
            left -= take;
            if (take > 0 && m.expiry && m.expiry <= limit) {
                out.push({ sku: p.sku, qty: take, expiry: m.expiry, lotNo: m.lotNo || '', moveId: m.id,
                    daysLeft: Math.round((new Date(m.expiry + 'T12:00') - new Date(today + 'T12:00')) / 86400000) });
            }
        });
        if (left > 0 && p.expiryDate && p.expiryDate <= limit) {
            out.push({ sku: p.sku, qty: left, expiry: p.expiryDate, lotNo: p.lotNo || 'LOT-OPEN', moveId: 'OPEN-' + p.sku,
                daysLeft: Math.round((new Date(p.expiryDate + 'T12:00') - new Date(today + 'T12:00')) / 86400000) });
        }
    });
    return out.sort((a, b) => a.expiry.localeCompare(b.expiry));
}

/* ===== ស្តុក៖ ការងារត្រូវធ្វើ (ទំព័រស្តុក) =====
   ការងារដែលរង់ចាំអ្នកគ្រប់គ្រង មួយបន្ទាត់ក្នុងមួយការងារ ជាមួយប៊ូតុងតែមួយ (root = ផ្លូវទៅ src/)
   → [{ key, icon, tone: 'rose'|'amber'|'slate', title, note, cta, href | action }] */
function stockTodo(root) {
    const out = [];
    const r = root || '../..';
    if (!stockTracked()) return out;
    const today = isoDate(new Date());
    const n = (x, unit) => `${x} ${unit}`;

    const incoming = incomingTransfers();
    if (incoming.length) {
        const t = incoming[0];
        out.push({ key: 'transfer', icon: 'fa-right-to-bracket', tone: 'amber',
            title: incoming.length > 1 ? `ទំនិញផ្ទេរ ${incoming.length} លើកកំពុងមកដល់` : `ទំនិញផ្ទេរពី ${branchName(t.from)} កំពុងមកដល់`,
            note: 'រាប់ទំនិញដែលមកដល់ ហើយបញ្ជាក់ការទទួល', cta: 'ទទួល',
            href: incoming.length > 1 ? `${r}/manager/stock-transfer/transfers.html?tab=in` : `${r}/manager/stock-transfer/view-transfer.html?id=${t.id}` });
    }

    const open = purchaseOrders().filter(poOpen);
    if (open.length) {
        const late = open.filter(poLate).length;
        const dueToday = open.filter(po => po.expectedOn === today).length;
        out.push({ key: 'receive', icon: 'fa-truck-ramp-box', tone: late ? 'rose' : 'slate',
            title: `ការបញ្ជាទិញ ${open.length} កំពុងរង់ចាំដឹក`,
            note: [late ? `យឺត ${late}` : '', dueToday ? `មកដល់ថ្ងៃនេះ ${dueToday}` : '', !late && !dueToday ? 'ពេលទំនិញមកដល់ ចុចទទួល' : ''].filter(Boolean).join(' · '),
            cta: 'ទទួលទំនិញ', action: `openReceiveChooser('${r}')` });
    }

    const reorder = mgrReorderProducts();
    if (reorder.length) {
        const out0 = reorder.filter(p => stockStatus(p.sku) === 'out').length;
        const sups = new Set(reorder.map(p => (supplierOfSku(p.sku) || {}).id || '-')).size;
        out.push({ key: 'order', icon: 'fa-cart-arrow-down', tone: out0 ? 'rose' : 'amber',
            title: `${n(reorder.length, 'មុខ')}ត្រូវបញ្ជាទិញ`,
            note: [out0 ? `អស់ ${out0}` : '', reorder.slice(0, 3).map(p => p.name).join(' · ') + (reorder.length > 3 ? ' …' : ''), sups > 1 ? `${sups} អ្នកផ្គត់ផ្គង់` : ''].filter(Boolean).join(' · '),
            cta: 'បញ្ជាទិញ', href: `${r}/manager/purchase/create-order.html` });
    }

    const exp = expiringLots();
    if (exp.length) {
        const gone = exp.filter(x => x.daysLeft < 0).length;
        out.push({ key: 'expiry', icon: 'fa-calendar-xmark', tone: gone ? 'rose' : 'amber',
            title: gone ? `${n(gone, 'មុខ')}ផុតកំណត់ហើយ` : `${n(exp.length, 'មុខ')}ជិតផុតកំណត់`,
            note: gone ? 'ដកចេញពីធ្នើ ហើយកាត់ចេញពីស្តុក' : 'ដាក់លក់មុនគេ', cta: 'មើល', href: `${r}/manager/stock/stock.html#expiry` });
    }
    const sug = markdownSuggestions();
    if (sug.length) {
        const x = sug[0];
        out.push({ key: 'markdown', icon: 'fa-tag', tone: 'amber',
            title: sug.length > 1 ? `${n(sug.length, 'មុខ')}ជិតផុតកំណត់ គួរបញ្ចុះតម្លៃ` : `${x.qty} ${(getProduct(x.sku) || {}).unit || ''} ${(getProduct(x.sku) || {}).name || ''} ជិតផុតកំណត់`,
            note: `បោះពុម្ពស្លាកបញ្ចុះតម្លៃ ដើម្បីលក់មុនថ្ងៃ ${fmtDate(x.expiry)}`, cta: 'បញ្ចុះតម្លៃ',
            href: sug.length > 1 ? `${r}/manager/discounts/discounts.html?tab=suggest` : createDiscountHref(r, x) });
    }

    const sched = stockCountScheduleStatus();
    const daily = !sched.isDue && !dailyCountDoneToday() ? dailyCountItems() : [];
    if (daily.length) {
        out.push({ key: 'daily', icon: 'fa-clipboard-check', tone: 'slate', title: `រាប់ ${daily.length} មុខថ្ងៃនេះ`,
            note: `${daily.slice(0, 3).map(x => x.p.name).join(' · ')}${daily.length > 3 ? ' ...' : ''} · ប្រហែល 5 នាទី`, cta: 'រាប់',
            href: `${r}/manager/stock-count/create-count.html?daily=1` });
    }
    if (sched.isDue) {
        out.push({ key: 'count', icon: 'fa-clipboard-check', tone: sched.isOverdue ? 'rose' : 'slate',
            title: sched.isOverdue ? `រាប់ស្តុកហួសកំណត់ ${sched.overdueDays} ថ្ងៃ` : 'ដល់ថ្ងៃរាប់ស្តុក',
            note: `រាប់${sched.schedule === 'monthly' ? 'ប្រចាំខែ' : 'ប្រចាំសប្តាហ៍'} · ទំនិញទាំងអស់`, cta: 'រាប់ស្តុក', href: `${r}/manager/stock-count/create-count.html` });
    }
    // បន្ទាន់មុន (ក្រហម → លឿង → ធម្មតា)
    const rank = { rose: 0, amber: 1, slate: 2 };
    return out.sort((a, b) => rank[a.tone] - rank[b.tone]);
}

/* ទំនិញមកដល់៖ សួរថាមកពីការបញ្ជាទិញណា (ឬគ្មានការបញ្ជាទិញ) → ទៅទំព័រទទួលត្រឹមត្រូវ
   ប៊ូតុង «ទទួលទំនិញ» តែមួយ ជំនួសការជ្រើសរវាង «បញ្ជាទិញ» និង «ទទួលស្តុកថ្មី» */
async function openReceiveChooser(root) {
    const r = root || '../..';
    const manual = `${r}/manager/stock/create-stock-in.html`;
    const today = isoDate(new Date());
    const open = purchaseOrders().filter(poOpen).sort((a, b) => a.expectedOn.localeCompare(b.expectedOn));
    if (!open.length) { location.href = manual; return; }
    const when = po => po.expectedOn < today ? `យឺត · ត្រូវមកដល់ ${fmtDate(po.expectedOn)}` : po.expectedOn === today ? 'ត្រូវមកដល់ថ្ងៃនេះ' : `ត្រូវមកដល់ ${fmtDate(po.expectedOn)}`;
    const v = await showOptionDialog({
        title: 'ទំនិញមកពីណា?',
        message: 'ជ្រើសការបញ្ជាទិញ ដើម្បីទទួល និងបិទវា · ដឹកមកដោយមិនបានបញ្ជាទិញ ជ្រើសខាងក្រោមគេ',
        options: open.slice(0, 6).map(po => ({ value: po.id, icon: 'fa-truck-ramp-box',
            label: (supplierById(po.supplierId) || {}).name || 'អ្នកផ្គត់ផ្គង់',
            desc: `${po.lines.length} មុខ · ${when(po)}${po.status === 'partial' ? ' · ទទួលខ្លះហើយ' : ''}` }))
            .concat([{ value: 'manual', icon: 'fa-box-open', label: 'គ្មានការបញ្ជាទិញ', desc: 'ទំនិញមកដល់ដោយមិនបានបញ្ជាទិញក្នុងប្រព័ន្ធ' }])
    });
    if (!v) return;
    location.href = v === 'manual' ? manual : `${r}/manager/purchase/view-order.html?id=${encodeURIComponent(v)}#receive`;
}

function mgrLowStockCount() {
    return mgrReorderProducts().length;
}

/* ===== ការបញ្ចុះតម្លៃទំនិញ (ផ្នែកអ្នកគ្រប់គ្រង) =====
   ទំនិញជិតផុតកំណត់ (មិនទាន់ផុត) ដែលមិនទាន់មានការបញ្ចុះតម្លៃកំពុងប្រើ ឬរង់ចាំ → ស្នើបង្កើតស្លាក */
function markdownSuggestions() {
    const mds = loadMarkdowns();
    const used = usedStickerCodes(mgrAllSales());
    const covered = new Set(mds.filter(m => ['live', 'pending', 'scheduled'].includes(markdownState(m, null, used))).map(m => m.sku));
    const out = [];
    expiringLots().filter(x => x.daysLeft >= 0 && !covered.has(x.sku)).forEach(x => {
        const cur = out.find(o => o.sku === x.sku);
        if (cur) cur.qty += x.qty; else out.push(Object.assign({}, x));
    });
    return out;
}

function createDiscountHref(root, x) {
    return `${root}/manager/discounts/create-discount.html?sku=${encodeURIComponent(x.sku)}&kind=sticker&qty=${x.qty}&to=${x.expiry}`;
}

/* ការបញ្ចុះតម្លៃដាច់តាមសាខា · ម្ចាស់ក្រុមហ៊ុនឃើញគ្រប់សាខាក្នុងវិសាលភាព · អ្នកគ្រប់គ្រងឃើញតែសាខាខ្លួន */
function markdownsInScope() {
    const me = typeof sessionUserId === 'function' ? sessionUserId() : '';
    if (!me || !isOwnerId(me)) return loadMarkdowns().map(md => Object.assign({ branchId: ACTIVE_BRANCH_ID }, md));
    return scopeBranchIds().filter(bid => featureOn('markdown', bid))
        .flatMap(bid => (posReadAt(MARKDOWN_KEY, [], bid) || []).map(md => Object.assign({ branchId: bid }, md)));
}
function pendingMarkdownCount() {
    return markdownsInScope().filter(m => m.status === 'pending').length;
}

/* ស្លាក (ជិតផុតកំណត់ ឬខូច) ដែលរង់ចាំម្ចាស់ក្រុមហ៊ុន = បន្ទាន់ · យឺត = ទំនិញផុតកំណត់ ខាតទាំងអស់ */
function markdownUrgent(md) {
    return !!md && md.status === 'pending' && md.kind === 'sticker';
}
/* ច្បាប់បញ្ចុះតម្លៃរបស់អ្នកគ្រប់គ្រង ជាប្រយោគមួយ (ទំព័របញ្ចុះតម្លៃ · ការកំណត់) */
function markdownRuleText() {
    const lim = managerDiscountLimit();
    return lim > 0 ? `អ្នកគ្រប់គ្រងបញ្ចុះបានដល់ ${lim}% ដោយខ្លួនឯង · លើសនេះ ម្ចាស់ក្រុមហ៊ុនត្រូវអនុម័តមុនបញ្ជរប្រើ`
        : 'គ្រប់ការបញ្ចុះតម្លៃរបស់អ្នកគ្រប់គ្រង ត្រូវម្ចាស់ក្រុមហ៊ុនអនុម័តមុនបញ្ជរប្រើ';
}
function urgentMarkdownCount() {
    return markdownsInScope().filter(markdownUrgent).length;
}

/* ===== ស្លាកបញ្ចុះតម្លៃ (ក្រដាសវិក្កយបត្រ 80mm · កាត់តាមបន្ទាត់ចំណុច) =====
   បាកូដ Code128 ពី JsBarcode (ទំព័រដែលបោះពុម្ពផ្ទុកវា) · នីមួយៗមានលេខរៀងផ្ទាល់ខ្លួន ប្រើបានតែម្តង */
function stickerBarcodeSvg(code) {
    if (typeof JsBarcode !== 'function') return `<div style="font:600 14px monospace;letter-spacing:2px;">${code}</div>`;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    JsBarcode(svg, code, { format: 'CODE128', width: 1.6, height: 38, displayValue: true, fontSize: 12, margin: 0 });
    return svg.outerHTML;
}

function stickerSheetHtml(md, from, to) {
    const p = getProduct(md.sku) || { name: md.sku };
    const list = markdownListPrice(md);
    const out = [];
    for (let i = from || 1; i <= (to || md.qty); i++) {
        out.push(`<div style="padding:3mm 2mm;border-bottom:1px dashed #737373;text-align:center;page-break-inside:avoid;">
            <div style="font-size:11px;color:#545454;">${escapeText(MERCHANT.nameKh)} · ${escapeText(md.reason || 'បញ្ចុះតម្លៃ')}</div>
            <div style="font-size:13px;font-weight:600;margin-top:1mm;">${escapeText(p.name)}</div>
            <div style="margin-top:1mm;"><span style="text-decoration:line-through;color:#737373;font-size:12px;">${fmtUSD(list)}</span>
                <span style="font-size:22px;font-weight:700;margin-left:6px;">${fmtUSD(markdownPrice(md, list))}</span></div>
            <div style="font-size:11px;color:#545454;">ប្រើបានដល់ ${fmtDate(md.to)}</div>
            <div style="margin-top:1.5mm;display:flex;justify-content:center;">${stickerBarcodeSvg(stickerCode(md, i))}</div>
        </div>`);
    }
    return out.join('');
}

function printStickers(md) {
    let frame = document.getElementById('stickerPrintFrame');
    if (frame) frame.remove();
    frame = document.createElement('iframe');
    frame.id = 'stickerPrintFrame';
    Object.assign(frame.style, { position: 'fixed', left: '-9999px', top: '0', width: '80mm', height: '200mm', border: '0', opacity: '0.01', pointerEvents: 'none' });
    document.body.appendChild(frame);
    const doc = frame.contentWindow.document;
    doc.open();
    doc.write(`<!DOCTYPE html><html lang="km"><head><meta charset="UTF-8"><title>ស្លាកបញ្ចុះតម្លៃ ${md.code}</title>
        <link href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:wght@400;600;700&display=swap" rel="stylesheet">
        <style>html, body { margin: 0; width: 80mm; font-family: 'Kantumruy Pro', sans-serif; color: #171717; background: #fff; }
        .sheet { width: 72mm; margin: 0 auto; } svg { max-width: 68mm; height: auto; }</style></head>
        <body><div class="sheet">${stickerSheetHtml(md)}</div></body></html>`);
    doc.close();
    const go = () => { fitSlipPage(doc, '.sheet'); try { frame.contentWindow.focus(); frame.contentWindow.print(); } catch (e) { window.print(); } };
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => setTimeout(go, 150)); else setTimeout(go, 400);
    patchById(MARKDOWN_KEY, md.id, { printedAt: isoLocal(new Date()) });
}

const MD_TONE_CLS = { slate: 'bg-slate-50 text-slate-700 border-slate-200', amber: 'bg-amber-50 text-amber-700 border-amber-200', rose: 'bg-rose-50 text-rose-700 border-rose-200' };

function markdownChip(state) {
    const m = MARKDOWN_STATE[state] || MARKDOWN_STATE.ended;
    return statusChip({ label: m.label, cls: MD_TONE_CLS[m.tone] });
}

/* ការបញ្ចុះតម្លៃ + ស្ថានភាព + លទ្ធផល (ថ្មីមុន) */
function markdownRows() {
    const sales = mgrAllSales();
    const used = usedStickerCodes(sales);
    return loadMarkdowns().map(md => ({ md, state: markdownState(md, null, used), stats: markdownStats(md, sales),
        stickers: md.kind === 'sticker' ? stickersUsed(md, used) : 0 }))
        .sort((a, b) => (b.md.at || '').localeCompare(a.md.at || ''));
}

function markdownPeriod(md) {
    return md.from === md.to ? fmtDate(md.from) : `${fmtDate(md.from)} – ${fmtDate(md.to)}`;
}

/* ផ្លាកលេខអ្នកគ្រប់គ្រង = ទំនិញជិតផុតកំណត់ដែលគួរបញ្ចុះតម្លៃ · ម្ចាស់ក្រុមហ៊ុន = ការបញ្ចុះរង់ចាំអនុម័ត */
function mgrMarkdownBadge() {
    return markdownSuggestions().length;
}

/* ផ្លាកលេខរបស់អ្នកគិតលុយមិនប្រើនៅទីនេះ */
function totalPending() {
    return 0;
}

/* ការផ្ទេរស្តុកដែលរង់ចាំសាខានេះទទួល (ផ្លាកលេខ · ការជូនដំណឹង) */
function mgrIncomingTransferCount() {
    return typeof incomingTransfers === 'function' ? incomingTransfers().length + transferVariancesToConfirm().length : 0;
}

function portalNotifications() {
    const root = document.body.dataset.roleRoot || '../..';
    const list = [];
    purchaseOrders().filter(poLate).slice(0, 3).forEach(po => list.push({
        icon: 'mdi:truck-alert-outline', tone: 'warning',
        title: `${(supplierById(po.supplierId) || {}).name || ''} ដឹកយឺត`,
        note: `ត្រូវមកដល់ ${fmtDate(po.expectedOn)} · ${po.lines.length} មុខ · ទូរស័ព្ទសួរ ឬបិទការបញ្ជាទិញ`,
        href: `${root}/manager/purchase/view-order.html?id=${po.id}`
    }));
    incomingTransfers().forEach(t => list.push({
        icon: 'mdi:truck-delivery-outline', tone: 'warning',
        title: `ស្តុកពី ${branchName(t.from)} រង់ចាំទទួល`,
        note: `${t.lines.length} មុខ · ${t.lines.reduce((n, l) => n + l.qty, 0)} ឯកតា · រាប់ហើយបញ្ជាក់ការទទួល`,
        time: fmtTime(t.sentAt), href: `${root}/manager/stock-transfer/view-transfer.html?id=${t.id}`
    }));
    pendingApprovals().slice(0, 4).forEach(a => list.push({
        icon: 'mdi:shield-alert-outline', tone: 'warning',
        title: `${APPROVAL_TYPE[a.type].label} · ${fmtUSD(a.amount)}`,
        note: `${personName(a.cashierId)} · ${a.register} · ${escapeText(a.reason)}`,
        time: `${fmtDuration(new Date() - new Date(a.raisedAt))}មុន`,
        href: `${root}/manager/approvals/view-request.html?id=${a.id}`
    }));
    mgrAllMovements().filter(m => m.type === 'drop' && m.status === 'pending').slice(0, 2).forEach(m => list.push({
        icon: 'mdi:safe', tone: 'warning', title: `ប្រាក់ផ្ទេរចូលទូដែករង់ចាំទទួល · ${m.register}`,
        note: `${fmtUSD(m.usd)} · ${fmtKHR(m.khr)} ពី ${personName(m.createdBy)}`, time: fmtTime(m.createdAt),
        href: `${root}/manager/cash/cash.html`
    }));
    mgrAllShifts().filter(s => s.status === 'closed').slice(0, 3).forEach(s => {
        const v = shiftVariance(s);
        list.push({
            icon: v && v.level === 'large' ? 'mdi:alert-octagon-outline' : 'mdi:clipboard-check-outline',
            tone: v && v.level === 'large' ? 'danger' : 'info',
            title: `វេន ${s.register} ${s.templateName} រង់ចាំត្រួតពិនិត្យ`,
            note: `${personName(s.cashierId)} · ${fmtDate(s.openedAt)}${v ? ` · ${DIRECTION_LABEL[v.direction]} ${fmtUSD(v.abs)}` : ''}`,
            href: `${root}/manager/shifts/view-shift.html?id=${s.id}`
        });
    });
    mgrAllShifts().filter(s => s.status === 'open' && new Date() > shiftEndDate(s)).forEach(s => list.push({
        icon: 'mdi:clock-alert-outline', tone: 'warning', title: `${s.register} ហួសម៉ោងវេន ${fmtDuration(new Date() - shiftEndDate(s))}`,
        note: `${personName(s.cashierId)} · ${s.templateName} ត្រូវបិទម៉ោង ${s.end}`,
        href: `${root}/manager/shifts/view-shift.html?id=${s.id}`
    }));

    const mdPending = pendingMarkdownCount();
    if (mdPending && document.body.id === 'adminPortal') list.push({
        icon: 'mdi:tag-outline', tone: urgentMarkdownCount() ? 'danger' : 'warning', title: `ការបញ្ចុះតម្លៃ ${mdPending} រង់ចាំអនុម័ត${urgentMarkdownCount() ? ` · ${urgentMarkdownCount()} បន្ទាន់` : ''}`,
        note: urgentMarkdownCount() ? 'មានស្លាកទំនិញជិតផុតកំណត់ · អនុម័តឆាប់ មុនទំនិញផុតកំណត់' : 'អ្នកគ្រប់គ្រងស្នើបញ្ចុះតម្លៃ · មើល ហើយអនុម័ត ឬបដិសេធ',
        href: `${root}/admin/discounts/discounts.html?tab=pending`
    });

    const expiring = expiringLots();
    if (expiring.length) {
        const gone = expiring.filter(x => x.daysLeft < 0).length;
        list.push({
            icon: 'mdi:calendar-alert',
            tone: gone ? 'danger' : 'warning',
            title: gone ? `ទំនិញ ${gone} មុខផុតកំណត់ហើយ` : `ទំនិញ ${expiring.length} មុខជិតផុតកំណត់`,
            note: 'ដកចេញពីធ្នើ ឬលក់មុនគេ',
            href: `${root}/manager/stock/stock.html#expiry`
        });
    }

    const lowCount = mgrLowStockCount();
    if (lowCount > 0) {
        list.push({
            icon: 'mdi:package-variant-remove',
            tone: 'warning',
            title: `ទំនិញ ${lowCount} មុខជិតអស់ មិនទាន់បញ្ជាទិញ`,
            note: 'បើកបញ្ជីត្រូវបញ្ជាទិញ',
            href: `${root}/manager/stock/stock.html?tab=reorder`
        });
    }

    const sched = stockCountScheduleStatus();
    if (sched.isDue) {
        list.push({
            icon: 'mdi:clipboard-alert-outline',
            tone: sched.isOverdue ? 'danger' : 'warning',
            title: sched.isOverdue ? `ការរាប់ស្តុកហួសកំណត់ ${sched.overdueDays} ថ្ងៃ` : 'ដល់កាលបរិច្ឆេទរាប់ស្តុក',
            note: `កាលវិភាគ${sched.schedule === 'monthly' ? 'ប្រចាំខែ' : 'ប្រចាំសប្តាហ៍'}`,
            time: fmtDate(sched.nextDueDate),
            href: `${root}/manager/stock-count/stock-count.html`
        });
    }

    return list;
}

/* ===== សមាសធាតុ UI រួមសម្រាប់ទំព័រអ្នកគ្រប់គ្រង ===== */

function statusChip(meta) {
    return `<span class="sm-badge inline-flex items-center px-2.5 py-0.5 rounded-full border whitespace-nowrap ${meta.cls}">${meta.label}</span>`;
}

function personChip(id) {
    const p = personById(id);
    if (!p) return '<span class="text-slate-400">—</span>';
    return `<span class="inline-flex items-center gap-2 min-w-0">${avatarHtml(id, 'w-7 h-7')}<span class="truncate">${p.name}</span></span>`;
}

/* tone លើតួលេខ៖ យកតែពណ៌ព្រមាន (លឿង · ក្រហម) ពេលត្រូវការការយកចិត្តទុកដាក់ប៉ុណ្ណោះ
   ពណ៌បៃតង ឬខៀវលើតួលេខធម្មតាត្រូវបានមិនអើពើ ដូច្នេះផ្ទាំងស្ងប់ ហើយការព្រមានលេចធ្លោ */
function kpiCard(label, value, sub, tone, href) {
    if (!/rose|red|amber/.test(tone || '')) tone = '';
    // href៖ កាតក្លាយជាតំណទៅបញ្ជី ឬរបាយការណ៍នៅពីក្រោយតួលេខ
    const tag = href ? `a href="${href}"` : 'div';
    return `<${tag} class="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm min-w-0 ${href ? 'block group hover:border-slate-300 transition' : ''}">
        <span class="sm-kpi-label text-slate-500 flex items-center justify-between gap-2">${label}${href ? '<i class="kpi-go fas fa-arrow-right text-[10px] text-slate-300 group-hover:text-slate-600 transition"></i>' : ''}</span>
        <h3 class="sm-kpi-value ${tone || 'text-slate-800'} mt-1 sm-figure">${value}</h3>
        <p class="sm-kpi-sub text-slate-500 mt-1">${sub || ''}</p>
    </${href ? 'a' : 'div'}>`;
}

function emptyState(icon, title, note, action) {
    return `<div class="py-14 px-6 text-center">
        <div class="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3"><i class="fas ${icon} text-2xl"></i></div>
        <h3 class="sm-card-title text-slate-700">${title}</h3>
        <p class="sm-card-sub text-slate-500 mt-1">${note || ''}</p>
        ${action || ''}
    </div>`;
}

function mgrToday() {
    return { start: new Date(businessDate() + 'T12:00'), end: new Date(businessDate() + 'T12:00') };
}

ensureManagerSeed();

/* ===== ការអនុម័ត ឬបដិសេធពីទំព័រអ្នកគ្រប់គ្រង (ឯកសាររចនាលេខ 02 ផ្នែក 3 ខ) =====
   ពិនិត្យច្បាប់ M-RULE 3 (មិនអនុម័តការលក់របស់ខ្លួនឯង) មុនសួរលេខសម្ងាត់ */

async function mgrDecide(reqId, approve) {
    const req = liveApprovals().find(a => a.id === reqId);
    if (!req || req.status !== 'pending') {
        showToast('បានសម្រេចរួចហើយ', 'warning');
        return null;
    }
    if ([req.cashierId, req.requestedBy].includes(ME_MANAGER)) {
        showToast('លោកអ្នកមិនអាចសម្រេចលើសំណើរបស់ខ្លួនឯងបានទេ · សូមឱ្យអ្នកគ្រប់គ្រងម្នាក់ទៀត ឬម្ចាស់ក្រុមហ៊ុនសម្រេច', 'error');
        return null;
    }
    // ដែនកំណត់អ្នកអនុម័ត (ប្រគល់ប្រាក់ · កែស្តុក) · ការបដិសេធមិនត្រូវការដែន · ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេពិនិត្យ
    const why = approve ? approverMayDecide(ME_MANAGER, req) : '';
    if (why) {
        showToast(why, 'error');
        return null;
    }
    let note = '';
    if (!approve) {
        note = await showReasonPrompt({
            title: `បដិសេធ${APPROVAL_TYPE[req.type].label}`,
            message: `${approvalRef(req)} · ${fmtUSD(req.amount)} · មូលហេតុនឹងបង្ហាញទៅអ្នកស្នើ`,
            placeholder: 'ឧទាហរណ៍៖ អតិថិជនបានយកទំនិញទៅហើយ · ត្រូវមានវិក្កយបត្រដើម...',
            confirmText: 'បន្ត',
            danger: true
        });
        if (!note) return null;
    }
    let extra = null;
    if (approve && req.type === 'return') {
        const restock = await askReturnOutcome(req.lines);
        if (restock == null) return null;
        extra = { restock };
    }
    const ok = await showPinConfirm({
        title: approve ? `អនុម័ត${APPROVAL_TYPE[req.type].label}` : `បដិសេធ${APPROVAL_TYPE[req.type].label}`,
        message: `${approvalRef(req)} · ${fmtUSD(req.amount)} · ${personName(req.cashierId)}<br>ការសម្រេចនេះមិនអាចត្រឡប់វិញបានទេ`,
        userId: ME_MANAGER,
        confirmText: approve ? 'អនុម័ត' : 'បដិសេធ',
        danger: !approve
    });
    if (!ok) return null;
    const rec = decideApproval(reqId, approve, ME_MANAGER, note, extra);
    if (!rec) { showToast('មិនអាចសម្រេចបាន · សំណើប្តូរ ឬលើសដែនកំណត់', 'error'); return null; }
    showToast(`${approve ? 'បានអនុម័ត' : 'បានបដិសេធ'}${APPROVAL_TYPE[req.type].label} ${approvalRef(req)}`, approve ? 'success' : 'info');
    return rec;
}

/* ===== ក្បួនវាយតម្លៃ និងចាត់ចំណាត់ថ្នាក់បុគ្គលិកសម្រាប់វេន (ផែនការកែលម្អ S4, S17, S22) ===== */

function weeklyHoursFor(refDate) {
    const d = new Date(refDate);
    const day = d.getDay();
    const start = new Date(d);
    start.setDate(start.getDate() - day);
    start.setHours(12, 0, 0, 0);
    const h = {};
    const staff = CASHIERS.concat(MANAGERS);
    staff.forEach(p => { h[p.id] = 0; });
    for (let i = 0; i < 7; i++) {
        const curDate = isoDate(addDays(start, i));
        shiftTemplates().forEach(t => {
            rosterFor(curDate, t.code).forEach(a => {
                if (h[a.cashierId] != null) {
                    if (a.until && a.from) {
                        let span = minutesOf(a.until) - minutesOf(a.from);
                        if (span <= 0) span += 1440;
                        h[a.cashierId] += span / 60;
                    } else if (a.until) {
                        let span = minutesOf(a.until) - minutesOf(t.start);
                        if (span <= 0) span += 1440;
                        h[a.cashierId] += span / 60;
                    } else {
                        h[a.cashierId] += templateHours(t);
                    }
                }
            });
        });
    }
    return h;
}

function rosterCheck(personId, dateStr, code) {
    const t = shiftTemplates().find(x => x.code === code);
    const tHours = t ? templateHours(t) : 8;
    const dow = new Date(dateStr + 'T12:00').getDay();
    const def = (posSettings().staffDefaults || {})[personId] || {};
    const isDayOff = Number(def.dayOff) === dow;
    const isManager = isManagerId(personId);
    const weekHrsMap = weeklyHoursFor(dateStr);
    const weekHrs = Math.round((weekHrsMap[personId] || 0) * 10) / 10;
    const newWeekHrs = Math.round((weekHrs + tHours) * 10) / 10;
    const over48 = newWeekHrs > 48;

    // ម៉ោងថ្ងៃនេះ = ម៉ោងបានធ្វើ + ម៉ោងដែលនៅសល់នៃថតប្រាក់កំពុងបើក (ប៉ាន់ដល់ម៉ោងបិទវេន មិនមែនត្រឹមឥឡូវ)
    const openDrawerNow = posRead(POS_KEYS.shifts, []).find(s => s.status === 'open' && s.cashierId === personId && s.date === dateStr && s.templateCode !== code);
    const openRemain = openDrawerNow ? Math.max(0, (shiftEndDate(openDrawerNow) - new Date()) / 3600000) : 0;
    const workedHrs = Math.round((hoursWorkedToday(personId, dateStr) + openRemain) * 10) / 10;
    const todayTotal = Math.round((workedHrs + tHours) * 10) / 10;
    const over12 = todayTotal > 12;
    const remainHours = Math.max(0, 12 - workedHrs);
    const capM = t ? Math.floor((minutesOf(t.start) + remainHours * 60) / 10) * 10 : 0;
    const capTime = `${pad2(Math.floor((capM % 1440) / 60))}:${pad2(capM % 60)}`;
    const partialAllowed = over12 && remainHours >= 2;
    // វេនខ្លី៖ ម៉ោងក្នុងសប្តាហ៍គិតតែម៉ោងដែលធ្វើពិត
    const weekAfter = partialAllowed ? Math.round((weekHrs + ((capM - minutesOf(t.start) + 1440) % 1440) / 60) * 10) / 10 : newWeekHrs;

    // វេនផ្សេងដែលចាប់ផ្តើមរួច (ឬកំពុងបើក) នៅដដែល = វេនទ្វេ · មានតែវេនមិនទាន់ចាប់ផ្តើមទេ ដែលត្រូវផ្លាស់ចេញ
    const started = x => dateAt(dateStr, x.start) <= new Date();
    const otherTpls = shiftTemplates().filter(x => x.code !== code && !started(x) && rosterFor(dateStr, x.code).some(a => a.cashierId === personId));

    // សម្រាកយ៉ាងហោច 11 ម៉ោងរវាងវេន (D-S3) · វេនយប់ម្សិលមិញ → វេនព្រឹកថ្ងៃនេះ = ធ្វើការជាប់គ្នា
    let backToBack = false;
    if (t) {
        const prevDate = isoDate(addDays(new Date(dateStr + 'T12:00'), -1));
        shiftTemplates().filter(x => minutesOf(x.end) <= minutesOf(x.start)).forEach(n => {
            if (!rosterFor(prevDate, n.code).some(a => a.cashierId === personId)) return;
            let rest = minutesOf(t.start) - minutesOf(n.end);
            if (rest < 0) rest += 1440;
            if (rest < 11 * 60) backToBack = true;
        });
    }

    const blocked = (over12 && !partialAllowed) || backToBack;

    let reason = '';
    if (backToBack) reason = 'ទើបចេញពីវេនយប់ · សម្រាកមិនគ្រប់ 11 ម៉ោង';
    else if (over12 && !partialAllowed) reason = `${todayTotal} ម៉ោងថ្ងៃនេះ · លើស 12 ម៉ោង`;
    else if (partialAllowed) reason = `ធ្វើការ ${workedHrs} ម៉ោងរួច · ធ្វើបានត្រឹម ${capTime}`;
    else if (openDrawerNow) reason = `កំពុងធ្វើការ${openDrawerNow.templateName} លើ ${openDrawerNow.register}`;
    else if (over48) reason = `${newWeekHrs} ម៉ោងក្នុងសប្តាហ៍ · លើស 48`;

    return {
        ok: !blocked,
        blocked,
        reason,
        over48,
        over12,
        partialAllowed,
        capTime,
        remainHours: Math.round(remainHours * 10) / 10,
        hoursBefore: weekHrs,
        hoursAfter: weekAfter,
        workedToday: workedHrs,
        todayTotal,
        isDayOff,
        isManager,
        leavesGap: otherTpls.map(x => x.name).join(' · '),
        otherTpls,
        openDrawerNow,
        backToBack
    };
}

function rankCandidates(dateStr, code) {
    const t = shiftTemplates().find(x => x.code === code);
    const currentRoster = rosterFor(dateStr, code);
    const staff = CASHIERS.concat(MANAGERS).filter(p => !currentRoster.some(a => a.cashierId === p.id));

    const ranked = staff.map(p => {
        const check = rosterCheck(p.id, dateStr, code);
        let rank = 1;
        let chip = 'ទំនេរ';
        let tone = 'emerald';

        if (check.blocked) {
            rank = 99;
            chip = check.backToBack ? 'ធ្វើការជាប់គ្នា' : 'លើស 12 ម៉ោង';
            tone = 'rose';
        } else if (check.partialAllowed) {
            rank = 6;
            chip = `ជំនួសត្រឹម ${t ? t.start : '14:00'}–${check.capTime}`;
            tone = 'amber';
        } else if (check.leavesGap) {
            rank = 5;
            chip = `ផ្លាស់ពី${check.leavesGap} · បង្កើតចន្លោះ`;
            tone = 'amber';
        } else if (check.over48) {
            rank = check.isDayOff ? 4 : 3;
            chip = 'លើស 48 ម៉ោង';
            tone = 'amber';
        } else if (check.isDayOff) {
            rank = 3;
            chip = 'ថ្ងៃឈប់ · ម៉ោងបន្ថែម';
            tone = 'amber';
        } else if (check.isManager) {
            rank = 2;
            chip = 'អ្នកគ្រប់គ្រង';
            tone = 'slate';
        } else {
            rank = 1;
            chip = 'ទំនេរ';
            tone = 'emerald';
        }

        return Object.assign({
            id: p.id,
            name: p.name,
            rank,
            chip,
            tone
        }, check);
    });

    return ranked.sort((a, b) => {
        if (a.blocked !== b.blocked) return a.blocked ? 1 : -1;
        if (a.rank !== b.rank) return a.rank - b.rank;
        return a.hoursBefore - b.hoursBefore;
    });
}

function weekGaps(weekStart) {
    const gaps = [];
    const ds = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
    ds.forEach(d => {
        const dateStr = isoDate(d);
        shiftTemplates().forEach(t => {
            const list = rosterFor(dateStr, t.code);
            if (!list.length) {
                const candidates = rankCandidates(dateStr, t.code);
                const best = candidates.find(c => !c.blocked);
                gaps.push({
                    date: dateStr,
                    dow: d.getDay(),
                    template: t,
                    suggested: best || null
                });
            }
        });
    });
    return gaps;
}


/* ===== របាយការណ៍តាមក្រុមហ៊ុន · អាជីវកម្ម · សាខា (ដំណាក់កាលទី 2) =====
   សាខានីមួយៗគណនាលទ្ធផលរបស់ខ្លួន (branchSummaryHere) · សាខាផ្សេងតាម iframe លាក់ admin/branches/branch-summary.html
   រួចបូកតាមអាជីវកម្ម និងក្រុមហ៊ុន · ថ្លៃដើម/ចំណេញមានតែពេលមាន cost.view
   ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេបូកសរុប (GROUP BY company, business, branch) ហើយត្រងសាខាតាមវិសាលភាពតួនាទី */
function branchSummaryHere(range) {
    const today = businessDate();
    const todayDate = new Date(today + 'T12:00');
    const yestStr = isoDate(addDays(todayDate, -1));
    const weekStart = isoDate(addDays(todayDate, -6));
    const hasTill = typeof featureOn === 'function' ? featureOn('till') : true;
    const btype = typeof branchTypeOf === 'function' ? branchTypeOf() : 'mart';
    const allSalesRaw = hasTill ? mgrAllSales() : [];
    const sales = allSalesRaw.filter(s => s.time && !isVoided(s));
    const allShifts = hasTill ? mgrAllShifts() : [];
    const withCost = typeof costAt === 'function' && (typeof can !== 'function' || can('cost.view'));

    const aggSales = list => {
        let gross = 0, net = 0, cost = 0;
        list.forEach(s => {
            const keep = 1 - (Number(s.discountPercent) || 0) / 100;
            (s.items || []).forEach(l => {
                const qn = l.qty - returnedQty(s, l);
                if (qn <= 0) return;
                const g = linePrice(l) * qn * keep;
                gross += g;
                net += g / 1.1;
                if (withCost) cost += costAt(l.sku, s.time) * qn;
            });
        });
        const tx = list.length;
        const profit = withCost ? net - cost : 0;
        const margin = withCost && net > 0 ? profit / net * 100 : 0;
        return { gross, net, cost, profit, margin, tx, avg: tx ? gross / tx : 0 };
    };

    const todays = sales.filter(s => s.time.startsWith(today));
    const yests = sales.filter(s => s.time.startsWith(yestStr));
    const weeks = sales.filter(s => s.time.slice(0, 10) >= weekStart && s.time.slice(0, 10) <= today);
    const inR = range ? sales.filter(s => inRange(s.time, range)) : [];

    const todayAgg = aggSales(todays);
    const yestAgg = aggSales(yests);
    const weekAgg = aggSales(weeks);
    const rangeAgg = aggSales(inR);

    // លុបចោល & លម្អៀងសាច់ប្រាក់តាមថ្ងៃ / សប្តាហ៍
    const voidsOn = d => allSalesRaw.filter(s => s.time && s.time.startsWith(d) && isVoided(s)).length;
    const voidsWeek = allSalesRaw.filter(s => s.time && s.time.slice(0, 10) >= weekStart && s.time.slice(0, 10) <= today && isVoided(s)).length;
    const shiftVarFor = fn => {
        let variance = 0, counted = 0;
        allShifts.filter(fn).forEach(sh => {
            const v = shiftVariance(sh);
            if (v) { variance += v.diff; counted += 1; }
        });
        return { variance, counted };
    };
    const tv = shiftVarFor(sh => sh.openedAt && sh.openedAt.startsWith(today));
    const wv = shiftVarFor(sh => sh.openedAt && sh.openedAt.slice(0, 10) >= weekStart && sh.openedAt.slice(0, 10) <= today);
    todayAgg.voids = voidsOn(today);
    todayAgg.variance = tv.variance;
    todayAgg.counted = tv.counted;
    yestAgg.voids = voidsOn(yestStr);
    weekAgg.voids = voidsWeek;
    weekAgg.variance = wv.variance;
    weekAgg.counted = wv.counted;

    // 14 ថ្ងៃចុងក្រោយសម្រាប់ក្រាហ្វរួម
    const days14 = [];
    for (let i = 13; i >= 0; i--) {
        const dStr = isoDate(addDays(todayDate, -i));
        const ds = aggSales(sales.filter(s => s.time.startsWith(dStr)));
        const dv = shiftVarFor(sh => sh.openedAt && sh.openedAt.startsWith(dStr));
        days14.push({ date: dStr, gross: ds.gross, net: ds.net, cost: ds.cost, profit: ds.profit, tx: ds.tx, voids: voidsOn(dStr), variance: dv.variance });
    }

    // ស្តុក + ទំនិញជិតអស់
    const lv = onHandLevels();
    const bySku = {};
    let stockValue = 0, stockRetail = 0, units = 0, productCount = 0, lowCount = 0, outCount = 0;
    const lowItems = [];
    stockItems().forEach(p => {
        const qty = Math.max(0, lv[p.sku] || 0);
        const c = withCost ? costOf(p.sku) : (p.price || 0);
        if (qty > 0) {
            bySku[p.sku] = { qty, value: qty * (withCost ? costOf(p.sku) : 0), retail: qty * (p.price || 0) };
            stockValue += qty * (withCost ? costOf(p.sku) : 0);
            stockRetail += qty * (p.price || 0);
            units += qty;
            productCount += 1;
        }
        const min = Number(p.minStock) || 0;
        if (min > 0 && qty <= min) {
            lowCount += 1;
            if (qty <= 0) outCount += 1;
            lowItems.push({ sku: p.sku, name: p.name, qty, min, unit: p.unit || '' });
        }
    });
    lowItems.sort((a, b) => (a.qty - a.min) - (b.qty - b.min));

    // ខាតបង់ / ម្ហូបខូច / ខ្វះស្តុក 7 ថ្ងៃចុងក្រោយ
    const weekRange = { start: addDays(todayDate, -6), end: todayDate };
    const shrink = withCost && range && typeof shrinkageStats === 'function' ? shrinkageStats(range) : null;
    const shrinkWeek = withCost && typeof shrinkageStats === 'function' ? shrinkageStats(weekRange) : null;
    let wasteValue = 0;
    if (typeof opsWasteMoves === 'function') {
        const wMoves = opsWasteMoves(weekStart);
        wMoves.forEach(m => {
            const q = Math.abs(Number(m.qty) || 0);
            const unitVal = withCost ? costOf(m.sku) : ((getProduct(m.sku) || {}).price || 0);
            wasteValue += q * unitVal;
        });
    }
    const shrinkValWeek = shrinkWeek ? Math.max(0, shrinkWeek.totalValue || 0) : 0;
    const shortageValWeek = Math.max(shrinkValWeek, wasteValue);
    weekAgg.wasteValue = wasteValue;
    weekAgg.shrinkValue = shrinkValWeek;
    weekAgg.shortageValue = shortageValWeek;

    // ឃ្លាំង និងការផ្ទេរ
    const allReqs = typeof stockRequests === 'function' ? stockRequests() : [];
    const allTr = typeof shopTransfers === 'function' ? shopTransfers() : [];
    const inTransitHere = allTr.filter(t => (t.status === 'sent' || t.status === 'in_transit') && (t.from === ACTIVE_BRANCH_ID || t.to === ACTIVE_BRANCH_ID));
    const openPOs = typeof purchaseOrders === 'function' ? purchaseOrders().filter(po => !['received', 'closed', 'cancelled'].includes(po.status)) : [];
    const latePOs = openPOs.filter(po => po.expectedOn && po.expectedOn < today);
    const warehouse = {
        pendingRequests: btype === 'warehouse' ? allReqs.filter(r => r.status === 'requested').length : allReqs.filter(r => r.from === ACTIVE_BRANCH_ID && r.status === 'requested').length,
        pickingRequests: btype === 'warehouse' ? allReqs.filter(r => r.status === 'approved' || r.status === 'picking').length : 0,
        inTransitCount: inTransitHere.length,
        inTransitUnits: inTransitHere.reduce((n, t) => n + (t.lines || []).reduce((s, l) => s + (l.sent || l.qty || 0), 0), 0),
        openPOs: openPOs.length,
        latePOs: latePOs.length
    };

    // ទំនិញរកប្រាក់ចំណេញច្រើន (7 ថ្ងៃ) និងលទ្ធផលបុគ្គលិក (7 ថ្ងៃ)
    const prodMap = {};
    weeks.forEach(s => {
        const keep = 1 - (Number(s.discountPercent) || 0) / 100;
        (s.items || []).forEach(l => {
            const qn = l.qty - returnedQty(s, l);
            if (qn <= 0) return;
            const g = linePrice(l) * qn * keep;
            const n = g / 1.1;
            const c = withCost ? costAt(l.sku, s.time) * qn : 0;
            const cur = prodMap[l.sku] = prodMap[l.sku] || { sku: l.sku, name: (getProduct(l.sku) || {}).name || l.sku, qty: 0, gross: 0, net: 0, cost: 0, profit: 0 };
            cur.qty += qn; cur.gross += g; cur.net += n; cur.cost += c; cur.profit += withCost ? (n - c) : g;
        });
    });
    const topProducts = Object.values(prodMap).map(p => Object.assign(p, { margin: withCost && p.net > 0 ? p.profit / p.net * 100 : 0 }))
        .sort((a, b) => b.profit - a.profit).slice(0, 6);

    const staffMap = {};
    allShifts.filter(sh => sh.openedAt && sh.openedAt.slice(0, 10) >= weekStart && sh.openedAt.slice(0, 10) <= today).forEach(sh => {
        const cid = sh.cashierId;
        if (!cid) return;
        const cur = staffMap[cid] = staffMap[cid] || { id: cid, name: personName(cid), shifts: 0, sales: 0, tx: 0, voids: 0, variance: 0 };
        cur.shifts += 1;
        const v = shiftVariance(sh);
        if (v) cur.variance += v.diff;
        salesOfAnyShift(sh.id).forEach(s => {
            if (isVoided(s)) { cur.voids += 1; return; }
            cur.tx += 1;
            cur.sales += saleTotals(s.items, s.discountPercent).gross;
        });
    });
    const staffWeek = Object.values(staffMap).sort((a, b) => b.sales - a.sales);

    // ការប្រើ 14 ថ្ងៃចុងក្រោយ (លក់ ឬផ្ញើចេញ) → ថ្ងៃស្តុកនៅសល់ · ចេញចុងក្រោយ → ស្តុកយឺតនៅឃ្លាំង
    const since = isoLocal(addDays(new Date(), -14));
    const used14 = {}, lastOut = {};
    liveStockMoves().forEach(m => {
        if (m.qty >= 0 || !['sale', 'invoice', 'transfer_out', 'kitchen'].includes(m.type)) return;
        if (m.at >= since) used14[m.sku] = (used14[m.sku] || 0) - m.qty;
        if (!lastOut[m.sku] || m.at > lastOut[m.sku]) lastOut[m.sku] = m.at;
    });
    return {
        branchId: ACTIVE_BRANCH_ID, businessId: ACTIVE_BUSINESS_ID,
        hasTill, type: btype,
        count: todayAgg.tx, total: todayAgg.gross,
        open: allShifts.filter(s => s.status === 'open').length,
        today: todayAgg, yesterday: yestAgg, week: weekAgg, days14,
        range: { gross: rangeAgg.gross, net: rangeAgg.net, cost: rangeAgg.cost, count: rangeAgg.tx, withCost },
        stock: { value: stockValue, retail: stockRetail, units, productCount, lowCount, outCount, lowItems: lowItems.slice(0, 8), bySku },
        warehouse, topProducts, staffWeek,
        alerts: typeof branchAttentionCount === 'function' ? branchAttentionCount(ACTIVE_BRANCH_ID) : 0,
        used14, lastOut,
        shrink: shrink ? { value: shrink.totalValue, net: shrink.netValue } : null,
        low: shopSuppliers().filter(x => x.active !== false).flatMap(sup => lowStockForSupplier(sup).map(p => ({ sku: p.sku, supplierId: sup.id, qty: lv[p.sku] || 0, min: p.minStock, reorder: roundUpToPack(p, p.reorderQty) })))
    };
}

/* សាខាដែលអ្នកប្រើនេះមើលបាន (ម្ចាស់៖ ទាំងអស់ · អ្នកគ្រប់គ្រងតំបន់៖ សាខាដែលបានចាត់) */
function reportBranches() {
    const me = personById(sessionUserId());
    const mine = me ? branchesOf(me) : [ACTIVE_BRANCH_ID];
    return shopBranches().filter(b => mine.includes(b.id));
}
let SCOPE_DATA = {};
let SCOPE_KEY = '';
const SCOPE_RENDERERS = {};
function loadScopeSummaries(range, id, onUpdate, branchList) {
    SCOPE_RENDERERS[id] = onUpdate;
    const key = range && range.start ? `${toIsoDateStr(range.start)}|${toIsoDateStr(range.end || range.start)}` : 'none';
    if (key === SCOPE_KEY) return;
    SCOPE_KEY = key;
    SCOPE_DATA = {};
    SCOPE_DATA[ACTIVE_BRANCH_ID] = branchSummaryHere(range);
    const acceptScopeSummary = data => {
        if (!data || !data.branchId || !data.stock) return;
        SCOPE_DATA[data.branchId] = data;
        Object.values(SCOPE_RENDERERS).forEach(fn => { try { fn(); } catch (e) {} });
    };
    window.__receiveBranchSummary = acceptScopeSummary;
    if (!window.__scopeListener) {
        window.__scopeListener = true;
        window.addEventListener('message', e => {
            if (e.origin !== location.origin || !e.data || (!e.data.branchId || !e.data.stock)) return;
            acceptScopeSummary(e.data);
        });
    }
    const root = (document.body && document.body.dataset.roleRoot) || '../..';
    const [from, to] = key.split('|');
    (branchList || reportBranches()).filter(b => b.id !== ACTIVE_BRANCH_ID).forEach(b => {
        const f = document.createElement('iframe');
        f.src = `${root}/admin/branches/branch-summary.html?summaryBranch=${encodeURIComponent(b.id)}${from && from !== 'none' ? `&from=${from}&to=${to}` : ''}&_t=${Date.now()}`;
        f.setAttribute('aria-hidden', 'true');
        f.tabIndex = -1;
        f.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
        f.onload = () => {
            try {
                const p = f.contentWindow && f.contentWindow.__BRANCH_SUMMARY_PAYLOAD;
                if (p) acceptScopeSummary(p);
            } catch (e) {}
            setTimeout(() => { try { f.remove(); } catch (e) {} }, 3000);
        };
        document.body.appendChild(f);
    });
}

/* កាតរបាយការណ៍តាមវិសាលភាព៖ kind = sales | profit | stock | shrink · តាមប៊ូតុងតម្រងលើក្បាលទំព័រ (viewScope) · ចុចជួរ = ប្តូរតម្រង (មិនចូលគ្រប់គ្រងទីតាំង) */
function defaultScopeFilter() {
    if (typeof viewScope !== 'function') return 'company';
    const sc = viewScope();
    if (sc.level === 'business' && sc.businessId) return `biz:${sc.businessId}`;
    if (sc.level === 'branch' && sc.branchId) return `br:${sc.branchId}`;
    if (sc.level === 'custom' && (sc.branchIds || []).length === 1) return `br:${sc.branchIds[0]}`;
    return 'company';
}
let SCOPE_FILTER = defaultScopeFilter();
/* ផ្នែកលម្អិតក្រោមកាត (KPI ក្រាប តារាង) ជារបស់សាខាមួយ (ACTIVE_BRANCH_ID) · ពេលតម្រងមានច្រើនទីតាំង ប្រាប់ឱ្យច្បាស់ កុំឱ្យច្រឡំជាតួលេខសរុប */
function renderScopeDetailBar(host, show) {
    let bar = document.getElementById('scopeDetailBar');
    if (!show) { if (bar) bar.remove(); return; }
    if (!bar) {
        bar = document.createElement('div');
        bar.id = 'scopeDetailBar';
        host.insertAdjacentElement('afterend', bar);
    }
    bar.className = 'bg-white rounded-2xl border border-slate-200/80 shadow-sm px-4 py-3 flex items-center gap-3';
    bar.innerHTML = `${typeof branchLogoHtml === 'function' ? branchLogoHtml(ACTIVE_BRANCH_ID, 'w-8 h-8') : ''}
        <div class="min-w-0">
            <p class="sm-td text-slate-800">លម្អិតខាងក្រោម៖ <b class="font-semibold text-slate-900">${escapeText(MERCHANT.branch)}</b></p>
            <p class="sm-td-sub text-slate-500">តួលេខសរុបនៅតារាងខាងលើ · ចុចសាខាក្នុងតារាងខាងលើ ដើម្បីមើលលម្អិតសាខាផ្សេង</p>
        </div>`;
}
function renderScopeCard(hostId, kind, range) {
    const host = document.getElementById(hostId);
    if (!host) return;
    const branches = reportBranches();
    if (branches.length < 2) { host.classList.add('hidden'); renderScopeDetailBar(host, false); return; }
    host.classList.remove('hidden');
    loadScopeSummaries(range, hostId, () => renderScopeCard(hostId, kind, range));
    SCOPE_FILTER = defaultScopeFilter();
    const bizList = shopBusinesses().filter(z => branches.some(b => branchBusinessId(b) === z.id));
    const validFilter = SCOPE_FILTER === 'company'
        || bizList.some(z => `biz:${z.id}` === SCOPE_FILTER)
        || branches.some(b => `br:${b.id}` === SCOPE_FILTER);
    if (!validFilter) SCOPE_FILTER = 'company';
    const inScope = b => SCOPE_FILTER === 'company' || SCOPE_FILTER === `biz:${branchBusinessId(b)}` || SCOPE_FILTER === `br:${b.id}`;
    const showCost = can('cost.view');
    const val = d => {
        if (!d) return null;
        if (kind === 'sales') return [d.range.gross, d.range.count];
        if (kind === 'profit') return [d.range.net, d.range.net - d.range.cost - (d.shrink ? Math.max(0, d.shrink.value || 0) : 0)];
        if (kind === 'stock') return [showCost ? d.stock.value : d.stock.retail, d.stock.units];
        return [d.shrink ? d.shrink.value : 0, d.shrink ? d.shrink.net : 0];
    };
    const cols = { sales: ['ការលក់ (រួមអាករ)', 'វិក្កយបត្រ'], profit: ['ចំណូលសុទ្ធ', 'ចំណេញដុល'], stock: [showCost ? 'តម្លៃស្តុក (ថ្លៃដើម)' : 'តម្លៃស្តុក (តម្លៃលក់)', 'ឯកតា'], shrink: ['ខាតបង់', 'ខាតបង់សុទ្ធ'] }[kind];
    const fmt2 = (i, v) => (kind === 'sales' && i === 1) || (kind === 'stock' && i === 1) ? Math.round(v).toLocaleString('en-US') : fmtUSD(v);
    const rows = [];
    let company = [0, 0], loaded = 0, need = 0;
    bizList.forEach(z => {
        const brs = branches.filter(b => branchBusinessId(b) === z.id && inScope(b));
        if (!brs.length) return;
        const sub = [0, 0];
        const brRows = brs.map(b => {
            need++;
            const v = val(SCOPE_DATA[b.id]);
            if (v) { loaded++; sub[0] += v[0]; sub[1] += v[1]; }
            return { label: b.name, v, indent: true, branchId: b.id, type: z.type };
        });
        company[0] += sub[0]; company[1] += sub[1];
        rows.push({ label: z.name, v: sub, biz: true, type: z.type, bizId: z.id });
        brRows.forEach(r => rows.push(r));
    });
    const allLabel = typeof allScopeTitle === 'function' ? allScopeTitle() : 'ក្រុមហ៊ុនទាំងមូល';
    const opts = [['company', allLabel]].concat(bizList.map(z => [`biz:${z.id}`, `អាជីវកម្ម · ${z.name}`])).concat(branches.map(b => [`br:${b.id}`, `${branchTypeOf(b.id) === 'warehouse' ? 'ឃ្លាំងកណ្តាល' : 'សាខា'} · ${b.name}`]));
    const needList = branches.filter(b => bizList.some(z => branchBusinessId(b) === z.id) && inScope(b));
    renderScopeDetailBar(host, needList.length > 1);
    // ចុចជួរ → ប្តូរតម្រងលើក្បាលទំព័រ (ម្ចាស់ក្រុមហ៊ុន · មិនប្តូរម៉ឺនុយ)
    const canPick = SCOPE_FILTER.indexOf('br:') !== 0 && typeof setViewScope === 'function' && typeof isOwnerNavMode === 'function' && isOwnerNavMode() && viewScope().level !== 'branch';
    const pickOf = r => {
        if (!canPick) return '';
        if (r.branchId) return `setViewScope({ level: 'custom', branchIds: ['${r.branchId}'] })`;
        if (r.bizId && SCOPE_FILTER === 'company') {
            const one = branches.filter(b => branchBusinessId(b) === r.bizId);
            return one.length === 1 ? `setViewScope({ level: 'custom', branchIds: ['${one[0].id}'] })` : `setViewScope({ level: 'business', businessId: '${r.bizId}' })`;
        }
        return '';
    };
    host.innerHTML = `<div class="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div class="min-w-0"><p class="sm-card-title text-slate-800">តាមវិសាលភាព · អាជីវកម្ម · ទីតាំង</p><p class="sm-card-sub text-slate-500">${loaded < need ? `កំពុងគណនា ${loaded}/${need} ទីតាំង…` : (SCOPE_FILTER.indexOf('br:') === 0 ? `កំពុងមើលតែ ${escapeText(MERCHANT.branch)}` : `${siteCountText(needList)} · តួលេខសរុបតាមតម្រង${canPick ? ' · ចុចសាខា ដើម្បីត្រង' : ''}`)}</p></div>
</div>
        <div class="overflow-x-auto"><table class="w-full min-w-[520px]"><thead><tr class="border-b border-slate-100 bg-slate-50/60">
            <th class="sm-th py-2.5 px-5 text-left text-slate-500"></th><th class="sm-th py-2.5 px-3 text-right text-slate-500">${cols[0]}</th><th class="sm-th py-2.5 px-5 text-right text-slate-500">${kind === 'profit' && !showCost ? '' : cols[1]}</th></tr></thead>
            <tbody class="divide-y divide-slate-100">
            ${SCOPE_FILTER === 'company' ? `<tr class="bg-slate-50/60"><td class="py-2.5 px-5 sm-td font-semibold text-slate-900">${escapeText(allLabel)} · សរុប</td><td class="py-2.5 px-3 text-right sm-value sm-figure">${fmt2(0, company[0])}</td><td class="py-2.5 px-5 text-right sm-value sm-figure">${kind === 'profit' && !showCost ? '' : fmt2(1, company[1])}</td></tr>` : ''}
            ${rows.map(r => {
                const idn = typeof bizIdentityOf === 'function' ? bizIdentityOf(r.type) : { icon: 'mdi:store-outline', text: 'text-slate-500' };
                const lead = r.biz
                    ? `<iconify-icon icon="${idn.icon}" class="align-middle mr-1.5 ${idn.text}"></iconify-icon>`
                    : (r.branchId && typeof branchLogoHtml === 'function' ? `<span class="inline-flex align-middle mr-2">${branchLogoHtml(r.branchId, 'w-5 h-5')}</span>` : '');
                const go = pickOf(r);
                const chev = go ? '<iconify-icon icon="mdi:chevron-right" class="align-middle ml-1 text-slate-400"></iconify-icon>' : '';
                return `<tr ${go ? `onclick="${go}" data-scope-pick="${r.branchId || r.bizId}" title="ត្រងតាម ${escapeText(r.label)}" class="cursor-pointer hover:bg-slate-50"` : ''}><td class="py-2 ${r.indent ? 'pl-9' : 'pl-5'} pr-3 sm-td ${r.biz ? 'font-semibold text-slate-800' : 'text-slate-600'}">${lead}${escapeText(r.label)}${chev}</td>
                <td class="py-2 px-3 text-right sm-td sm-figure ${r.biz ? 'font-semibold' : ''}">${r.v ? fmt2(0, r.v[0]) : '<span class="text-slate-300">…</span>'}</td>
                <td class="py-2 px-5 text-right sm-td sm-figure ${r.biz ? 'font-semibold' : ''}">${kind === 'profit' && !showCost ? '' : r.v ? fmt2(1, r.v[1]) : ''}</td></tr>`;
            }).join('')}
            </tbody></table></div>`;
}

/* ទំនិញដដែលនៅអាជីវកម្មផ្សេងៗ (របាយការណ៍តម្លៃស្តុក) */
function renderSameItemCard(hostId) {
    const host = document.getElementById(hostId);
    if (!host) return;
    const branches = reportBranches();
    if (branches.length < 2) { host.classList.add('hidden'); return; }
    host.classList.remove('hidden');
    loadScopeSummaries(typeof getSelectedRange === 'function' ? getSelectedRange() : null, hostId, () => renderSameItemCard(hostId));
    const bizList = shopBusinesses().filter(z => branches.some(b => branchBusinessId(b) === z.id));
    const per = {};
    branches.forEach(b => {
        const d = SCOPE_DATA[b.id];
        if (!d) return;
        Object.entries(d.stock.bySku).forEach(([sku, x]) => {
            const r = per[sku] = per[sku] || { sku, biz: {}, qty: 0, value: 0 };
            const z = branchBusinessId(b);
            r.biz[z] = (r.biz[z] || 0) + x.qty;
            r.qty += x.qty;
            r.value += can('cost.view') ? x.value : x.retail;
        });
    });
    const rows = Object.values(per).filter(r => Object.keys(r.biz).length > 1).sort((a, b) => b.value - a.value).slice(0, 25);
    host.innerHTML = `<div class="px-5 py-4 border-b border-slate-100"><p class="sm-card-title text-slate-800">ទំនិញដដែលនៅអាជីវកម្មផ្សេងៗ</p><p class="sm-card-sub text-slate-500">មុខទំនិញក្រុមហ៊ុនមួយ ស្តុកនៅច្រើនអាជីវកម្ម (ឧ. កូកា-កូឡា នៅម៉ាត ភោជនីយដ្ឋាន និងឃ្លាំង)</p></div>
        <div class="overflow-x-auto"><table class="w-full min-w-[640px]"><thead><tr class="border-b border-slate-100 bg-slate-50/60">
            <th class="sm-th py-2.5 px-5 text-left text-slate-500">ទំនិញ</th>${bizList.map(z => `<th class="sm-th py-2.5 px-3 text-right text-slate-500">${escapeText(z.name)}</th>`).join('')}<th class="sm-th py-2.5 px-5 text-right text-slate-500">តម្លៃសរុប</th></tr></thead>
            <tbody class="divide-y divide-slate-100">${rows.map(r => { const p = getProduct(r.sku) || { name: r.sku, unit: '' }; return `<tr class="sm-td"><td class="py-2 px-5 text-slate-800">${escapeText((companyItem(r.sku) || p).name)}</td>
                ${bizList.map(z => `<td class="py-2 px-3 text-right sm-figure ${r.biz[z.id] ? 'text-slate-700' : 'text-slate-300'}">${r.biz[z.id] ? `${r.biz[z.id]}` : '—'}</td>`).join('')}
                <td class="py-2 px-5 text-right sm-figure font-semibold">${fmtUSD(r.value)}</td></tr>`; }).join('') || `<tr><td colspan="${bizList.length + 2}" class="py-6 text-center sm-td-sub text-slate-400">កំពុងគណនា…</td></tr>`}</tbody></table></div>`;
}

/* ទំនិញជិតអស់ទូទាំងក្រុមហ៊ុន ក្រុមតាមអ្នកផ្គត់ផ្គង់ (ម្ចាស់ក្រុមហ៊ុន · អ្នកបញ្ជាទិញ) · ការបញ្ជាទិញនីមួយៗនៅតែសម្រាប់សាខាមួយ ឬឃ្លាំង */
function renderLowBySupplierCard(hostId) {
    const host = document.getElementById(hostId);
    if (!host) return;
    const branches = reportBranches();
    if (branches.length < 2) { host.classList.add('hidden'); return; }
    host.classList.remove('hidden');
    loadScopeSummaries(null, hostId, () => renderLowBySupplierCard(hostId));
    const groups = {};
    let loaded = 0;
    branches.forEach(b => {
        const d = SCOPE_DATA[b.id];
        if (!d) return;
        loaded++;
        (d.low || []).forEach(x => { (groups[x.supplierId] = groups[x.supplierId] || []).push(Object.assign({ branchId: b.id }, x)); });
    });
    const sups = shopSuppliers().filter(s => groups[s.id]).sort((a, b) => groups[b.id].length - groups[a.id].length);
    host.innerHTML = `<div class="px-5 py-4 border-b border-slate-100"><p class="sm-card-title text-slate-800">ត្រូវបញ្ជាទិញទូទាំងក្រុមហ៊ុន · តាមអ្នកផ្គត់ផ្គង់</p>
            <p class="sm-card-sub text-slate-500">${loaded < branches.length ? `កំពុងគណនា ${loaded}/${branches.length} ទីតាំង…` : `${siteCountText(branches)} · ការបញ្ជាទិញមួយសម្រាប់សាខាមួយ ឬឃ្លាំង`}</p></div>
        <div class="divide-y divide-slate-100">${sups.map(sup => { const rows = groups[sup.id]; const brs = [...new Set(rows.map(r => r.branchId))]; return `<div class="px-5 py-3">
            <p class="sm-td font-semibold text-slate-800">${escapeText(sup.name)} <span class="sm-td-sub font-normal text-slate-500">· ${rows.length} មុខ · ${siteCountText(brs.map(id => branchById(id)).filter(Boolean))}</span></p>
            ${brs.map(bid => `<div class="mt-1.5 flex flex-wrap items-center gap-2"><span class="sm-td-sub font-semibold text-slate-600 w-44 truncate">${escapeText(branchName(bid))}</span>
                <span class="flex-1 sm-td-sub text-slate-500">${rows.filter(r => r.branchId === bid).map(r => `${escapeText((companyItem(r.sku) || {}).name || r.sku)} <span class="sm-figure">${r.qty}/${r.min}</span>`).join(' · ')}</span>
                ${bid === ACTIVE_BRANCH_ID ? `<a href="create-order.html?supplier=${sup.id}" class="sm-td-sub font-semibold text-blue-700 hover:underline">បញ្ជាទិញ</a>` : `<button type="button" onclick="posSwitchBranch('${bid}'); location.href='create-order.html?supplier=${sup.id}'" class="sm-td-sub font-semibold text-blue-700 hover:underline">ប្តូរទីតាំង ហើយបញ្ជាទិញ</button>`}</div>`).join('')}
        </div>`; }).join('') || `<p class="px-5 py-6 text-center sm-td-sub text-slate-400">${loaded < branches.length ? 'កំពុងគណនា…' : 'គ្មានទំនិញត្រូវបញ្ជាទិញ'}</p>`}</div>`;
}

/* ===== សំណើស្តុក (ផ្លាកលេខម៉ឺនុយ) ===== */
function myOpenRequestCount() { return typeof openRequestsFrom === 'function' ? openRequestsFrom().filter(r => r.status === 'in_transit').length : 0; }
function whRequestBadge() { return typeof requestsToApprove === 'function' ? requestsToApprove().length + requestsToPick().length : 0; }
