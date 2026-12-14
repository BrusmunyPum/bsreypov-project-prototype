/* BMS i18n — Khmer / English, plain JS, no libraries.

   RULE: Khmer stays as the default text in the markup. Only add the English
   next to it with data-en* attributes. The Khmer original is saved the first
   time (data-km*) so the page can switch back.

   Attributes (element text):
     <span data-en="Sales">លក់</span>             -> textContent swapped
   Attributes (element attributes; originals saved as data-km-<attr>):
     data-en-placeholder, data-en-title, data-en-aria-label, data-en-value
     <input placeholder="ស្វែងរក" data-en-placeholder="Search">

   JS:
     BMSI18n.getLang()        -> 'km' | 'en'
     BMSI18n.setLang('en')    -> saves to localStorage 'bms.lang', re-applies, fires event
     BMSI18n.t(km, en)        -> string for the current language
     t(km, en)                -> same, global shortcut (for strings built in JS)
     BMSI18n.apply(root?)     -> translate a subtree manually

   Event:
     document.addEventListener('bms:langchange', e => e.detail.lang)
     (also dispatched on window). Re-render JS-built UI inside this listener.

   Dynamic nodes with data-en* are translated automatically (MutationObserver).
   The KH | EN toggle is injected into the portal header (next to the dark mode
   button); pages without a header get a small fixed toggle in a corner. */
(function () {
    'use strict';
    if (window.BMSI18n) return;

    var KEY = 'bms.lang';
    var ATTRS = ['placeholder', 'title', 'aria-label', 'value'];
    var lang = 'km';

    try {
        var saved = localStorage.getItem(KEY);
        if (saved === 'en' || saved === 'km') lang = saved;
    } catch (e) {}

    var PHRASE_EN = {
        'ទិដ្ឋភាពរួម': 'Overview',
        'សំណើ និងការពិនិត្យ': 'Approvals & Review',
        'របាយការណ៍ប្រតិបត្តិ OBM': 'OBM Executive Report',
        'របាយការណ៍ OBM & ចំណាយ': 'OBM Report & Expenses',
        'ប្រតិបត្តិការ OBM': 'OBM Operations',
        'ការកម្មង់ OBM/OCM': 'OBM/OCM Orders',
        'ដឹកជញ្ជូន និងប្រាក់ពីអ្នកដឹក': 'Delivery & COD',
        'ចាត់អ្នកដឹក និងប្រាក់ COD': 'Dispatch & COD',
        'ដឹកជូនភ្ញៀវ': 'Customer Delivery',
        'វិក្កយបត្រអ្នកផ្គត់ផ្គង់': 'Supplier Invoices',
        'វិក្កយបត្រលក់ដុំ': 'Wholesale Invoices (OWS)',
        'បញ្ជាទិញ': 'Purchase Orders',
        'ការបញ្ជាទិញ': 'Purchase Orders',
        'ស្តុកទំនិញ': 'Stock & Inventory',
        'ជិតផុតកំណត់': 'Near Expiry',
        'បំបែកប្រអប់ទៅរាយ': 'Unpack Box to Retail',
        'កាលវិភាគវេន': 'Monthly Roster & Shifts',
        'តារាងវត្តមានប្រចាំខែ និងកាលវិភាគវេន': 'Monthly Attendance & Shifts',
        'តារាងវត្តមានប្រចាំខែ (1–31 ថ្ងៃ)': 'Monthly Attendance (1–31)',
        'កាលវិភាគវេនបញ្ជរប្រចាំសប្តាហ៍': 'Weekly Register Shifts',
        'ដាក់ពាក្យសុំច្បាប់': 'Request Leave',
        'បោះពុម្ពពាក្យសុំច្បាប់': 'Print Leave Form',
        'ម៉ោងការងារ និងប្រាក់បៀវត្សរ៍': 'Attendance & Payroll',
        'ប្រាក់ខែបុគ្គលិក': 'Staff Payroll',
        'ប្រាក់បៀវត្សរ៍': 'Payroll',
        'តារាងសង្ខេប (4 ហត្ថលេខា)': 'Summary Sheet (4 Signatures)',
        'លិខិតធនាគារ RHB': 'RHB Bank Letter',
        'CSV ធនាគារ': 'Bank CSV',
        'គ្រប់ក្រុមហ៊ុនទាំងអស់': 'All Companies',
        'គ្រប់ធនាគារ': 'All Banks',
        'សាច់ប្រាក់': 'Cash',
        'របាយការណ៍ប្រតិបត្តិ CEO & OBM': 'CEO & OBM Executive Report',
        'របាយការណ៍ OBM & CEO': 'CEO & OBM Report',
        'សំណើចំណាយ (05_Cash_Out)': 'Cash-Out Expenses',
        'ផែនការទីផ្សារ (06_Marketing_Plan)': 'Marketing Plan',
        'បោះពុម្ពរបាយការណ៍ CEO': 'Print CEO Report',
        'បោះពុម្ព PO': 'Print PO',
        'បោះពុម្ព GRR': 'Print GRR',
        'វិក្កយបត្រ OWS': 'OWS Invoice',
        'បង្កាន់ដៃប្រាក់': 'Payment Receipt',
        'ស្ទីគ័រកេស': 'Box Sticker',
        'ប័ណ្ណដឹក': 'Delivery Note',
        'ចំណូល និងប្រាក់ចំណេញ': 'Revenue & Profit',
        'បុគ្គលិក និងតួនាទី': 'Staff & Roles',
        'ទំនិញ និងតម្លៃ': 'Products & Pricing',
        'កំណត់ហេតុសវនកម្ម': 'Audit Log',
        'អេសភី គ្រុប ប៊ីសនេស (ក្រុមហ៊ុនមេ)': 'SP GROUP BUSINESS (Main Company)',
        'SP GROUP BUSINESS · ផលិតផលសុខភាព និងសម្រស់': 'SP GROUP BUSINESS · Health & Beauty',
        'ឃ្លាំងកណ្តាល SP GROUP BUSINESS': 'SP GROUP BUSINESS Central Warehouse',
        'ហាង SP GROUP BUSINESS កណ្តាល': 'SP GROUP BUSINESS Central Store',
        'ហាង SP GROUP BUSINESS ទួលគោក': 'SP GROUP BUSINESS Toul Kork'
    };

    function getLang() { return lang; }
    function t(km, en) { return lang === 'en' && (en || PHRASE_EN[km]) ? (en || PHRASE_EN[km]) : km; }

    function applyEl(el) {
        if (el.nodeType !== 1) return;
        if (!el.hasAttribute('data-en') && el.children.length === 0) {
            var raw = (el.textContent || '').trim();
            if (raw && PHRASE_EN[raw]) {
                el.setAttribute('data-km', el.textContent);
                el.setAttribute('data-en', PHRASE_EN[raw]);
            }
        }
        if (el.hasAttribute('data-en')) {
            if (!el.hasAttribute('data-km')) el.setAttribute('data-km', el.textContent);
            var txt = lang === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-km');
            if (el.textContent !== txt) el.textContent = txt;
        }
        for (var i = 0; i < ATTRS.length; i++) {
            var a = ATTRS[i];
            var enName = 'data-en-' + a;
            if (!el.hasAttribute(enName)) continue;
            var kmName = 'data-km-' + a;
            if (!el.hasAttribute(kmName)) el.setAttribute(kmName, el.getAttribute(a) || '');
            var v = el.getAttribute(lang === 'en' ? enName : kmName);
            if (el.getAttribute(a) !== v) el.setAttribute(a, v);
            if (a === 'value' && 'value' in el && el.value !== v) el.value = v;
        }
    }

    var SELECTOR = '[data-en],[data-en-placeholder],[data-en-title],[data-en-aria-label],[data-en-value]';

    function apply(root) {
        root = root || document;
        if (root.nodeType === 1) applyEl(root);
        if (root.querySelectorAll) {
            var list = root.querySelectorAll(SELECTOR);
            for (var i = 0; i < list.length; i++) applyEl(list[i]);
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
            // stop observing while we mutate, so our own writes cannot re-trigger us
            observer.disconnect();
            for (var i = 0; i < records.length; i++) {
                var added = records[i].addedNodes;
                for (var j = 0; j < added.length; j++) {
                    if (added[j].nodeType === 1 && !(added[j].classList && added[j].classList.contains('bms-lang-toggle'))) apply(added[j]);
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
