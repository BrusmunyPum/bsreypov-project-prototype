/* i18n — Khmer (default) + English
   ─────────────────────────────────────────────────────────────
   Two ways to translate, both read the same dictionary (shared/i18n/en.js):

   1) Existing Khmer text needs NO change in the page. The dictionary maps the Khmer
      text -> English, and this file swaps text nodes and the attributes
      placeholder / title / aria-label / alt, also for content drawn later by JS.
        window.I18N_EN['ទំនិញ និងតម្លៃ'] = 'Items & prices'

   2) Text with numbers or names, and new code: use t(key, params).
        t('ទាញយក {n} ទំនិញ', { n: 5 })   // en: 'Export {n} items'
      Without an English entry, t() returns the Khmer text itself (safe fallback).

   Language menu: <div data-lang-menu></div> (flag dropdown)
   Switch language: setLang('en' | 'km') · saved in localStorage 'bms_lang'
   Event: window 'bms-lang-change' · Missing English text: i18nMissing() in console.
   Real system: the same keys move to km.json / en.json (ngx-translate). */
(function () {
    if (window.__bmsI18nLoaded) return;   // safe if the script tag appears twice
    window.__bmsI18nLoaded = true;
    const KEY = 'bms_lang';
    const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
    const KHMER = /[ក-៿]/;
    const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'PRE']);
    const origText = new WeakMap();   // text node -> original Khmer
    const origAttr = new WeakMap();   // element -> { attr: original Khmer }
    const missing = new Set();
    const origTitle = document.title;
    let lang = 'km';
    try { lang = localStorage.getItem(KEY) === 'en' ? 'en' : 'km'; } catch (e) {}
    let busy = false, observer = null;

    const dict = () => window.I18N_EN || {};
    const norm = s => s.replace(/\s+/g, ' ').trim();

    const NUM = /[$៛]?\d[\d,.:\/]*%?/g;
    const DATE_IN = new RegExp('(\\d{1,2}) (' + Object.keys({ 'មករា':1,'កុម្ភៈ':1,'មីនា':1,'មេសា':1,'ឧសភា':1,'មិថុនា':1,'កក្កដា':1,'សីហា':1,'កញ្ញា':1,'តុលា':1,'វិច្ឆិកា':1,'ធ្នូ':1 }).join('|') + ') (\\d{4})');
    const SEP = /(\s[·→]\s)/;
    const MONTHS = { 'មករា': 'Jan', 'កុម្ភៈ': 'Feb', 'មីនា': 'Mar', 'មេសា': 'Apr', 'ឧសភា': 'May', 'មិថុនា': 'Jun', 'កក្កដា': 'Jul', 'សីហា': 'Aug', 'កញ្ញា': 'Sep', 'តុលា': 'Oct', 'វិច្ឆិកា': 'Nov', 'ធ្នូ': 'Dec' };

    /* 1) exact text  2) rules in I18N_RULES  3) date like "14 ធ្នូ 2026"
       4) pieces joined with " · " or " → " (each Khmer piece looked up alone; names and Latin stay) */
    function translate(k, deep) {
        const d = dict();
        if (d[k] != null) return d[k];
        const tp = !deep && k.match(/^(.*?\S)(\s*[·:៖→,.…]+)$/);   // trailing separator: "ព័ត៌មាន ·"
        if (tp && KHMER.test(tp[1])) { const h = translate(tp[1], true); if (h != null) return h + tp[2]; }
        for (const [re, fn] of (window.I18N_RULES || [])) {
            const m = k.match(re);
            if (m) { const r = typeof fn === 'function' ? fn(...m.slice(1)) : k.replace(re, fn); if (r != null) return r; }
        }
        const dm = k.match(/^(\d{1,2}) (\S+) (\d{4})$/);
        if (dm && MONTHS[dm[2]]) return `${MONTHS[dm[2]]} ${dm[1]}, ${dm[3]}`;
        // dates inside a sentence: "ថ្ងៃប្រតិបត្តិការ 14 ធ្នូ 2026" -> "ថ្ងៃប្រតិបត្តិការ {D}"
        const dates = [];
        const k1 = k.replace(DATE_IN, (m, dd, mo, yy) => { dates.push(`${MONTHS[mo]} ${dd}, ${yy}`); return '{D}'; });
        if (dates.length && d[k1] != null) return d[k1].replace('{D}', dates[0]);
        // numbers and amounts: "37 នាទីមុន" is looked up as "{0} នាទីមុន"
        const args = [];
        const tpl = k.replace(NUM, m => { args.push(m); return '{' + (args.length - 1) + '}'; });
        if (args.length && d[tpl] != null) return fill(d[tpl], args);
        // pieces joined with " · " or " → ": each Khmer piece is looked up alone (names stay)
        if (!deep && SEP.test(k)) {
            let any = false;
            const out = k.split(SEP).map((part, i) => {
                if (i % 2 || !KHMER.test(part)) return part;
                const r = translate(part.trim(), true);
                if (r == null) { missing.add(part.trim()); return part; }
                any = true;
                return r;
            }).join('');
            return any ? out : null;
        }
        // last resort: every Khmer word in the text is in I18N_WORDS (units, short labels) -> swap word by word
        const W = window.I18N_WORDS || {};
        if (KHMER.test(k)) {
            let all = true;
            const out = k.replace(/[\u1780-\u17DA\u17DC-\u17FF]+/g, w => (W[w] != null ? W[w] : (all = false, w)));
            if (all) return out;
        }
        return null;
    }

    function lookup(khmer) {
        const k = norm(khmer);
        const r = translate(k);
        if (r != null) return r;
        if (KHMER.test(k)) missing.add(k);
        return null;
    }

    function fill(str, params) {
        return params ? str.replace(/\{(\w+)\}/g, (m, n) => (params[n] != null ? params[n] : m)) : str;
    }

    function t(khmer, params) {
        if (typeof params === 'string') return lang === 'en' ? params : khmer;   // t('បិទ', 'Close') also works
        const en = lang === 'en' ? translate(norm(khmer)) : null;
        return fill(en != null ? en : khmer, params);
    }

    function doText(node) {
        if (!origText.has(node)) {
            if (!KHMER.test(node.nodeValue)) return;
            origText.set(node, node.nodeValue);
        }
        const src = origText.get(node);
        if (lang === 'km') { if (node.nodeValue !== src) node.nodeValue = src; return; }
        const en = lookup(src);
        if (en == null) return;
        const lead = src.match(/^\s*/)[0], trail = src.match(/\s*$/)[0];
        const next = lead + en + trail;
        if (node.nodeValue !== next) node.nodeValue = next;
    }

    function doAttrs(el) {
        for (const a of ATTRS) {
            if (!el.hasAttribute || !el.hasAttribute(a)) continue;
            let saved = origAttr.get(el);
            if (!saved || !(a in saved)) {
                const v = el.getAttribute(a);
                if (!KHMER.test(v)) continue;
                if (!saved) { saved = {}; origAttr.set(el, saved); }
                saved[a] = v;
            }
            const src = saved[a];
            const en = lang === 'en' ? lookup(src) : null;
            const next = en != null ? en : src;
            if (el.getAttribute(a) !== next) el.setAttribute(a, next);
        }
    }

    function walk(root) {
        if (!root) return;
        if (root.nodeType === 3) { doText(root); return; }
        if (root.nodeType !== 1 || SKIP.has(root.tagName) || root.hasAttribute('data-lang-menu')) return;
        doAttrs(root);
        for (let c = root.firstChild; c; c = c.nextSibling) walk(c);
    }

    function apply(root) {
        busy = true;
        try { walk(root || document.body); } finally { busy = false; }
        if (observer) observer.takeRecords();   // drop records caused by our own writes
    }

    function setLang(l) {
        lang = l === 'en' ? 'en' : 'km';
        try { localStorage.setItem(KEY, lang); } catch (e) {}
        document.documentElement.lang = lang;
        apply(document.body);
        document.title = t(origTitle);
        syncSwitchers();
        window.dispatchEvent(new CustomEvent('bms-lang-change', { detail: { lang } }));
        window.dispatchEvent(new CustomEvent('bms:langchange', { detail: { lang } }));   // name used by charts.js / staff-actions.js
    }

    /* Flag dropdown: put <div data-lang-menu></div> anywhere (data-size="lg" for the login page).
       It shows the flag of the current language; click it to pick Khmer or English. */
    const ROOT = (() => { const c = document.currentScript; return c && c.src ? c.src.replace(/\/shared\/scripts\/i18n\.js(\?.*)?$/, '') : ''; })();
    const LANGS = [
        { id: 'km', name: 'ខ្មែរ', flag: ROOT + '/shared/assets/KH.svg' },
        { id: 'en', name: 'English', flag: ROOT + '/shared/assets/GB.svg' }
    ];
    const flagOf = id => (LANGS.find(l => l.id === id) || LANGS[0]).flag;

    function mountMenus() {
        document.querySelectorAll('[data-lang-menu]:not([data-mounted])').forEach(host => {
            host.setAttribute('data-mounted', '1');
            const lg = host.getAttribute('data-size') === 'lg';
            host.classList.add('relative', 'flex-shrink-0');
            host.innerHTML = `
                <button type="button" data-lang-btn aria-haspopup="menu" aria-expanded="false" aria-label="Language"
                    class="${lg ? 'p-1.5 mt-0' : 'w-10 h-10'} rounded-xl hover:bg-slate-100 flex items-center justify-center transition cursor-pointer">
                    <img data-lang-flag alt="" width="${lg ? 32 : 24}" height="${lg ? 24 : 18}" class="rounded-[3px] shadow-[0_0_0_1px_rgba(23,23,23,0.08)]" style="width:${lg ? 32 : 24}px;height:auto"/>
                </button>
                <div data-lang-list role="menu" class="hidden absolute right-0 top-full mt-1 min-w-[150px] bg-white rounded-xl shadow-2xl border border-slate-200 py-1 z-50 text-left">
                    ${LANGS.map(l => `<button type="button" role="menuitemradio" data-lang-opt="${l.id}"
                        class="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer">
                        <img src="${l.flag}" alt="" width="20" height="15" class="rounded-[2px] shadow-[0_0_0_1px_rgba(23,23,23,0.08)]" style="width:20px;height:auto"/>
                        <span class="flex-1 text-left">${l.name}</span>
                        <i class="fas fa-check text-xs text-emerald-600" data-lang-check></i></button>`).join('')}
                </div>`;
        });
        syncSwitchers();
    }

    function syncSwitchers() {
        document.querySelectorAll('[data-lang-menu]').forEach(host => {
            const img = host.querySelector('[data-lang-flag]');
            if (img && img.getAttribute('src') !== flagOf(lang)) img.setAttribute('src', flagOf(lang));
            host.querySelectorAll('[data-lang-opt]').forEach(o => {
                const on = o.getAttribute('data-lang-opt') === lang;
                o.setAttribute('aria-checked', on);
                const c = o.querySelector('[data-lang-check]');
                if (c) c.style.visibility = on ? 'visible' : 'hidden';
            });
        });
    }

    function closeMenus(except) {
        document.querySelectorAll('[data-lang-list]').forEach(l => {
            if (l === except) return;
            l.classList.add('hidden');
            const b = l.parentNode.querySelector('[data-lang-btn]');
            if (b) b.setAttribute('aria-expanded', 'false');
        });
    }

    document.addEventListener('click', e => {
        const opt = e.target.closest && e.target.closest('[data-lang-opt]');
        if (opt) { closeMenus(); setLang(opt.getAttribute('data-lang-opt')); return; }
        const btn = e.target.closest && e.target.closest('[data-lang-btn]');
        if (btn) {
            const list = btn.parentNode.querySelector('[data-lang-list]');
            closeMenus(list);
            const open = list.classList.toggle('hidden') === false;
            btn.setAttribute('aria-expanded', open);
            return;
        }
        closeMenus();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenus(); });

    function start() {
        document.documentElement.lang = lang;
        if (lang === 'en') document.title = t(origTitle);
        mountMenus();
        apply(document.body);
        // Content added later (JS render, modals, toasts) is translated as it appears
        observer = new MutationObserver(muts => {
            if (busy) return;
            busy = true;
            try {
                for (const m of muts) {
                    if (m.type === 'characterData') doText(m.target);
                    else if (m.type === 'attributes') doAttrs(m.target);
                    else m.addedNodes.forEach(walk);
                }
            } finally { busy = false; }
            mountMenus();
            observer.takeRecords();
        });
        // observe() returns undefined: keep the observer itself, not its result
        observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    }

    window.I18N_MONTHS = MONTHS;
    window.t = t;
    window.getLang = () => lang;
    window.setLang = setLang;
    window.toggleLang = () => setLang(lang === 'en' ? 'km' : 'en');
    window.i18nApply = apply;
    window.i18nMissing = () => { const a = [...missing]; console.log(a.length + ' Khmer texts without English'); return a; };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();
