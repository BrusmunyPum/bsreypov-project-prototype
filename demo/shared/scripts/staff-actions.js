/* ===== សកម្មភាពលើបុគ្គលិក (ទំព័របុគ្គលិក និងទំព័រមើលបុគ្គលិក) =====
   មានតែម្ចាស់ក្រុមហ៊ុនប៉ុណ្ណោះដែលកែឈ្មោះ ប្តូរតួនាទី កំណត់លេខសម្ងាត់ ឬផ្អាកគណនី។
   ទំព័រនីមួយៗកំណត់ renderAll() ដើម្បីគូរឡើងវិញបន្ទាប់ពីការកែ។
   ម្ចាស់ក្រុមហ៊ុនមិនស្ថិតក្នុងតារាងបៀវត្សរ៍ទេ ដូច្នេះគ្មានប្រាក់ខែ ឬព័ត៌មានធនាគារ។ */

const STAFF_ROLE_KEYS = typeof ROLE_REGISTRY !== 'undefined'
    ? Object.keys(ROLE_REGISTRY).filter(k => k !== 'control')
    : ['cashier', 'manager', 'admin', 'kitchen', 'delivery'];
const ROLE_DESC = Object.fromEntries(STAFF_ROLE_KEYS.map(k => [k, (typeof ROLE_REGISTRY !== 'undefined' && ROLE_REGISTRY[k] && ROLE_REGISTRY[k].desc) || '']));
const ROLE_ICON = Object.fromEntries(STAFF_ROLE_KEYS.map(k => [k, (typeof ROLE_REGISTRY !== 'undefined' && ROLE_REGISTRY[k] && ROLE_REGISTRY[k].icon) || 'fa-user']));

/* តួនាទីទាំងអស់ដែលម្ចាស់ក្រុមហ៊ុនចាត់ឱ្យបុគ្គលិកបាន (គំរូ + ថ្មី + អ្នកគ្រប់គ្រងតំបន់) · ពី roles() ក្នុង data.js */
function staffRoleOptions(exceptRoleId) {
    return roles().filter(r => r.id !== exceptRoleId).map(r => ({
        value: r.id, label: r.name, icon: roleConfig(r.base).icon,
        desc: `${ROLE_SCOPES[r.scope] || ''} · សិទ្ធិ ${r.perms.length}${r.system ? '' : ` · ${roleConfig(r.base).desc}`}`
    }));
}

/* ជ្រើសសាខាច្រើន (វិសាលភាព «សាខាដែលបានចាត់» ឧ. អ្នកគ្រប់គ្រងតំបន់) */
/* feat = មុខងារដែលទីតាំងត្រូវបើក (ឧ. អ្នកលក់ → តែទីតាំងបើក «invoices») */
function pickBranches(title, current, feat) {
    return new Promise(resolve => {
        const th = getPosDialogTheme({});
        const host = posDialogHost('posBranchesModal');
        const sites = shopBranches().filter(b => !feat || featureOn(feat, b.id));
        const picked = new Set((current || []).filter(id => sites.some(b => b.id === id)));
        const render = () => {
            host.innerHTML = `<div role="dialog" aria-modal="true" class="w-full max-w-md rounded-xl shadow-2xl ${th.panel} p-5 sm:p-6" onclick="event.stopPropagation()">
                <p class="sm-card-title ${th.title}">${posEsc(title)}</p>
                <p class="sm-td-sub ${th.sub} mt-1">ជ្រើសយ៉ាងហោចណាស់មួយ · បុគ្គលិកប្តូរទីតាំងបានតែក្នុងចំណោមទីតាំងទាំងនេះ</p>
                ${feat ? `<p class="sm-td-sub ${th.sub} mt-1">បង្ហាញតែទីតាំងដែលបើកលក់ដុំ (វិក្កយបត្រ)</p>` : ''}
                <div class="space-y-2 mt-4">${sites.map(b => `<button type="button" data-b="${b.id}" class="w-full text-left px-4 py-3 rounded-lg border transition flex items-center gap-3 ${picked.has(b.id) ? th.chipOn : th.chip}">
                    <span class="w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 ${picked.has(b.id) ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300'}">${picked.has(b.id) ? '<i class="fas fa-check text-[11px]"></i>' : ''}</span>
                    <span class="min-w-0"><span class="sm-value block">${posEsc(b.name)}</span>${typeof businessOfBranch === 'function' && businessOfBranch(b.id) ? `<span class="sm-td-sub ${th.sub}">${posEsc(businessOfBranch(b.id).name)}</span>` : ''}</span></button>`).join('')}</div>
                <div class="grid grid-cols-2 gap-2 mt-4"><button type="button" data-act="cancel" class="sm-value h-12 rounded-lg ${th.ghost} font-semibold">បោះបង់</button>
                <button type="button" data-act="ok" ${picked.size ? '' : 'disabled'} class="sm-value h-12 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold disabled:opacity-40">រក្សាទុក · ${picked.size}</button></div></div>`;
            host.querySelectorAll('[data-b]').forEach(el => el.onclick = () => { const id = el.dataset.b; picked.has(id) ? picked.delete(id) : picked.add(id); render(); });
            host.querySelector('[data-act="cancel"]').onclick = () => finish(null);
            host.querySelector('[data-act="ok"]').onclick = () => finish(sites.map(b => b.id).filter(id => picked.has(id)));
        };
        const finish = v => { posDialogClose(host); resolve(v); };
        host.onclick = () => finish(null);
        render();
    });
}

/* វិសាលភាពសាខាតាមតួនាទី → { branchId, branchIds } ឬ null ពេលបោះបង់ */
async function pickScopeFor(role, p, label) {
    if (role.scope === 'all') return { branchId: undefined, branchIds: undefined };
    if (role.scope === 'some') {
        const list = await pickBranches(`${label} · ទីតាំងដែលបានចាត់`, (p && p.branchIds) || [(p && p.branchId) || ACTIVE_BRANCH_ID], roleSiteFeature(role));
        return list ? { branchId: list[0], branchIds: list } : null;
    }
    const b = shopBranches().length > 1 ? await pickBranch(`${label} · ធ្វើការនៅទីតាំងណា`, (p && p.branchId) || ACTIVE_BRANCH_ID) : ((p && p.branchId) || ACTIVE_BRANCH_ID);
    return b ? { branchId: b, branchIds: undefined } : null;
}

/* អ្នកលក់ (លក់ដុំ)៖ ជ្រើសបានតែទីតាំងដែលបើកមុខងារ invoices */
function roleSiteFeature(role) { return role && (role.perms || []).includes('invoice.create') && role.scope === 'some' ? 'invoices' : ''; }

const DOW_KH = ['អាទិត្យ', 'ច័ន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហស្បតិ៍', 'សុក្រ', 'សៅរ៍'];

/* guarded translation helper: works when i18n.js is not loaded */
function staffT(km, en) { return typeof t === 'function' ? t(km, en) : km; }

if (typeof window !== 'undefined') {
    window.addEventListener('bms:langchange', () => { if (typeof window.renderAll === 'function') window.renderAll(); });
}

function staffRefresh() {
    if (typeof window.renderAll === 'function') window.renderAll();
}

function findStaff(id) {
    return loadStaff().find(p => p.id === id);
}

/* ម្ចាស់ក្រុមហ៊ុនមិនបើកប្រាក់ខែតាមតារាងបៀវត្សរ៍ */
function staffOnPayroll(p) {
    return !!p && p.role !== 'admin';
}

function staffAvatar(p, cls) {
    return `<span class="${cls || 'w-9 h-9'} rounded-full overflow-hidden inline-flex items-center justify-center flex-shrink-0 bg-slate-200 text-slate-600 font-semibold text-[11px] relative ${p.active ? '' : 'grayscale opacity-60'}">${p.initials}<img src="${avatarSrc(p.id)}" alt="${escapeText(p.name || '')}" class="absolute inset-0 w-full h-full object-cover" onerror="this.src='${defaultAvatarDataUri(p)}'"></span>`;
}

function staffShiftText(p) {
    const d = (posSettings().staffDefaults || {})[p.id];
    const tpls = typeof mgrShiftTemplatesForBranch === 'function' ? mgrShiftTemplatesForBranch(p.branchId || ACTIVE_BRANCH_ID) : shiftTemplates();
    const t = d && tpls.find(x => x.code === d.template);
    if (!t) return `<span class="text-slate-400">${{ cashier: 'មិនទាន់កំណត់', manager: 'ជំនួសពេលចាំបាច់', admin: 'មិនឈរបញ្ជរ' }[p.role] || 'តាមការចាត់តាំង'}</span>`;
    return `<span class="text-slate-700">${t.name} <span class="sm-figure">${t.start}–${t.end}</span></span><span class="block sm-td-sub text-slate-400">ឈប់ថ្ងៃ${DOW_KH[Number(d.dayOff) || 0]}</span>`;
}

function staffStatusChip(p) {
    return p.active
        ? '<span class="sm-badge inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border bg-white text-slate-700 border-slate-200"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>សកម្ម</span>'
        : '<span class="sm-badge inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border bg-slate-100 text-slate-500 border-slate-200"><span class="w-1.5 h-1.5 rounded-full bg-slate-400"></span>បានផ្អាក</span>';
}

function staffMenuItem(icon, label, act, id, danger) {
    return `<button type="button" onclick="closeAllFloatingDropdowns(); ${act}('${id}')" class="sm-row-menu-item w-full flex items-center gap-3 px-3 py-2.5 rounded-lg ${danger ? 'text-rose-600 hover:bg-rose-50' : 'text-slate-700 hover:bg-slate-50'}">
        <i class="fas ${icon} w-4 text-center text-[13px] ${danger ? '' : 'text-slate-400'}"></i>${label}</button>`;
}

/* ម៉ឺនុយ ⋮ · opts.view = បន្ថែម «មើលព័ត៌មាន» (ទំព័របញ្ជី) · opts.noProfile = មានប៊ូតុង «កែព័ត៌មាន» នៅខាងក្រៅរួចហើយ */
function staffMenu(p, mid, opts) {
    opts = opts === true ? { view: true } : (opts || {});
    const sep = '<div class="h-px bg-slate-100 my-1"></div>';
    const items = (opts.view ? [staffMenuItem('fa-id-card', 'មើលព័ត៌មាន', 'openStaff', p.id), sep] : [])
        .concat(p.active ? [
            opts.noProfile ? '' : staffMenuItem('fa-pen', 'កែព័ត៌មាន', 'editProfile', p.id),
            staffMenuItem('fa-user-shield', 'ប្តូរតួនាទី', 'changeRole', p.id),
            (roleOfPerson(p) || {}).scope !== 'all' && shopBranches().length > 1 ? staffMenuItem('fa-code-branch', 'ប្តូរទីតាំង', 'changeBranch', p.id) : '',
            staffMenuItem('fa-key', 'ពាក្យសម្ងាត់ និងលេខសម្ងាត់', 'resetAccess', p.id)
        ].concat(staffOnPayroll(p) ? [staffMenuItem('fa-money-bill-wave', 'ប្រាក់ខែ និងធនាគារ', 'editCompensation', p.id)] : [])
         .concat([sep, staffMenuItem('fa-user-slash', 'ផ្អាកគណនី', 'deactivate', p.id, true)])
            : [staffMenuItem('fa-user-check', 'បើកគណនីវិញ', 'reactivate', p.id)]);
    return `<div id="${mid}" class="hidden bg-white rounded-xl shadow-2xl border border-slate-200 p-1.5 text-left min-w-[240px]">${items.join('')}</div>`;
}

function openStaff(id) {
    location.href = `view-staff.html?id=${encodeURIComponent(id)}`;
}

/* ===== ផ្ទៀងផ្ទាត់ ===== */

function nameError(name) {
    if (name.length < 2) return 'សូមបញ្ចូលឈ្មោះពេញ';
    if (/[A-Za-z]/.test(name)) return 'សូមវាយឈ្មោះជាអក្សរខ្មែរ';
    return '';
}

function initialsOf(name) {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('');
}

function pinError(pin, exceptId) {
    if (!new RegExp(`^\\d{${POS_PIN_LEN}}$`).test(pin)) return `លេខសម្ងាត់ត្រូវមានលេខ ${POS_PIN_LEN} ខ្ទង់`;
    if (/^(\d)\1+$/.test(pin) || '0123456789'.includes(pin) || '9876543210'.includes(pin)) return 'លេខសម្ងាត់នេះងាយទាយពេក · សូមជ្រើសលេខផ្សេង';
    if (pinTaken(pin, exceptId)) return 'លេខសម្ងាត់នេះមានអ្នកប្រើរួចហើយ';
    return '';
}

/* គណនីចូលប្រើ៖ ត្រូវមានលេខទូរស័ព្ទ ឬអ៊ីមែលយ៉ាងហោចណាស់មួយ · មិនជាន់អ្នកផ្សេង */
function accountError(phone, email, exceptId) {
    if (!phone && !email) return 'សូមបញ្ចូលលេខទូរស័ព្ទ ឬអ៊ីមែល ដើម្បីចូលប្រើ';
    if (phone && normPhone(phone).length < 9) return 'លេខទូរស័ព្ទមិនគ្រប់ខ្ទង់ · ឧ. 012 345 678';
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវ';
    if (accountTaken('phone', phone, exceptId)) return 'លេខទូរស័ព្ទនេះមានបុគ្គលិកផ្សេងប្រើរួចហើយ';
    if (accountTaken('email', email, exceptId)) return 'អ៊ីមែលនេះមានបុគ្គលិកផ្សេងប្រើរួចហើយ';
    return '';
}

function passwordError(pw) {
    if (String(pw).length < 6) return 'ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច 6 តួ';
    if (!/\d/.test(pw) || !/[A-Za-z]/.test(pw)) return 'ពាក្យសម្ងាត់ត្រូវមានទាំងអក្សរ និងលេខ';
    return '';
}

function randomPassword() {
    const letters = 'abcdefghjkmnpqrstuvwxyz';
    let s = '';
    for (let i = 0; i < 5; i++) s += letters[Math.floor(Math.random() * letters.length)];
    return s + String(100 + Math.floor(Math.random() * 900));
}

async function showNewPassword(p, pw) {
    await showCustomConfirm({
        title: `ពាក្យសម្ងាត់របស់ ${p.name}`,
        message: `<span class="block text-2xl font-semibold tracking-wider text-slate-800 my-3 sm-figure">${pw}</span>សូមប្រាប់ផ្ទាល់ ហើយឱ្យគាត់ចងចាំ · ពាក្យនេះនឹងមិនបង្ហាញម្តងទៀតទេ`,
        confirmText: 'បានប្រាប់រួច',
        hideCancel: true,
        type: 'success'
    });
}

function randomPin(exceptId) {
    let pin;
    do { pin = String(100000 + Math.floor(Math.random() * 900000)); } while (pinError(pin, exceptId));
    return pin;
}

async function showNewPin(p, pin) {
    await showCustomConfirm({
        title: `លេខសម្ងាត់របស់ ${p.name}`,
        message: `<span class="block text-3xl font-semibold tracking-[.35em] text-slate-800 my-3 sm-figure">${pin}</span>សូមប្រាប់ផ្ទាល់មាត់ ហើយឱ្យគាត់ចងចាំ · លេខនេះនឹងមិនបង្ហាញម្តងទៀតទេ`,
        confirmText: 'បានប្រាប់រួច',
        hideCancel: true,
        type: 'success'
    });
}

function activeAdmins() {
    return loadStaff().filter(p => p.active && p.role === 'admin');
}

function openShiftOf(id) {
    return liveShifts().find(s => s.cashierId === id && s.status === 'open');
}

/* ===== សកម្មភាព ===== */

/* ឈ្មោះ លេខទូរស័ព្ទ និងអ៊ីមែល ក្នុងផ្ទាំងតែមួយ */
async function editProfile(id) {
    const p = findStaff(id);
    const v = await showFormDialog({
        title: 'កែព័ត៌មាន', icon: 'fa-pen',
        message: `${p.name} · ឈ្មោះបង្ហាញលើវិក្កយបត្រ និងរបាយការណ៍ · ទូរស័ព្ទ ឬអ៊ីមែលប្រើសម្រាប់ចូលប្រើ`,
        fields: [
            { key: 'name', label: 'ឈ្មោះពេញ', value: p.name },
            { key: 'phone', label: 'លេខទូរស័ព្ទ', value: p.phone || '', hint: 'ឧ. 012 345 678' },
            { key: 'email', label: 'អ៊ីមែល', value: p.email || '', hint: 'មិនចាំបាច់' }
        ],
        validate: x => nameError(x.name) || accountError(x.phone, x.email, id)
            || (x.name === p.name && x.phone === (p.phone || '') && x.email.toLowerCase() === (p.email || '') ? 'មិនបានប្តូរអ្វីទេ' : '')
    });
    if (!v) return;
    const patch = { phone: v.phone, email: v.email.toLowerCase() };
    const notes = [];
    if (v.name !== p.name) { Object.assign(patch, { name: v.name, initials: initialsOf(v.name) }); notes.push(`ប្តូរឈ្មោះ ${p.name} → ${v.name}`); }
    if (v.phone !== (p.phone || '') || patch.email !== (p.email || '')) notes.push(`កែគណនីចូលប្រើរបស់ ${v.name}`);
    updateStaff(id, patch, notes.join(' · '));
    staffRefresh();
    showToast('បានរក្សាទុកព័ត៌មាន');
}

/* ពាក្យសម្ងាត់ (ចូលប្រើ) ឬលេខសម្ងាត់ (អនុម័ត និងដោះសោ) */
async function resetAccess(id) {
    const p = findStaff(id);
    const kind = await showOptionDialog({
        title: `កំណត់ថ្មីសម្រាប់ ${p.name}`,
        message: 'ជ្រើសអ្វីដែលត្រូវកំណត់ថ្មី · ចាស់ឈប់ដំណើរការភ្លាមៗ',
        options: [
            { value: 'password', label: 'ពាក្យសម្ងាត់', desc: 'ចូលប្រើប្រព័ន្ធជាមួយលេខទូរស័ព្ទ ឬអ៊ីមែល', icon: 'fa-lock' },
            { value: 'pin', label: 'លេខសម្ងាត់ 6 ខ្ទង់', desc: 'អនុម័តលើបញ្ជរ និងដោះសោផ្ទាំងគិតលុយ', icon: 'fa-key' }
        ]
    });
    if (kind === 'password') resetPassword(id);
    else if (kind === 'pin') resetPin(id);
}

async function changeRole(id) {
    const p = findStaff(id);
    const roleId = await showOptionDialog({
        title: `ប្តូរតួនាទីរបស់ ${p.name}`,
        message: `បច្ចុប្បន្ន៖ ${roleNameOf(p)} · តួនាទីណាក៏បាន រួមទាំងតួនាទីដែលម្ចាស់ក្រុមហ៊ុនបង្កើត`,
        options: staffRoleOptions(p.roleId)
    });
    if (!roleId) return;
    const role = roleById(roleId);
    const toOwner = role.base === 'admin';
    if (p.role === 'admin' && !toOwner && activeAdmins().length <= 1) {
        showToast('ក្រុមហ៊ុនត្រូវមានម្ចាស់ក្រុមហ៊ុនយ៉ាងហោចណាស់ម្នាក់ · សូមបន្ថែមម្នាក់ទៀតជាមុនសិន', 'error');
        return;
    }
    const scope = await pickScopeFor(role, p, role.name);
    if (!scope) return;
    const reason = await showReasonPicker({
        title: 'មូលហេតុប្តូរតួនាទី',
        message: `${p.name}៖ ${roleNameOf(p)} → ${role.name}${toOwner ? ' · ម្ចាស់ក្រុមហ៊ុនមិនស្ថិតក្នុងតារាងបៀវត្សរ៍' : ''}`,
        reasons: ['ដំឡើងតំណែង', 'ផ្លាស់ប្តូរការងារ', 'ជួយការងារបណ្តោះអាសន្ន'],
        confirmText: 'ប្តូរតួនាទី'
    });
    if (!reason) return;
    // ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេពិនិត្យ staff.manage ហើយបិទវគ្គចូលប្រើរបស់បុគ្គលិកនោះភ្លាម
    updateStaff(id, Object.assign({ roleId }, scope), `ប្តូរតួនាទី ${p.name}៖ ${roleNameOf(p)} → ${role.name} · ${reason}`);
    if (id === ME_MANAGER) {
        showToast('តួនាទីរបស់លោកអ្នកបានប្តូរ · សូមចូលប្រើម្តងទៀត', 'warning');
        setTimeout(() => { posLogout(); location.href = '../../index.html'; }, 1400);
        return;
    }
    staffRefresh();
    showToast(`${p.name} ឥឡូវជា${role.name}`);
    // ចេញពីម្ចាស់ក្រុមហ៊ុនមកជាបុគ្គលិក៖ មិនទាន់មានប្រាក់ខែ · សួរភ្លាមដើម្បីកុំឱ្យតារាងបៀវត្សរ៍ចេញ $0
    if (!toOwner && !(Number(getStaffCompensation(id).baseSalaryUSD) > 0)) editCompensation(id);
}

async function resetPin(id) {
    const p = findStaff(id);
    const v = await showFormDialog({
        title: `លេខសម្ងាត់ថ្មីសម្រាប់ ${p.name}`, icon: 'fa-key',
        message: 'លេខសម្ងាត់ 6 ខ្ទង់ សម្រាប់អនុម័ត និងដោះសោផ្ទាំងគិតលុយ · លេខចាស់ឈប់ដំណើរការភ្លាមៗ',
        fields: [{ key: 'pin', label: 'លេខសម្ងាត់ថ្មី', value: randomPin(id), type: 'pin', hint: 'បង្កើតដោយស្វ័យប្រវត្តិ · អាចវាយលេខផ្សេងបាន' }],
        confirmText: 'កំណត់',
        validate: x => pinError(x.pin, id) || (x.pin === (posRead('pos_pins', {})[id] || p.pin) ? 'នេះជាលេខសម្ងាត់បច្ចុប្បន្ន' : '')
    });
    if (!v) return;
    setStaffPin(id, v.pin);
    staffRefresh();
    showToast('បានកំណត់លេខសម្ងាត់ថ្មី');
    await showNewPin(p, v.pin);
}

async function resetPassword(id) {
    const p = findStaff(id);
    const v = await showFormDialog({
        title: `ពាក្យសម្ងាត់ថ្មីសម្រាប់ ${p.name}`, icon: 'fa-lock',
        message: 'ពាក្យសម្ងាត់ចាស់ឈប់ដំណើរការភ្លាមៗ',
        fields: [{ key: 'pw', label: 'ពាក្យសម្ងាត់ថ្មី', value: randomPassword(), hint: 'បង្កើតដោយស្វ័យប្រវត្តិ · យ៉ាងតិច 6 តួ មានអក្សរ និងលេខ' }],
        confirmText: 'កំណត់',
        validate: x => passwordError(x.pw) || (x.pw === effectivePassword(id) ? 'នេះជាពាក្យសម្ងាត់បច្ចុប្បន្ន' : '')
    });
    if (!v) return;
    setStaffPassword(id, v.pw);
    staffRefresh();
    showToast('បានកំណត់ពាក្យសម្ងាត់ថ្មី');
    await showNewPassword(p, v.pw);
}

async function editCompensation(id) {
    const p = findStaff(id);
    if (!staffOnPayroll(p)) {
        showToast('ម្ចាស់ក្រុមហ៊ុនមិនស្ថិតក្នុងតារាងបៀវត្សរ៍ទេ', 'info');
        return;
    }
    const comp = getStaffCompensation(id);
    const v = await showFormDialog({
        title: `ប្រាក់ខែ និងក្រុមហ៊ុន · ${p.name}`,
        icon: 'fa-money-bill-wave',
        message: 'កំណត់ក្រុមហ៊ុន (SP-HQ / SP-VS / SP-PVT) · ថ្ងៃគោល (26 ឬ 22) · ថ្លៃបាយ $1.25/ថ្ងៃ និងធនាគារបើកប្រាក់',
        fields: [
            { key: 'payrollEntity', label: 'ក្រុមហ៊ុនបៀវត្សរ៍ (SP-HQ / SP-VS / SP-PVT)', value: comp.payrollEntity || 'SP-HQ', hint: 'SP-HQ, SP-VS (SP Clinic), ឬ SP-PVT (SP Prevention)' },
            { key: 'brandDept', label: 'ប្រេន / ផ្នែក', value: comp.brandDept || 'SP-HQ', hint: 'ឧ. SP-HQ, FENNA, LUMIGLOW, OCM, H4-Cook, SP-VS, SP-PVT' },
            { key: 'employmentStatus', label: 'ស្ថានភាពការងារ (regular ឬ probation)', value: comp.employmentStatus || 'regular' },
            { key: 'standardWorkDays', label: 'ចំនួនថ្ងៃគោលក្នុងខែ (26 ឬ 22)', value: String(comp.standardWorkDays || 26), type: 'number', hint: '26 ថ្ងៃ (ធម្មតា) ឬ 22 ថ្ងៃ (ជំនាញ/គ្រប់គ្រង)' },
            { key: 'baseSalary', label: 'ប្រាក់ខែគោល', value: String(comp.baseSalaryUSD || ''), type: 'number', prefix: '$' },
            { key: 'dailyLunch', label: 'ថ្លៃបាយក្នុង 1 ថ្ងៃធ្វើការពិត', value: String(comp.dailyLunchUSD != null ? comp.dailyLunchUSD : 1.25), type: 'number', prefix: '$', hint: 'គោលការណ៍ SP Group = $1.25 / ថ្ងៃធ្វើការពិត' },
            { key: 'allowanceBonus', label: 'ប្រាក់ឧបត្ថម្ភតួនាទី (Allowance)', value: String(comp.allowanceBonusUSD || 0), type: 'number', prefix: '$' },
            { key: 'attendanceBonus', label: 'រង្វាន់ស្នាដៃល្អ / វត្តមាន (Good Perf.)', value: String(comp.attendanceBonusUSD != null ? comp.attendanceBonusUSD : '15'), type: 'number', prefix: '$' },
            { key: 'taxNssf', label: 'ពន្ធ/បេឡាជាតិ ក្នុងមួយខែ', value: String(comp.taxNssfUSD || 0), type: 'number', prefix: '$' },
            { key: 'payoutChannel', label: 'ច្រកទូទាត់ (rhb / aba / cash)', value: comp.payoutChannel || 'rhb' },
            { key: 'bankName', label: 'ឈ្មោះធនាគារ', value: comp.bankName || 'RHB Bank' },
            { key: 'accountNumber', label: 'លេខគណនី', value: comp.accountNumber || '', hint: 'ឧ. 105-00-11234-1' },
            { key: 'accountName', label: 'ឈ្មោះគណនី (អង់គ្លេស)', value: comp.accountName || p.name }
        ],
        preview: vals => {
            const base = Number(vals.baseSalary) || 0;
            const div = Number(vals.standardWorkDays) === 22 ? 22 : 26;
            const perDay = base / div;
            const lunch = (Number(vals.dailyLunch) || 0) * div;
            return `<div class="p-3 rounded-lg border border-slate-200 text-xs space-y-1">
                <div class="flex justify-between text-slate-600"><span>អត្រាប្រាក់ 1 ថ្ងៃ (÷ ${div} ថ្ងៃ)</span><span class="font-semibold text-slate-800 sm-figure">$${perDay.toFixed(2)}</span></div>
                <div class="flex justify-between text-slate-600"><span>ថ្លៃបាយពេញខែ (${div} ថ្ងៃ × $${(Number(vals.dailyLunch) || 0).toFixed(2)})</span><span class="font-semibold text-slate-800 sm-figure">$${lunch.toFixed(2)}</span></div>
                <div class="flex justify-between text-slate-600"><span>ច្បាប់សម្រាលកូន (ML 50% / ថ្ងៃ)</span><span class="font-semibold text-slate-800 sm-figure">$${(perDay * 0.5).toFixed(2)}</span></div>
            </div>`;
        },
        confirmText: 'រក្សាទុក',
        validate: x => !(Number(x.baseSalary) > 0) ? 'សូមបញ្ចូលប្រាក់ខែគោល' : ''
    });
    if (!v) return;
    const ent = ['SP-HQ', 'SP-VS', 'SP-PVT'].includes(String(v.payrollEntity || '').trim().toUpperCase()) ? String(v.payrollEntity).trim().toUpperCase() : 'SP-HQ';
    const ch = ['rhb', 'aba', 'cash'].includes(String(v.payoutChannel || '').trim().toLowerCase()) ? String(v.payoutChannel).trim().toLowerCase() : 'aba';
    saveStaffCompensation(id, {
        payrollEntity: ent,
        brandDept: String(v.brandDept || ent).trim(),
        employmentStatus: String(v.employmentStatus || '').trim().toLowerCase() === 'probation' ? 'probation' : 'regular',
        standardWorkDays: Number(v.standardWorkDays) === 22 ? 22 : 26,
        baseSalaryUSD: Number(v.baseSalary),
        dailyLunchUSD: Number(v.dailyLunch) >= 0 ? Number(v.dailyLunch) : 1.25,
        allowanceBonusUSD: Number(v.allowanceBonus) || 0,
        attendanceBonusUSD: Number(v.attendanceBonus) || 0,
        taxNssfUSD: Number(v.taxNssf) || 0,
        payoutChannel: ch,
        bankName: v.bankName,
        accountNumber: v.accountNumber,
        accountName: v.accountName
    }, `កែប្រាក់ខែ ${p.name} ($${Number(v.baseSalary)} · ${ent})`);
    staffRefresh();
    showToast(`បានរក្សាទុកប្រាក់ខែ ${p.name}`);
}

async function deactivate(id) {
    const p = findStaff(id);
    if (id === ME_MANAGER) { showToast('លោកអ្នកមិនអាចផ្អាកគណនីខ្លួនឯងបានទេ', 'error'); return; }
    if (p.role === 'admin' && activeAdmins().length <= 1) { showToast('ក្រុមហ៊ុនត្រូវមានម្ចាស់ក្រុមហ៊ុនយ៉ាងហោចណាស់ម្នាក់', 'error'); return; }
    const open = openShiftOf(id);
    if (open) { showToast(`${p.name} កំពុងបើកវេននៅ ${open.register} · សូមបិទវេនជាមុនសិន`, 'error'); return; }
    const reason = await showReasonPicker({
        title: `ផ្អាកគណនី ${p.name}`,
        message: 'គណនីនឹងមិនអាចចូលប្រើបានទៀតទេ · ប្រវត្តិលក់នៅដដែល',
        reasons: ['លាឈប់', 'ផ្អាកការងារបណ្តោះអាសន្ន', 'បញ្ហាសុវត្ថិភាព'],
        confirmText: 'ផ្អាកគណនី',
        danger: true
    });
    if (!reason) return;
    updateStaff(id, { active: false }, `ផ្អាកគណនី ${p.name} · ${reason}`);
    staffRefresh();
    const d = (posSettings().staffDefaults || {})[id];
    const t = d && shiftTemplates().find(x => x.code === d.template);
    if (t) showToast(`បានផ្អាក · ${t.name} ខ្វះអ្នកប្រចាំម្នាក់ · សូមចាត់តាំងនៅកាលវិភាគវេន`, 'warning', 6000);
    else showToast(`បានផ្អាកគណនី ${p.name}`);
}

/* សាខារបស់បុគ្គលិក (ម្ចាស់ក្រុមហ៊ុនជាកម្មសិទ្ធិគ្រប់សាខា) */
function staffBranchText(p) {
    const r = roleOfPerson(p);
    if (!r) return '—';
    if (r.scope === 'all') return 'គ្រប់សាខា';
    return branchesOf(p).map(branchName).join(' · ');
}

async function pickBranch(title, current) {
    return showOptionDialog({
        title, message: 'បុគ្គលិកចូលប្រើ និងធ្វើការបានតែនៅទីតាំងនេះ',
        options: shopBranches().map(b => ({ value: b.id, icon: 'fa-code-branch', label: b.name + (b.id === current ? ' · បច្ចុប្បន្ន' : ''), desc: b.address || '' }))
    });
}

async function changeBranch(id) {
    const p = findStaff(id);
    const role = roleOfPerson(p);
    if (role && role.scope === 'some') {
        const list = await pickBranches(`ទីតាំងរបស់ ${p.name}`, branchesOf(p), roleSiteFeature(role));
        if (!list) return;
        updateStaff(id, { branchId: list[0], branchIds: list }, `ប្តូរទីតាំង ${p.name} → ${list.map(branchName).join(', ')}`);
        staffRefresh();
        return showToast(`${p.name} ធ្វើការនៅ ${siteCountText(list.map(bid => branchById(bid)).filter(Boolean))}`, 'success');
    }
    const b = await pickBranch(`ប្តូរទីតាំងរបស់ ${p.name}`, p.branchId || 'BR-01');
    if (!b || b === (p.branchId || 'BR-01')) return;
    const open = posReadAt('pos_shifts', [], p.branchId || 'BR-01').some(s => s.status === 'open' && s.cashierId === id);
    if (open) return showToast(`${p.name} កំពុងបើកវេន · សូមបិទវេនជាមុនសិន`, 'error');
    updateStaff(id, { branchId: b }, `ប្តូរទីតាំង ${p.name} → ${branchName(b)}`);
    staffRefresh();
    showToast(`${p.name} ធ្វើការនៅ ${branchName(b)}`, 'success');
}

async function reactivate(id) {
    const p = findStaff(id);
    const ok = await showCustomConfirm({ title: `បើកគណនី ${p.name} វិញ?`, message: 'គាត់អាចចូលប្រើដោយលេខសម្ងាត់ចាស់', confirmText: 'បើកវិញ', type: 'success' });
    if (!ok) return;
    const pin = posRead('pos_pins', {})[id] || p.pin;
    updateStaff(id, { active: true }, `បើកគណនី ${p.name} វិញ`);
    staffRefresh();
    if (pinTaken(pin, id)) {
        showToast('លេខសម្ងាត់ចាស់មានអ្នកផ្សេងប្រើហើយ · សូមកំណត់លេខថ្មី', 'warning');
        resetPin(id);
    } else showToast(`បានបើកគណនី ${p.name} វិញ`);
}
