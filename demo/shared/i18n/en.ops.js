/* English strings for ops (catalog, kitchen, online orders, delivery),
   Telegram (customer mini-app & staff bot), apps launcher, demo guide, and 404 page.
   Staff names stay in Khmer. Loaded after en.cashier.js and before i18n.js. */
(function () {
  var D = window.I18N_EN = window.I18N_EN || {};

  // ថែមតែពាក្យថ្មី · មិនជំនួសការបកប្រែដែលមានរួច (en.js … en.team.js)
  function addNew(d, o) { for (var k in o) if (!Object.prototype.hasOwnProperty.call(d, k)) d[k] = o[k]; return d; }
  addNew(D, {
    /* ===== 404 page (demo/404.html) ===== */
    "ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម - រកមិនឃើញទំព័រ": "Business Management System - Page not found",
    "រកមិនឃើញទំព័រនេះទេ។ ប្រហែលជាតំណភ្ជាប់ខុស ឬទំព័រត្រូវបានផ្លាស់ទី។":
      "This page could not be found. The link may be broken or the page may have moved.",
    "ត្រឡប់ទៅទំព័រចូលប្រើ": "Back to sign in",

    /* ===== Apps launcher (demo/apps/home/home.html) ===== */
    "រកមិនឃើញកម្មវិធី": "No apps found",
    "មិនទាន់មានកម្មវិធីសម្រាប់តួនាទីនេះ": "No apps available for this role yet",
    "កម្មវិធីខ្លះលាក់ ព្រោះតួនាទីរបស់អ្នក ឬសាខានេះមិនបានបើកមុខងារនោះ":
      "Some apps are hidden because of your role or disabled branch features",
    "មុខងារដែលតួនាទីនេះប្រើ មិនទាន់បើកនៅទីតាំងនេះទេ (ឧ. ដឹកជញ្ជូន ជាមុខងារ «ពេលក្រោយ») · សូមឱ្យម្ចាស់ក្រុមហ៊ុនបើកមុខងារនៅ «ប្រភេទអាជីវកម្ម និងទីតាំង» ឬចូលប្រើដោយគណនីផ្សេង":
      "Features used by this role are not enabled at this location yet (e.g. Delivery is a \"later\" feature) · ask the owner to enable them under \"Business types & locations\" or sign in with another account",
    "កម្មវិធីបង្ហាញតាមតួនាទីរបស់អ្នក និងមុខងារដែលសាខាបើក": "Apps shown depend on your role and enabled branch features",
    "របៀបដែលប្រព័ន្ធដំណើរការ": "How the system works",
    "តួនាទីរបស់លោកអ្នកមិនត្រឹមត្រូវ ឬត្រូវបានលុប · សូមទាក់ទងម្ចាស់ក្រុមហ៊ុន":
      "Your role is invalid or has been removed · please contact the owner",
    "អាជីវកម្ម និងការកំណត់": "Business & settings",
    "បិទវេន និងរាប់ប្រាក់": "Close shift & count cash",
    "ផ្ទាំងអ្នកគ្រប់គ្រងសាខា": "Branch manager dashboard",
    "ទិដ្ឋភាពរួមម្ចាស់ក្រុមហ៊ុន": "Owner overview",
    "បុគ្គលិក": "Staff",
    "វេនបើក": "Shift open",
    "មិនទាន់បើកវេន": "No shift open",
    "{0} រង់ចាំ": "{0} pending",
    "កែមុខងារ": "Edit features",
    "ទម្រង់ភ្លឺ ឬងងឹត": "Light or dark mode",
    "សាយ័ណ្ហសួស្តី": "Good evening",
    "សួស្តី": "Hello",
    "អនឡាញ": "Online",
    "លក់ដុំ និងបំណុល": "Wholesale & credit",

    /* ===== Demo guide (demo/guide/flows/flows.html) ===== */
    "ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម (BMS) - ការណែនាំគំរូបង្ហាញ": "Business Management System (BMS) - Demo guide",
    "គំរូបង្ហាញសម្រាប់ពិភាក្សាជាមួយអតិថិជន": "Interactive prototype for client walkthrough & sign-off",
    "ការណែនាំ៖ លំហូរការងារ និងគណនីគំរូ": "Guide: Business Workflows & Demo Accounts",
    "ម៉ាត ភោជនីយដ្ឋាន ឃ្លាំងកណ្តាល លក់ដុំជំពាក់ និងវិក្កយបត្រអ្នកផ្គត់ផ្គង់ · ការកម្មង់ Telegram ដឹកជញ្ជូន និង COD (ពេលក្រោយ)":
      "Mart, Restaurant, Central Warehouse, Wholesale Credit & Supplier Bills · Telegram Ordering, Delivery & COD (later)",
    "ទៅទំព័រចូលប្រើ": "Go to sign in",
    "បោះពុម្ព": "Print",
    "ទិន្នន័យថ្មី": "Reset demo data",
    "ក្រុមហ៊ុនមេ · SP GROUP BUSINESS": "Parent company · SP GROUP BUSINESS",
    "ក្រុមហ៊ុនមេ": "Parent company",
    "ហាងលក់រាយ & OBM/OCM 3 សាខា · គ្លីនិក SP Clinic/SP Prevention 2 សាខា · ភោជនីយដ្ឋាន H4 1 សាខា · ឃ្លាំងកណ្តាល 1 · លក់ដុំ OWS 75% · ក្រុមហ៊ុនដឹកជញ្ជូន (VET/J&T/កាពីតូល) និង COD":
      "Retail & OBM/OCM (3 branches) · SP Clinic / SP Prevention (2 branches) · H4 Restaurant (1 branch) · Central Warehouse (1) · OWS 75% wholesale · Couriers (VET/J&T/Capitol) & COD",
    "ហាងលក់រាយ & OBM/OCM {0} សាខា · គ្លីនិក SP Clinic/SP Prevention {1} សាខា · ភោជនីយដ្ឋាន H{2} {3} សាខា · ឃ្លាំងកណ្តាល {4} · លក់ដុំ OWS {5} · ក្រុមហ៊ុនដឹកជញ្ជូន (VET/J&T/កាពីតូល) និង COD":
      "Retail & OBM/OCM ({0} branches) · SP Clinic / SP Prevention ({1} branches) · H{2} Restaurant ({3} branch) · Central Warehouse ({4}) · OWS {5} wholesale · Couriers (VET/J&T/Capitol) & COD",
    "អាជីវកម្មក្រោម SP GROUP BUSINESS": "Businesses under SP GROUP BUSINESS",
    "អាជីវកម្មភោជនីយដ្ឋាន និងកាហ្វេ (BR-04) · តុ · អេក្រង់ផ្ទះបាយ · គ្រឿងផ្សំតាមរូបមន្ត · បិទស្តុករាល់ល្ងាច · មិនមែនក្រុមហ៊ុនទីពីរទេ":
      "Restaurant & Café business (BR-04) · tables · kitchen screen · recipe ingredients · nightly stock close · inside the same company",
    "អាជីវកម្មភោជនីយដ្ឋាន និងកាហ្វេ (BR-{0}) · តុ · អេក្រង់ផ្ទះបាយ · គ្រឿងផ្សំតាមរូបមន្ត · បិទស្តុករាល់ល្ងាច · មិនមែនក្រុមហ៊ុនទីពីរទេ":
      "Restaurant & Café business (BR-{0}) · tables · kitchen screen · recipe ingredients · nightly stock close · inside the same company",
    "របៀបបើក": "How to run",
    "ក្នុងថត": "In folder",
    "ដំណើរការ": "run",
    "ហើយបើក": "and open",
    "ទិន្នន័យនៅក្នុងកម្មវិធីរុករកនេះប៉ុណ្ណោះ": "data lives in this browser only",
    "ក្នុងថត ដំណើរការ ហើយបើក · ទិន្នន័យនៅក្នុងកម្មវិធីរុករកនេះប៉ុណ្ណោះ":
      "In folder demo, run the local server and open localhost · data lives in this browser only",
    "គណនីគំរូតាមតួនាទី (BMS)": "Demo accounts by role (BMS)",
    "ទំព័រចូលប្រើ BMS → ចូលប្រើដោយគណនីធម្មតា (ឬចុច «ព័ត៌មានសម្រាប់គំរូសាកល្បង») → ប្រព័ន្ធពិនិត្យតួនាទី ហើយបញ្ជូនទៅផ្ទាំងការងាររបស់តួនាទីនីមួយៗដោយផ្ទាល់ (POS ជាម៉ូឌុលមួយក្នុង BMS)":
      "BMS sign-in → log in with username/password (or open \"Demo options\") → routes directly to each role's workspace (POS is one module inside BMS)",
    "ក្រុមហ៊ុន": "Company",
    "តួនាទី": "Role",
    "គណនី": "Account",
    "ពាក្យសម្ងាត់ · PIN": "Password · PIN",
    "ប្រើបង្ហាញ": "What to demo",
    "សេណារីយ៉ូសម្រាប់បង្ហាញ": "Walkthrough scenarios",
    "អ្វីដែលជាការក្លែង (គំរូប៉ុណ្ណោះ)": "What is simulated (prototype only)",
    "សំណួរត្រូវបញ្ជាក់ជាមួយអតិថិជន": "Questions to confirm with the client",
    "បើក": "Open",
    "ពេលក្រោយ": "Later",
    "ម្ចាស់ក្រុមហ៊ុន (Owner)": "Company Owner (Owner)",
    "ទិដ្ឋភាពរួម 3 កម្រិត (ទាំងអស់ → អាជីវកម្ម → សាខា) · អាជីវកម្ម 4 (ហាងលក់រាយ គ្លីនិក ភោជនីយដ្ឋាន H4 ឃ្លាំងកណ្តាល) · សម្រេចផ្ទាល់ដោយ PIN":
      "3-level overview (All → Business → Branch) · 4 businesses (Retail, Clinic, H4 Restaurant, Central Warehouse) · inline PIN approvals",
    "ទិដ្ឋភាពរួម {0} កម្រិត (ទាំងអស់ → អាជីវកម្ម → សាខា) · អាជីវកម្ម {1} (ហាងលក់រាយ គ្លីនិក ភោជនីយដ្ឋាន H{2} ឃ្លាំងកណ្តាល) · សម្រេចផ្ទាល់ដោយ PIN":
      "{0}-level overview (All → Business → Branch) · {1} businesses (Retail, Clinic, H{2} Restaurant, Central Warehouse) · inline PIN approvals",
    "អ្នកគ្រប់គ្រងតំបន់ (Area Manager) · គំរូ / ពេលក្រោយ": "Area Manager · template / later",
    "អ្នកគ្រប់គ្រងតំបន់ (Area Manager)": "Area Manager",
    "គំរូ / ពេលក្រោយ": "template / later",
    "គំរូ មិនទាន់ប្រើ · មិនមានក្នុងបញ្ជីចូលរហ័ស (វាយ area.manager) · ម្ចាស់ក្រុមហ៊ុនផ្តល់តួនាទីនេះពីទំព័របុគ្គលិកពេលក្រោយ · ទិដ្ឋភាពរួម 2 សាខា":
      "Template role (not yet active) · omitted from quick-pick (type area.manager) · owner assigns from Staff later · 2-branch overview",
    "គំរូ មិនទាន់ប្រើ · មិនមានក្នុងបញ្ជីចូលរហ័ស (វាយ area.manager) · ម្ចាស់ក្រុមហ៊ុនផ្តល់តួនាទីនេះពីទំព័របុគ្គលិកពេលក្រោយ · ទិដ្ឋភាពរួម {0} សាខា":
      "Template role (not yet active) · omitted from quick-pick (type area.manager) · owner assigns from Staff later · {0}-branch overview",
    "អ្នកគ្រប់គ្រងសាខា (Manager)": "Branch Manager (Manager)",
    "ផ្ទាំងអ្នកគ្រប់គ្រងសាខា · អនុម័ត ស្តុក បំបែកប្រអប់ ការកម្មង់ OBM/OCM និងតារាងវត្តមាន 1–31":
      "Branch manager workspace · approvals, stock, box unpacking, OBM/OCM orders & 1–31 attendance sheet",
    "ផ្ទាំងអ្នកគ្រប់គ្រងសាខា · អនុម័ត ស្តុក បំបែកប្រអប់ ការកម្មង់ OBM/OCM និងតារាងវត្តមាន {0}–{1}":
      "Branch manager workspace · approvals, stock, box unpacking, OBM/OCM orders & {0}–{1} attendance sheet",
    "អ្នកគ្រប់គ្រងឃ្លាំងកណ្តាល": "Central Warehouse Manager",
    "ឃ្លាំងកណ្តាល · អនុម័ត កាត់បន្ថយ ឬបដិសេធសំណើស្តុក · ទទួល GRR QC · រៀបចំ និងផ្ញើ":
      "Central warehouse · approve, reduce, or reject stock requests · GRR QC receiving · pick & dispatch",
    "បុគ្គលិកឃ្លាំងកណ្តាល": "Central Warehouse Staff",
    "ឃ្លាំងកណ្តាល · រៀបចំ រាប់ និងផ្ញើ (មិនអាចអនុម័ត)": "Central warehouse · pick, count & dispatch (cannot approve)",
    "អ្នកគិតលុយ (Cashier)": "Cashier",
    "ប្រព័ន្ធគិតលុយ (POS) · លក់នៅបញ្ជរ ថែមជូន $0 និងបោះពុម្ពវិក្កយបត្រ A5 / ស្ទីគ័រកេស":
      "POS terminal · counter sales, $0 free gifts & A5 invoice / parcel sticker printing",
    "ប្រព័ន្ធគិតលុយ (POS) · លក់នៅបញ្ជរ ថែមជូន {0} និងបោះពុម្ពវិក្កយបត្រ A{1} / ស្ទីគ័រកេស":
      "POS terminal · counter sales, {0} free gifts & A{1} invoice / parcel sticker printing",
    "អ្នកលក់ដុំ និង OBM/OCM (Sales)": "Wholesale & OBM/OCM Sales",
    "វិក្កយបត្រលក់ដុំ OWS (75%/70%) បង្កាន់ដៃទទួលប្រាក់ OR-... និងការកម្មង់ OBM/OCM":
      "OWS wholesale invoices (75%/70%), OR-... payment receipts & OBM/OCM orders",
    "វិក្កយបត្រលក់ដុំ OWS ({0}/{1}) បង្កាន់ដៃទទួលប្រាក់ OR-... និងការកម្មង់ OBM/OCM":
      "OWS wholesale invoices ({0}/{1}), OR-... payment receipts & OBM/OCM orders",
    "អ្នកគ្រប់គ្រងភោជនីយដ្ឋាន H4": "H4 Restaurant Manager",
    "អ្នកគ្រប់គ្រងភោជនីយដ្ឋាន H{0}": "H{0} Restaurant Manager",
    "ភោជនីយដ្ឋាន BR-04 · តុ ផ្ទះបាយ បិទស្តុករាល់ល្ងាច ម្ហូបខូច":
      "Restaurant BR-04 · tables, kitchen, nightly stock close & dish waste",
    "ភោជនីយដ្ឋាន BR-{0} · តុ ផ្ទះបាយ បិទស្តុករាល់ល្ងាច ម្ហូបខូច":
      "Restaurant BR-{0} · tables, kitchen, nightly stock close & dish waste",
    "អ្នកគិតលុយភោជនីយដ្ឋាន H4": "H4 Restaurant Cashier",
    "អ្នកគិតលុយភោជនីយដ្ឋាន H{0}": "H{0} Restaurant Cashier",
    "ភោជនីយដ្ឋាន BR-04 · តុ ម្ហូបលើតុ បំបែកវិក្កយបត្រ និងគិតលុយ":
      "Restaurant BR-04 · tables, table ordering, split bills & checkout",
    "ភោជនីយដ្ឋាន BR-{0} · តុ ម្ហូបលើតុ បំបែកវិក្កយបត្រ និងគិតលុយ":
      "Restaurant BR-{0} · tables, table ordering, split bills & checkout",
    "អេក្រង់ផ្ទះបាយ (Kitchen)": "Kitchen Display (Kitchen)",
    "ភោជនីយដ្ឋាន BR-04 · សំបុត្រម្ហូប ម្ហូបខូច និងបិទស្តុក":
      "Restaurant BR-04 · kitchen tickets, dish waste & stock close",
    "ភោជនីយដ្ឋាន BR-{0} · សំបុត្រម្ហូប ម្ហូបខូច និងបិទស្តុក":
      "Restaurant BR-{0} · kitchen tickets, dish waste & stock close",
    "ភោជនីយដ្ឋាន BR-{0}": "Restaurant BR-{0}",
    "ឃ្លាំង BR-{0}": "Warehouse BR-{0}",
    "ម៉ាត BR-{0} / BR-{1}": "Mart BR-{0} / BR-{1}",

    /* Guide flows titles, actors & steps */
    "ទិដ្ឋភាពរួមម្ចាស់ក្រុមហ៊ុន៖ ទាំងអស់ → អាជីវកម្ម → សាខា": "Owner overview: All → Business → Branch",
    "ម្ចាស់ក្រុមហ៊ុនចូលប្រព័ន្ធ → មក «ទិដ្ឋភាពរួម · ទាំងអស់» ជានិច្ច (ការលក់ ចំណេញ វិក្កយបត្រ មធ្យម ទល់ម្សិលមិញ + កាត ម៉ាត / ភោជនីយដ្ឋាន / ឃ្លាំងកណ្តាល)":
      "Owner signs in → always lands on \"Overview · All\" (sales, profit, receipts, avg vs yesterday + Mart / Restaurant / Warehouse cards)",
    "ឃ្លាំងកណ្តាលបង្ហាញ តម្លៃស្តុក · សំណើរង់ចាំ · កំពុងដឹក (មិនមែនការលក់) · ចុចចូលទៅកម្រិតសាខាភ្លាម":
      "Central warehouse shows stock value · pending requests · in transit (not sales) · click to drill into branch level",
    "ចុចកាត «ម៉ាត» → កម្រិតអាជីវកម្ម (ប្រៀបធៀបសាខា 1 vs 2 vs 3 · ផលបូកត្រូវគ្នា 100%) → ចុចសាខាមួយ → កម្រិតសាខា + ផ្លូវកាត់ + របារ «កំពុងធ្វើការនៅ…»":
      "Click the \"Mart\" card → business level (compare branches 1 vs 2 vs 3 · totals reconcile 100%) → click a branch → branch level + shortcuts + \"Working at…\" bar",
    "ចុចកាត «ម៉ាត» → កម្រិតអាជីវកម្ម (ប្រៀបធៀបសាខា {0} vs {1} vs {2} · ផលបូកត្រូវគ្នា {3}) → ចុចសាខាមួយ → កម្រិតសាខា + ផ្លូវកាត់ + របារ «កំពុងធ្វើការនៅ…»":
      "Click the \"Mart\" card → business level (compare branches {0} vs {1} vs {2} · totals reconcile {3}) → click a branch → branch level + shortcuts + \"Working at…\" bar",
    "ចុចកាតវិសាលភាពលើរបារចំហៀង → វាយ «ទួល» ដើម្បីប្តូររហ័ស · របារ «ម្ចាស់ក្រុមហ៊ុន» ខាងលើនៅដដែល · ខាងក្រោមប្តូរតាមប្រភេទសាខា":
      "Click the sidebar scope card → type \"Tuol\" to jump quickly · top Owner nav stays fixed while lower branch nav adapts to branch type",
    "ក្នុង «ត្រូវការការយកចិត្តទុកដាក់» → ចុច «សម្រេច» លើសំណើសាខាផ្សេង → អនុម័តដោយ PIN ផ្ទាល់លើផ្ទាំង (មានស្លាកឈ្មោះសាខា) ដោយមិនចាកចេញពីទំព័រ":
      "In \"Needs attention\" → click \"Decide\" on another branch's request → approve inline by PIN (with branch pill) without leaving the page",
    "បើក «តុ» ឬ «ផ្ទាំងគិតលុយ» ពីវិសាលភាព «ទាំងអស់» → លោតផ្ទាំងជ្រើសសាខាសិន (បង្ហាញតែសាខាដែលបើកមុខងារនោះ)":
      "Open \"Tables\" or \"POS terminal\" from \"All\" scope → prompts to pick an eligible branch first",
    "របាយការណ៍បើកតាមវិសាលភាពបច្ចុប្បន្ន · ប្តូរ ម៉ាត → ភោជនីយដ្ឋាន នៅទំព័ររបាយការណ៍ដដែល ទិន្នន័យប្តូរទៅភោជនីយដ្ឋាន":
      "Reports follow the active scope · switch Mart → Restaurant on the same report page and figures update live",
    "អ្នកគ្រប់គ្រងតំបន់ (MGR-06) ឃើញ «សាខារបស់ខ្ញុំទាំងអស់» តែ 2 សាខាប៉ុណ្ណោះ · អ្នកគ្រប់គ្រងសាខា (MGR-01) នៅតែមានផ្ទាំង 1 សាខាដដែល":
      "Area Manager (MGR-06) sees \"All my branches\" for their 2 branches only · Branch Manager (MGR-01) stays focused on 1 branch",
    "អ្នកគ្រប់គ្រងតំបន់ (MGR-{0}) ឃើញ «សាខារបស់ខ្ញុំទាំងអស់» តែ {1} សាខាប៉ុណ្ណោះ · អ្នកគ្រប់គ្រងសាខា (MGR-{2}) នៅតែមានផ្ទាំង {3} សាខាដដែល":
      "Area Manager (MGR-{0}) sees \"All my branches\" for their {1} branches only · Branch Manager (MGR-{2}) stays focused on {3} branch",
    "ប្រអប់សំណើ និងការពិនិត្យតែមួយ («សំណើ និងការពិនិត្យ»)": "Unified approval & review inbox (\"Requests & reviews\")",
    "របារចំហៀងមានតែ 1 ធាតុ «សំណើ និងការពិនិត្យ» (ផ្លាកក្រហម = សំណើត្រូវអនុម័ត + ត្រូវពិនិត្យ) · តំណចាស់ approvals.html និង reviews.html បញ្ជូនទៅផ្ទាំងត្រូវដោយស្វ័យប្រវត្តិ":
      "Sidebar has 1 \"Requests & reviews\" item (red badge = to approve + to review) · legacy approvals.html and reviews.html redirect automatically",
    "របារចំហៀងមានតែ {0} ធាតុ «សំណើ និងការពិនិត្យ» (ផ្លាកក្រហម = សំណើត្រូវអនុម័ត + ត្រូវពិនិត្យ) · តំណចាស់ approvals.html និង reviews.html បញ្ជូនទៅផ្ទាំងត្រូវដោយស្វ័យប្រវត្តិ":
      "Sidebar has {0} \"Requests & reviews\" item (red badge = to approve + to review) · legacy approvals.html and reviews.html redirect automatically",
    "ផ្ទាំង «ត្រូវអនុម័ត» ប្រមូលគ្រប់ 6 ប្រភេទ (ការលក់ · សាច់ប្រាក់ · ស្តុក · ការទិញ · តម្លៃ · លក់ដុំ) ពីគ្រប់សាខាក្នុងវិសាលភាព · តម្រៀបទឹកប្រាក់ធំមុន រួចចាស់មុន":
      "\"To approve\" collects all 6 categories (Sales · Cash · Stock · Purchasing · Pricing · Wholesale) across branches in scope · sorted by largest amount, then oldest",
    "ផ្ទាំង «ត្រូវអនុម័ត» ប្រមូលគ្រប់ {0} ប្រភេទ (ការលក់ · សាច់ប្រាក់ · ស្តុក · ការទិញ · តម្លៃ · លក់ដុំ) ពីគ្រប់សាខាក្នុងវិសាលភាព · តម្រៀបទឹកប្រាក់ធំមុន រួចចាស់មុន":
      "\"To approve\" collects all {0} categories (Sales · Cash · Stock · Purchasing · Pricing · Wholesale) across branches in scope · sorted by largest amount, then oldest",
    "អ្នកគិតលុយស្នើបញ្ចុះ 15% → បង្ហាញក្នុង «ត្រូវអនុម័ត» ទាំងអ្នកគ្រប់គ្រង (ប្រផេះ · «ត្រូវការម្ចាស់ក្រុមហ៊ុន») និងម្ចាស់ក្រុមហ៊ុន · អនុម័ត/បដិសេធក្នុងផ្ទាំង PIN ដោយមិនចាកចេញពីទំព័រ":
      "Cashier requests 15% discount → appears in \"To approve\" for both manager (greyed · \"Requires owner\") and owner · approve/reject via PIN modal in place",
    "អ្នកគិតលុយស្នើបញ្ចុះ {0} → បង្ហាញក្នុង «ត្រូវអនុម័ត» ទាំងអ្នកគ្រប់គ្រង (ប្រផេះ · «ត្រូវការម្ចាស់ក្រុមហ៊ុន») និងម្ចាស់ក្រុមហ៊ុន · អនុម័ត/បដិសេធក្នុងផ្ទាំង PIN ដោយមិនចាកចេញពីទំព័រ":
      "Cashier requests {0} discount → appears in \"To approve\" for both manager (greyed · \"Requires owner\") and owner · approve/reject via PIN modal in place",
    "សម្រេចនៅប្រអប់សំណើរួម ឬទំព័រដើម (វិក្កយបត្រអ្នកផ្គត់ផ្គង់ បញ្ចុះតម្លៃ ផ្ទេរស្តុក…) ប្រើកំណត់ត្រា និងសវនកម្មតែមួយ · កន្លែងទីពីរបង្ហាញ «បានសម្រេចរួចហើយ»":
      "Deciding in the unified inbox or on the source page (supplier bill, discount, transfer…) updates the same record and audit trail · the second place shows \"Already decided\"",
    "ផ្ទាំង «ត្រូវពិនិត្យ» (ម្ចាស់ក្រុមហ៊ុន និងអ្នកគ្រប់គ្រងតំបន់ · លាក់សម្រាប់អ្នកគ្រប់គ្រងសាខា)៖ អ្នកគ្រប់គ្រងប្រគល់ប្រាក់នៅបញ្ជរ លេចតែក្នុង «ត្រូវពិនិត្យ» របស់ម្ចាស់ក្រុមហ៊ុន · ចុច «ពិនិត្យទាំងអស់ថ្ងៃនេះ» កត់សវនកម្ម 1 ក្នុង 1 ធាតុ":
      "\"To review\" tab (owner & area manager · hidden for branch managers): manager register refunds appear only in the owner's review list · \"Mark all today reviewed\" writes 1 audit entry per item",
    "ផ្ទាំង «ត្រូវពិនិត្យ» (ម្ចាស់ក្រុមហ៊ុន និងអ្នកគ្រប់គ្រងតំបន់ · លាក់សម្រាប់អ្នកគ្រប់គ្រងសាខា)៖ អ្នកគ្រប់គ្រងប្រគល់ប្រាក់នៅបញ្ជរ លេចតែក្នុង «ត្រូវពិនិត្យ» របស់ម្ចាស់ក្រុមហ៊ុន · ចុច «ពិនិត្យទាំងអស់ថ្ងៃនេះ» កត់សវនកម្ម {0} ក្នុង {1} ធាតុ":
      "\"To review\" tab (owner & area manager · hidden for branch managers): manager register refunds appear only in the owner's review list · \"Mark all today reviewed\" writes {0} audit entry per {1} item",
    "ទិដ្ឋភាពរួមម្ចាស់ក្រុមហ៊ុនបង្ហាញកំពូល 5 ក្នុង «ត្រូវការការយកចិត្តទុកដាក់» + «មើលទាំងអស់» ដោយរក្សាវិសាលភាពបច្ចុប្បន្ន · លើទូរស័ព្ទ ចុច «សំណើ» បើកប្រអប់សំណើរួម":
      "Owner overview shows top 5 in \"Needs attention\" + \"View all\" preserving active scope · on mobile, tap \"Requests\" to open the unified inbox",
    "ទិដ្ឋភាពរួមម្ចាស់ក្រុមហ៊ុនបង្ហាញកំពូល {0} ក្នុង «ត្រូវការការយកចិត្តទុកដាក់» + «មើលទាំងអស់» ដោយរក្សាវិសាលភាពបច្ចុប្បន្ន · លើទូរស័ព្ទ ចុច «សំណើ» បើកប្រអប់សំណើរួម":
      "Owner overview shows top {0} in \"Needs attention\" + \"View all\" preserving active scope · on mobile, tap \"Requests\" to open the unified inbox",
    "ភោជនីយដ្ឋាន៖ តុ → ផ្ទះបាយ → គិតលុយ": "Restaurant: Table → Kitchen → Checkout",
    "បើកតុទំនេរ ហើយវាយចំនួនភ្ញៀវ": "Open an empty table and enter the guest count",
    "ជ្រើសម្ហូប ចំណាំ «មិនហឹរ» ហើយ «បញ្ជូនទៅផ្ទះបាយ» · បន្ថែមជុំទីពីរបាន":
      "Pick dishes, add a \"Not spicy\" modifier, and \"Send to kitchen\" · add a second round anytime",
    "អេក្រង់ផ្ទះបាយ៖ ចាប់ផ្តើមធ្វើ → រួចរាល់ → បានយកចេញ (ផ្ទះបាយ និងបារដាច់គ្នា)":
      "Kitchen screen: Start cooking → Ready → Picked up (separate Kitchen and Bar stations)",
    "គ្រឿងផ្សំចេញពីស្តុកនៅពេល «បញ្ជូនទៅផ្ទះបាយ» (មិនមែនពេលបង់) → តុបើកពេលបិទស្តុកយប់ មិនបង្ហាញខ្វះក្លែងក្លាយ":
      "Ingredients leave stock at \"Send to kitchen\" (not at payment) → open tables at nightly stock close cause no false shortages",
    "លុបម្ហូបក្រោយបញ្ជូន៖ ត្រូវអ្នកគ្រប់គ្រងអនុម័ត · មិនទាន់ធ្វើ = ត្រឡប់ចូលស្តុក · ធ្វើរួច = កត់ជាខូច":
      "Cancelling a sent dish requires manager approval · not cooked = returned to stock · cooked = recorded as waste",
    "«បំបែកវិក្កយបត្រ»៖ តាមមុខម្ហូប ឬស្មើៗគ្នា N នាក់ → ផ្នែកនីមួយៗបង់នៅផ្ទាំងគិតលុយ → តុបិទពេលគ្រប់ផ្នែកបានបង់":
      "\"Split bill\": by items or equally among N guests → pay each part at the POS register → table closes once all parts are paid",
    "«គិតលុយ» → ផ្ទាំងគិតលុយដដែល (សាច់ប្រាក់ KHQR) → តុទំនេរវិញ · ការបង់មិនកាត់ស្តុកម្តងទៀត":
      "\"Checkout\" → opens POS payment (Cash / KHQR) → table becomes free · payment never deducts stock twice",
    "សំណើស្តុក៖ សាខា → ឃ្លាំងកណ្តាល → សាខា": "Stock request: Branch → Central Warehouse → Branch",
    "សាខាម៉ាត៖ សំណើថ្មី · ចំនួនណែនាំ = អតិបរមា − មាន (បង្គត់ឡើងតាមកេស) · ទំនិញទិញផ្ទាល់មិនបង្ហាញ":
      "Mart branch: new request · suggested qty = max − on hand (rounded up to pack size) · buy-direct items excluded",
    "ឃ្លាំង៖ ឃើញសំណើទាំងអស់ និងចំនួនអាចផ្តល់ · អនុម័ត កាត់បន្ថយ ឬបដិសេធម្តងមួយជួរ":
      "Warehouse: sees all requests and available stock · approve, reduce, or reject line by line",
    "បញ្ជីរៀបចំ (បោះពុម្ពបាន · ស្កេន · យកចាស់មុន) → ផ្ញើ (ឈ្មោះអ្នកបើកឡាន) = ការផ្ទេរ · កំពុងដឹក":
      "Picking list (printable · barcode scan · FIFO) → dispatch (driver name) = creates in-transit transfer",
    "សាខាទទួល → ស្តុកចូល · ខ្វះ = ត្រូវមានមូលហេតុ ហើយអ្នកផ្ញើបញ្ជាក់ → បាត់តាមផ្លូវ":
      "Branch receives → stock added · shortage requires a reason and sender confirmation → booked as lost in transit",
    "របាយការណ៍៖ ស្តុកតាមទីតាំង កំពុងដឹក ថ្ងៃនៅសល់ អត្រាបំពេញ ស្តុកលក់យឺត":
      "Reports: stock by location, in transit, days remaining, fill rate & slow-moving stock",
    "ផ្ទេរស្តុកមកខ្វះ": "Short stock transfer",
    "ផ្ញើ 10 ទៅម៉ាត សាខាទួលគោក (ថ្លៃដើមមធ្យមរបស់អ្នកផ្ញើ · ឈ្មោះអ្នកបើកឡាន)":
      "Send 10 units to Mart Tuol Kork (carries sender's weighted-average cost · driver name recorded)",
    "ផ្ញើ {0} ទៅម៉ាត សាខាទួលគោក (ថ្លៃដើមមធ្យមរបស់អ្នកផ្ញើ · ឈ្មោះអ្នកបើកឡាន)":
      "Send {0} units to Mart Tuol Kork (carries sender's weighted-average cost · driver name recorded)",
    "សាខាទទួលរាប់បាន 8 → ត្រូវជ្រើសមូលហេតុ → «ទទួលមានខុស» · ស្តុកអ្នកផ្ញើមិនប្តូរដោយស្វ័យប្រវត្តិ":
      "Receiving branch counts 8 → reason required → \"Received with difference\" · sender's stock is not changed automatically",
    "សាខាទទួលរាប់បាន {0} → ត្រូវជ្រើសមូលហេតុ → «ទទួលមានខុស» · ស្តុកអ្នកផ្ញើមិនប្តូរដោយស្វ័យប្រវត្តិ":
      "Receiving branch counts {0} → reason required → \"Received with difference\" · sender's stock is not changed automatically",
    "អ្នកផ្ញើបញ្ជាក់ → 2 កត់ជា «បាត់ ឬខូចតាមផ្លូវ» (លើស = កែតម្រូវ)":
      "Sender confirms → 2 units booked as \"Lost or damaged in transit\" (overage = adjustment)",
    "អ្នកផ្ញើបញ្ជាក់ → {0} កត់ជា «បាត់ ឬខូចតាមផ្លូវ» (លើស = កែតម្រូវ)":
      "Sender confirms → {0} units booked as \"Lost or damaged in transit\" (overage = adjustment)",
    "ហាងអនឡាញ · ការកម្មង់ Telegram": "Online shop · Telegram ordering",
    "ពេលក្រោយ · គ្មានតួនាទីសកម្មមានសិទ្ធិអនឡាញ": "Later · no active role currently has online ordering enabled",
    "បើកបូតជាភ្ញៀវ៖ ជ្រើសម្ហូប · ផ្ញើទីតាំង · បង់ពេលទទួល ឬ KHQR":
      "Open customer bot: choose items · share location · pay COD or KHQR",
    "ការកម្មង់លោតនៅ «ការកម្មង់អនឡាញ» និងសារក្រុមបុគ្គលិក":
      "Orders appear in \"Online orders\" and the staff Telegram group",
    "ដឹកជញ្ជូន និងប្រាក់ COD": "Delivery & COD cash",
    "បញ្ជរ៖ «ដឹកជូនភ្ញៀវ» · អាសយដ្ឋាន ទូរស័ព្ទ ថ្លៃដឹក (ជួរសេវា → សរុបលក់ = COD ត្រូវបាន) · KHQR បង់រួច = COD $0":
      "Register: \"Customer delivery\" · address, phone, delivery fee (service line → total = expected COD) · paid KHQR = $0 COD",
    "បញ្ជរ៖ «ដឹកជូនភ្ញៀវ» · អាសយដ្ឋាន ទូរស័ព្ទ ថ្លៃដឹក (ជួរសេវា → សរុបលក់ = COD ត្រូវបាន) · KHQR បង់រួច = COD {0}":
      "Register: \"Customer delivery\" · address, phone, delivery fee (service line → total = expected COD) · paid KHQR = {0} COD",
    "អ្នកគ្រប់គ្រងទីតាំង៖ «រង់ចាំចាត់អ្នកដឹក» → ចាត់អ្នកដឹក (ក្រុមហ៊ុនដឹក = ថ្លៃចំណាយ)":
      "Site manager: \"Waiting for rider\" → assign rider (third-party courier = records shipping expense)",
    "អ្នកដឹកឃើញតែការងាររបស់ខ្លួន៖ «ចេញដឹក» (ទំនិញចេញពីស្តុក) → «ដឹកដល់» ឬ «ដឹកមិនដល់»":
      "Rider sees only assigned tasks: \"Start delivery\" (deducts stock) → \"Delivered\" or \"Failed\"",
    "ដឹកមិនដល់ → ដឹកម្តងទៀត ឬ «យកមកហាងវិញ» (ទំនិញត្រឡប់ចូលស្តុក · ម្ហូបចម្អិនរួច = ខូច មានមូលហេតុ)":
      "Failed delivery → retry delivery or \"Return to shop\" (goods restocked · cooked dishes recorded as waste with reason)",
    "ទទួលប្រាក់ COD៖ អ្នកគ្រប់គ្រង ឬហិរញ្ញវត្ថុ រាប់ដោយមិនឃើញចំនួន · ខុសក្រោម $1 ស្វ័យប្រវត្តិ · ដល់ $10 «ត្រូវពិនិត្យ» · លើស $10 ម្ចាស់ក្រុមហ៊ុន · អ្នកដឹកមិនទទួលប្រាក់ខ្លួនឯង":
      "Settle COD: manager or Finance blind-counts cash · variance under $1 auto-accepted · up to $10 flagged for review · over $10 requires owner · riders never self-settle",
    "ទទួលប្រាក់ COD៖ អ្នកគ្រប់គ្រង ឬហិរញ្ញវត្ថុ រាប់ដោយមិនឃើញចំនួន · ខុសក្រោម {0} ស្វ័យប្រវត្តិ · ដល់ {1} «ត្រូវពិនិត្យ» · លើស {2} ម្ចាស់ក្រុមហ៊ុន · អ្នកដឹកមិនទទួលប្រាក់ខ្លួនឯង":
      "Settle COD: manager or Finance blind-counts cash · variance under {0} auto-accepted · up to {1} flagged for review · over {2} requires owner · riders never self-settle",
    "បិទស្តុករាល់ល្ងាច → ស្តុកខ្វះជាដុល្លារ": "Nightly stock close → daily variance in USD",
    "កត់ម្ហូប ឬគ្រឿងផ្សំខូច (មានមូលហេតុ)": "Record spoiled dishes or ingredients (with reason)",
    "បិទស្តុក៖ រាប់ 23 មុខ ដោយមិនមើលចំនួនគួរនៅ · មុខទុកទទេ = «មិនបានរាប់» (មិនកែស្តុក)":
      "Daily stock close: blind-count 23 ingredients · leave blank = \"Not counted\" (stock unchanged)",
    "បិទស្តុក៖ រាប់ {0} មុខ ដោយមិនមើលចំនួនគួរនៅ · មុខទុកទទេ = «មិនបានរាប់» (មិនកែស្តុក)":
      "Daily stock close: blind-count {0} ingredients · leave blank = \"Not counted\" (stock unchanged)",
    "ម្ចាស់ក្រុមហ៊ុន៖ ខ្វះប៉ុន្មានដុល្លារ មុខណាខ្វះញឹក មុខណាមិនបានរាប់ ថ្ងៃណាមិនបានបិទ · សារ Telegram ប្រាប់ «មិនបានរាប់» ផងដែរ":
      "Owner report: dollar variance, recurring shortages, uncounted items, missed close days · Telegram summary also flags \"Not counted\"",
    "លក់ដុំ (អ្នកលក់តែប៉ុណ្ណោះ)": "Wholesale invoicing (Sales role)",
    "អតិថិជន៖ រយៈពេលបង់ ដែនកំណត់ជំពាក់ (រាប់ទូទាំងក្រុមហ៊ុន)":
      "Customers: payment terms & company-wide credit limit",
    "វិក្កយបត្រ៖ សេចក្តីព្រាង → បញ្ជាក់ = ទំនិញចេញពីស្តុកទីតាំងនោះ · លើសដែនជំពាក់ → ម្ចាស់ក្រុមហ៊ុន «លក់ដុំ» (មិនកាត់ស្តុករហូតអនុម័ត)":
      "Invoices: Draft → Confirm = deducts stock at that location · over credit limit → owner \"Wholesale\" approval (no stock cut until approved)",
    "«ផ្ញើជាមួយការដឹក»៖ ថ្លៃដឹកជាជួរសេវា · អ្នកគ្រប់គ្រងចាត់អ្នកដឹក · COD = សរុបវិក្កយបត្រ":
      "\"Send with delivery\": delivery fee added as service line · manager assigns rider · COD = invoice total",
    "ទទួលប្រាក់ខ្លះ៖ អ្នកលក់ ឬហិរញ្ញវត្ថុ · លុបចោលវិក្កយបត្របានបញ្ជាក់ ឬលុបការបង់ = ម្ចាស់ក្រុមហ៊ុន (មូលហេតុ · សវនកម្ម)":
      "Partial payments: Sales or Finance · cancelling a confirmed invoice or voiding a payment = Owner only (reason + audit log)",
    "អ្នកគ្រប់គ្រងសាខា/ឃ្លាំង មិនមានលក់ដុំទៀតទេ": "Branch and warehouse managers no longer handle wholesale invoicing",
    "ការទិញ៖ បញ្ជាទិញ → ទទួល → វិក្កយបត្រ": "Purchasing: PO → Receive → Supplier bill",
    "អ្នកបញ្ជាទិញ៖ ការបញ្ជាទិញមានតម្លៃព្រមព្រៀង · ប្រៀបធៀប «តម្លៃទិញ» · លើស $200 → ម្ចាស់ក្រុមហ៊ុន «ការទិញ»":
      "Purchaser: PO carries agreed unit prices · compare \"Purchase prices\" · over $200 → owner \"Purchasing\" approval",
    "អ្នកបញ្ជាទិញ៖ ការបញ្ជាទិញមានតម្លៃព្រមព្រៀង · ប្រៀបធៀប «តម្លៃទិញ» · លើស {0} → ម្ចាស់ក្រុមហ៊ុន «ការទិញ»":
      "Purchaser: PO carries agreed unit prices · compare \"Purchase prices\" · over {0} → owner \"Purchasing\" approval",
    "ទទួលទំនិញ៖ អ្នកថែស្តុក បុគ្គលិកឃ្លាំង ឬអ្នកគ្រប់គ្រង · មិនដែលអ្នកបង្កើតការបញ្ជាទិញ (ម្ចាស់ក្រុមហ៊ុនក៏ដូចគ្នា) · ចំនួនខុស = ដាក់ទង់":
      "Receiving: storekeeper, warehouse staff, or manager · never the PO creator (even if owner) · quantity mismatch is flagged",
    "ហិរញ្ញវត្ថុកត់វិក្កយបត្រ៖ ត្រូវនឹងការបញ្ជាទិញ និងទំនិញទទួល = ទទួលស្វ័យប្រវត្តិ · ខុស → ម្ចាស់ក្រុមហ៊ុន «ការទិញ»":
      "Finance records bill: 3-way match against PO & receipt = auto-approved · mismatch → owner \"Purchasing\" approval",
    "ហិរញ្ញវត្ថុបង់ម្នាក់ឯងបានដល់ $500 (ច្បាប់អនុម័ត) · មិនបង់វិក្កយបត្រដែលខ្លួនកត់ និងអនុម័តខ្លួនឯង":
      "Finance can pay up to $500 alone · cannot pay a bill they both recorded and approved",
    "ហិរញ្ញវត្ថុបង់ម្នាក់ឯងបានដល់ {0} (ច្បាប់អនុម័ត) · មិនបង់វិក្កយបត្រដែលខ្លួនកត់ និងអនុម័តខ្លួនឯង":
      "Finance can pay up to {0} alone · cannot pay a bill they both recorded and approved",
    "លើស $500 → សំណើទៅម្ចាស់ក្រុមហ៊ុន «ការទិញ» · មិនទាន់កត់ការបង់រហូតអនុម័ត (PIN)":
      "Over $500 → sent to owner \"Purchasing\" inbox · payment not booked until approved by PIN",
    "លើស {0} → សំណើទៅម្ចាស់ក្រុមហ៊ុន «ការទិញ» · មិនទាន់កត់ការបង់រហូតអនុម័ត (PIN)":
      "Over {0} → sent to owner \"Purchasing\" inbox · payment not booked until approved by PIN",
    "លុបការបង់ = ម្ចាស់ក្រុមហ៊ុនតែប៉ុណ្ណោះ (មូលហេតុ · សវនកម្ម)": "Voiding a payment = Owner only (reason + audit log)",
    "ប្រព័ន្ធមួយ សម្រាប់អាជីវកម្មច្រើនប្រភេទ": "One system for multiple business types",
    "ទីតាំងនីមួយៗ៖ ប្រភេទ · បង់មុន ឬញ៉ាំសិន · របៀបស្តុក · មុខងារ":
      "Per location: business type · pay-first vs pay-last · stock mode · enabled features",
    "បិទ «តុ» ឬ «វិក្កយបត្រ» → ម៉ឺនុយបាត់ភ្លាម · «ដឹកជញ្ជូន» បើក/បិទតាមទីតាំង · «ការកម្មង់ Telegram» ចាក់សោ (ពេលក្រោយ)":
      "Turn off \"Tables\" or \"Invoices\" → menus hide immediately · \"Delivery\" toggles per location · \"Telegram ordering\" locked (later)",
    "តួនាទី និងសិទ្ធិ៖ តារាងនរណាទទួលប្រាក់ នរណាលុបការបង់":
      "Roles & permissions: clear matrix of who can receive payments vs void payments",
    "Telegram៖ សារណាផ្ញើទៅនរណា · ភ្ជាប់បុគ្គលិកដោយលេខកូដ":
      "Telegram: configure notification routing & link staff accounts via one-time code",

    /* Guide simulated notes & client questions */
    "គ្មានម៉ាស៊ីនមេ៖ ទិន្នន័យនៅក្នុង localStorage នៃកម្មវិធីរុករកនេះ · ផ្ទាំងពីរក្នុងកម្មវិធីរុករកដដែលឃើញគ្នា តែឧបករណ៍ពីរមិនឃើញគ្នា":
      "No backend server yet: data lives in this browser's localStorage · two tabs in the same browser sync live, two separate devices do not",
    "បូត Telegram និង mini app (ការកម្មង់ Telegram = ពេលក្រោយ) ជាទំព័រក្លែង · ប្រព័ន្ធពិតប្រើ Telegram Bot API និងផ្ទៀងផ្ទាត់ initData":
      "Telegram bot and Mini App (Telegram ordering = later) are simulated web pages · production uses the Telegram Bot API with server-side initData HMAC verification",
    "KHQR ជារូបក្លែង · ប្រព័ន្ធពិតបង្កើត QR តាមធនាគារ ហើយផ្ទៀងផ្ទាត់ការបង់ដោយស្វ័យប្រវត្តិ":
      "KHQR is simulated · production generates dynamic Bakong/bank QR codes and verifies payment callbacks automatically",
    "សិទ្ធិលម្អិតបង្ហាញក្នុងតារាង · ការចូលទំព័រក្នុងគំរូនៅតែតាមតួនាទីបី (អ្នកគិតលុយ អ្នកគ្រប់គ្រងសាខា ម្ចាស់ក្រុមហ៊ុន)":
      "Fine-grained permissions are shown in the matrix · portal shells group into Cashier, Manager, Owner, and Delivery views",
    "ស្តុករាប់តាមទីតាំង · កន្លែងស្តុកក្នុងទីតាំង (ផ្ទះបាយ បារ បន្ទប់ស្តុកស្ងួត) បង្ហាញជាគោលដៅ":
      "Stock is tracked per location · sub-locations inside a branch (kitchen, bar, dry store) show the target production model",
    "ម៉ាស៊ីនបោះពុម្ពផ្ទះបាយ និងវិក្កយបត្រ ប្រើការបោះពុម្ពរបស់កម្មវិធីរុករក":
      "Kitchen ticket and receipt printing use the browser print dialog (production uses a silent local print agent)",
    "ការធ្វើបច្ចុប្បន្នភាពភ្លាមៗ (ផ្ទះបាយ ការកម្មង់) ប្រើការអានឡើងវិញរៀងរាល់ប៉ុន្មានវិនាទី · ប្រព័ន្ធពិតប្រើ WebSocket":
      "Real-time updates (kitchen, order queue) use storage events & polling · production uses WebSockets",
    "ការកាត់ស្តុកពេលបញ្ជូនទៅផ្ទះបាយ ការផ្ទេរ សំណើស្តុក និងការអនុម័តវិក្កយបត្រ គណនាក្នុងកម្មវិធីរុករក · ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេធ្វើក្នុងប្រតិបត្តិការតែមួយ ហើយពិនិត្យសិទ្ធិម្តងទៀត":
      "Stock cuts at kitchen send, transfers, requests, and bill approvals run in the browser · production enforces permissions and database transactions on the server",
    "ស្កេនបារកូដក្នុងបញ្ជីរៀបចំ ជាការវាយលេខ · ប្រព័ន្ធពិតប្រើម៉ាស៊ីនស្កេនដៃ":
      "Barcode scanning on picking lists uses text input · production connects to handheld barcode scanners",
    "ការកម្មង់ Telegram ហាងអនឡាញ ការដឹកជញ្ជូន និង COD (ពេលក្រោយ)៖ កូដនៅដដែល តែបិទសម្រាប់គ្រប់ទីតាំង":
      "Telegram ordering, online shop, delivery, and COD (later): screens remain in the codebase but are switched off across branches",
    "សាខាណាជាម៉ាត សាខាណាជាភោជនីយដ្ឋាន? ភោជនីយដ្ឋានបង់មុន ឬញ៉ាំសិនបង់ក្រោយ?":
      "Which branches are marts vs restaurants? Does the restaurant take payment before or after dining?",
    "ផ្ទះបាយប្រើអេក្រង់ ឬម៉ាស៊ីនបោះពុម្ពសំបុត្រ? មានស្ថានីយប៉ុន្មាន (ផ្ទះបាយ បារ)?":
      "Will the kitchen use KDS screens or ticket printers? How many stations (kitchen, bar)?",
    "បិទស្តុករាល់ល្ងាច ចាំបាច់គ្រប់មុខ ឬតែមុខថ្លៃៗ? នរណារាប់?":
      "At nightly stock close, should staff count all ingredients or only high-value ones? Who performs the count?",
    "ពេលក្រោយ (ការកម្មង់ Telegram · ដឹកជញ្ជូន · COD)៖ អ្នកដឹកជារបស់ក្រុមហ៊ុន ឬក្រុមហ៊ុនដឹក? ប្រគល់ប្រាក់រាល់ល្ងាច ឬរាល់សប្តាហ៍?":
      "Later phase (Telegram · Delivery · COD): in-house riders or third-party couriers? Settle COD cash nightly or weekly?",
    "ឃ្លាំងកណ្តាល៖ ផ្ញើតាមសំណើប៉ុន្មានដងក្នុងមួយសប្តាហ៍? អតិបរមាស្តុកសាខានីមួយៗ នរណាកំណត់?":
      "Central warehouse: how many request dispatches per week? Who sets maximum stock per branch?",
    "នរណាកត់ការទទួលប្រាក់ពីអតិថិជនជំពាក់? (ស្នើ៖ អ្នកគិតលុយ អ្នកលក់ ហិរញ្ញវត្ថុ ទទួលបាន · លុបការបង់ តែហិរញ្ញវត្ថុ និងម្ចាស់)":
      "Who records payments from credit customers? (Suggested: Cashier, Sales, and Finance can receive · only Finance and Owner can void)",
    "វិក្កយបត្រលក់ដុំត្រូវមាន VATTIN និងទម្រង់តាមពន្ធដារឬទេ?":
      "Do wholesale invoices require VAT TIN and official GDT tax invoice formatting?",
    "Telegram៖ បូតឈ្មោះអ្វី? សារណាទៅក្រុម សារណាទៅម្នាក់ៗ? អនុម័តពី Telegram បានឬទេ?":
      "Telegram: what bot name? Which alerts go to groups vs direct messages? Should PIN approvals work inside Telegram?",
    "ម៉ាស៊ីនមេនៅការិយាល័យ៖ អ៊ីនធឺណិតដាច់នៅទីស្នាក់ការ សាខាលក់បន្តដោយរបៀបណា? បម្រុងទុកទិន្នន័យទៅណា?":
      "Head-office server: if office internet drops, how do branches keep selling? Where are off-site backups stored?",
    "ចាប់ផ្តើមទិន្នន័យគំរូថ្មី": "Reset demo data",
    "ការលក់ ការកម្មង់ វិក្កយបត្រ និងការចូលប្រើទាំងអស់ក្នុងកម្មវិធីរុករកនេះ នឹងត្រូវលុប ហើយបង្កើតឡើងវិញ":
      "All sales, orders, invoices, and active sessions in this browser will be cleared and re-seeded",
    "ចាប់ផ្តើមថ្មី": "Reset now",

    /* ===== Ops: Catalog (demo/ops/catalog/catalog.html) ===== */
    "ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម - ទំនិញក្រុមហ៊ុន និងកាតាឡុក": "Business Management System - Company items & catalog",
    "មុខទំនិញមួយមានតែម្តង · អាជីវកម្មនីមួយៗកំណត់តម្លៃ និងប្រភេទ · សាខាបើក/បិទ និងតម្លៃផ្ទាល់":
      "Each item exists once company-wide · each business sets catalog price & category · branches toggle availability & local price",
    "ម្ហូប/ភេសជ្ជៈតាមរូបមន្ត": "Recipe dishes & drinks",
    "សេវា": "Service",
    "នាំចូលបញ្ជីក្រុមហ៊ុន": "Import company items",
    "គំរូ CSV បញ្ជីក្រុមហ៊ុន": "Company items CSV template",
    "អ្នកផ្គត់ផ្គង់លំនាំដើម": "Default supplier",
    "លក់/កាន់ដោយ": "Sold / stocked by",
    "{0} គ្រឿងផ្សំ": "{0} ingredients",
    "· {0} គ្រឿងផ្សំ": "· {0} ingredients",
    "កែ": "Edit",
    "មុខទំនិញនីមួយៗមានតែម្តងក្នុងក្រុមហ៊ុន (ឧ. FENNA Advance Wash) · តម្លៃលក់ និងប្រភេទកំណត់ក្នុងកាតាឡុកអាជីវកម្មនីមួយៗ · ស្តុករាប់ជាឯកតាមូលដ្ឋាន កេសសម្រាប់ទិញ និងផ្ទេរ":
      "Each item is defined once company-wide (e.g. FENNA Advance Wash) · selling price and category are set per business catalog · stock is tracked in base units, with cases used for purchasing and transfers",
    "ផ្លាស់ប្តូរនៅគ្រប់អាជីវកម្ម · ឈ្មោះបង្ហាញក្នុងអាជីវកម្មនីមួយៗនៅដដែល":
      "Applies across all businesses · business-specific display names remain unchanged",
    "ឯកតាមូលដ្ឋាន": "Base unit",
    "ឈ្មោះកេស": "Pack / case unit",
    "ចំនួនក្នុងកេស": "Units per case",
    "កេសត្រូវមាន {0} ឡើងទៅ": "Case quantity must be {0} or more",
    "កេសត្រូវមាន 2 ឡើងទៅ": "Case quantity must be 2 or more",
    "តារាងសាខា × ទំនិញ": "Branch × item grid",
    "គំរូ CSV កាតាឡុក": "Catalog CSV template",
    "នាំចូល CSV កាតាឡុក": "Import catalog CSV",
    "ប្តូរប្រភេទ": "Change category",
    "ប្តូរស្ថានីយ": "Change station",
    "បើកលក់": "Enable sale",
    "ផ្អាកលក់": "Pause sale",
    "ឈ្មោះបង្ហាញក្នុងអាជីវកម្មនេះ": "Display name in this business",
    "ឈ្មោះបង្ហាញ": "Display name",
    "ឯកតាលក់": "Selling unit",
    "ស្ថានីយ": "Station",
    "លក់ជាឯកតា": "Sell by unit",
    "មិនទាន់ជ្រើស": "None selected",
    "កំពុងលក់": "Active",
    "មិនលក់": "Off",
    "ទំនិញក្រុមហ៊ុនដែលមិនទាន់មានក្នុងអាជីវកម្មនេះ": "Company items not yet in this business catalog",
    "តម្លៃនេះអនុវត្តគ្រប់សាខានៃអាជីវកម្ម · សាខាអាចបិទ ឬកែតម្លៃ ±{0} (សិទ្ធិ price.override) · ការប្តូរតម្លៃមិនប៉ះវិក្កយបត្រចាស់":
      "This price applies to all branches in the business · branches can turn off items or adjust price within ±{0} (price.override) · past receipts are unaffected",
    "តម្លៃនេះអនុវត្តគ្រប់សាខានៃអាជីវកម្ម · សាខាអាចបិទ ឬកែតម្លៃ ±10% (សិទ្ធិ price.override) · ការប្តូរតម្លៃមិនប៉ះវិក្កយបត្រចាស់":
      "This price applies to all branches in the business · branches can turn off items or adjust price within ±10% (price.override) · past receipts are unaffected",
    "បារ": "Bar",
    "តម្លៃមិនត្រឹមត្រូវ": "Invalid price",
    "ប្តូរតម្លៃ {0}": "Change price to {0}",
    "បានប្តូរតម្លៃ {0}": "Price updated to {0}",
    "ប្តូរឯកតាលក់": "Change selling unit",
    "បន្ថែមក្នុងកាតាឡុក": "Add to catalog",
    "ឈ្មោះបង្ហាញ (មិនចាំបាច់)": "Display name (optional)",
    "លក់នៅសាខាណា?": "Sell at which branches?",
    "ឧ. ទំនិញក្នុងស្រុករបស់សាខាតែមួយ · ជ្រើសក្នុងតារាងសាខា × ទំនិញ":
      "e.g. local item sold at a single branch · configure in Branch × item grid",
    "ដកចេញពីកាតាឡុក": "Remove from catalog",
    "ស្តុកដែលមាននៅសាខានៅតែមាន (មើលក្នុងទំនិញក្រុមហ៊ុន)": "existing branch stock is preserved (visible under Company items)",
    "ប្រវត្តិលក់មិនប្តូរ": "sales history is unchanged",
    "ម្ចាស់ក្រុមហ៊ុន៖ កំណត់តម្លៃសាខាបានគ្មានដែន": "Owner: unrestricted branch price overrides",
    "តម្លៃអាជីវកម្ម": "Business price",
    "តម្លៃសាខា": "Branch price",
    "តម្លៃសាខា {0}": "Branch price {0}",
    "លក់នៅសាខានេះ": "Sold at this branch",
    "អាជីវកម្មបានផ្អាក": "paused by business",
    "· អាជីវកម្មបានផ្អាក": "· paused by business",
    "បិទនៅសាខា": "Off at branch",
    "ទំនិញក្នុងស្រុក": "Local buy-direct item",
    "លែងអស់": "Clear sold-out",
    "សម្គាល់អស់": "Mark sold out",
    "ទិញផ្ទាល់": "Buy direct",
    "ពីឃ្លាំង": "From warehouse",
    "ស្នើពីឃ្លាំង": "Request from warehouse",
    "តម្លៃទទេ = តម្លៃអាជីវកម្ម · លំដាប់តម្លៃ៖ សាខា → អាជីវកម្ម → ក្រុមហ៊ុន · «អស់» បង្ហាញអស់លើផ្ទាំងគិតលុយភ្លាម · «អតិបរមា» = សំណើស្តុកណែនាំ (អតិបរមា − នៅក្នុងស្តុក) · «ទិញផ្ទាល់» = ទំនិញស្រស់ដែលសាខាទិញខ្លួនឯង មិនស្នើពីឃ្លាំង":
      "Blank price = business price · fallback order: Branch → Business → Company · \"Out\" marks sold out on POS immediately · \"Max\" drives suggested warehouse requests (max − on hand) · \"Buy direct\" = fresh local purchases excluded from warehouse requests",
    "ត្រូវជាលេខគត់ {0} ឡើងទៅ": "Must be a whole number ({0} or greater)",
    "ត្រូវជាលេខគត់ 0 ឡើងទៅ": "Must be a whole number (0 or greater)",
    "កែអប្បបរមា {0}": "Updated min stock to {0}",
    "កែអតិបរមា {0}": "Updated max stock to {0}",
    "កែចំនួនស្នើទិញ {0}": "Updated reorder qty to {0}",
    "ប្រើតម្លៃអាជីវកម្ម": "Reset to business price",
    "លទ្ធផលពិនិត្យ": "Validation result",
    "ត្រឹមត្រូវ {0} ជួរ": "{0} valid rows",
    "ខុស {0}": "{0} errors",
    "· ខុស {0}": "· {0} errors",
    "នាំចូល {0}": "Import {0}",
    "បាននាំចូល {0} ជួរ": "Imported {0} rows",
    "គ្មានសាខាដែលអាចកែបាន": "No editable branches",
    "ត្រូវការសិទ្ធិ price.override": "Requires price.override permission",
    "សាខានេះមិនលក់ទំនិញនេះ": "This branch does not carry this item",
    "គ្មានសិទ្ធិប្តូរតម្លៃសាខា": "No permission to override branch prices",
    "តម្លៃត្រូវនៅចន្លោះ {0} – {1} (±{2})": "Price must be between {0} – {1} (±{2})",
    "តម្លៃត្រូវនៅចន្លោះ {0} – {1} (±{2}%)": "Price must be between {0} – {1} (±{2}%)",

    /* ===== Ops: Kitchen portal page (demo/ops/kitchen/kitchen.html) ===== */
    "សំបុត្រពីតុ បញ្ជរ និងការកម្មង់អនឡាញ · ចុចប៊ូតុងដើម្បីប្តូរស្ថានភាព":
      "Tickets from tables, counter, and online orders · tap a button to update status",
    "បើកអេក្រង់ពេញ": "Open full-screen KDS",
    "រង់ចាំចាប់ផ្តើមធ្វើ": "Waiting to start",
    "ក្នុងផ្ទះបាយ និងបារ": "In kitchen & bar",
    "ត្រូវយកទៅឱ្យភ្ញៀវ": "Ready to serve",
    "លើស {0} នាទី": "Over {0} min",

    /* ===== Ops: Online orders & Delivery extras (demo/ops/online/* + delivery/*) ===== */
    "ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម - បញ្ចូលការកម្មង់ OBM/OCM": "Business Management System - New OBM/OCM order",
    "ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម - ការកម្មង់អនឡាញ": "Business Management System - Online orders",
    "បញ្ចូលការកម្មង់ OBM / OCM / OSM": "Enter OBM / OCM / OSM order",
    "ការកម្មង់ OBM / OCM / OSM": "OBM / OCM / OSM orders",
    "ការកម្មង់ពីអ្នកផ្តល់ប្រឹក្សា ផេក និងទូរស័ព្ទ · គាំទ្រប្រូម៉ូសិន ថែមជូនហ្វ្រី ($0) កក់មុន និងបោះពុម្ពវិក្កយបត្រ A5 + ស្ទីគ័រកេស":
      "Orders from advisors, social pages & phone · supports promos, $0 free gifts, deposits & A5 invoice + parcel label printing",
    "ការកម្មង់ពីអ្នកផ្តល់ប្រឹក្សា ផេក និងទូរស័ព្ទ · គាំទ្រប្រូម៉ូសិន ថែមជូនហ្វ្រី ({0}) កក់មុន និងបោះពុម្ពវិក្កយបត្រ A{1} + ស្ទីគ័រកេស":
      "Orders from advisors, social pages & phone · supports promos, {0} free gifts, deposits & A{1} invoice + parcel label printing",
    "ការកម្មង់ពីអ្នកផ្តល់ប្រឹក្សា ផេក Facebook/TikTok និងទូរស័ព្ទ · បោះពុម្ពវិក្កយបត្រ A5 និងស្ទីគ័រដឹកជញ្ជូន":
      "Orders from advisors, Facebook/TikTok pages & phone · print A5 invoices and shipping labels",
    "ការកម្មង់ពីអ្នកផ្តល់ប្រឹក្សា ផេក Facebook/TikTok និងទូរស័ព្ទ · បោះពុម្ពវិក្កយបត្រ A{0} និងស្ទីគ័រដឹកជញ្ជូន":
      "Orders from advisors, Facebook/TikTok pages & phone · print A{0} invoices and shipping labels",
    "ឧ. លី ឡាវីណា": "e.g. Ly Lavina",
    "ឧ. {0} {1} {2}": "e.g. {0} {1} {2}",
    "ឧ. 071 787 8736": "e.g. 071 787 8736",
    "ឧ. សាខាចំការលើ កំពង់ចាម": "e.g. Chamkar Leu branch, Kampong Cham",
    "ឧ. ថែមយកកំប៉ុងបិទ Sticker": "e.g. include extra sticker jar",
    "{0}. អ្នកផ្តល់ប្រឹក្សា និងអតិថិជន": "{0}. Advisor & customer",
    "1. អ្នកផ្តល់ប្រឹក្សា និងអតិថិជន": "1. Advisor & customer",
    "គោលការណ៍៖ ទិញហើយមិនអាចប្តូរយកប្រាក់វិញទេ": "Policy: goods sold are non-refundable for cash",
    "បណ្តាញលក់ (Channel)": "Sales channel",
    "ម៉ាកលើក្បាលវិក្កយបត្រ (Brand)": "Invoice header brand",
    "របៀបប្រគល់ទំនិញ": "Fulfilment method",
    "អាសយដ្ឋាន / ខេត្ត និងសាខាបញ្ញើ": "Address / province & courier branch",
    "ចំណាំវេចខ្ចប់ / ស្ទីគ័រ": "Packing / label note",
    "សម្គាល់លើស្ទីគ័រកេស៖": "Parcel label notice:",
    "ប្រយ័ត្ន បែក & សើម": "Fragile & keep dry",
    "(រក្សាការសម្ងាត់ជូនភ្ញៀវ)": "(discreet packaging for customer)",
    "ការទូទាត់ប្រាក់": "Payment terms",
    "ធនាគារ / កាបូបអេឡិចត្រូនិក": "Bank / e-wallet",
    "ប្រាក់កក់មុន ($)": "Deposit ($)",
    "{0}. ជ្រើសទំនិញ និងកាដូថែមជូន": "{0}. Select items & free gifts",
    "2. ជ្រើសទំនិញ និងកាដូថែមជូន": "2. Select items & free gifts",
    "{0}. មុខទំនិញក្នុងវិក្កយបត្រ": "{0}. Invoice line items",
    "3. មុខទំនិញក្នុងវិក្កយបត្រ": "3. Invoice line items",
    "កែតម្លៃប្រូម៉ូសិន ឬចុច «ថែមជូន ($0)» លើជួរនីមួយៗ": "Edit promo price or toggle \"Free gift ($0)\" on any line",
    "កែតម្លៃប្រូម៉ូសិន ឬចុច «ថែមជូន ({0})» លើជួរនីមួយៗ": "Edit promo price or toggle \"Free gift ({0})\" on any line",
    "រក្សាទុក និងទទួលការកម្មង់": "Save & accept order",
    "រក្សាទុក + បោះពុម្ពវិក្កយបត្រ A5": "Save + Print A5 invoice",
    "រក្សាទុក + បោះពុម្ពវិក្កយបត្រ A{0}": "Save + Print A{0} invoice",
    "ហ្វ្រីដឹក": "Free shipping",
    "· ហ្វ្រីដឹក": "· free shipping",
    "ហ្វ្រីដឹក ({0})": "Free shipping ({0})",
    "ហ្វ្រីដឹកជូនភ្ញៀវ ({0})": "Free shipping for customer ({0})",
    "ហ្វ្រីដឹកជូនភ្ញៀវ ($0)": "Free shipping for customer ($0)",
    "មកយកផ្ទាល់នៅហាង": "In-store pickup",
    "មកយកផ្ទាល់": "Pickup",
    "នៅហាងផ្ទាល់": "In-store",
    "បង់រួច {0}": "Paid {0}",
    "បង់រួច 100%": "Paid 100%",
    "បង់រួច ({0})": "Paid ({0})",
    "$0.00 (បង់រួច)": "$0.00 (Paid)",
    "{0} (បង់រួច)": "{0} (Paid)",
    "កក់មុន (Deposit)": "Deposit",
    "កាដូ / ថែមជូន {0} ({1})": "Free gift {0} ({1})",
    "កាដូ / ថែមជូន 100% ($0)": "Free gift 100% ($0)",
    "កាដូ/ថែមជូន ({0})": "Free gift ({0})",
    "កាដូ/ថែមជូន ($0)": "Free gift ($0)",
    "កាដូ ({0})": "Gift ({0})",
    "កាដូ ($0)": "Gift ($0)",
    "កាដូថែមជូន ({0})": "Free gift ({0})",
    "កាដូថែមជូន ($0)": "Free gift ($0)",
    "បន្ថែមជាកាដូថែមជូន ({0})": "Add as free gift ({0})",
    "បន្ថែមជាកាដូថែមជូន ($0)": "Add as free gift ($0)",
    "(ថែមជូន / Gift)": "(Free gift)",
    "(ថែមជូន)": "(Gift)",
    "ថែមជូនដោយឥតគិតថ្លៃ (Free Gift)": "Free gift",
    "ស្តុក {0}": "Stock {0}",
    "ថែមជូនហ្វ្រី": "Free gift",
    "សរុបទំនិញ": "Items subtotal",
    "សរុបត្រូវបង់ (Total)": "Total due",
    "សរុប (Total)": "Total",
    "កក់មុន / បានបង់ (Deposit)": "Deposit / Paid",
    "នៅខ្វះ / COD (Balance)": "Balance due / COD",
    "ថែមជូន {0}": "Gift {0}",
    "ថែមជូន $0": "Gift $0",
    "ថែម?": "Gift?",
    "តម្លៃលក់/ប្រូម៉ូសិន ($)": "Promo / selling price ($)",
    "តម្លៃដើម {0}": "List {0}",
    "ជ្រើសទំនិញ ឬកាដូថែមជូនពីបញ្ជីខាងឆ្វេង": "Select items or free gifts from the list on the left",
    "រកមិនឃើញទំនិញ": "No items found",
    "សូមបញ្ចូលអាសយដ្ឋាន ឬសាខាខេត្ត": "Please enter the delivery address or provincial branch",
    "សូមបញ្ចូលលេខយោងប្រតិបត្តិការធនាគារ": "Please enter the bank transaction reference",
    "ប្រាក់កក់ត្រូវធំជាង {0} និងតិចជាងសរុប": "Deposit must be greater than {0} and less than the total",
    "ប្រាក់កក់ត្រូវធំជាង $0 និងតិចជាងសរុប": "Deposit must be greater than $0 and less than the total",
    "សូមបន្ថែមទំនិញយ៉ាងហោចណាស់មួយមុខ": "Please add at least one item",
    "បើកបូតជាភ្ញៀវ": "Open customer bot",
    "បញ្ចូលការកម្មង់": "New order",
    "កក់ {0} · ខ្វះ {1}": "Deposit {0} · Balance {1}",
    "កក់មុន {0} · នៅខ្វះ {1}": "Deposit {0} · Balance {1}",
    "កក់ {0}": "Deposit {0}",
    "ខ្វះ {0}": "Balance {0}",
    "រៀបចំរួច": "Mark ready",
    "ដាក់បញ្ញើដឹក": "Dispatch parcel",
    "បោះពុម្ពវិក្កយបត្រ A5": "Print A5 invoice",
    "បោះពុម្ពវិក្កយបត្រ A{0}": "Print A{0} invoice",
    "បោះពុម្ពស្ទីគ័រកេស": "Print parcel label",
    "ប្រព័ន្ធពិត៖ ហៅតាមទូរស័ព្ទ ឬផ្ញើសារ Telegram ទៅភ្ញៀវ": "Live system: places phone call or sends Telegram message to customer",
    "ទំនិញខ្លះអស់ស្តុក": "Some items are out of stock",
    "ទទួលដដែល": "Accept anyway",
    "បញ្ជូនទៅផ្ទះបាយ · ភ្ញៀវទទួលសារ Telegram": "sent to kitchen · customer notified on Telegram",
    "ភ្ញៀវទទួលសារ Telegram": "customer notified on Telegram",
    "ភ្ញៀវបង់រួច · ត្រូវបង្វិលប្រាក់ជូនវិញ": "Customer already paid · refund required",
    "ភ្ញៀវនឹងទទួលសារ Telegram": "Customer will be notified via Telegram",
    "ទំនិញអស់": "Out of stock",
    "ហួសតំបន់ដឹក": "Outside delivery zone",
    "ហាងជិតបិទ": "Store closing soon",
    "ព័ត៌មានភ្ញៀវមិនត្រឹមត្រូវ": "Invalid customer details",
    "ចាត់អ្នកដឹក": "Assign rider",
    "រង់ចាំភ្ញៀវមកយក": "Waiting for customer pickup",
    "លេខបញ្ញើ / Tracking No. (បើមាន)": "Tracking No. (optional)",
    "ថ្លៃសេវាបង់ឱ្យក្រុមហ៊ុនដឹក ($)": "Courier shipping fee ($)",
    "បញ្ជូនចេញ និងកាត់ស្តុក": "Dispatch & deduct stock",
    "កំពុងដឹក {0}": "{0} active",
    "អ្នកដឹកត្រូវប្រគល់ប្រាក់ {0}": "rider must hand in {0} COD",
    "ទទួលប្រាក់ {0}": "collect {0}",
    "កត់ត្រាជាការលក់ {0}": "Recorded as sale {0}",
    "ស្តុកកាត់ភ្លាម": "stock deducted immediately",
    "ទំនិញត្រូវយកមកហាងវិញ · ម្ចាស់ក្រុមហ៊ុនទទួលសារ Telegram": "Items must be returned to shop · owner notified on Telegram",
    "ទំនិញត្រូវយកមកហាងវិញ": "items must be returned to shop",
    "ម្ចាស់ក្រុមហ៊ុនទទួលសារ Telegram": "owner notified on Telegram",
    "ភ្ញៀវបដិសេធមិនយក": "Customer refused delivery",
    "នាទីមុន": "min ago",
    "រួចរាល់ {0}": "{0} ready",
    "ប្រាក់ពីអ្នកដឹកមិនទាន់ទទួល {0}": "{0} unsettled rider cash",
    "លក់អនឡាញថ្ងៃនេះ": "Online sales today",
    "{0} ការកម្មង់ · មិនរាប់ថ្លៃដឹក": "{0} orders · excl. delivery fees",
    "មិនរាប់ថ្លៃដឹក": "excl. delivery fees",
    "គ្មានការកម្មង់កំពុងដំណើរការ": "No active online orders",
    "គ្មានទិន្នន័យ": "No data",
    "ការកម្មង់ថ្មីពីបូត Telegram នឹងលោតនៅទីនេះ": "New orders from the Telegram bot will appear here",
    "ព័ត៌មានការកម្មង់ OBM / OCM / OSM": "OBM / OCM / OSM order details",
    "ព័ត៌មានភ្ញៀវ ទំនិញ និងប្រវត្តិស្ថានភាព": "Customer info, line items & status timeline",
    "ដឹកដល់ផ្ទះ": "Home delivery",
    "ដឹកដល់ផ្ទះ · {0}": "Home delivery · {0}",
    "រកមិនឃើញការកម្មង់": "Order not found",
    "ទៅបញ្ជីការកម្មង់": "Back to orders",
    "បានប្រគល់": "Settled",
    "មិនទាន់ប្រគល់": "Unsettled",
    "ប្រាក់ពីអ្នកដឹក": "Rider COD",
    "ទីតាំងពី Telegram៖": "Telegram location:",
    "ភ្ញៀវ": "Customer",
    "(ដដែល)": "(current)",
    "កំពុងផ្ញើ": "In transit",
    "{0} កំពុងផ្ញើ": "{0} in transit",
    "កត់ត្រាជាការលក់": "Record as sale",
    "ភ្ញៀវបានបង់រួច": "customer already paid",
    "ប្រមូល COD {0}": "Collect COD {0}",
    "ដឹក {0} ដង": "{0} attempts",
    "របស់ខ្ញុំ": "Me",
    "{0} អ្នកដឹក": "{0} riders",
    "{0} ការកម្មង់ · បង់ពេលទទួល": "{0} orders · COD",
    "បង់ពេលទទួល": "Pay on delivery",
    "បង់ពេលដឹកដល់": "Pay on delivery",
    "បង់ពេលដឹកដល់ (COD)": "Cash on delivery (COD)",
    "បង់តាម KHQR រួច": "Paid via KHQR",
    "{0} ដងទទួល": "{0} settlements",
    "និងទំនិញផ្សេងទៀត {0} មុខ": "and {0} more item(s)",
    "ចេញពេល {0}": "Departed {0}",
    "មិនមានការងារកំពុងដឹក": "No active deliveries",
    "ចូលទៅ «ភារកិច្ចថ្មី» ហើយចុច «ចេញដឹក»": "Go to \"New tasks\" and tap \"Start delivery\"",
    "ត្រូវគ្នា": "Exact match",
    "ចាត់ឱ្យខ្ញុំ": "Assigned to me",
    "ថ្លៃដឹក {0}": "Delivery fee {0}",
    "មិនទាន់មានភារកិច្ចថ្មី": "No new delivery tasks",
    "ពេលអ្នកគ្រប់គ្រងចាត់ការដឹកឱ្យលោកអ្នក ការងារនឹងបង្ហាញនៅទីនេះភ្លាម":
      "Tasks will appear here as soon as a manager assigns a delivery to you",
    "ត្រឡប់មកហាង · ម្ហូប {0} មុខកត់ជាខូច": "Returned to shop · {0} cooked item(s) recorded as waste",
    "ម្ហូបខូច {0} មុខ": "{0} spoiled dish(es)",

    /* ===== Telegram Mini-App & Staff Bot (demo/telegram/* + admin/telegram) ===== */
    "ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម - បូតកម្មង់ Telegram": "Business Management System - Telegram ordering Mini App",
    "ប្រព័ន្ធគ្រប់គ្រងអាជីវកម្ម - សារបូត Telegram": "Business Management System - Staff Telegram bot",
    "ការកម្មង់របស់ខ្ញុំ": "My orders",
    "គំរូបង្ហាញ · ប្រព័ន្ធពិតរត់ក្នុង Telegram ផ្ទាល់ (Mini App និងបូត) · ទិន្នន័យទៅប្រព័ន្ធតែមួយ":
      "Prototype preview · in production this runs natively inside Telegram (Mini App & Bot) backed by the same database",
    "ដឹកជញ្ជូន {0}": "Delivery {0}",
    "ឬមកយកផ្ទាល់": "or pickup in store",
    "បានផ្ញើទីតាំង · {0}": "Location shared · {0}",
    "ផ្ញើទីតាំងរបស់ខ្ញុំ (Telegram)": "Share my location (Telegram)",
    "ផ្ទះលេខ ផ្លូវ សង្កាត់": "House no., street, commune",
    "គំរូ៖ ចុចពេលបង់រួច": "Demo: tap to simulate payment confirmed",
    "ស្កេនដោយកម្មវិធីធនាគារណាមួយ · ប្រព័ន្ធពិតផ្ទៀងផ្ទាត់ការបង់ដោយស្វ័យប្រវត្តិ":
      "Scan with any banking app · production verifies payment automatically",
    "ថ្លៃដឹក": "Delivery fee",
    "សូមបញ្ចូលអាសយដ្ឋាន ឬផ្ញើទីតាំង": "Please enter your address or share your location",
    "សូមបង់តាម KHQR ជាមុន": "Please complete the KHQR payment first",
    "ផ្ញើរួច · រង់ចាំហាងទទួល": "Sent · waiting for store to accept",
    "ហាងកំពុងរៀបចំ": "Store is preparing your order",
    "ប្រាក់នឹងបង្វិលជូនវិញ": "payment will be refunded",
    "· ប្រាក់នឹងបង្វិលជូនវិញ": "· payment will be refunded",
    "បានមកយក": "Picked up",
    "រួចរាល់ · អញ្ជើញមកយក": "Ready · please pick up at counter",
    "ស្ថានភាពធ្វើបច្ចុប្បន្នភាពដោយស្វ័យប្រវត្តិ · បូតផ្ញើសារមកអ្នកពេលស្ថានភាពប្តូរ":
      "Status updates live · the bot messages you whenever your order status changes",
    "គំរូ៖ បើកផ្ទាំងបុគ្គលិកដើម្បីទទួលការកម្មង់នេះ": "Demo: open staff queue to accept this order",
    "មិនទាន់មានការកម្មង់": "No orders yet",
    "មើលកន្ត្រក · {0} · {1}": "View cart · {0} · {1}",
    "កម្មង់ · {0}": "Place order · {0}",
    "កម្មង់ម្តងទៀត": "Reorder",
    "✅ ទទួល": "✅ Accept",
    "❌ បដិសេធ": "❌ Reject",
    "មើល": "View",
    "បើកមើល និងអនុម័ត": "Open & approve",
    "មិនទាន់មានសារ": "No messages yet",
    "Token បូតនៅម៉ាស៊ីនមេប៉ុណ្ណោះ": "Bot token stored on server only",
    "បុគ្គលិកឈប់ = ផ្តាច់ភ្លាម": "Deactivating staff unlinks Telegram immediately",
    "គំរូ": "Sample",
    "📊 សង្ខេបម្សិលមិញ៖ លក់ {0} · ប្រាក់ខុសក្នុងថត {1} · ការកម្មង់អនឡាញ {2}":
      "📊 Yesterday's summary: sales {0} · drawer variance {1} · online orders {2}",
    "📦 គ្រឿងផ្សំជិតអស់៖ សាច់គោ · ទឹកដោះគោស្រស់ · គុជ · ចុចដើម្បីបញ្ជាទិញ":
      "📦 Low ingredients: សាច់គោ · ទឹកដោះគោស្រស់ · គុជ · tap to create PO",
    "📦 ទំនិញជិតអស់ {0} មុខ៖ THURA Woman Care · THURA Detox Heat · ម៉ាសសូត្រមាស · ចុចដើម្បីបញ្ជាទិញ":
      "📦 {0} low-stock items: THURA Woman Care · THURA Detox Heat · ម៉ាសសូត្រមាស · tap to create PO",
    "🌙 បិទស្តុកម្សិលមិញ៖ រាប់ {0} មុខ · ខ្វះ {1} មុខ (សាច់គោ −{2} ក្រាម) · មើលក្នុងរបាយការណ៍":
      "🌙 Yesterday's stock close: counted {0} items · {1} short (សាច់គោ −{2} g) · view in report",
    "ចុចដើម្បីបញ្ជាទិញ": "tap to create PO",
    "មើលក្នុងរបាយការណ៍": "view in report",
    "មើលតម្លៃខាតក្នុងរបាយការណ៍": "view dollar variance in report",
    "ការកម្មង់អនឡាញថ្មី": "New online orders",
    "ក្រុមបុគ្គលិកសាខា": "Branch staff group",
    "អ្នកគ្រប់គ្រងម្នាក់ៗ · អនុម័តត្រូវវាយលេខសម្ងាត់": "Individual managers · PIN required to approve",
    "អ្នកគ្រប់គ្រង និងអ្នកទិញ · ម្តងក្នុងមួយថ្ងៃ": "Managers & purchasers · once daily",
    "សង្ខេបប្រចាំថ្ងៃ": "Daily summary",
    "បិទស្តុក និងស្តុកខ្វះ": "Daily stock close & shortages",
    "ម្ចាស់ក្រុមហ៊ុន · ពេលបិទស្តុក": "Owner · on stock close",
    "ប្រាក់ពីអ្នកដឹកខុស": "Rider COD variance",
    "ស្ថានភាពការកម្មង់ទៅភ្ញៀវ": "Order status updates to customer",
    "ភ្ញៀវដែលកម្មង់": "Ordering customer",
    "ការបញ្ជាទិញទៅអ្នកផ្គត់ផ្គង់": "Purchase orders to suppliers",
    "អ្នកផ្គត់ផ្គង់ដែលមាន Telegram": "Suppliers with Telegram",

    /* ===== Print sheets, carriers & shared ops strings (ops-data.js + data.js) ===== */
    "វីរៈប៊ុនថាំ (VET)": "Virak Buntham (VET)",
    "វីរៈប៊ុនថាំ": "Virak Buntham",
    "កាពីតូល (Capitol)": "Capitol",
    "កាពីតូល": "Capitol",
    "កាពីតូ": "Capitol",
    "តាក់ស៊ី / ដាក់ឡាន": "Provincial taxi",
    "តាក់ស៊ី": "Taxi",
    "ដឹកផ្ទាល់ (អ្នកដឹកក្រុមហ៊ុន)": "In-house rider",
    "ដឹកផ្ទាល់": "In-house rider",
    "សូមអនុញ្ញាតផ្ទាំងផុសឡើង (Pop-up) ដើម្បីបោះពុម្ពឯកសារ": "Please allow browser pop-ups to print documents",
    "បង់រួច (Prepaid)": "Prepaid",
    "ចំណាំវេចខ្ចប់:": "Packing note:",
    "ចំណាំវេចខ្ចប់ :": "Packing note:",
    "ឈ្មោះអ្នកផ្តល់ប្រឹក្សា :": "Advisor:",
    "លេខអ្នកទទួល :": "Recipient phone:",
    "ទីតាំងទទួល :": "Destination:",
    "សេវាដឹក / តម្លៃសរុប :": "Shipping / Total:",
    "សេវាដឹក: {0} · ប្រមូល (COD): {1}": "Shipping: {0} · Collect (COD): {1}",
    "ក្រុមហ៊ុនដឹក :": "Carrier:",
    "លក់តាមវិក្កយបត្រ": "Wholesale invoice sale",
    "លុបវិក្កយបត្រ": "Invoice voided",
    "ចេញដឹកជញ្ជូន": "Dispatched for delivery",
    "ទំនិញត្រឡប់": "Delivery returned",
    "ធ្វើខូចក្នុងផ្ទះបាយ": "Kitchen spoilage",
    "ម្ហូបធ្វើរួច តែភ្ញៀវបោះបង់": "Cooked dish cancelled by guest",
    "អាហារបុគ្គលិក": "Staff meal",
    "លក់អនឡាញ": "Online sale",
    "មិនតាមដានស្តុក": "Stock not tracked",
    "អតិថិជនទូទៅ": "Walk-in / general customer",
    "ទទួលគ្រប់ (Complete)": "Complete",
    "ទទួលខ្លះ (Partial)": "Partial",
    "បដិសេធ (Refused)": "Refused",
    "ទទួលខ្លះ ({0})": "Partial ({0})",
    "ដឹកដល់ (ទទួលខ្លះ {0})": "Delivered (partial {0})",
    "ដឹកដល់គ្រប់ចំនួន": "Delivered in full",

    /* ===== Sign-in redirect & extra online/Telegram statuses ===== */
    "ចូលប្រើ ដើម្បីបន្តការងាររបស់អ្នកថ្ងៃនេះ": "Sign in to continue your work today",
    "ផ្ទាំងការងារតាមតួនាទី": "Role-based workspace",
    "ប្រព័ន្ធបើកផ្ទាំងការងារត្រូវតាមតួនាទីរបស់គណនីអ្នកដោយស្វ័យប្រវត្តិ":
      "Automatically opens the workspace matching your account's role",
    "កំពុងដឹក": "Out for delivery",
    "បានទទួល": "Delivered",
    "បង់រួច": "Paid",
    "កម្មវិធី": "apps"
  });

  /* ===== Dynamic rules for ops, catalog, online orders, Telegram & guide ===== */
  window.I18N_RULES = (window.I18N_RULES || []).concat([
    /* Leading arrow spans ("→ សារបូត Telegram") */
    [/^→\s+(.+)$/, function (rest) { var r = window.t(rest); return r !== rest ? "→ " + r : null; }],

    /* Greetings & login redirect ("សួស្តី <name>", "សូមស្វាគមន៍ <name>", "កំពុងបើក…") */
    [/^(សួស្តី|សាយណ្ហសួស្តី) ([^·]+)$/, function (g, name) {
      return (g === "សួស្តី" ? "Hello, " : "Good evening, ") + name.trim();
    }],
    [/^សូមស្វាគមន៍ (.+)$/, function (n) { return "Welcome, " + n; }],
    [/^កំពុងបើក(.+?)(?:…|\.\.\.)?$/, function (x) { return "Opening " + window.t(x.trim()) + "…"; }],

    /* Date + time ("14 ធ្នូ 2026 09:42") */
    [/^(\d{1,2}) (មករា|កុម្ភៈ|មីនា|មេសា|ឧសភា|មិថុនា|កក្កដា|សីហា|កញ្ញា|តុលា|វិច្ឆិកា|ធ្នូ) (\d{4})\s+(\d{1,2}:\d{2})$/, function (d, m, y, tm) {
      return window.I18N_MONTHS && window.I18N_MONTHS[m] ? window.I18N_MONTHS[m] + " " + d + ", " + y + " " + tm : null;
    }],

    /* Admin Telegram linking */
    [/^ភ្ជាប់ (.+)$/, function (name) { return "Link " + name; }],
    [/^ឱ្យបុគ្គលិកបើក (\S+) ហើយផ្ញើ$/, function (bot) { return "Ask the staff member to open " + bot + " and send"; }],

    /* Guide actor lines ("X បន្ទាប់មក Y", "X និង Y") */
    [/^(.+?) បន្ទាប់មក (.+)$/, function (a, b) { return window.t(a) + " then " + window.t(b); }],
    [/^(MGR-\S+(?: \([^)]+\))?) និង (MGR-\S+(?: \([^)]+\))?)$/, function (a, b) { return a + " and " + b; }],

    /* Catalog rules */
    [/^កែទំនិញក្រុមហ៊ុន (.+)$/, function (nm) { return "Edit company item · " + window.t(nm); }],
    [/^លក់ជា(.+)$/, function (u) { return "Sell by " + window.t(u.trim()); }],
    [/^បន្ថែម (.+)$/, function (nm) { return "Add " + window.t(nm); }],
    [/^បានបន្ថែម (.+)$/, function (nm) { return "Added " + window.t(nm); }],
    [/^ទៅកាតាឡុក (.+)$/, function (biz) { return "to " + window.t(biz) + " catalog"; }],
    [/^(\d+) សាខានៃ (.+)$/, function (n, biz) { return n + " branches of " + window.t(biz); }],
    [/^ដក (.+?) ចេញ$/, function (nm) { return "Remove " + window.t(nm); }],
    [/^ពីកាតាឡុក (.+)$/, function (biz) { return "From " + window.t(biz) + " catalog"; }],
    [/^តម្លៃសាខាត្រូវនៅក្នុង ±(\d+%) នៃតម្លៃ (.+)$/, function (pct, p) {
      return "Branch price must stay within ±" + pct + " of " + window.t(p);
    }],
    [/^នាំចូលកាតាឡុក (.+?) (\d+) ជួរ$/, function (biz, n) { return "Imported " + n + " catalog rows for " + window.t(biz); }],
    [/^ជួរ (\d+)៖ សាខាមិនមែនរបស់អាជីវកម្មនេះ \((.+)\)$/, function (r, b) { return "Row " + r + ": branch does not belong to this business (" + b + ")"; }],
    [/^ជួរ (\d+)៖ ស្ថានីយត្រូវជា kitchen ឬ bar$/, function (r) { return "Row " + r + ": station must be kitchen or bar"; }],
    [/^ជួរ (\d+)៖ រកមិនឃើញ (\S+) ក្នុងបញ្ជីក្រុមហ៊ុន$/, function (r, s) { return "Row " + r + ": SKU " + s + " not found in company items"; }],
    [/^ជួរ (\d+)៖ តម្លៃមិនត្រឹមត្រូវ$/, function (r) { return "Row " + r + ": invalid price"; }],
    [/^ជួរ (\d+)៖ រកមិនឃើញប្រភេទ «(.+)»$/, function (r, c) { return "Row " + r + ": category \"" + c + "\" not found"; }],
    [/^ស្ទីគ័រដឹកជញ្ជូន · (.+)$/, function (id) { return "Shipping label · " + id; }],
    [/^លេខបញ្ញើ:\s*(.+)$/, function (no) { return "Tracking: " + no; }],

    /* Online orders, delivery & Telegram dynamic strings */
    [/^បានកត់ត្រាការកម្មង់ (\S+)$/, function (no) { return "Recorded order " + no; }],
    [/^(\S+) បង់រួច$/, function (pm) { return window.t(pm) + " · Paid"; }],
    [/^([^៖]+)៖\s*(.+)$/, function (lhs, rhs) {
      var l = window.t(lhs.trim()), r = window.t(rhs.trim());
      return (l !== lhs.trim() || r !== rhs.trim()) ? l + ": " + r : null;
    }],
    [/^ហៅភ្ញៀវ (.+)$/, function (ph) { return "Call customer " + ph; }],
    [/^ការលក់ (\S+)$/, function (id) { return "Sale " + id; }],
    [/^កត់ត្រាជាការលក់ (\S+) · ឃើញក្នុងរបាយការណ៍លក់ \(បញ្ជរ ONLINE\)$/, function (id) {
      return "Recorded as sale " + id + " · visible in Sales Report (register ONLINE)";
    }],
    [/^(.+?) អស់ពីស្តុក។ ទទួលដដែល ឬបដិសេធ\?$/, function (items) {
      return window.t(items) + " out of stock. Accept anyway or reject?";
    }],
    [/^បានទទួល (\S+) ពី Telegram$/, function (no) { return "Accepted " + no + " from Telegram"; }],
    [/^បានទទួល (\S+)$/, function (no) { return "Accepted " + no; }],
    [/^បដិសេធ (\S+)$/, function (no) { return "Reject " + no; }],
    [/^បានបដិសេធ (\S+)$/, function (no) { return "Rejected " + no; }],
    [/^(\S+) រួចរាល់$/, function (no) { return no + " ready"; }],
    [/^ដាក់បញ្ញើដឹកជញ្ជូន (\S+)$/, function (no) { return "Dispatch parcel " + no; }],
    [/^តាម (.+)$/, function (c) { return "via " + window.t(c); }],
    [/^បានដាក់បញ្ញើ (\S+) តាម (.+)$/, function (no, c) { return "Dispatched " + no + " via " + window.t(c); }],
    [/^ចាត់អ្នកដឹក (\S+)$/, function (no) { return "Assign rider · " + no; }],
    [/^(\S+) កំពុងដឹកដោយ (.+)$/, function (no, r) { return no + " out for delivery with " + r; }],
    [/^ភ្ញៀវមកយក (\S+)$/, function (no) { return "Customer pickup · " + no; }],
    [/^បានបញ្ចប់ (\S+)$/, function (no) { return "Completed " + no; }],
    [/^សូមប្រមូលប្រាក់ (\$[\d,.]+) ពីភ្ញៀវ$/, function (a) { return "please collect " + a + " from customer"; }],
    [/^សូមប្រគល់ប្រាក់ (\$[\d,.]+) នៅ «ប្រាក់ត្រូវប្រគល់»$/, function (a) { return "hand in " + a + " under \"Cash to hand in\""; }],
    [/^ត្រូវប្រមូលប្រាក់ (\$[\d,.]+)$/, function (a) { return "collect " + a + " COD"; }],
    [/^🛎 ការកម្មង់ថ្មី (\S+) · (.+)$/, function (no, rest) { return "🛎 New order " + no + " · " + window.t(rest); }],
    [/^✅ (\S+)៖ ហាងបានទទួលការកម្មង់ (\S+) · កំពុងរៀបចំ$/, function (br, no) {
      return "✅ " + window.t(br) + ": Order " + no + " accepted · preparing now";
    }],
    [/^❌ (\S+)៖ សុំទោស ការកម្មង់ (\S+) មិនអាចទទួលបាន \((.+?)\)(.*)$/, function (br, no, r, tail) {
      return "❌ " + window.t(br) + ": Sorry, order " + no + " could not be accepted (" + window.t(r) + ")" + (tail ? " " + window.t(tail.trim()) : "");
    }],
    [/^🛵 (\S+)៖ ការកម្មង់ (\S+) · អ្នកដឹក (.+)$/, function (br, no, r) {
      return "🛵 " + window.t(br) + ": Order " + no + " · rider " + r;
    }],
    [/^⚠️ ការកម្មង់ (\S+) ដឹកមិនដល់ · (.+)$/, function (no, rest) {
      return "⚠️ Order " + no + " delivery failed · " + window.t(rest);
    }],
    [/^🛵 ការងារដឹកថ្មី (\S+) · (.+)$/, function (no, rest) {
      return "🛵 New delivery task " + no + " · " + window.t(rest);
    }]
  ]);
})();
