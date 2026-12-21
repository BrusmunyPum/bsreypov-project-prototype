/* i18n — Khmer (default) + English
   ─────────────────────────────────────────────────────────────
   Two ways to translate, reading PHRASE_EN (built-in v18 & standalone dictionary)
   plus shared/i18n/en*.js (window.I18N_EN, window.I18N_RULES, window.I18N_WORDS):

   1) Existing Khmer text needs NO change in the page. The dictionary maps the Khmer
      text -> English, and this file swaps text nodes and the attributes
      placeholder / title / aria-label / alt, also for content drawn later by JS.
        window.I18N_EN['ទំនិញ និងតម្លៃ'] = 'Items & prices'

   2) Text with numbers or names, and new code: use t(key, params).
        t('ទាញយក {n} ទំនិញ', { n: 5 })   // en: 'Export 5 items'
        t('បិទ', 'Close')                // en: 'Close'
      Without an English entry, t() returns the Khmer text itself (safe fallback).

   Language switchers:
     - <div data-lang-menu></div> (flag dropdown on login & portal headers)
     - <div class="bms-lang-toggle">...</div> (compact KH | EN pill on standalone pages)
   Switch language: setLang('en' | 'km') · saved in localStorage 'bms_lang' & 'bms.lang'
   Events: window 'bms-lang-change' & 'bms:langchange' · Missing English text: i18nMissing(). */
(function () {
    'use strict';
    if (window.__bmsI18nLoaded || window.BMSI18n) {
        if (window.BMSI18n && window.BMSI18n.getLang() === 'en') window.BMSI18n.apply(document);
        return;
    }
    window.__bmsI18nLoaded = true;

    const KEY = 'bms_lang';
    const KEY_ALT = 'bms.lang';
    const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
    const KHMER = /[ក-៿]/;
    const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'PRE']);
    const origText = new WeakMap();   // text node -> original Khmer
    const origAttr = new WeakMap();   // element -> { attr: original Khmer }
    const missing = new Set();
    const origTitle = typeof document !== 'undefined' ? (document.title || '') : '';
    let lang = 'km';
    try {
        const saved = localStorage.getItem(KEY) || localStorage.getItem(KEY_ALT);
        lang = saved === 'en' ? 'en' : 'km';
    } catch (e) {}
    let busy = false, observer = null;

    const MONTHS = {
        'មករា': 'Jan', 'កុម្ភៈ': 'Feb', 'មីនា': 'Mar', 'មេសា': 'Apr',
        'ឧសភា': 'May', 'មិថុនា': 'Jun', 'កក្កដា': 'Jul', 'សីហា': 'Aug',
        'កញ្ញា': 'Sep', 'តុលា': 'Oct', 'វិច្ឆិកា': 'Nov', 'ធ្នូ': 'Dec'
    };
    window.I18N_MONTHS = MONTHS;

    const PHRASE_EN = {
        // Document titles
        'ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម': 'Business Management System',
        'ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម - បូតកម្មង់ Telegram': 'Business Management System - Telegram Order Bot',
        'ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម - សារបូត Telegram': 'Business Management System - Telegram Staff Bot',
        'ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម - អេក្រង់អតិថិជន': 'Business Management System - Customer Display',
        'ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម (BMS) - អេក្រង់ផ្ទះបាយ': 'Business Management System (BMS) - Kitchen Display',
        'ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម (BMS) - ការណែនាំគំរូបង្ហាញ': 'Business Management System (BMS) - Demo Walkthrough Guide',
        'ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម - ចលនាសាច់ប្រាក់': 'Business Management System - Cash Movements',

        // Navigation, hubs & scope
        'ទិដ្ឋភាពរួម': 'Overview',
        'ទាំងអស់': 'All',
        'សំណើ និងការពិនិត្យ': 'Approvals & Review',
        'របាយការណ៍': 'Reports',
        'ទំនិញ និងកាតាឡុក': 'Products & Catalog',
        'ទំនិញ និងតម្លៃ': 'Products & Pricing',
        'ទំនិញ និងតម្លៃសាខា': 'Branch Items & Pricing',
        'អាជីវកម្ម និងសាខា': 'Businesses & Sites',
        'ប្រភេទអាជីវកម្ម និងទីតាំង': 'Business Types & Sites',
        'បុគ្គលិក និងតួនាទី': 'Staff & Roles',
        'អ្នកផ្គត់ផ្គង់ និងវិក្កយបត្រ': 'Suppliers & Bills',
        'ការកំណត់': 'Settings',
        'កំណត់ហេតុសវនកម្ម': 'Audit Log',
        'កំណត់ហេតុសកម្មភាព': 'Activity Log',
        'ចូលធ្វើការនៅទីតាំង': 'Work at a Site',
        'ទីតាំងផ្សេងទៀត…': 'Other Sites…',
        'ទិដ្ឋភាពម្ចាស់ក្រុមហ៊ុន': 'Owner View',
        'ចូលគ្រប់គ្រងទីតាំង…': 'Manage a Site…',
        'តម្រងទិន្នន័យ': 'Filter Data',
        'តម្រងទិន្នន័យ · ម៉ឺនុយនៅដដែល': 'Filter data · menu stays the same',
        'បង្ហាញសាខា': 'Show branches',
        'ចូលគ្រប់គ្រងទីតាំង · ម៉ឺនុយប្តូរទៅការងារទីតាំងនោះ': 'Manage a site · the menu switches to that site\'s work',
        'ជម្រះតម្រង · មើលទាំងអស់': 'Clear filter · show all',
        'មើលទាំងអស់': 'View all',
        'តម្រងទិន្នន័យ · មិនប្តូរម៉ឺនុយ': 'Filter data · menu stays the same',
        'ចុចសាខា ដើម្បីត្រង': 'click a branch to filter',
        'កំពុងមើលតែ': 'Showing only',
        'ផ្ទាំងកម្មវិធី BMS': 'BMS Apps Home',
        'ផ្ទាំងគ្រប់គ្រង': 'Dashboard',
        'កម្មវិធី': 'Apps',
        'ចាកចេញ': 'Sign Out',
        'ចាកចេញពីប្រព័ន្ធ': 'Sign Out',
        'ត្រឡប់ទៅផ្ទាំងដើម': 'Back to Home',
        'ប្តូរពន្លឺ/ងងឹត': 'Toggle Light / Dark Mode',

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
        'អ្នកគ្រប់គ្រង': 'Managers',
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
        'ក្រុមបុគ្គលិកសាខា': 'Branch Staff',
        'ភ្ញៀវ': 'Customers',

        // v18 SP Clinic service category & SKUs
        'សេវាពិគ្រោះ និងពិនិត្យ': 'Consultations & Screening',
        'ពិគ្រោះសុខភាពបន្តពូជ និងអរម៉ូន (SP Clinic)': 'Fertility & Hormonal Consultation (SP Clinic)',
        'ពិនិត្យ និងតាមដានសុខភាពស្ត្រី': 'Women Wellness Screening & Follow-up',
        'ពិគ្រោះការពារសុខភាពមូលដ្ឋាន (SP Prevention)': 'Preventive Health Consultation (SP Prevention)',
        'ពិនិត្យសន្ទស្សន៍សុខភាព និងអាហារូបត្ថម្ភ': 'Health Index & Nutrition Assessment',
        'តាមដានលទ្ធផលក្រោយប្រើផលិតផល': 'Post-Regimen Follow-up Consultation',
        'សេវាកម្ម': 'Service',
        'សេវាគ្លីនិក': 'Clinic Service',
        'មិនតាមដានស្តុក': 'Non-stock service',
        'មិនកាត់ស្តុក': 'No stock deduction',
        'ដង': 'session',

        // v18 Clinical notes, follow-up & restaurant void outcome strings
        'កំណត់ត្រាពិគ្រោះ និងណែនាំ': 'Consultation & Regimen Notes',
        'ថ្ងៃណាត់តាមដានបន្ទាប់': 'Next Follow-up Date',
        'ពិគ្រោះ និងតាមដានសុខភាព': 'Consultation & Health Follow-up',
        'ពិគ្រោះ និងតាមដានសុខភាព (ស្រេចចិត្ត)': 'Consultation & Health Follow-up (Optional)',
        'កែប្រែព័ត៌មានពិគ្រោះ និងតាមដាន': 'Edit Consultation & Follow-up',
        'កត់ត្រាការណែនាំ ឬផលិតផលដែលកំពុងប្រើប្រាស់': 'Record regimen guidance or products currently used',
        'ទម្រង់ YYYY-MM-DD (ឧ. 2026-12-28) · ទុកទទេបើមិនកំណត់': 'Format YYYY-MM-DD (e.g. 2026-12-28) · leave blank if none',
        'សូមបញ្ចូលថ្ងៃណាត់តាមទម្រង់ YYYY-MM-DD (ឧ. 2026-12-28)': 'Please enter follow-up date as YYYY-MM-DD (e.g. 2026-12-28)',
        'កាលបរិច្ឆេទមិនត្រឹមត្រូវ': 'Invalid date',
        'ថ្ងៃណាត់៖': 'Follow-up:',
        'មិនអាចរក្សាទុកព័ត៌មានអតិថិជនបានទេ': 'Could not save customer clinical notes',
        'មិនទាន់មានកំណត់ត្រា': 'No notes recorded yet',
        'ឧ. ណែនាំរបៀបប្រើប្រាស់ផលិតផល និងការថែទាំសុខភាព...': 'e.g. Product usage instructions & wellness regimen...',
        'ជម្រះថ្ងៃណាត់': 'Clear follow-up date',
        'សេវាពិគ្រោះ': 'Consultation service',
        'ណែនាំប្រើតាមកាលវិភាគ ២ ដងក្នុងមួយថ្ងៃ និងតាមដានលទ្ធផលក្រោយ ១៤ ថ្ងៃ': 'Recommended twice-daily regimen with follow-up assessment after 14 days',
        'ព័ត៌មានពិគ្រោះ និងណាត់តាមដាន': 'Consultation & Follow-up Info',
        'ព័ត៌មានពិគ្រោះគ្លីនិក (SP Clinic / SP Prevention)': 'Clinical Consultation (SP Clinic / SP Prevention)',
        'កំណត់ត្រាគ្លីនិក និងការណាត់តាមដាន': 'Clinical Notes & Follow-up',
        'កែកំណត់ត្រាពិគ្រោះ': 'Edit Consultation Notes',
        'កែកំណត់ត្រាពិគ្រោះ និងថ្ងៃណាត់': 'Edit Consultation Notes & Follow-up',
        'មិនទាន់មានកំណត់ត្រាពិគ្រោះ': 'No consultation notes recorded',
        'មិនមានថ្ងៃណាត់បន្ទាប់': 'No follow-up date scheduled',
        'មិនកំណត់': 'Not set',
        'ធ្វើរួចហើយ · មិនបញ្ចូលគ្រឿងផ្សំចូលស្តុកវិញ': 'Already Prepared · Do Not Restock Ingredients',
        'មិនទាន់ធ្វើ · បញ្ចូលគ្រឿងផ្សំចូលស្តុកវិញ': 'Not Yet Prepared · Return Ingredients to Stock',
        'ម្ហូប ឬភេសជ្ជៈបានធ្វើរួច (គ្រឿងផ្សំត្រូវបានប្រើប្រាស់)': 'Dish or drink was already prepared (ingredients consumed)',
        'ផ្ទះបាយមិនទាន់ធ្វើ គ្រឿងផ្សំត្រឡប់ចូលស្តុក': 'Kitchen has not prepared it yet; ingredients return to stock',
        'ម្ហូបក្នុងវិក្កយបត្រនេះបានធ្វើរួចហើយឬនៅ?': 'Were the dishes on this receipt already prepared?',
        'តើម្ហូប ឬភេសជ្ជៈបានធ្វើរួចហើយឬនៅ?': 'Has the dish or drink already been prepared?',
        'ស្ថានភាពម្ហូបពេលលុបវិក្កយបត្រ': 'Dish Preparation Status for Void',
        'ធ្វើរួចហើយ': 'Already Prepared',
        'មិនទាន់ធ្វើ': 'Not Yet Prepared',

        // v18 Safe cash, COD handovers, wholesale cash inflows & PO over-billing
        'ចលនាសាច់ប្រាក់': 'Cash Movements',
        'ទូដែក ប្រាក់បាតថត ការផ្ទេរ និងប្រាក់ចំណាយ': 'Safe balance, till floats, drops, COD & payouts',
        'កត់ត្រាចលនាថ្មី': 'Record Cash Movement',
        'ទូដែក': 'Safe',
        'ទូដែក · ដុល្លារ': 'Safe · USD',
        'ទូដែក · រៀល': 'Safe · KHR',
        'គណនាពីចលនាទាំងអស់': 'Calculated from all movements',
        'រួមបញ្ចូល COD និងលក់ដុំសាច់ប្រាក់': 'Includes settled COD & wholesale cash',
        'រួមបញ្ចូលប្រាក់ COD និងលក់ដុំសាច់ប្រាក់': 'Includes settled COD & wholesale cash',
        'រួមបញ្ចូលប្រាក់ COD ពីអ្នកដឹក និងសាច់ប្រាក់លក់ដុំ': 'Includes rider COD handovers & wholesale cash',
        'ផ្ទេររង់ចាំទទួល': 'Pending Safe Drops',
        'ត្រូវរាប់ និងបញ្ជាក់': 'Count & confirm required',
        'ប្រាក់ចំណាយថ្ងៃនេះ': 'Payouts Today',
        'ផ្ទេរចូលទូដែករង់ចាំទទួល': 'Safe Drops Awaiting Confirmation',
        'រាប់ និងទទួល': 'Count & Receive',
        'ពេលវេលា': 'Time',
        'ប្រភេទ': 'Type',
        'បញ្ជរ · វេន': 'Register · Shift',
        'ដុល្លារ': 'USD',
        'រៀល': 'KHR',
        'ធ្វើដោយ': 'Created By',
        'ទទួលដោយ': 'Received By',
        'ចេញប្រាក់បាតថត': 'Opening Float',
        'ផ្ទេរចូលទូដែក': 'Safe Drop',
        'ដកប្រាក់ចំណាយ': 'Cash Payout',
        'បញ្ចូលប្រាក់បន្ថែម': 'Cash Pay-In',
        'ដាក់ប្រាក់ចូលធនាគារ': 'Bank Deposit',
        'ដាក់ប្រាក់ប្រចាំថ្ងៃ': 'Daily bank deposit',
        'រង់ចាំទទួល': 'Awaiting Receipt',
        'បានបញ្ជាក់': 'Confirmed',
        'គ្មានចលនាសាច់ប្រាក់': 'No cash movements',
        'សូមប្តូរប្រភេទ ឬជួរកាលបរិច្ឆេទ': 'Try changing the movement type or date range',
        'ជម្រះតម្រង': 'Clear Filters',
        'បញ្ជាក់ការទទួលប្រាក់ផ្ទេរចូលទូដែក': 'Confirm Safe Drop Receipt',
        'ដុល្លាររាប់បាន': 'Counted USD',
        'រៀលរាប់បាន': 'Counted KHR',
        'បញ្ជាក់ការទទួល': 'Confirm Receipt',
        'ប្រាក់ COD ពីអ្នកដឹក': 'Rider COD Handover',
        'ទទួលប្រាក់ COD ពីអ្នកដឹក': 'Rider COD Handover',
        'ប្រគល់ប្រាក់ COD': 'COD Cash Handover',
        'ប្រគល់ប្រាក់ COD ពីអ្នកដឹក': 'Rider COD Cash Handover',
        'ប្រាក់ប្រគល់ COD': 'COD Cash Handover',
        'ប្រាក់ពីអ្នកដឹក (COD)': 'Rider Cash (COD)',
        'ប្រាក់ COD ចូលទូដែក': 'COD Cash to Safe',
        'ប្រាក់ COD បានផ្ទៀងផ្ទាត់': 'Settled COD Cash',
        'ប្រាក់ COD': 'COD Cash',
        'លក់ដុំសាច់ប្រាក់': 'Wholesale Cash',
        'សាច់ប្រាក់លក់ដុំ': 'Wholesale Cash',
        'សាច់ប្រាក់លក់ដុំ (OWS)': 'Wholesale Cash (OWS)',
        'សាច់ប្រាក់ · វិក្កយបត្រលក់ដុំ': 'Cash · Wholesale Invoice',
        'ផ្ទៀងផ្ទាត់សមតុល្យទូដែក': 'Safe Balance Reconciliation',
        'បូកបញ្ចូលប្រាក់បិទវេន POS · ប្រាក់ផ្ទេរចូលទូដែក · ប្រាក់ពីអ្នកដឹក (COD) · សាច់ប្រាក់វិក្កយបត្រលក់ដុំ (OR)': 'Includes closed POS shifts · safe drops · rider cash (COD) · wholesale cash receipts (OR)',
        'ដើមគ្រា + វេន និងផ្ទេរចូល': 'Opening + Shifts & Drops',
        'ដងប្រគល់ចូលទូដែក': 'handovers to safe',
        'បង្កាន់ដៃ (OR)': 'receipts (OR)',
        'ដកបាតថត និងដាក់ធនាគារ': 'Floats Issued & Bank Deposits',
        'សមតុល្យទូដែកបច្ចុប្បន្ន': 'Current Safe Balance',
        'បង់ផ្ទាល់នៅការិយាល័យ': 'Paid in cash at office',
        'ប្រគល់ប្រាក់វេនព្រឹកគ្រប់ចំនួន': 'Morning shift COD handed over in full',
        'ទទួលប្រាក់លក់ដុំ (សាច់ប្រាក់)': 'Wholesale Cash Receipt',
        'ទទួលសាច់ប្រាក់លក់ដុំ': 'Wholesale Cash Receipt',
        'ទទួលប្រាក់សុទ្ធពីវិក្កយបត្រលក់ដុំ': 'Wholesale Invoice Cash Receipt',
        'បង្កាន់ដៃលក់ដុំ (សាច់ប្រាក់)': 'Wholesale Cash Receipt',
        'ចំណូលសាច់ប្រាក់លក់ដុំ': 'Wholesale Cash Inflow',
        'សាច់ប្រាក់ចូលទូដែក (COD និងលក់ដុំ)': 'Safe Cash Inflows (COD & Wholesale)',
        'ចំណូលសាច់ប្រាក់ផ្សេងទៀតក្នុងទូដែក': 'Other Safe Cash Inflows',
        'ប្រាក់ COD និងលក់ដុំសាច់ប្រាក់': 'Rider COD & Wholesale Cash',
        'គិតច្រើនជាងទទួល': 'Billed More Than Received',
        'គិតតិចជាងទទួល': 'Billed Less Than Received',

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

        // Products, Categories, Stock, Expiry & Unpack
        'FENNA និង SP': 'FENNA & SP',
        'ខ្សែដៃថាមពល': 'Energy Bracelets',
        'ម្ហូប': 'Food',
        'កាហ្វេ': 'Coffee',
        'តែ និងភេសជ្ជៈ': 'Tea & Drinks',
        'នំ': 'Bakery',
        'ភេសជ្ជៈដប': 'Bottled Drinks',
        'គ្រឿងផ្សំ': 'Ingredients',
        'សម្លៀកបំពាក់': 'Apparel',
        'ទំនិញក្រុមហ៊ុន': 'Company Items',
        'កាតាឡុកអាជីវកម្ម': 'Business Catalog',
        'បន្ថែមទំនិញ': 'Add Items',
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
        'ប្រព័ន្ធគិតលុយ (POS)': 'POS Terminal',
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

        // Common buttons, dialogs, headers & statuses
        'រក្សាទុក': 'Save',
        'បោះបង់': 'Cancel',
        'យល់ព្រម': 'Confirm',
        'បន្ត': 'Continue',
        'បិទ': 'Close',
        'បើក': 'Open',
        'មើល': 'View',
        'បន្ថែម': 'Add',
        'ដក': 'Remove',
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
        'សរុបរង': 'Subtotal',
        'កំណត់ចំណាំ': 'Notes',
        'បុគ្គលិក': 'Staff',
        'តួនាទី': 'Roles',
        'ទីតាំង': 'Location',
        'សាខា': 'Branches',
        'គ្មាន': 'None',
        'អស់': 'Sold Out',
        'បញ្ជាក់ការប្រតិបត្តិ': 'Confirm Action',
        'តើលោកអ្នកពិតជាចង់បន្តសកម្មភាពនេះមែនទេ?': 'Are you sure you want to proceed?',

        // Standalone 1 & 2: Telegram Customer Mini App (order.html) & Staff Bot (staff.html)
        'គំរូបង្ហាញ · ប្រព័ន្ធពិតរត់ក្នុង Telegram ផ្ទាល់ (Mini App និងបូត) · ទិន្នន័យទៅប្រព័ន្ធតែមួយ': 'Demo preview · Production runs natively inside Telegram (Mini App & Bot) · Shared live database',
        'ឬមកយកផ្ទាល់': 'or Self-Pickup',
        'ដឹកដល់ផ្ទះ': 'Home Delivery',
        'មកយកផ្ទាល់': 'Self-Pickup',
        'ឈ្មោះ': 'Name',
        'លេខទូរស័ព្ទ': 'Phone Number',
        'អាសយដ្ឋាន': 'Address',
        'ផ្ទះលេខ ផ្លូវ សង្កាត់': 'House No., Street, Sangkat',
        'ផ្ញើទីតាំងរបស់ខ្ញុំ (Telegram)': 'Share My Location (Telegram)',
        'បានផ្ញើទីតាំង': 'Location Shared',
        'បង់ពេលទទួល': 'Cash on Delivery',
        'បង់ពេលដឹកដល់': 'Cash on Delivery',
        'បង់ពេលដឹកដល់ (COD)': 'Cash on Delivery (COD)',
        'បង់តាម KHQR រួច': 'Paid via KHQR',
        'កាដូ/ថែមជូន ($0)': 'Gift / Promo ($0)',
        'ស្កេនដោយកម្មវិធីធនាគារណាមួយ · ប្រព័ន្ធពិតផ្ទៀងផ្ទាត់ការបង់ដោយស្វ័យប្រវត្តិ': 'Scan with any banking app · Auto-verified in production',
        'បានបង់': 'Paid',
        'បង់រួច': 'Paid',
        'គំរូ៖ ចុចពេលបង់រួច': 'Demo: Tap After Paying',
        'ទំនិញ': 'Items',
        'ថ្លៃដឹក': 'Delivery Fee',
        'សូមបញ្ចូលឈ្មោះ': 'Please enter your name',
        'លេខទូរស័ព្ទមិនត្រឹមត្រូវ': 'Invalid phone number',
        'សូមបញ្ចូលអាសយដ្ឋាន ឬផ្ញើទីតាំង': 'Please enter an address or share location',
        'សូមបង់តាម KHQR ជាមុន': 'Please complete KHQR payment first',
        'ផ្ញើរួច · រង់ចាំហាងទទួល': 'Sent · Waiting for Store Acceptance',
        'ហាងកំពុងរៀបចំ': 'Store Preparing Order',
        'រួចរាល់': 'Ready',
        'កំពុងដឹក': 'Out for Delivery',
        'ទទួលបាន': 'Completed',
        'រកមិនឃើញការកម្មង់': 'Order not found',
        'ការកម្មង់': 'Order',
        'ថ្មី · រង់ចាំទទួល': 'New · Awaiting Acceptance',
        'បានទទួល': 'Accepted',
        'កំពុងរៀបចំ': 'Preparing',
        'រង់ចាំចាត់អ្នកដឹក': 'Ready to Dispatch',
        'បានចាត់អ្នកដឹក': 'Rider Assigned',
        'ដឹកដល់': 'Delivered',
        'ភ្ញៀវមកយករួច': 'Picked Up',
        'ដឹកមិនដល់': 'Delivery Failed',
        'ទំនិញត្រឡប់មកហាង': 'Returned to Store',
        'ប្រាក់នឹងបង្វិលជូនវិញ': 'Payment will be refunded',
        'បានមកយក': 'Picked Up',
        'រួចរាល់ · អញ្ជើញមកយក': 'Ready · Available for Pickup',
        'ស្ថានភាពធ្វើបច្ចុប្បន្នភាពដោយស្វ័យប្រវត្តិ · បូតផ្ញើសារមកអ្នកពេលស្ថានភាពប្តូរ': 'Status updates automatically · Bot notifies you on each update',
        'គំរូ៖ បើកផ្ទាំងបុគ្គលិកដើម្បីទទួលការកម្មង់នេះ': 'Demo: Open Staff Orders Screen to Accept This Order',
        'ការកម្មង់របស់ខ្ញុំ': 'My Orders',
        'មិនទាន់មានការកម្មង់': 'No orders yet',
        'ត្រឡប់ទៅម៉ឺនុយ': 'Back to Menu',
        'មើលកន្ត្រក': 'View Cart',
        'កម្មង់': 'Place Order',
        'កម្មង់ម្តងទៀត': 'Order Again',
        'មិនទាន់មានសារ': 'No messages yet',
        '✅ ទទួល': '✅ Accept',
        '❌ បដិសេធ': '❌ Reject',
        'បើកមើល និងអនុម័ត': 'Open & Review Approval',
        'ទំនិញអស់': 'Out of stock',
        'ហួសតំបន់ដឹក': 'Outside delivery zone',
        'ហាងជិតបិទ': 'Store closing soon',

        // Seeded Telegram Staff Notifications (TG-SEED-01..11)
        '🛎 ការកម្មង់ថ្មី #014 · ចាន់ ស្រីនាង · $20.80 · បង់ពេលដឹកដល់': '🛎 New Order #014 · Chan Sreyneang · $20.80 · Cash on Delivery',
        '🛎 ការកម្មង់ថ្មី #009 · ស្រី នីតា · $10.00 · បង់តាម KHQR រួច': '🛎 New Order #009 · Srey Nita · $10.00 · Paid via KHQR',
        '🔐 សំណើប្រគល់ទំនិញវិញ $4.20 · ស៊ាង ស្រីល័ក្ខ (POS-04) · រង់ចាំអនុម័ត': '🔐 Return Request $4.20 · Seang Sreyleak (POS-04) · Pending Approval',
        '🛵 គឹម សុផាត៖ ការកម្មង់ #008 បានចាត់អ្នកដឹក កែវ សំណាង (096 771 205)': '🛵 Kim Sophat: Order #008 assigned to rider Keo Samnang (096 771 205)',
        '✅ ម៉ៅ ចាន់ថន៖ ហាងបានទទួលការកម្មង់ #007 · កំពុងដឹកជូនលោកអ្នក': '✅ Mao Chanthon: Store accepted Order #007 · Out for delivery to you',
        '🛵 លោក ដារ៉ា៖ ម្ហូប #005 ចេញដឹកហើយដោយ ស៊ុន វិបុល (012 640 118)': '🛵 Mr. Dara: Order #005 is on the way with Sun Vibol (012 640 118)',
        '⚠️ វិក្កយបត្រ ក្រុមហ៊ុន ភេសជ្ជៈកម្ពុជា KB-99210 ខុសតម្លៃពីការបញ្ជាទិញ ($0.42 → $0.48) · រង់ចាំម្ចាស់ក្រុមហ៊ុនអនុម័ត': '⚠️ Supplier Bill Cambodia Beverage Co. KB-99210 price differs from PO ($0.42 → $0.48) · Awaiting CEO approval',
        '📦 ទំនិញជិតអស់៖ ទឹកដោះគោ ដាច់ឡាក់ · នំប៉័ង សាំងវិច · កាសស្តាប់ចម្រៀង · សូមពិនិត្យបញ្ជាទិញ': '📦 Low stock alert: Dutch Mill Milk · Sandwich Bread · Earphones · Please review purchase orders',
        '📦 សាខាសែនសុខ៖ ទំនិញជិតអស់ 2 មុខ · សំណើស្តុកកំពុងរង់ចាំឃ្លាំងរៀបចំ': '📦 Sen Sok Branch: 2 low-stock items · Stock request awaiting warehouse picking',
        '🌙 បិទស្តុកប្រចាំថ្ងៃ (ភោជនីយដ្ឋាន បឹងកេងកង)៖ រាប់ 21 មុខ · មិនបានរាប់ 2 មុខ · ខ្វះ 4 មុខ': '🌙 Daily Stock Close (H4 Restaurant BKK): 21 counted · 2 uncounted · 4 variances',
        '📊 សង្ខេបប្រចាំថ្ងៃ SP Group Business៖ លក់សរុបគ្រប់សាខា $2,418.65 · 642 វិក្កយបត្រ · ដឹកជញ្ជូន 18 ជើង': '📊 Daily Summary SP GROUP BUSINESS: Total sales across branches $2,418.65 · 642 receipts · 18 deliveries',

        // Standalone 3: Kitchen Display (kitchen.html) & Sold Out Modal
        'អេក្រង់ផ្ទះបាយ': 'Kitchen Display',
        'អេក្រង់បារភេសជ្ជៈ': 'Beverage Bar Display',
        'ផ្ទះបាយ': 'Kitchen',
        'បារភេសជ្ជៈ': 'Beverage Bar',
        'ថ្មី': 'New',
        'កំពុងធ្វើ': 'Preparing',
        'រួចរាល់ · រង់ចាំយក': 'Ready · Awaiting Pickup',
        'ចាប់ផ្តើមធ្វើ': 'Start Preparing',
        'បានយកចេញ': 'Served',
        'ត្រឡប់ទៅស្ថានភាពមុន': 'Recall to Previous Stage',
        'ទាន់ពេលទាំងអស់': 'All on Time',
        'ចុចប៊ូតុងដើម្បីប្តូរស្ថានភាព': 'Tap ticket button to advance status',
        'មុខម្ហូបអស់': 'Sold Out Items',
        'គ្រប់គ្រងមុខម្ហូបអស់': 'Manage Sold Out Items',
        'មុខម្ហូបទាំងអស់កំពុងមាន': 'All menu items are currently available',
        'ស្វែងរកមុខម្ហូប ឬភេសជ្ជៈ…': 'Search dishes or drinks…',
        'អស់ · បើកវិញ': 'Sold Out · Make Available',
        'មាន · បិទអស់': 'Available · Mark Sold Out',
        'រកមិនឃើញមុខម្ហូប': 'No menu items found',
        'ម្ហូបខូច': 'Record Waste',
        'បិទស្តុក': 'Daily Stock Close',
        'តើលោកអ្នកពិតជាចង់ចាកចេញពីអេក្រង់ផ្ទះបាយមែនទេ?': 'Are you sure you want to sign out of the Kitchen Display?',
        'សាខានេះមិនប្រើអេក្រង់ផ្ទះបាយ': 'Kitchen Display is not enabled for this location',
        'ម្ចាស់ក្រុមហ៊ុនបើកនៅ «ប្រភេទអាជីវកម្ម និងទីតាំង»': 'Company Owner can enable it under "Business Types & Sites"',
        'មិនហឹរ': 'No chili',
        'ហឹរ': 'Spicy',
        'គ្មានបន្លែ': 'No vegetables',
        'បន្ថែមពង': 'Extra egg',
        'ខ្ចប់យកទៅ': 'Takeaway',
        'ស្ករ 50%': '50% sugar',
        'គ្មានស្ករ': 'No sugar',
        'ទឹកកកតិច': 'Less ice',
        'ក្តៅ': 'Hot',
        'បញ្ជរ': 'Counter',

        // Standalone 4: Customer Display (customer-display.html)
        'អ្នកសន្សំបាន': 'You Saved',
        'អាករលើតម្លៃបន្ថែម 10% (រួមក្នុងតម្លៃ)': 'VAT 10% (Included)',
        'ទទួលសាច់ប្រាក់ជាដុល្លារ និងរៀល': 'We accept USD and KHR cash',
        'ទូទាត់ងាយស្រួលដោយស្កេនបាគង': 'Fast & easy payment via Bakong KHQR',
        'សូមទទួលវិក្កយបត្រគ្រប់ពេលទិញទំនិញ': 'Please collect your receipt with every purchase',
        'កន្ត្រកទំនិញនៅទទេ': 'Cart is empty',
        'សូមបង់ប្រាក់ជូនអ្នកគិតលុយ': 'Please pay the cashier',
        'ទទួលជាដុល្លារ': 'Cash Received (USD)',
        'ទទួលជារៀល': 'Cash Received (KHR)',
        'បង់តាមបាគង': 'Paid via Bakong KHQR',
        'នៅខ្វះ': 'Balance Due',
        'ប្រាក់អាប់ជូនលោកអ្នក': 'Your Change',
        'ទឹកប្រាក់ត្រូវបង់': 'Amount Due',
        'សរុបត្រូវបង់': 'Total Due',
        'កូដផុតសុពលភាព': 'QR Code Expired',
        'សូមរង់ចាំអ្នកគិតលុយបង្កើតកូដថ្មី': 'Please wait for the cashier to generate a new QR code',
        'ស្កេនបានពីកម្មវិធីធនាគារទាំងអស់': 'Scan with any supported banking app',
        'ស្កេនដើម្បីទូទាត់ជាមួយបាគង': 'Scan to Pay with Bakong KHQR',
        'ទឹកប្រាក់ត្រូវទូទាត់': 'Amount to Pay',
        'បើកកម្មវិធីធនាគារលើទូរស័ព្ទ': 'Open your mobile banking app',
        'ស្កេនកូដ KHQR ខាងឆ្វេង': 'Scan the KHQR code on the left',
        'ពិនិត្យទឹកប្រាក់ ហើយបញ្ជាក់ការទូទាត់': 'Verify the amount and confirm payment',
        'កំពុងរង់ចាំការទូទាត់': 'Waiting for payment',
        'កូដផុតក្នុង': 'Expires in',
        'សូមអរគុណ សូមអញ្ជើញមកម្តងទៀត': 'Thank you! Please visit us again',
        'បានទូទាត់': 'Amount Paid',

        // Catalog Product Names (Restaurant & Café BR-04 + SP Group Retail & Clinic)
        'កាហ្វេទឹកដោះគោទឹកកក': 'Iced Condensed Milk Coffee',
        'កាហ្វេខ្មៅទឹកកក': 'Iced Black Coffee',
        'អាមេរិកាណូ': 'Americano',
        'ឡាតេទឹកកក': 'Iced Latte',
        'កាពូឈីណូក្តៅ': 'Hot Cappuccino',
        'ម៉ូកាទឹកកក': 'Iced Mocha',
        'ការ៉ាមែលម៉ាគីយ៉ាតូ': 'Caramel Macchiato',
        'តែបៃតងទឹកដោះគោទឹកកក': 'Iced Matcha Milk Tea',
        'តែក្រូចឆ្មាទឹកកក': 'Iced Lemon Tea',
        'សូកូឡាទឹកកក': 'Iced Chocolate',
        'តែទឹកដោះគោគុជ': 'Pearl Milk Tea',
        'ទឹកក្រូចច្របាច់': 'Fresh Orange Juice',
        'នំក្រូសង់': 'Butter Croissant',
        'នំបុ័ងសាច់ក្រក': 'Sausage Roll',
        'នំខេកសូកូឡា': 'Chocolate Cake Slice',
        'នំម៉ាហ្វីនប្លូបឺរី': 'Blueberry Muffin',
        'នំខូឃីសូកូឡា': 'Chocolate Chip Cookie',
        'ទឹកសុទ្ធ 500 មីលីលីត្រ': 'Drinking Water 500ml',
        'ទឹកដូងស្រស់': 'Fresh Coconut',
        'បាយឆាសាច់មាន់': 'Chicken Fried Rice',
        'ឡុកឡាក់សាច់គោ': 'Beef Lok Lak',
        'គុយទាវសាច់ជ្រូក': 'Pork Noodle Soup (Kuy Teav)',
        'មីឆាគ្រឿងសមុទ្រ': 'Seafood Stir-Fried Noodles',
        'បាយសាច់ជ្រូកពងទា': 'Grilled Pork & Egg Rice',
        'សម្លម្ជូរគ្រឿងសាច់គោ': 'Cambodian Beef Sour Soup',
        'FENNA Advance Wash ទឹកអនាម័យស្ត្រី': 'FENNA Advance Wash (Feminine Wash)',
        'SP Hormonal Care Big វីតាមីនជំនួយអរម៉ូនស្ត្រី': 'SP Hormonal Care Big (Women Hormonal Supplement)',
        'FENNA Advance Serum សេរ៉ូមស្ត្រី': 'FENNA Advance Serum (Intimate Serum)',
        'SP Fertility Care Big វីតាមីនជំនួយស្ត្រីមានកូន': 'SP Fertility Care Big (Women Fertility Supplement)',
        'THURA Grape Balm 15g ប្រេងកូឡាសម្រាប់មនុស្សចាស់': 'THURA Grape Balm 15g (Senior Relief Balm)',
        'THURA Orange Balm 20g ប្រេងកូឡាសម្រាប់វ័យកណ្តាល': 'THURA Orange Balm 20g (Adult Relief Balm)',
        'THURA Apple Balm 30g ប្រេងកូឡាសម្រាប់កូនក្មេង': 'THURA Apple Balm 30g (Gentle Kids Balm)',
        'THURA Thosral Herbal Tea 0.5Kg តែធូរស្រាលកញ្ចប់តូច': 'THURA Thosral Herbal Tea 0.5kg (Small Pack)',
        'THURA Thosral Herbal Tea 1Kg តែធូរស្រាលកញ្ចប់ធំ': 'THURA Thosral Herbal Tea 1kg (Large Pack)',
        'THURA Relaxon Organic Oil 20ml ប្រេងរិត': 'THURA Relaxon Organic Massage Oil 20ml',
        'THURA Relax Aroma ស្ពុងបំបាត់ស្ត្រេស': 'THURA Relax Aroma Herbal Steam Pack',
        'LUMIGLOW Radiant Essence Serum សេរ៉ូមព្យាបាល': 'LUMIGLOW Radiant Essence Treatment Serum',
        'LUMIGLOW Radiant 02 Cleansing Gel ហ្វូមលាងមុខ': 'LUMIGLOW Radiant O2 Cleansing Gel',
        'NUTRAGLOW Scalp Refresh 3in1 សាប៊ូកក់សក់ព្យាបាល': 'NUTRAGLOW Scalp Refresh 3-in-1 Therapeutic Shampoo',
        'LUMIGLOW Radiant Brightening Cream គ្រីមយប់ធំ': 'LUMIGLOW Radiant Brightening Night Cream (Large)',
        'LUMIGLOW Radiant Moisturising Cream គ្រីមថ្ងៃធំ': 'LUMIGLOW Radiant Moisturising Day Cream (Large)',
        'SP Daily Wash ទឹកអនាម័យការពារតូច': 'SP Daily Wash (Compact Protective Wash)',
        'FENNA សំឡីអនាម័យស្រួលខ្លួន': 'FENNA Comfort Sanitary Pads',
        'LUMIGLOW Radiant Brightening Cream គ្រីមយប់តូច': 'LUMIGLOW Radiant Brightening Night Cream (Mini)',
        'LUMIGLOW Radiant Moisturising Cream គ្រីមថ្ងៃតូច': 'LUMIGLOW Radiant Moisturising Day Cream (Mini)',
        'LUMIGLOW Collagen No Sebum Foundation ម្សៅផាត់មុខ': 'LUMIGLOW Collagen No-Sebum Foundation',
        'LUMIGLOW Golden Cocoon Mask Pack ម៉ាសសូត្រមាស': 'LUMIGLOW Golden Cocoon Silk Mask Pack',
        'LUMIGLOW Purifying Detox Face Mask ម៉ាសបឺតជាតិពុល': 'LUMIGLOW Purifying Detox Face Mask',
        'NUTRAGLOW VeraSilk Shampoo សាប៊ូកក់សក់ទូទៅ': 'NUTRAGLOW VeraSilk Daily Shampoo',
        'NUTRAGLOW Aloe Avocado Hair Spa ស្ពាសក់': 'NUTRAGLOW Aloe Avocado Hair Spa',
        'NUTRAGLOW Veltor Gel ជេលលាបសក់': 'NUTRAGLOW Veltor Hair Styling Gel',
        'NUTRAGLOW Money Baby Soap Boy សាប៊ូក្មេងប្រុស': 'NUTRAGLOW Money Baby Wash (Boy)',
        'NUTRAGLOW Money Baby Soap Girl សាប៊ូក្មេងស្រី': 'NUTRAGLOW Money Baby Wash (Girl)',
        'VETRA Luna Blend ម្សៅរមៀតជំនួយការគេង': 'VETRA Luna Blend Turmeric Sleep Support',
        'THURA Woman Care ស្ពុងធូរស្រាលស្ត្រីក្រោយសម្រាល': 'THURA Woman Care Postpartum Herbal Steam',
        'THURA Detox Heat ស្ពុងកំដៅរាង្គកាយ': 'THURA Detox Heat Body Warming Herbal Steam',
        'FENNA Intimate Gel ជែលរំអិលស្ត្រី': 'FENNA Intimate Moisturizing Gel',
        'FENNA Luby Flow សេរ៉ូមស៊ុល': 'FENNA Luby Flow Applicator Serum',
        'FENNA Expert Wash ទឹកអនាម័យបុរស': 'FENNA Expert Wash (Men Intimate Wash)',
        'FENNA Expert Gel ជែលបុរស': 'FENNA Expert Gel (Men Care Gel)',
        'FENNA Y-Bal Powder ម្សៅផៅដ័រ': 'FENNA Y-Bal Intimate Care Powder',
        'SP Fertile Max Big វីតាមីនជំនួយមេជីវិតបុរស': 'SP Fertile Max Big (Men Fertility Supplement)',
        'SP Kalara Max Big វីតាមីនជំនួយអរម៉ូនបុរស': 'SP Kalara Max Big (Men Vitality Supplement)',
        'SP Sperm Test តេស្តបុរស': 'SP Sperm Test Kit',
        'SP LH Test តេស្តស្ត្រី': 'SP LH Ovulation Test Box',
        'SP Natural Performance Gel ជេលបុរស': 'SP Natural Performance Gel (Men)',
        'SP Hydra Vital Gel ជែលរំអិលស្ត្រីតូច': 'SP Hydra Vital Gel (Small)',
        'SP Hydra Vital Gel ជែលរំអិលស្រ្តីធំ': 'SP Hydra Vital Gel (Large)',
        'SP Origin 15 គ្រាប់': 'SP Origin (15 Capsules)',
        'ខ្សែដៃថាមពលលុយ': 'Prosperity Energy Bracelet',
        'ខ្សែដៃថាមពលក្តីស្រឡាញ់': 'Love & Harmony Energy Bracelet',
        'ខ្សែចក្រាទាំង 7': '7-Chakra Energy Bracelet',
        'ខ្សែដៃថាមពលនៃសន្តិភាព': 'Peace & Calm Energy Bracelet',
        'ខ្សែដៃថាមពលនៃញាណ': 'Intuition Energy Bracelet',
        'ខ្សែដៃរីករាយសុភមង្គល ជោគជ័យ(កម្រិតស្រាល)': 'Joy & Success Bracelet (Light Edition)',
        'ខ្សែដៃថាមពលជោគជ័យ កម្រិតធ្ងន់សម្រេចបំណងប្រាថ្នា': 'High-Energy Achievement Bracelet',
        'ខ្សែដៃថាមពលនៃក្លា ងានជំនឿរឹងមាំ': 'Courage & Confidence Energy Bracelet',
        'COLLAGEN NO SEBUM FOUNDATION ខ្លង': 'Collagen No-Sebum Foundation (Jar)',
        'Embracell Golden Cocoon Ampoule (សេរ៉ូមសូត្រមាស)': 'Embracell Golden Cocoon Ampoule (Golden Silk Serum)',
        'SP Natural Expert Wash ទឹកអនាម័យបុរស': 'SP Natural Expert Wash (Men)',
        'SP Fertile Max Big គ្រាប់ខៀវ': 'SP Fertile Max Big (Blue Capsules)',
        'Service Delivery សេវាដឹកជញ្ជូន': 'Delivery Service Fee',
        'SP LH Test បន្ទះ (25បន្ទះ កន្លះប្រអប់)': 'SP LH Ovulation Test Strips (25 Strips · Half Box)',
        'SP Hormonal Care big 75 គ្រាប់': 'SP Hormonal Care (75 Capsules)',
        'SP Fertility Care big 50 គ្រាប់': 'SP Fertility Care (50 Capsules)',
        'SP Fertile Max 50 គ្រាប់': 'SP Fertile Max (50 Capsules)',
        'SP Alpha Max 45 គ្រាប់': 'SP Alpha Max (45 Capsules)',
        'Golden Cocoon Water Brightening Mask Pack (ម៉ាសសូត្រមាសរាយ) Free 100%': 'Golden Cocoon Water Brightening Mask Sheet (Single · Free Gift)',
        'SP LH Test បន្ទះរាយ': 'SP LH Ovulation Test Strip (Single)',
        'Mask ម៉ាស់បិទមុខ LumiGlow ថែមជូន': 'LUMIGLOW Facial Mask Sheet (Complimentary Gift)',
        'SP Fertility Care វីតាមីនជំនួយស្បូន ថែមជូនហ្វ្រី 50 គ្រាប់': 'SP Fertility Care 50 Capsules (Complimentary Gift)',
        'ថែម fertility care ជាគ្រាប់': 'Complimentary Fertility Care Capsules',
        'FENNA - LUBY-FLOW សេរ៉ូមជែលស៊ុល': 'FENNA Luby-Flow Intimate Gel Serum',
        'អាវយឺត SP Group ទំហំ S': 'SP Group T-Shirt (Size S)',
        'អាវយឺត SP Group ទំហំ M': 'SP Group T-Shirt (Size M)',
        'អាវយឺត SP Group ទំហំ L': 'SP Group T-Shirt (Size L)',

        // Standalone 5: Demo Walkthrough & Flows Guide (guide/flows/flows.html)
        'គំរូបង្ហាញសម្រាប់ពិភាក្សាជាមួយអតិថិជន': 'Interactive Prototype for Client Walkthrough & Review',
        'ការណែនាំ៖ លំហូរការងារ និងគណនីគំរូ': 'Guide: Business Workflows & Demo Accounts',
        'ម៉ាត ភោជនីយដ្ឋាន ឃ្លាំងកណ្តាល លក់ដុំជំពាក់ និងវិក្កយបត្រអ្នកផ្គត់ផ្គង់ · ការកម្មង់ Telegram ដឹកជញ្ជូន និង COD (ពេលក្រោយ)': 'Retail stores, clinics, H4 restaurant, central warehouse, OWS wholesale credit & supplier bills · Telegram orders, delivery & COD',
        'ទៅទំព័រចូលប្រើ': 'Go to Sign In',
        'ទិន្នន័យថ្មី': 'Reset Demo Data',
        'ចាប់ផ្តើមទិន្នន័យគំរូថ្មី': 'Reset Demo Data',
        'ការលក់ ការកម្មង់ វិក្កយបត្រ និងការចូលប្រើទាំងអស់ក្នុងកម្មវិធីរុករកនេះ នឹងត្រូវលុប ហើយបង្កើតឡើងវិញ': 'All sales, orders, invoices, and active sessions in this browser will be cleared and freshly re-seeded.',
        'ចាប់ផ្តើមថ្មី': 'Reset Data',
        'ក្រុមហ៊ុនមេ · SP GROUP BUSINESS': 'Parent Company · SP GROUP BUSINESS',
        'ក្រុមហ៊ុនមេ': 'Parent Company',
        'ហាងលក់រាយ & OBM/OCM 3 សាខា · គ្លីនិក SP Clinic/SP Prevention 2 សាខា · ភោជនីយដ្ឋាន H4 1 សាខា · ឃ្លាំងកណ្តាល 1 · លក់ដុំ OWS 75% · ក្រុមហ៊ុនដឹកជញ្ជូន (VET/J&T/កាពីតូល) និង COD': '3 Retail & OBM/OCM branches · 2 SP Clinic/SP Prevention centers · 1 H4 Restaurant · 1 Central Warehouse · OWS 75% wholesale · Courier dispatch (VET/J&T/Capitol) & COD',
        'អាជីវកម្មក្រោម SP GROUP BUSINESS': 'Businesses Under SP GROUP BUSINESS',
        'ហាងលក់រាយ & OBM/OCM (BR-01..03) · គ្លីនិក SP Clinic & SP Prevention (BR-07..08) · ភោជនីយដ្ឋាន H4 (BR-04) · ឃ្លាំងកណ្តាលចោមចៅ (BR-06) · ស្ថិតក្រោមក្រុមហ៊ុនមេតែមួយ': 'Retail & OBM/OCM (BR-01..03) · SP Clinic & SP Prevention (BR-07..08) · H4 Restaurant (BR-04) · Chom Chao Central Warehouse (BR-06) · Unified under one parent company',
        'របៀបបើក': 'How to Run Locally',
        'ក្នុងថត': 'In folder',
        'ដំណើរការ': 'run',
        'ហើយបើក': 'and open',
        'ទិន្នន័យនៅក្នុងកម្មវិធីរុករកនេះប៉ុណ្ណោះ': 'Data stays in this browser only',
        'គណនីគំរូតាមតួនាទី (BMS)': 'Demo Accounts by Role (BMS)',
        'ទំព័រចូលប្រើ BMS → ចូលប្រើដោយគណនីធម្មតា (ឬចុច «ព័ត៌មានសម្រាប់គំរូសាកល្បង») → ប្រព័ន្ធពិនិត្យតួនាទី ហើយបញ្ជូនទៅផ្ទាំងការងាររបស់តួនាទីនីមួយៗដោយផ្ទាល់ (POS ជាម៉ូឌុលមួយក្នុង BMS)': 'BMS Sign-In → Log in with any account below (or open "Demo Account Quick-Pick") → BMS checks role permissions and routes directly to each role workspace (POS is a module inside BMS)',
        'ក្រុមហ៊ុន': 'Company',
        'គណនី': 'Account',
        'ពាក្យសម្ងាត់ · PIN': 'Password · PIN',
        'ពាក្យសម្ងាត់': 'Password',
        'ប្រើបង្ហាញ': 'What to Demo',
        'សេណារីយ៉ូសម្រាប់បង្ហាញ': 'Walkthrough Scenarios',
        'អ្វីដែលជាការក្លែង (គំរូប៉ុណ្ណោះ)': 'What Is Simulated (Prototype Only)',
        'សំណួរត្រូវបញ្ជាក់ជាមួយអតិថិជន': 'Open Questions to Confirm with Client',
        'ពេលក្រោយ': 'Later Phase',

        // flows.html ACCOUNTS table
        'ម្ចាស់ក្រុមហ៊ុន (Owner)': 'Company Owner (CEO)',
        'អ្នកគ្រប់គ្រងតំបន់ (Area Manager) · គំរូ / ពេលក្រោយ': 'Area Manager · Template / Future Phase',
        'អ្នកគ្រប់គ្រងសាខា (Manager)': 'Branch Manager',
        'អ្នកគិតលុយ (Cashier)': 'Cashier',
        'អ្នកលក់ដុំ និង OBM/OCM (Sales)': 'Wholesale & OBM/OCM Sales',
        'អ្នកបញ្ជាទិញ (Purchaser)': 'Purchaser',
        'ហិរញ្ញវត្ថុ (Finance)': 'Finance',
        'អ្នកដឹកជញ្ជូន (Rider)': 'Delivery Rider',
        'អ្នកគ្រប់គ្រងគ្លីនិក SP Clinic': 'SP Clinic Manager',
        'អ្នកគ្រប់គ្រងភោជនីយដ្ឋាន H4': 'H4 Restaurant Manager',
        'អ្នកគិតលុយភោជនីយដ្ឋាន H4': 'H4 Restaurant Cashier',
        'អេក្រង់ផ្ទះបាយ (Kitchen)': 'Kitchen Display (KDS)',
        'ទិដ្ឋភាពរួម 3 កម្រិត (ទាំងអស់ → អាជីវកម្ម → សាខា) · អាជីវកម្ម 4 (ហាងលក់រាយ គ្លីនិក ភោជនីយដ្ឋាន H4 ឃ្លាំងកណ្តាល) · សម្រេចផ្ទាល់ដោយ PIN': '3-level overview (All → Business → Site) · 4 business lines (Retail, Clinics, H4 Restaurant, Central Warehouse) · Direct PIN approvals',
        'គំរូ មិនទាន់ប្រើ · មិនមានក្នុងបញ្ជីចូលរហ័ស (វាយ area.manager) · ម្ចាស់ក្រុមហ៊ុនផ្តល់តួនាទីនេះពីទំព័របុគ្គលិកពេលក្រោយ · ទិដ្ឋភាពរួម 2 សាខា': 'Role template (not in quick-pick; type area.manager) · Owner can assign later from Staff page · Multi-branch 2-site overview',
        'ផ្ទាំងអ្នកគ្រប់គ្រងសាខា · អនុម័ត ស្តុក បំបែកប្រអប់ ការកម្មង់ OBM/OCM និងតារាងវត្តមាន 1–31': 'Branch Manager portal · Approvals, stock, box unpacking, OBM/OCM orders & 1–31 monthly attendance',
        'ឃ្លាំងកណ្តាល · អនុម័ត កាត់បន្ថយ ឬបដិសេធសំណើស្តុក · ទទួល GRR QC · រៀបចំ និងផ្ញើ': 'Central Warehouse · Approve, trim, or reject branch stock requests · GRR QC receiving · Pick & dispatch',
        'ឃ្លាំងកណ្តាល · រៀបចំ រាប់ និងផ្ញើ (មិនអាចអនុម័ត)': 'Central Warehouse · Pick, count & dispatch transfers (cannot approve requests)',
        'ប្រព័ន្ធគិតលុយ (POS) · លក់នៅបញ្ជរ ថែមជូន $0 និងបោះពុម្ពវិក្កយបត្រ A5 / ស្ទីគ័រកេស': 'POS Terminal · Counter sales, $0 promotional gifts & A5 invoice / box sticker printing',
        'វិក្កយបត្រលក់ដុំ OWS (75%/70%/100%) បង្កាន់ដៃទទួលប្រាក់ OR-... និងការកម្មង់ OBM/OCM': 'OWS wholesale invoices (75%/70%/100%), OR-... payment receipts & OBM/OCM online orders',
        'អ្នកផ្គត់ផ្គង់ ការបញ្ជាទិញ (PO លើស $1,000 → CEO អនុម័ត) និងប្រៀបធៀបតម្លៃទិញ': 'Suppliers, Purchase Orders (PO > $1,000 routed for CEO approval) & purchase price comparison',
        'វិក្កយបត្រអ្នកផ្គត់ផ្គង់ ទូទាត់ (ដល់ $1,000) ទទួលប្រាក់ COD ស្នើបើកប្រាក់ខែ និងរបាយការណ៍ OBM/ចំណេញ': 'Supplier bills, payments (up to $1,000 solo), COD cash settlement, payroll submission & OBM/profit reports',
        'ការងារដឹកផ្ទាល់របស់ខ្លួននៅ BR-01 និងប្រគល់ប្រាក់ COD ជូនអ្នកគ្រប់គ្រង/ហិរញ្ញវត្ថុ': 'Assigned delivery tasks at BR-01 & COD cash handover to Manager / Finance',
        'គ្លីនិក SP Clinic (BR-07 · SP-VS) · ស្តុកគ្លីនិក ការកម្មង់ OBM/OSM និងវត្តមាន 1–31': 'SP Clinic (BR-07 · SP-VS) · Consultations, clinic inventory, OBM/OSM orders & 1–31 attendance',
        'ភោជនីយដ្ឋាន BR-04 · តុ ផ្ទះបាយ បិទស្តុករាល់ល្ងាច ម្ហូបខូច': 'H4 Restaurant BR-04 · Tables, Kitchen KDS, nightly ingredient stock close & waste tracking',
        'ភោជនីយដ្ឋាន BR-04 · តុ ម្ហូបលើតុ បំបែកវិក្កយបត្រ និងគិតលុយ': 'H4 Restaurant BR-04 · Dine-in tables, rounds, split bills & checkout',
        'ភោជនីយដ្ឋាន BR-04 · សំបុត្រម្ហូប ម្ហូបខូច និងបិទស្តុក': 'H4 Restaurant BR-04 · Kitchen tickets, sold-out toggle, waste & nightly close',

        // flows.html FLOWS titles, actors & steps
        'ទិដ្ឋភាពរួមម្ចាស់ក្រុមហ៊ុន៖ ទាំងអស់ → អាជីវកម្ម → សាខា': 'Owner Executive Overview: All → Business → Site',
        'ម្ចាស់ក្រុមហ៊ុនចូលប្រព័ន្ធ → មក «ទិដ្ឋភាពរួម · ទាំងអស់» ជានិច្ច (ការលក់ ចំណេញ វិក្កយបត្រ មធ្យម ទល់ម្សិលមិញ + កាត ម៉ាត / ភោជនីយដ្ឋាន / ឃ្លាំងកណ្តាល)': 'Owner signs in → always lands on "Overview · All" (sales, gross profit, receipts, avg ticket vs yesterday + business cards)',
        'ឃ្លាំងកណ្តាលបង្ហាញ តម្លៃស្តុក · សំណើរង់ចាំ · កំពុងដឹក (មិនមែនការលក់) · ចុចចូលទៅកម្រិតសាខាភ្លាម': 'Central Warehouse card shows stock value · pending requests · in-transit transfers (instead of retail sales) · click to drill straight into site view',
        'ចុចកាត «ម៉ាត» → កម្រិតអាជីវកម្ម (ប្រៀបធៀបសាខា 1 vs 2 vs 3 · ផលបូកត្រូវគ្នា 100%) → ចុចសាខាមួយ → កម្រិតសាខា + ផ្លូវកាត់ + របារ «កំពុងធ្វើការនៅ…»': 'Click "Retail Stores" → Business level (branch 1 vs 2 vs 3 comparison · totals reconcile 100%) → click a branch → Site level + shortcuts + active site bar',
        'ចុចកាតវិសាលភាពលើរបារចំហៀង → វាយ «ទួល» ដើម្បីប្តូររហ័ស · របារ «ម្ចាស់ក្រុមហ៊ុន» ខាងលើនៅដដែល · ខាងក្រោមប្តូរតាមប្រភេទសាខា': 'Click the sidebar scope card → type to quick-jump between sites · Owner top hubs remain consistent while site tools adapt to the branch type',
        'ក្នុង «ត្រូវការការយកចិត្តទុកដាក់» → ចុច «សម្រេច» លើសំណើសាខាផ្សេង → អនុម័តដោយ PIN ផ្ទាល់លើផ្ទាំង (មានស្លាកឈ្មោះសាខា) ដោយមិនចាកចេញពីទំព័រ': 'In "Needs Attention" → click "Decide" on any branch request → approve/reject directly with PIN modal (showing branch pill) without leaving the dashboard',
        'បើក «តុ» ឬ «ផ្ទាំងគិតលុយ» ពីវិសាលភាព «ទាំងអស់» → លោតផ្ទាំងជ្រើសសាខាសិន (បង្ហាញតែសាខាដែលបើកមុខងារនោះ)': 'Opening a site-specific screen from "All" scope prompts to pick an eligible branch that has that feature enabled',
        'របាយការណ៍បើកតាមវិសាលភាពបច្ចុប្បន្ន · ប្តូរ ម៉ាត → ភោជនីយដ្ឋាន នៅទំព័ររបាយការណ៍ដដែល ទិន្នន័យប្តូរទៅភោជនីយដ្ឋាន': 'Reports respect the current scope · switch Retail → Restaurant right on the report page and figures update immediately',
        'អ្នកគ្រប់គ្រងតំបន់ (MGR-06) ឃើញ «សាខារបស់ខ្ញុំទាំងអស់» តែ 2 សាខាប៉ុណ្ណោះ · អ្នកគ្រប់គ្រងសាខា (MGR-01) នៅតែមានផ្ទាំង 1 សាខាដដែល': 'Area Manager (MGR-06) sees only their 2 assigned branches · Branch Manager (MGR-01) stays scoped to their single branch',

        'ប្រអប់សំណើ និងការពិនិត្យតែមួយ («សំណើ និងការពិនិត្យ»)': 'Unified Approvals & Review Inbox ("Approvals & Review")',
        'របារចំហៀងមានតែ 1 ធាតុ «សំណើ និងការពិនិត្យ» (ផ្លាកក្រហម = សំណើត្រូវអនុម័ត + ត្រូវពិនិត្យ) · តំណចាស់ approvals.html និង reviews.html បញ្ជូនទៅផ្ទាំងត្រូវដោយស្វ័យប្រវត្តិ': 'Single sidebar item "Approvals & Review" (red badge = pending approvals + reviews) · legacy approvals.html and reviews.html redirect automatically',
        'ផ្ទាំង «ត្រូវអនុម័ត» ប្រមូលគ្រប់ 6 ប្រភេទ (ការលក់ · សាច់ប្រាក់ · ស្តុក · ការទិញ · តម្លៃ · លក់ដុំ) ពីគ្រប់សាខាក្នុងវិសាលភាព · តម្រៀបទឹកប្រាក់ធំមុន រួចចាស់មុន': '"To Approve" collects all 6 categories (Sales · Cash · Stock · Purchasing · Pricing · Wholesale) across active scope, sorted by highest amount then oldest',
        'អ្នកគិតលុយស្នើបញ្ចុះ 15% → បង្ហាញក្នុង «ត្រូវអនុម័ត» ទាំងអ្នកគ្រប់គ្រង (ប្រផេះ · «ត្រូវការម្ចាស់ក្រុមហ៊ុន») និងម្ចាស់ក្រុមហ៊ុន · អនុម័ត/បដិសេធក្នុងផ្ទាំង PIN ដោយមិនចាកចេញពីទំព័រ': 'Requests above manager threshold show as "Requires Company Owner" for managers and can be decided inline via PIN by the Owner',
        'សម្រេចនៅប្រអប់សំណើរួម ឬទំព័រដើម (វិក្កយបត្រអ្នកផ្គត់ផ្គង់ បញ្ចុះតម្លៃ ផ្ទេរស្តុក…) ប្រើកំណត់ត្រា និងសវនកម្មតែមួយ · កន្លែងទីពីរបង្ហាញ «បានសម្រេចរួចហើយ»': 'Deciding from the unified inbox or the source record writes to the same single audit record · the other view reflects "Already decided"',
        'ផ្ទាំង «ត្រូវពិនិត្យ» (ម្ចាស់ក្រុមហ៊ុន និងអ្នកគ្រប់គ្រងតំបន់ · លាក់សម្រាប់អ្នកគ្រប់គ្រងសាខា)៖ អ្នកគ្រប់គ្រងប្រគល់ប្រាក់នៅបញ្ជរ លេចតែក្នុង «ត្រូវពិនិត្យ» របស់ម្ចាស់ក្រុមហ៊ុន · ចុច «ពិនិត្យទាំងអស់ថ្ងៃនេះ» កត់សវនកម្ម 1 ក្នុង 1 ធាតុ': '"To Review" (Owner & Area Manager only): manager self-actions appear in Owner review · "Mark All Reviewed Today" logs one audit entry per item',
        'ទិដ្ឋភាពរួមម្ចាស់ក្រុមហ៊ុនបង្ហាញកំពូល 5 ក្នុង «ត្រូវការការយកចិត្តទុកដាក់» + «មើលទាំងអស់» ដោយរក្សាវិសាលភាពបច្ចុប្បន្ន · លើទូរស័ព្ទ ចុច «សំណើ» បើកប្រអប់សំណើរួម': 'Owner Overview shows top 5 items in "Needs Attention" + "View All" preserving scope',

        'ភោជនីយដ្ឋាន៖ តុ → ផ្ទះបាយ → គិតលុយ': 'Restaurant: Tables → Kitchen KDS → Checkout',
        'CAS-16 · ភោជនីយដ្ឋាន BR-04': 'CAS-16 · H4 Restaurant BR-04',
        'បើកតុទំនេរ ហើយវាយចំនួនភ្ញៀវ': 'Open an available table and enter guest count',
        'ជ្រើសម្ហូប ចំណាំ «មិនហឹរ» ហើយ «បញ្ជូនទៅផ្ទះបាយ» · បន្ថែមជុំទីពីរបាន': 'Select dishes, add modifiers like "No chili", and send to kitchen · supports multiple ordering rounds',
        'អេក្រង់ផ្ទះបាយ៖ ចាប់ផ្តើមធ្វើ → រួចរាល់ → បានយកចេញ (ផ្ទះបាយ និងបារដាច់គ្នា)': 'Kitchen Display (KDS): Start Preparing → Ready → Served (separate Kitchen & Beverage Bar queues)',
        'គ្រឿងផ្សំចេញពីស្តុកនៅពេល «បញ្ជូនទៅផ្ទះបាយ» (មិនមែនពេលបង់) → តុបើកពេលបិទស្តុកយប់ មិនបង្ហាញខ្វះក្លែងក្លាយ': 'Recipe ingredients deduct when sent to kitchen (not at payment), preventing false stock shortages on open tables during nightly close',
        'លុបម្ហូបក្រោយបញ្ជូន៖ ត្រូវអ្នកគ្រប់គ្រងអនុម័ត · មិនទាន់ធ្វើ = ត្រឡប់ចូលស្តុក · ធ្វើរួច = កត់ជាខូច': 'Voiding/cancelling after kitchen send requires Manager approval · Not Yet Prepared returns ingredients to stock · Already Prepared does not restock',
        '«បំបែកវិក្កយបត្រ»៖ តាមមុខម្ហូប ឬស្មើៗគ្នា N នាក់ → ផ្នែកនីមួយៗបង់នៅផ្ទាំងគិតលុយ → តុបិទពេលគ្រប់ផ្នែកបានបង់': '"Split Bill": by item or equally across N guests → each share pays at POS → table closes once all shares are settled',
        '«គិតលុយ» → ផ្ទាំងគិតលុយដដែល (សាច់ប្រាក់ KHQR) → តុទំនេរវិញ · ការបង់មិនកាត់ស្តុកម្តងទៀត': '"Checkout" → opens POS payment (Cash / KHQR) → frees table without double-deducting ingredients',

        'សំណើស្តុក៖ សាខា → ឃ្លាំងកណ្តាល → សាខា': 'Stock Requests: Branch → Central Warehouse → Branch',
        'MGR-01 (vanna) បន្ទាប់មក MGR-09 (wh.manager)': 'MGR-01 (vanna) then MGR-09 (wh.manager)',
        'សាខាម៉ាត៖ សំណើថ្មី · ចំនួនណែនាំ = អតិបរមា − មាន (បង្គត់ឡើងតាមកេស) · ទំនិញទិញផ្ទាល់មិនបង្ហាញ': 'Retail branch: create stock request · suggested qty = max − on-hand (rounded to case pack)',
        'ឃ្លាំង៖ ឃើញសំណើទាំងអស់ និងចំនួនអាចផ្តល់ · អនុម័ត កាត់បន្ថយ ឬបដិសេធម្តងមួយជួរ': 'Central Warehouse: view all incoming branch requests & available stock · approve, reduce, or reject line by line',
        'បញ្ជីរៀបចំ (បោះពុម្ពបាន · ស្កេន · យកចាស់មុន) → ផ្ញើ (ឈ្មោះអ្នកបើកឡាន) = ការផ្ទេរ · កំពុងដឹក': 'Printable FEFO pick list → dispatch with driver name → creates an in-transit transfer',
        'សាខាទទទួល → ស្តុកចូល · ខ្វះ = ត្រូវមានមូលហេតុ ហើយអ្នកផ្ញើបញ្ជាក់ → បាត់តាមផ្លូវ': 'Receiving branch counts incoming items · any shortage requires a reason and sender confirmation (logged as in-transit loss)',
        'សាខាទទួល → ស្តុកចូល · ខ្វះ = ត្រូវមានមូលហេតុ ហើយអ្នកផ្ញើបញ្ជាក់ → បាត់តាមផ្លូវ': 'Receiving branch counts incoming items · any shortage requires a reason and sender confirmation (logged as in-transit loss)',
        'របាយការណ៍៖ ស្តុកតាមទីតាំង កំពុងដឹក ថ្ងៃនៅសល់ អត្រាបំពេញ ស្តុកលក់យឺត': 'Reports: stock by location, in-transit quantities, days of supply, fill rate & slow-moving stock',

        'ផ្ទេរស្តុកមកខ្វះ': 'Inter-Branch Stock Transfer with Shortage Variance',
        'MGR-01 (vanna) និង MGR-04 (sophal)': 'MGR-01 (vanna) & MGR-04 (sophal)',
        'ផ្ញើ 10 ទៅម៉ាត សាខាទួលគោក (ថ្លៃដើមមធ្យមរបស់អ្នកផ្ញើ · ឈ្មោះអ្នកបើកឡាន)': 'Send 10 units to Toul Kork branch (valued at sender moving-average cost · records driver name)',
        'សាខាទទួលរាប់បាន 8 → ត្រូវជ្រើសមូលហេតុ → «ទទួលមានខុស» · ស្តុកអ្នកផ្ញើមិនប្តូរដោយស្វ័យប្រវត្តិ': 'Receiving branch counts 8 → selects discrepancy reason → marked "Received with Variance" without silently altering sender stock',
        'អ្នកផ្ញើបញ្ជាក់ → 2 កត់ជា «បាត់ ឬខូចតាមផ្លូវ» (លើស = កែតម្រូវ)': 'Sender confirms variance → 2 missing units recorded as "Lost / Damaged in Transit"',

        'ការកម្មង់ OBM / OCM / OSM និងក្រុមហ៊ុនដឹកជញ្ជូន (VET · J&T · កាពីតូល)': 'OBM / OCM / OSM Consultations & Courier Dispatch (VET · J&T · Capitol)',
        'កត់ការកម្មង់ពីផេក/ទីប្រឹក្សា៖ ជ្រើសប្រេន អ្នកផ្តល់ប្រឹក្សា (OBM/OCM/OSM) ក្រុមហ៊ុនដឹក ថែមជូន $0 ហ្វ្រីដឹក ឬប្រាក់កក់មុន + COD នៅខ្វះ': 'Record order from page/advisor: select brand, advisor (OBM/OCM/OSM), courier, $0 free gifts, free delivery, or deposit + remaining COD',
        'បោះពុម្ពវិក្កយបត្រលក់ A5 (មានគោលការណ៍ «ទិញហើយមិនអាចប្តូរយកលុយបានទេ») និងស្ទីគ័របិទកេស «ប្រយ័ត្ន បែក & សើម»': 'Print official A5 sales invoice (with no-cash-refund policy) and parcel box sticker ("Fragile & Keep Dry")',
        'បញ្ជូនតាមក្រុមហ៊ុនបញ្ញើ (VET / J&T / កាពីតូល / តាក់ស៊ី) ដោយកត់លេខបុងដឹក ឬចាត់អ្នកដឹកផ្ទាល់ · បញ្ចប់ការដឹកតាមជួរ (គ្រប់ / ខ្លះ / បដិសេធ → ចូលស្តុកវិញស្វ័យប្រវត្តិ)': 'Dispatch via third-party courier (VET / J&T / Capitol / Taxi) with waybill tracking or internal rider · complete full/partial/rejected delivery with automatic stock return',

        'ដឹកជញ្ជូនផ្ទាល់ និងប្រាក់ COD': 'In-House Rider Delivery & COD Cash Settlement',
        'បញ្ជរ៖ «ដឹកជូនភ្ញៀវ» · អាសយដ្ឋាន ទូរស័ព្ទ ថ្លៃដឹក (ជួរសេវា → សរុបលក់ = COD ត្រូវបាន) · KHQR បង់រួច = COD $0': 'Counter: "Customer Delivery" · address, phone & delivery fee service line (total sale = expected COD; prepaid KHQR = $0 COD)',
        'អ្នកគ្រប់គ្រងទីតាំង៖ «រង់ចាំចាត់អ្នកដឹក» → ចាត់អ្នកដឹក (ក្រុមហ៊ុនដឹក = ថ្លៃចំណាយ)': 'Branch Manager: "Ready to Dispatch" → assign rider (or external courier fee)',
        'អ្នកដឹកឃើញតែការងាររបស់ខ្លួន៖ «ចេញដឹក» (ទំនិញចេញពីស្តុក) → «ដឹកដល់» ឬ «ដឹកមិនដល់»': 'Rider sees only their assigned deliveries: "Start Delivery" (deducts stock) → "Delivered" or "Failed"',
        'ដឹកមិនដល់ → ដឹកម្តងទៀត ឬ «យកមកហាងវិញ» (ទំនិញត្រឡប់ចូលស្តុក · ម្ហូបចម្អិនរួច = ខូច មានមូលហេតុ)': 'Failed delivery → retry or "Return to Store" (goods restocked; prepared food logged as waste with reason)',
        'ទទួលប្រាក់ COD៖ អ្នកគ្រប់គ្រង ឬហិរញ្ញវត្ថុ រាប់ដោយមិនឃើញចំនួន · ខុសក្រោម $1 ស្វ័យប្រវត្តិ · ដល់ $10 «ត្រូវពិនិត្យ» · លើស $10 ម្ចាស់ក្រុមហ៊ុន · អ្នកដឹកមិនទទួលប្រាក់ខ្លួនឯង': 'Settle COD: Manager or Finance blind-counts cash (<$1 auto-accepted · up to $10 flagged for review · >$10 requires Owner; riders cannot self-settle; settled cash enters Safe)',

        'បិទស្តុករាល់ល្ងាច → ស្តុកខ្វះជាដុល្លារ': 'Nightly Ingredient Stock Close → Variance in USD',
        'MGR-07 បន្ទាប់មក ADM-01': 'MGR-07 then ADM-01',
        'កត់ម្ហូប ឬគ្រឿងផ្សំខូច (មានមូលហេតុ)': 'Record spoiled dishes or ingredients with reason codes',
        'បិទស្តុក៖ រាប់ 23 មុខ ដោយមិនមើលចំនួនគួរនៅ · មុខទុកទទេ = «មិនបានរាប់» (មិនកែស្តុក)': 'Nightly close: blind-count 23 ingredients without seeing expected quantities · blank lines are logged as "Not Counted"',
        'ម្ចាស់ក្រុមហ៊ុន៖ ខ្វះប៉ុន្មានដុល្លារ មុខណាខ្វះញឹក មុខណាមិនបានរាប់ ថ្ងៃណាមិនបានបិទ · សារ Telegram ប្រាប់ «មិនបានរាប់» ផងដែរ': 'Owner report: USD shortage value, recurring variance items, uncounted items & missed close days (with Telegram alert)',

        'លក់ដុំ (អ្នកលក់តែប៉ុណ្ណោះ)': 'Wholesale OWS Invoicing & Credit Control (Sales Role)',
        'SLS-01 (sales) បន្ទាប់មក ADM-01 · ម៉ាត BR-01 / BR-02': 'SLS-01 (sales) then ADM-01 · Retail BR-01 / BR-02',
        'អតិថិជន៖ រយៈពេលបង់ ដែនកំណត់ជំពាក់ (រាប់ទូទាំងក្រុមហ៊ុន)': 'Customers: payment terms & company-wide credit limit',
        'វិក្កយបត្រ៖ សេចក្តីព្រាង → បញ្ជាក់ = ទំនិញចេញពីស្តុកទីតាំងនោះ · លើសដែនជំពាក់ → ម្ចាស់ក្រុមហ៊ុន «លក់ដុំ» (មិនកាត់ស្តុករហូតអនុម័ត)': 'Invoices: Draft → Confirm deducts branch stock · exceeding credit limit routes to Owner "Wholesale" approval before stock is deducted',
        '«ផ្ញើជាមួយការដឹក»៖ ថ្លៃដឹកជាជួរសេវា · អ្នកគ្រប់គ្រងចាត់អ្នកដឹក · COD = សរុបវិក្កយបត្រ': '"Ship with Delivery": adds delivery service line · Manager assigns rider · COD equals invoice total',
        'ទទួលប្រាក់ខ្លះ៖ អ្នកលក់ ឬហិរញ្ញវត្ថុ · លុបចោលវិក្កយបត្របានបញ្ជាក់ ឬលុបការបង់ = ម្ចាស់ក្រុមហ៊ុន (មូលហេតុ · សវនកម្ម)': 'Partial/full payments recorded by Sales or Finance (cash receipts flow into Safe) · cancelling confirmed invoices or voiding payments requires Owner + reason',
        'អ្នកគ្រប់គ្រងសាខា/ឃ្លាំង មិនមានលក់ដុំទៀតទេ': 'Branch & Warehouse Managers do not create wholesale invoices (dedicated to Sales)',

        'ការទិញ៖ បញ្ជាទិញ (PO) → ទទួលទំនិញ QC (GRR) → វិក្កយបត្រ': 'Purchasing: PO → QC Goods Receipt (GRR) → Supplier Bill',
        'អ្នកបញ្ជាទិញ៖ បង្កើត PO តាមប្រេន (លើស $1,000 → CEO អនុម័ត) និងបោះពុម្ពប័ណ្ណបញ្ជាទិញផ្លូវការ': 'Purchaser: create PO by brand (PO > $1,000 requires CEO approval) and print official PO form',
        'ទទួលទំនិញ (GRR)៖ អ្នកផ្សេងរាប់ និងត្រួតពិនិត្យ QC (ចំនួនទទួល / ជាប់ QC / បដិសេធ QC + លេខឡូត៍ & ថ្ងៃផុតកំណត់) · តែចំនួនជាប់ QC ប៉ុណ្ណោះចូលស្តុកលក់': 'Goods Receipt (GRR): independent receiver counts & performs QC (received / QC passed / QC rejected + lot & expiry) · only QC-passed units enter sellable stock',
        'ហិរញ្ញវត្ថុកត់វិក្កយបត្រអ្នកផ្គត់ផ្គង់ និងបោះពុម្ពប័ណ្ណវិក្កយបត្រ · ខុសពី PO/GRR → រង់ចាំ CEO អនុម័ត': 'Finance records supplier bill · cumulative over-billing or price mismatch vs PO/GRR routes for CEO approval',

        'ការទូទាត់អ្នកផ្គត់ផ្គង់': 'Supplier Bill Payments & Maker-Checker Rules',
        'FIN-01 (finance) បន្ទាប់មក ADM-01': 'FIN-01 (finance) then ADM-01',
        'ហិរញ្ញវត្ថុបង់ម្នាក់ឯងបានដល់ $1,000 (ច្បាប់អនុម័ត) · មិនបង់វិក្កយបត្រដែលខ្លួនកត់ និងអនុម័តខ្លួនឯង': 'Finance can pay up to $1,000 solo (per approval rule) · cannot self-approve & pay a flagged bill they recorded',
        'លើស $1,000 → សំណើទៅម្ចាស់ក្រុមហ៊ុន «ការទិញ» · មិនទាន់កត់ការបង់រហូតអនុម័ត (PIN)': 'Payments > $1,000 route to Owner "Purchasing" inbox · payment posts only after Owner PIN approval',
        'លុបការបង់ = ម្ចាស់ក្រុមហ៊ុនតែប៉ុណ្ណោះ (មូលហេតុ · សវនកម្ម)': 'Voiding a posted supplier payment is restricted to Company Owner (reason + audit log)',

        'ធនធានមនុស្ស៖ វត្តមាន 1–31 · ច្បាប់ 4 ជំហាន · បៀវត្សរ៍ & លិខិតធនាគារ RHB': 'HR & Payroll: 1–31 Attendance · 4-Step Leave · Payroll & RHB Bank Letter',
        'តារាងវត្តមានប្រចាំខែ (1–31 ថ្ងៃ) សម្រាប់បុគ្គលិកគ្រប់ផ្នែក (កូដ 12 ប្រភេទ · អ្នកជំនួសការងារ · បោះពុម្ព A4 ផ្តេក) និងពាក្យសុំច្បាប់ 4 ហត្ថលេខា (កូតា 18 ថ្ងៃ/ឆ្នាំ)': 'Monthly attendance sheet (days 1–31, 12 attendance codes, handover staff, A4 landscape print) & 4-signature leave form (18 days/year quota)',
        'បៀវត្សរ៍តាមអង្គភាព (SP GROUP BUSINESS SP-HQ · SP Clinic SP-VS · SP Prevention SP-PVT)៖ ÷26 ឬ ÷22 · ថ្លៃបាយ $1.25/ថ្ងៃធ្វើការពិត · ច្បាប់សម្រាលកូន 50% · កាត់បុរេប្រទាន និងពន្ធ/ប.ស.ស.': 'Payroll by entity (SP-HQ · SP-VS · SP-PVT): ÷26 or ÷22 divisor · $1.25/day meal allowance · 50% maternity leave · advances & tax/NSSF deductions',
        'ស្នើសុំ CEO អនុម័តបើកប្រាក់ខែ (Approve / Hold / Reject) · បោះពុម្ពតារាងសង្ខេប 4 ហត្ថលេខា · លិខិតបញ្ជាផ្ទេរប្រាក់ធនាគារ RHB និងទាញយក CSV តាមធនាគារ': 'Submit payroll for CEO approval (Approve / Hold / Reject) · print 4-signature summary, RHB bank transfer letter & bank CSV export',

        'របាយការណ៍ប្រតិបត្តិ CEO & OBM · ចំណាយ 05_Cash_Out · ផែនការទីផ្សារ': 'CEO & OBM Executive Report · 05_Cash_Out Expenses · Marketing Plan',
        'របាយការណ៍ CEO ប្រចាំថ្ងៃ/សប្តាហ៍/ខែ៖ ចំណូលលក់ សាច់ប្រាក់ចូល ចំណាយបានអនុម័ត សាច់ប្រាក់សុទ្ធ បំណុលអតិថិជន និងបញ្ជីត្រួតពិនិត្យបិទបញ្ជី': 'Daily/weekly/monthly CEO report: sales revenue, cash in, approved expenses, net cash, AR aging & closing checklist',
        'សំណើចំណាយប្រតិបត្តិការ (05_Cash_Out)៖ តែចំណាយដែល CEO អនុម័តដោយ PIN ប៉ុណ្ណោះទើបកាត់សាច់ប្រាក់សុទ្ធ និងភ្ជាប់ទៅថវិកាផែនការទីផ្សារ (06_Marketing_Plan)': 'Operating cash-out requests (05_Cash_Out): only CEO PIN-approved expenses deduct net cash and link to 06_Marketing_Plan budgets',

        'ប្រព័ន្ធមួយ សម្រាប់អាជីវកម្មច្រើនប្រភេទក្រោម SP GROUP BUSINESS': 'One Unified System for Multi-Format Businesses Under SP GROUP BUSINESS',
        'ទីតាំងនីមួយៗ៖ ប្រភេទ (ហាងលក់រាយ · គ្លីនិក · ភោជនីយដ្ឋាន · ឃ្លាំងកណ្តាល) និងបិទ/បើកមុខងារតាមទីតាំង': 'Per-site configuration: business format (Retail · Clinic · Restaurant · Central Warehouse) & feature toggles per site',
        'ស្តុកទំនិញ៖ តាមដានទំនិញជិតផុតកំណត់ (≤60 ថ្ងៃ) និងបំបែកប្រអប់ធំទៅឯកតារាយដោយចុចតែម្តង': 'Inventory: track near-expiry batches (≤60 days) and unpack master boxes into retail units in one click',
        'តួនាទី និងសិទ្ធិ៖ តារាងនរណាទទួលប្រាក់ នរណាលុបការបង់': 'Roles & permissions matrix: granular control over who collects payments and who can void transactions',
        'Telegram៖ សារណាផ្ញើទៅនរណា · ភ្ជាប់បុគ្គលិកដោយលេខកូដ': 'Telegram integration: configure notification routing rules & link staff accounts via one-time code',

        // flows.html SIMULATED & QUESTIONS
        'គ្មានម៉ាស៊ីនមេ៖ ទិន្នន័យនៅក្នុង localStorage នៃកម្មវិធីរុករកនេះ · ផ្ទាំងពីរក្នុងកម្មវិធីរុករកដដែលឃើញគ្នា តែឧបករណ៍ពីរមិនឃើញគ្នា': 'No backend server yet: data lives in browser localStorage · two tabs in the same browser sync live, while separate devices do not',
        'បូត Telegram ជាទំព័រក្លែង · ប្រព័ន្ធពិតប្រើ Telegram Bot API និងផ្ទៀងផ្ទាត់ initData': 'Telegram bots are simulated web views · production uses Telegram Bot API with cryptographic initData verification',
        'KHQR ជារូបក្លែង · ប្រព័ន្ធពិតបង្កើត QR តាមធនាគារ ហើយផ្ទៀងផ្ទាត់ការបង់ដោយស្វ័យប្រវត្តិ': 'KHQR codes are simulated · production generates live bank Bakong KHQR payloads with automatic webhook payment confirmation',
        'ថ្លៃដើមឯកតា (Unit Cost) ប្រើតម្លៃគំរូពីឯកសារមេ ($5 / $10) និងរក្សាដាច់ដោយឡែកសម្រាប់តែម្ចាស់ក្រុមហ៊ុន និងហិរញ្ញវត្ថុប៉ុណ្ណោះ': 'Unit costs use placeholder master-sheet values ($5 / $10) and are strictly hidden from roles without cost permission',
        'ម៉ឺនុយ និងរូបមន្តភោជនីយដ្ឋាន H4 (BR-04) ព្រមទាំងអត្រាពន្ធ/ប.ស.ស. ប្រចាំខែ ប្រើទិន្នន័យគំរូរង់ចាំតារាងពិតពីអតិថិជន': 'H4 Restaurant (BR-04) menu/recipes and monthly tax/NSSF brackets use sample data pending final client sheets',
        'ម៉ាស៊ីនបោះពុម្ពវិក្កយបត្រ A5, ស្ទីគ័រកេសដឹកជញ្ជូន, ប័ណ្ណ PO/GRR និងលិខិតធនាគារ RHB ប្រើការបោះពុម្ពរបស់កម្មវិធីរុករក': 'A5 invoices, parcel box stickers, PO/GRR forms, and RHB bank letters print via the browser print sheet',
        'ការកាត់ស្តុក ការបំបែកប្រអប់ទៅរាយ ការទទួលទំនិញ QC និងការអនុម័តដោយ PIN គណនាក្នុងកម្មវិធីរុករក · ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេ PostgreSQL ធ្វើក្នុងប្រតិបត្តិការតែមួយ ហើយពិនិត្យសិទ្ធិម្តងទៀត': 'Stock deductions, box unpacking, QC receiving, and PIN approvals execute in-browser · production runs ACID PostgreSQL transactions with server-side RBAC & HMAC PIN verification',
        'តើកម្រិតតម្លៃលក់ដុំ OWS ទាំង 3 (75% លក់ដុំ · 70% តំណាងចែកចាយ · 100% លក់រាយ) ត្រូវតាមការចេញវិក្កយបត្រជាក់ស្តែងបច្ចុប្បន្នឬទេ?': 'Do the 3 OWS wholesale pricing tiers (75% Wholesale · 70% Distributor · 100% Retail) match current invoicing practice?',
        'តើអ្នកណាអនុម័តអ្វីខ្លះ និងត្រឹមទឹកប្រាក់ប៉ុន្មាន? (ក្នុងគំរូ៖ បញ្ចុះតម្លៃ 30% · ប្តូរទំនិញ $50 · លុបវិក្កយបត្រ $100 · បញ្ជាទិញ/ទូទាត់អ្នកផ្គត់ផ្គង់ $1,000)': 'Which approval thresholds apply per role? (Prototype defaults: 30% discount · $50 return · $100 void · $1,000 PO / supplier payment)',
        'តើប្រាក់បៀវត្សរ៍ត្រូវស្នើសុំ CEO អនុម័តដាច់តាមអង្គភាព (SP-HQ / SP-VS / SP-PVT) រាល់ខែ ហើយលិខិតផ្ទេរប្រាក់ធនាគារ RHB ជាទម្រង់ធនាគារតែមួយឬមានធនាគារផ្សេងទៀត?': 'Should monthly payroll be submitted for CEO approval separately per entity (SP-HQ / SP-VS / SP-PVT), and is RHB the sole payroll bank format or are other banks needed?',
        'សូមបញ្ជាក់ថ្លៃដើមពិតប្រាកដតាមមុខទំនិញ (SPG-001..089), បញ្ជីមុខម្ហូប និងរូបមន្តពិតរបស់ភោជនីយដ្ឋាន H4 និងបញ្ជីសាខាទាំងអស់ក្រៅពី C42–C43': 'Please confirm final unit costs for SKUs SPG-001..089, actual H4 Restaurant menu & recipes, and full branch address list beyond C42–C43.',
        'តើលំហូរការងារមួយណាដែល SP GROUP BUSINESS ចង់ឱ្យដាក់ឱ្យដំណើរការមុនគេបង្អស់ក្នុងដំណាក់កាលផលិតពិត (Go-Live Phase 1)?': 'Which business workflow does SP GROUP BUSINESS want to launch first in Go-Live Phase 1?'
    };

    const dict = () => window.I18N_EN || {};
    const norm = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
    const NUM = /[$៛]?\d[\d,.:\/]*%?/g;
    const DATE_IN = new RegExp('(\\d{1,2}) (' + Object.keys(MONTHS).join('|') + ') (\\d{4})');
    const SEP = /(\s[·→]\s)/;

    const PATTERN_EN = [
        // Quantity × Product name: "2× បាយឆាសាច់មាន់"
        [/^(\d+)×\s+([\s\S]+)$/, m => {
            const p = translate(norm(m[2]), true);
            return p ? `${m[1]}× ${p}` : null;
        }],
        // Delivery fee snippet: "ដឹកជញ្ជូន $2.00"
        [/^ដឹកជញ្ជូន\s+(\$[\d,.]+)$/, m => `Delivery ${m[1]}`],
        // Customer display, POS & safe cash counters
        [/^(\d+)\s*មុខ$/, m => `${m[1]} ${m[1] === '1' ? 'item' : 'items'}`],
        [/^(\d+)\s*ឯកតា$/, m => `${m[1]} ${m[1] === '1' ? 'unit' : 'units'}`],
        [/^(\d+)\s*ដង$/, m => `${m[1]} ${m[1] === '1' ? 'time' : 'times'}`],
        [/^(\d+)\s*ការកម្មង់$/, m => `${m[1]} ${m[1] === '1' ? 'order' : 'orders'}`],
        [/^រួម COD\s+(\$[\d,.]+)$/, m => `Incl. COD ${m[1]}`],
        [/^លក់ដុំ\s+(\$[\d,.]+)$/, m => `Wholesale ${m[1]}`],
        [/^បានរក្សាទុកកំណត់ត្រាពិគ្រោះ\s+(\S+)$/, m => `Saved consultation notes ${m[1]}`],
        [/^(\$[\d,.]+)\s*ក្នុងមួយ$/, m => `${m[1]} each`],
        [/^បញ្ចុះតម្លៃ\s*(\d+(?:\.\d+)?)%$/, m => `Discount ${m[1]}%`],
        [/^បញ្ចុះ\s*(\d+(?:\.\d+)?)%$/, m => `${m[1]}% off`],
        [/^សូមស្វាគមន៍មកកាន់\s+([\s\S]+)$/, m => `Welcome to ${translate(norm(m[1]), true) || m[1]}`],
        [/^បង់តាម\s+([\s\S]+)$/, m => `Paid via ${translate(norm(m[1]), true) || m[1]}`],
        [/^ស្កេនដើម្បីទូទាត់ចូលគណនី\s+([\s\S]+)$/, m => `Scan to Pay into ${translate(norm(m[1]), true) || m[1]} Account`],
        [/^សរុប\s+(\$[\d,.]+)$/, m => `Total ${m[1]}`],
        [/^បានបង់សាច់ប្រាក់\s+(\$[\d,.]+)$/, m => `Cash Paid ${m[1]}`],
        // Kitchen KDS tickets & timers
        [/^(\d+)\s*នាទី$/, m => `${m[1]} min`],
        [/^យឺត\s+(\d+)$/, m => `Late: ${m[1]}`],
        [/^ម្ហូបលើស\s+(\d+)\s*នាទី\s*=\s*លឿង$/, m => `Over ${m[1]} min = Amber`],
        [/^លើស\s+(\d+)\s*នាទី\s*=\s*ក្រហម$/, m => `Over ${m[1]} min = Red`],
        [/^តុ\s*(\d+|[A-Za-z]\d*)$/, m => `Table ${m[1]}`],
        [/^បន្ទប់\s*(\d+|[A-Za-z]\d*)$/, m => `Room ${m[1]}`],
        [/^ដឹកជូន\s*(#\S+)$/, m => `Delivery ${m[1]}`],
        [/^កំពុងបិទ «អស់»\s*(\d+)\s*មុខ$/, m => `Currently marked Sold Out: ${m[1]}`],
        [/^ត្រឡប់ទៅ([\s\S]+)$/, m => {
            const d = norm(m[1]);
            return `Back to ${translate(d, true) || d}`;
        }],
        // Telegram bot dynamic messages & actions
        [/^🛎\s*ការកម្មង់ថ្មី\s+(#\S+)$/, m => `🛎 New Order ${m[1]}`],
        [/^បង់រួច\s*\(([^)]+)\)$/, m => `Paid (${translate(norm(m[1]), true) || m[1]})`],
        [/^កក់មុន\s+(\$[\d,.]+)$/, m => `Deposit ${m[1]}`],
        [/^នៅខ្វះ\s+(\$[\d,.]+)$/, m => `Balance ${m[1]}`],
        [/^បានទទួល\s+(#?\S+)\s+ពី Telegram$/, m => `Accepted ${m[1]} via Telegram`],
        [/^បានបដិសេធ\s+(#?\S+)$/, m => `Rejected ${m[1]}`],
        [/^បដិសេធ\s+(#\S+)$/, m => `Reject ${m[1]}`]
    ];

    function fill(str, params) {
        return params && typeof params === 'object' ? str.replace(/\{(\w+)\}/g, (m, n) => (params[n] != null ? params[n] : m)) : str;
    }

    /* 1) exact text (PHRASE_EN / I18N_EN)  2) leading/trailing separator
       3) rules in I18N_RULES & PATTERN_EN  4) date like "14 ធ្នូ 2026" & {D}
       5) {0} number templates  6) pieces joined with " · " or " → "
       7) word-by-word fallback in I18N_WORDS */
    function translate(k, deep) {
        if (!k) return null;
        const d = dict();
        if (PHRASE_EN[k] != null) return PHRASE_EN[k];
        if (d[k] != null) return d[k];
        const tp = !deep && k.match(/^(.*?\S)(\s*[·:៖→,.…]+)$/);   // trailing separator: "ព័ត៌មាន ·"
        if (tp && KHMER.test(tp[1])) { const h = translate(tp[1], true); if (h != null) return h + tp[2]; }
        const lp = !deep && k.match(/^([·→]\s*)(\S[\s\S]*)$/);      // leading separator: "· ទិន្នន័យ..." / "→ បានទទួល"
        if (lp && KHMER.test(lp[2])) { const t2 = translate(lp[2]); if (t2 != null) return lp[1] + t2; }
        for (const [re, fn] of (window.I18N_RULES || [])) {
            const m = k.match(re);
            if (m) { const r = typeof fn === 'function' ? fn(...m.slice(1)) : k.replace(re, fn); if (r != null) return r; }
        }
        for (let i = 0; i < PATTERN_EN.length; i++) {
            const m = k.match(PATTERN_EN[i][0]);
            if (m) { const r = PATTERN_EN[i][1](m); if (r != null) return r; }
        }
        const dm = k.match(/^(\d{1,2}) (\S+) (\d{4})$/);
        if (dm && MONTHS[dm[2]]) return `${MONTHS[dm[2]]} ${dm[1]}, ${dm[3]}`;
        // dates inside a sentence: "ថ្ងៃប្រតិបត្តិការ 14 ធ្នូ 2026" -> "ថ្ងៃប្រតិបត្តិការ {D}"
        const dates = [];
        const k1 = k.replace(DATE_IN, (m, dd, mo, yy) => { dates.push(`${MONTHS[mo]} ${dd}, ${yy}`); return '{D}'; });
        if (dates.length) {
            const dtpl = PHRASE_EN[k1] != null ? PHRASE_EN[k1] : d[k1];
            if (dtpl != null) return dtpl.replace('{D}', dates[0]);
        }
        // numbers and amounts: "37 នាទីមុន" is looked up as "{0} នាទីមុន"
        const args = [];
        const tpl = k.replace(NUM, m => { args.push(m); return '{' + (args.length - 1) + '}'; });
        if (args.length) {
            const ntpl = PHRASE_EN[tpl] != null ? PHRASE_EN[tpl] : d[tpl];
            if (ntpl != null) return fill(ntpl, args);
        }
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
        if (!k) return null;
        const r = translate(k);
        if (r != null) return r;
        if (KHMER.test(k)) missing.add(k);
        return null;
    }

    function t(khmer, params) {
        if (khmer == null) return '';
        if (typeof params === 'string') return lang === 'en' ? (params || translate(norm(khmer)) || khmer) : khmer;
        const en = lang === 'en' ? translate(norm(khmer)) : null;
        return fill(en != null ? en : String(khmer), params);
    }

    function doText(node) {
        const p = node.parentNode;
        if (p && p.nodeType === 1 && (SKIP.has(p.tagName) || p.hasAttribute('data-en') || (p.closest && (p.closest('[data-lang-menu]') || p.closest('.bms-lang-toggle'))))) return;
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
        if (!el || !el.hasAttribute) return;
        if (el.hasAttribute('data-en')) {
            if (!el.hasAttribute('data-km')) el.setAttribute('data-km', el.textContent);
            const txt = lang === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-km');
            if (el.textContent !== txt) el.textContent = txt;
        }
        for (const a of ATTRS) {
            const enAttr = 'data-en-' + a;
            if (el.hasAttribute(enAttr)) {
                let saved = origAttr.get(el);
                if (!saved || !(a in saved)) {
                    if (!saved) { saved = {}; origAttr.set(el, saved); }
                    saved[a] = el.getAttribute(a) || '';
                }
                const next = lang === 'en' ? el.getAttribute(enAttr) : saved[a];
                if (el.getAttribute(a) !== next) el.setAttribute(a, next);
                continue;
            }
            if (!el.hasAttribute(a)) continue;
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
        if (root.nodeType !== 1 || SKIP.has(root.tagName) || root.hasAttribute('data-lang-menu') || (root.classList && root.classList.contains('bms-lang-toggle'))) return;
        doAttrs(root);
        if (root.hasAttribute('data-en')) return;
        for (let c = root.firstChild; c; c = c.nextSibling) walk(c);
    }

    function apply(root) {
        busy = true;
        try {
            const scope = (!root || root.nodeType === 9) ? document.body : root;
            walk(scope);
            if (!root || root.nodeType === 9) {
                const nextTitle = lang === 'en' ? t(origTitle) : origTitle;
                if (origTitle && document.title !== nextTitle) document.title = nextTitle;
            }
        } finally { busy = false; }
        if (observer) observer.takeRecords();   // drop records caused by our own writes
    }

    /* ---- self-contained toggle style for standalone pages without portal.css ---- */
    function ensureStyle() {
        if (typeof document === 'undefined' || document.getElementById('bmsI18nStyle')) return;
        const head = document.head || document.documentElement;
        if (!head || !document.createElement) return;
        const st = document.createElement('style');
        st.id = 'bmsI18nStyle';
        st.textContent = [
            '.bms-lang-toggle{display:inline-flex;align-items:center;gap:2px;flex-shrink:0;height:32px;padding:0 4px;border-radius:10px;background:#f1f5f9;border:1px solid #e2e8f0;color:#94a3b8;font-size:12px;font-weight:600;line-height:1}',
            '.bms-lang-toggle button{padding:4px 7px;border-radius:7px;color:#64748b;background:transparent;border:0;font:inherit;cursor:pointer;transition:background .15s,color .15s}',
            '.bms-lang-toggle button:hover{color:#0f172a}',
            '.bms-lang-toggle button.is-active{background:#fff;color:#0f172a;box-shadow:0 1px 2px rgba(0,0,0,.12)}',
            '.bms-lang-toggle--fixed{position:fixed;top:10px;right:10px;z-index:60;box-shadow:0 2px 8px rgba(0,0,0,.12)}',
            'html.dark .bms-lang-toggle{background:#262626;border-color:rgba(255,255,255,.1);color:#737373}',
            'html.dark .bms-lang-toggle button{color:#a3a3a3}',
            'html.dark .bms-lang-toggle button:hover{color:#fff}',
            'html.dark .bms-lang-toggle button.is-active{background:#404040;color:#fff;box-shadow:none}',
            '.tg-head .bms-lang-toggle{background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.26);color:rgba(255,255,255,.55)}',
            '.tg-head .bms-lang-toggle button{color:rgba(255,255,255,.88)}',
            '.tg-head .bms-lang-toggle button:hover{color:#fff}',
            '.tg-head .bms-lang-toggle button.is-active{background:#fff;color:#1d6fa5;box-shadow:0 1px 2px rgba(0,0,0,.16)}'
        ].join('\n');
        head.insertBefore(st, head.firstChild);
    }

    /* Flag dropdown: put <div data-lang-menu></div> anywhere (data-size="lg" for the login page).
       It shows the flag of the current language; click it to pick Khmer or English. */
    const ROOT = (() => {
        if (typeof document === 'undefined') return '';
        const c = document.currentScript || (document.querySelector && document.querySelector('script[src*="i18n.js"]'));
        return c && c.src ? c.src.replace(/\/shared\/scripts\/i18n\.js(\?.*)?$/, '') : '';
    })();
    const LANGS = [
        { id: 'km', name: 'ខ្មែរ', flag: (ROOT ? ROOT + '/' : '') + 'shared/assets/KH.svg' },
        { id: 'en', name: 'English', flag: (ROOT ? ROOT + '/' : '') + 'shared/assets/GB.svg' }
    ];
    const flagOf = id => (LANGS.find(l => l.id === id) || LANGS[0]).flag;

    function wireToggle(wrap) {
        if (!wrap || wrap.__bmsWired) return;
        wrap.__bmsWired = true;
        wrap.addEventListener('click', e => {
            const b = e.target.closest && e.target.closest('button[data-lang]');
            if (b) setLang(b.getAttribute('data-lang'));
        });
    }

    function buildToggle() {
        const wrap = document.createElement('div');
        wrap.className = 'bms-lang-toggle';
        wrap.setAttribute('data-bms-auto', '1');
        wrap.setAttribute('role', 'group');
        wrap.setAttribute('aria-label', 'Language');
        wrap.innerHTML = '<button type="button" data-lang="km">KH</button><span aria-hidden="true">|</span><button type="button" data-lang="en">EN</button>';
        wireToggle(wrap);
        return wrap;
    }

    function syncSwitchers() {
        if (typeof document === 'undefined' || !document.querySelectorAll) return;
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
        document.querySelectorAll('.bms-lang-toggle button[data-lang]').forEach(btn => {
            const on = btn.getAttribute('data-lang') === lang;
            btn.classList.toggle('is-active', on);
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
    }

    function mountMenus() {
        if (typeof document === 'undefined' || !document.querySelectorAll) return;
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
        const toggles = document.querySelectorAll('.bms-lang-toggle');
        toggles.forEach(wireToggle);
        // Auto-inject compact KH | EN pill ONLY on standalone pages without [data-lang-menu] or an explicit .bms-lang-toggle (e.g. customer-display.html)
        if (!toggles.length && !document.querySelector('[data-lang-menu]') && document.body) {
            ensureStyle();
            const tg = buildToggle();
            tg.classList.add('bms-lang-toggle--fixed');
            document.body.appendChild(tg);
        } else if (toggles.length) {
            ensureStyle();
        }
        syncSwitchers();
    }

    function closeMenus(except) {
        if (typeof document === 'undefined' || !document.querySelectorAll) return;
        document.querySelectorAll('[data-lang-list]').forEach(l => {
            if (l === except) return;
            l.classList.add('hidden');
            const b = l.parentNode && l.parentNode.querySelector('[data-lang-btn]');
            if (b) b.setAttribute('aria-expanded', 'false');
        });
    }

    function setLang(l) {
        lang = l === 'en' ? 'en' : 'km';
        try {
            localStorage.setItem(KEY, lang);
            localStorage.setItem(KEY_ALT, lang);
        } catch (e) {}
        if (document.documentElement) document.documentElement.lang = lang;
        apply(document.body);
        if (origTitle) document.title = lang === 'en' ? t(origTitle) : origTitle;
        syncSwitchers();
        window.dispatchEvent(new CustomEvent('bms-lang-change', { detail: { lang } }));
        window.dispatchEvent(new CustomEvent('bms:langchange', { detail: { lang } }));
        if (document.dispatchEvent) document.dispatchEvent(new CustomEvent('bms:langchange', { detail: { lang } }));
    }

    if (typeof document !== 'undefined' && document.addEventListener) {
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
    }

    if (typeof window !== 'undefined' && window.addEventListener) {
        window.addEventListener('storage', e => {
            if (e && (e.key === KEY || e.key === KEY_ALT) && (e.newValue === 'en' || e.newValue === 'km') && e.newValue !== lang) {
                setLang(e.newValue);
            }
        });
        window.addEventListener('load', () => {
            if (lang === 'en') apply(document);
            mountMenus();
        });
    }

    function start() {
        if (document.documentElement) document.documentElement.lang = lang;
        if (lang === 'en' && origTitle) document.title = t(origTitle);
        mountMenus();
        if (document.body) {
            apply(document.body);
            if (typeof MutationObserver !== 'undefined') {
                const mo = new MutationObserver(muts => {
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
                    mo.takeRecords();
                });
                observer = mo;
                mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
            }
        }
    }

    window.t = t;
    window.getLang = () => lang;
    window.setLang = setLang;
    window.toggleLang = () => setLang(lang === 'en' ? 'km' : 'en');
    window.i18nApply = apply;
    window.i18nMissing = () => { const a = [...missing]; console.log(a.length + ' Khmer texts without English'); return a; };
    window.BMSI18n = { getLang: () => lang, setLang, toggleLang: window.toggleLang, t, apply };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();
