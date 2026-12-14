/* BMS i18n — Khmer / English, plain JS, no libraries.

   RULE: Khmer stays as the default text in the markup. Explicit data-en*
   attributes take priority, and leaf text nodes / common attributes matching
   PHRASE_EN are translated automatically and restored losslessly when
   switching back to Khmer. */
(function () {
    'use strict';
    if (window.BMSI18n) return;

    var KEY = 'bms.lang';
    var ATTRS = ['placeholder', 'title', 'aria-label', 'value'];
    var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1, PRE: 1 };
    var lang = 'km';

    try {
        var saved = localStorage.getItem(KEY);
        if (saved === 'en' || saved === 'km') lang = saved;
    } catch (e) {}

    var PHRASE_EN = {
        // Navigation, hubs & scope
        'ទិដ្ឋភាពរួម': 'Overview',
        'ទាំងអស់': 'All',
        'សំណើ និងការពិនិត្យ': 'Approvals & Review',
        'របាយការណ៍': 'Reports',
        'ទំនិញ និងកាតាឡុក': 'Products & Catalog',
        'ទំនិញ និងតម្លៃ': 'Products & Pricing',
        'អាជីវកម្ម និងសាខា': 'Businesses & Sites',
        'បុគ្គលិក និងតួនាទី': 'Staff & Roles',
        'អ្នកផ្គត់ផ្គង់ និងវិក្កយបត្រ': 'Suppliers & Bills',
        'ការកំណត់': 'Settings',
        'កំណត់ហេតុសវនកម្ម': 'Audit Log',
        'កំណត់ហេតុសកម្មភាព': 'Activity Log',
        'ចូលធ្វើការនៅទីតាំង': 'Work at a Site',
        'ទីតាំងផ្សេងទៀត…': 'Other Sites…',
        'ផ្ទាំងកម្មវិធី BMS': 'BMS Apps Home',
        'កម្មវិធី': 'Apps',
        'ចាកចេញ': 'Sign Out',

        // SP GROUP BUSINESS entities & businesses
        'អេសភី គ្រុប ប៊ីសនេស (ក្រុមហ៊ុនមេ)': 'SP GROUP BUSINESS (Main Company)',
        'SP GROUP BUSINESS · ផលិតផលសុខភាព និងសម្រស់': 'SP GROUP BUSINESS · Health & Beauty',
        'គ្លីនិក SP Clinic និង SP Prevention': 'SP Clinic & SP Prevention',
        'H4 ម្ហូបអាហារ និងកាហ្វេ': 'H4 Restaurant & Café',
        'ឃ្លាំងកណ្តាល SP GROUP BUSINESS': 'SP GROUP BUSINESS Central Warehouse',
        'ហាង SP GROUP BUSINESS កណ្តាល': 'SP GROUP BUSINESS Central Store',
        'ហាង SP GROUP BUSINESS ទួលគោក': 'SP GROUP BUSINESS Toul Kork',
        'H4 Shop និងសុខភាព សែនសុខ': 'H4 Shop & Wellness Sen Sok',
        'H4 ភោជនីយដ្ឋាន បឹងកេងកង': 'H4 Restaurant Boeung Keng Kang',
        'ឃ្លាំងកណ្តាល ចោមចៅ': 'Chom Chao Central Warehouse',
        'គ្លីនិក SP Clinic (SP-VS)': 'SP Clinic (SP-VS)',
        'មណ្ឌលការពារសុខភាព SP Prevention (SP-PVT)': 'SP Prevention Center (SP-PVT)',
        'ម៉ាត': 'Retail Stores',
        'គ្លីនិក': 'Clinics',
        'ភោជនីយដ្ឋាន': 'Restaurant & Café',
        'ឃ្លាំងកណ្តាល': 'Central Warehouse',

        // Roles
        'ម្ចាស់ក្រុមហ៊ុន': 'Company Owner (CEO)',
        'អ្នកគ្រប់គ្រងតំបន់': 'Area Manager',
        'អ្នកគ្រប់គ្រងសាខា': 'Branch Manager',
        'អ្នកគ្រប់គ្រងឃ្លាំងកណ្តាល': 'Warehouse Manager',
        'បុគ្គលិកឃ្លាំងកណ្តាល': 'Warehouse Staff',
        'អ្នកគិតលុយ': 'Cashier',
        'ចុងភៅ': 'Kitchen',
        'អ្នកលក់': 'Sales (OWS / OBM)',
        'អ្នកបញ្ជាទិញ': 'Purchaser',
        'ហិរញ្ញវត្ថុ': 'Finance',
        'អ្នកដឹកជញ្ជូន': 'Delivery Rider',

        // Dashboard & OBM Report
        'ការលក់ថ្ងៃនេះ': 'Sales Today',
        'ប្រាក់ចំណេញដុលថ្ងៃនេះ': 'Gross Profit Today',
        'វិក្កយបត្រថ្ងៃនេះ': 'Receipts Today',
        'មធ្យម / វិក្កយបត្រ': 'Avg / Receipt',
        'ត្រូវការការយកចិត្តទុកដាក់': 'Needs Attention',
        'ចំណូល និងប្រាក់ចំណេញ': 'Revenue & Profit',
        'ចំណូល និងប្រាក់ចំណេញ 14 ថ្ងៃ': '14-Day Revenue & Profit',
        'ទិដ្ឋភាពស្តុក': 'Stock Overview',
        'លទ្ធផលតាមបុគ្គលិក (7 ថ្ងៃ)': 'Staff Performance (7 Days)',
        'ទំនិញរកប្រាក់ចំណេញច្រើន (7 ថ្ងៃ)': 'Top Profit Items (7 Days)',
        'របាយការណ៍ប្រតិបត្តិ OBM': 'OBM Executive Report',
        'របាយការណ៍ OBM & ចំណាយ': 'OBM Report & Expenses',
        'របាយការណ៍ប្រតិបត្តិ CEO & OBM': 'CEO & OBM Executive Report',
        'របាយការណ៍ OBM & CEO': 'CEO & OBM Report',
        'សំណើចំណាយ (05_Cash_Out)': 'Cash-Out Expenses (05_Cash_Out)',
        'ផែនការទីផ្សារ (06_Marketing_Plan)': 'Marketing Plan (06_Marketing_Plan)',
        'បោះពុម្ពរបាយការណ៍ CEO': 'Print CEO Report',
        'កត់សំណើចំណាយថ្មី': 'New Cash-Out Request',
        'បន្ថែមយុទ្ធនាការថ្មី': 'New Marketing Campaign',

        // Products, Stock, Expiry & Unpack
        'ទំនិញក្រុមហ៊ុន': 'Company Items',
        'កាតាឡុកអាជីវកម្ម': 'Business Catalog',
        'បន្ថែមទំនិញ': 'Add Product',
        'បន្ថែមទំនិញថ្មី': 'New Product',
        'នាំចូលទំនិញ': 'Import Products',
        'នាំចូល': 'Import',
        'ស្តុកទំនិញ': 'Stock & Inventory',
        'ស្តុក': 'Stock',
        'ប្រវត្តិចលនាស្តុក': 'Stock History',
        'រាប់ស្តុក': 'Stock Count',
        'ផ្ទេរស្តុក': 'Stock Transfers',
        'សំណើស្តុក': 'Stock Requests',
        'ទទួលស្តុក': 'Receive Stock',
        'កែតម្រូវស្តុក': 'Adjust Stock',
        'ជិតផុតកំណត់': 'Near Expiry',
        'ជិតអស់': 'Low Stock',
        'អស់ស្តុក': 'Out of Stock',
        'មានស្តុក': 'In Stock',
        'បំបែកប្រអប់ទៅរាយ': 'Unpack Box to Units',
        'រូបភាពទំនិញ': 'Product Image',
        'ជ្រើសរូបភាព': 'Choose Image',
        'ប្រើរូបភាពលំនាំដើម': 'Use Default Image',
        'ប្តូររូបភាពទំនិញ': 'Change Product Image',
        'ប្តូរ ឬលុបរូបភាព': 'Change / Reset Image',

        // Purchasing, Bills & Wholesale OWS
        'បញ្ជាទិញ': 'Purchase Orders',
        'ការបញ្ជាទិញ': 'Purchase Orders',
        'បញ្ជាទិញថ្មី': 'New Purchase Order',
        'អ្នកផ្គត់ផ្គង់': 'Suppliers',
        'តម្លៃទិញ': 'Purchase Prices',
        'បោះពុម្ព PO': 'Print PO',
        'បោះពុម្ព GRR': 'Print GRR',
        'វិក្កយបត្រអ្នកផ្គត់ផ្គង់': 'Supplier Bills',
        'កត់វិក្កយបត្រអ្នកផ្គត់ផ្គង់': 'Record Supplier Bill',
        'វិក្កយបត្រលក់ដុំ': 'Wholesale Invoices (OWS)',
        'វិក្កយបត្រលក់ដុំថ្មី': 'New Wholesale Invoice',
        'វិក្កយបត្រ OWS': 'OWS Invoice',
        'បង្កាន់ដៃប្រាក់': 'Payment Receipt',
        'អតិថិជន': 'Customers',

        // OBM/OCM Orders, POS & Delivery
        'ប្រតិបត្តិការ OBM': 'OBM Operations',
        'ការកម្មង់ OBM/OCM': 'OBM/OCM Orders',
        'កត់ការកម្មង់ថ្មី': 'New OBM/OCM Order',
        'ដឹកជញ្ជូន និងប្រាក់ពីអ្នកដឹក': 'Delivery & COD',
        'ចាត់អ្នកដឹក និងប្រាក់ COD': 'Dispatch & COD',
        'ដឹកជូនភ្ញៀវ': 'Customer Delivery',
        'ស្ទីគ័រកេស': 'Box Sticker',
        'ប័ណ្ណដឹក': 'Delivery Note',
        'ផ្ទាំងគិតលុយ': 'POS Terminal',
        'វេន និងថតប្រាក់': 'Shift & Drawer',
        'វិក្កយបត្រក្នុងវេន': 'Shift Receipts',
        'ចាប់ផ្តើមវេន': 'Open Shift',
        'បិទវេន': 'Close Shift',

        // Roster, Leave & Payroll
        'កាលវិភាគវេន': 'Monthly Roster & Shifts',
        'តារាងវត្តមានប្រចាំខែ និងកាលវិភាគវេន': 'Monthly Attendance & Shifts',
        'តារាងវត្តមានប្រចាំខែ (1–31 ថ្ងៃ)': 'Monthly Attendance (1–31)',
        'កាលវិភាគវេនបញ្ជរប្រចាំសប្តាហ៍': 'Weekly Register Shifts',
        'ដាក់ពាក្យសុំច្បាប់': 'Request Leave',
        'បោះពុម្ពពាក្យសុំច្បាប់': 'Print Leave Form',
        'បោះពុម្ពតារាងវត្តមាន': 'Print Monthly Roster',
        'ម៉ោងការងារ និងប្រាក់បៀវត្សរ៍': 'Attendance & Payroll',
        'ប្រាក់ខែបុគ្គលិក': 'Staff Payroll',
        'ប្រាក់បៀវត្សរ៍': 'Payroll',
        'តារាងសង្ខេប (4 ហត្ថលេខា)': 'Summary Sheet (4 Signatures)',
        'លិខិតធនាគារ RHB': 'RHB Bank Letter',
        'CSV ធនាគារ': 'Bank CSV',
        'គ្រប់ក្រុមហ៊ុនទាំងអស់': 'All Entities',
        'គ្រប់ធនាគារ': 'All Channels',
        'សាច់ប្រាក់': 'Cash',
        'ប័ណ្ណបើកប្រាក់ខែ': 'Payslip',
        'កត់ត្រាការឈប់សម្រាក': 'Record Leave',
        'កត់ប្រាក់បុរេប្រទាន': 'Record Advance',

        // Common buttons, headers & statuses
        'រក្សាទុក': 'Save',
        'បោះបង់': 'Cancel',
        'បោះពុម្ព': 'Print',
        'ត្រឡប់ក្រោយ': 'Back',
        'កែប្រែ': 'Edit',
        'កែ': 'Edit',
        'លុប': 'Delete',
        'អនុម័ត': 'Approve',
        'បដិសេធ': 'Reject',
        'ត្រូវអនុម័ត': 'To Approve',
        'ត្រូវពិនិត្យ': 'To Review',
        'ប្រវត្តិ': 'History',
        'តម្រង': 'Filters',
        'ស្វែងរក': 'Search',
        'ស្ថានភាព': 'Status',
        'សកម្មភាព': 'Actions',
        'កាលបរិច្ឆេទ': 'Date',
        'ចំនួន': 'Qty',
        'តម្លៃ': 'Price',
        'សរុប': 'Total',
        'កំណត់ចំណាំ': 'Notes',
        'បុគ្គលិក': 'Staff',
        'តួនាទី': 'Roles',
        'ទីតាំង': 'Location',
        'សាខា': 'Branches'
    };

    function lookupEn(str) {
        if (PHRASE_EN[str]) return PHRASE_EN[str];
        if (str.indexOf(' · ') !== -1) {
            var parts = str.split(' · ');
            var hit = false;
            var out = [];
            for (var i = 0; i < parts.length; i++) {
                var p = parts[i].trim();
                if (PHRASE_EN[p]) { out.push(PHRASE_EN[p]); hit = true; }
                else out.push(parts[i]);
            }
            if (hit) return out.join(' · ');
        }
        return '';
    }

    function getLang() { return lang; }
    function t(km, en) { return lang === 'en' && (en || lookupEn(km)) ? (en || lookupEn(km)) : km; }

    function applyAttrs(el) {
        for (var i = 0; i < ATTRS.length; i++) {
            var a = ATTRS[i];
            var enName = 'data-en-' + a;
            var kmName = 'data-km-' + a;
            if (!el.hasAttribute(enName)) {
                var cur = el.getAttribute(a);
                var trimmed = cur ? cur.trim() : '';
                var found = trimmed ? lookupEn(trimmed) : '';
                if (found) {
                    el.setAttribute(kmName, cur);
                    el.setAttribute(enName, found);
                } else {
                    continue;
                }
            }
            if (!el.hasAttribute(kmName)) el.setAttribute(kmName, el.getAttribute(a) || '');
            var v = el.getAttribute(lang === 'en' ? enName : kmName);
            if (el.getAttribute(a) !== v) el.setAttribute(a, v);
            if (a === 'value' && 'value' in el && el.value !== v) el.value = v;
        }
    }

    function applyEl(el) {
        if (!el || el.nodeType !== 1) return;
        if (el.hasAttribute('data-en')) {
            if (!el.hasAttribute('data-km')) el.setAttribute('data-km', el.textContent);
            var txt = lang === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-km');
            if (el.textContent !== txt) el.textContent = txt;
        }
        applyAttrs(el);
    }

    function applyTextNode(node) {
        var p = node.parentNode;
        if (!p || p.nodeType !== 1) return;
        if (SKIP_TAGS[p.tagName]) return;
        if (p.hasAttribute && p.hasAttribute('data-en')) return;
        if (p.closest && p.closest('.bms-lang-toggle')) return;

        var raw = node.__bmsKm !== undefined ? node.__bmsKm : node.nodeValue;
        if (!raw) return;
        var m = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
        if (!m || !m[2]) return;
        var en = lookupEn(m[2]);
        if (!en) return;
        if (node.__bmsKm === undefined) node.__bmsKm = raw;
        var next = lang === 'en' ? (m[1] + en + m[3]) : node.__bmsKm;
        if (node.nodeValue !== next) node.nodeValue = next;
    }

    function apply(root) {
        root = root || document;
        if (root.nodeType === 3) {
            applyTextNode(root);
            return;
        }
        var scope = root.nodeType === 9 ? (root.body || root.documentElement) : root;
        if (!scope) return;
        if (scope.nodeType === 1) applyEl(scope);
        if (scope.querySelectorAll) {
            var els = scope.querySelectorAll('[data-en],[placeholder],[title],[aria-label],[data-en-value]');
            for (var i = 0; i < els.length; i++) applyEl(els[i]);
        }
        if (typeof document !== 'undefined' && document.createTreeWalker) {
            var walker = document.createTreeWalker(scope, 4 /* NodeFilter.SHOW_TEXT */, null, false);
            var n;
            while ((n = walker.nextNode())) applyTextNode(n);
        }
    }

    function syncToggle() {
        var btns = document.querySelectorAll('.bms-lang-toggle button[data-lang]');
        for (var i = 0; i < btns.length; i++) {
            var on = btns[i].getAttribute('data-lang') === lang;
            btns[i].classList.toggle('is-active', on);
            btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
        }
    }

    function setLang(next) {
        if (next !== 'en' && next !== 'km') return;
        lang = next;
        try { localStorage.setItem(KEY, lang); } catch (e) {}
        document.documentElement.lang = lang;
        if (observer) observer.disconnect();
        apply(document);
        syncToggle();
        observe();
        document.dispatchEvent(new CustomEvent('bms:langchange', { detail: { lang: lang } }));
        window.dispatchEvent(new CustomEvent('bms:langchange', { detail: { lang: lang } }));
    }

    /* ---- toggle ---- */
    function buildToggle() {
        var wrap = document.createElement('div');
        wrap.className = 'bms-lang-toggle';
        wrap.setAttribute('role', 'group');
        wrap.setAttribute('aria-label', 'Language');
        wrap.innerHTML = '<button type="button" data-lang="km">KH</button><span aria-hidden="true">|</span><button type="button" data-lang="en">EN</button>';
        wrap.addEventListener('click', function (e) {
            var b = e.target.closest && e.target.closest('button[data-lang]');
            if (b) setLang(b.getAttribute('data-lang'));
        });
        return wrap;
    }

    function ensureToggle() {
        if (!document.body) return;
        var tg = document.querySelector('.bms-lang-toggle');
        var anchor = document.getElementById('darkModeToggleBtn');
        var hdr = anchor ? anchor.parentNode : null;
        if (!hdr) {
            var h = document.querySelector('body > header, #portalHeader, header');
            hdr = h ? (h.lastElementChild && h.lastElementChild.nodeType === 1 ? h.lastElementChild : h) : null;
        }
        if (!tg) { tg = buildToggle(); }
        if (hdr) {
            if (tg.parentNode !== hdr) {
                tg.classList.remove('bms-lang-toggle--fixed');
                hdr.insertBefore(tg, anchor && anchor.parentNode === hdr ? anchor : hdr.firstChild);
            }
        } else if (!tg.parentNode) {
            tg.classList.add('bms-lang-toggle--fixed');
            document.body.appendChild(tg);
        }
        syncToggle();
    }

    /* ---- observer ---- */
    var observer = null;
    function observe() {
        if (!observer || !document.body) return;
        observer.observe(document.body, { childList: true, subtree: true });
    }
    function startObserver() {
        if (typeof MutationObserver === 'undefined') return;
        observer = new MutationObserver(function (records) {
            observer.disconnect();
            for (var i = 0; i < records.length; i++) {
                var added = records[i].addedNodes;
                for (var j = 0; j < added.length; j++) {
                    var nd = added[j];
                    if (nd.nodeType === 1 && !(nd.classList && nd.classList.contains('bms-lang-toggle'))) apply(nd);
                    else if (nd.nodeType === 3) applyTextNode(nd);
                }
            }
            ensureToggle();
            observer.takeRecords();
            observe();
        });
        observe();
    }

    function init() {
        document.documentElement.lang = lang;
        apply(document);
        ensureToggle();
        startObserver();
    }

    window.BMSI18n = { getLang: getLang, setLang: setLang, t: t, apply: apply };
    window.t = t;

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
