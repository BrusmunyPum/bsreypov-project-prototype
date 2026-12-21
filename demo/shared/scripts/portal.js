/* ច្រកគ្រប់គ្រងផ្នែកលក់ — Shared runtime
ផ្ទុក៖ ថតរបារចំហៀងចល័ត, តម្រងកាលបរិច្ឆេទរួម (ស្តង់ដារលេខ 3), ម៉ឺនុយសកម្មភាពជួរតារាង (ស្តង់ដារលេខ 9) */

/* ===== 0. របារចំហៀង — បង្កើតចេញពីប្រភពតែមួយ =====
ទំព័រនីមួយៗគ្រាន់តែដាក់ <div id="sidebarHost"></div> ហើយកំណត់
data-role-root និង data-active លើ <body> ប៉ុណ្ណោះ។ ដោយសារ HTML
ត្រូវបង្កើតចេញពីអនុគមន៍តែមួយ របារចំហៀងគ្រប់ទំព័រដូចគ្នា 100%
ដោយស្វ័យប្រវត្តិ ទោះស្ថិតក្នុងថតជាន់ផ្សេងគ្នាក៏ដោយ។ */

// អនុវត្ត dark mode ភ្លាមៗដើម្បីការពារ flash of light mode (FOUC)
try {
    if (localStorage.getItem('bms_theme') === 'dark') {
        document.documentElement.classList.add('dark');
        if (document.body) document.body.classList.add('dark');
    }
} catch (e) {}

// ផ្ទុក Iconify MDI Web Component ដោយស្វ័យប្រវត្តិ
if (!document.querySelector('script[src*="iconify"]')) {
    const iconifyScript = document.createElement('script');
    iconifyScript.src = 'https://code.iconify.design/iconify-icon/2.1.0/iconify-icon.min.js';
    document.head.appendChild(iconifyScript);
}

function getIconHtml(icon, extraClass = '') {
    if (!icon) return '';
    if (icon.startsWith('mdi:') || icon.startsWith('mdi-')) {
        const iconName = icon.startsWith('mdi-') ? `mdi:${icon.replace('mdi-', '')}` : icon;
        return `<iconify-icon icon="${iconName}" class="${extraClass} text-lg inline-block align-middle"></iconify-icon>`;
    }
    return `<i class="fas ${icon} ${extraClass}"></i>`;
}

const PORTAL_CONFIGS = {
    posPortal: {
        sidebarV2: true,
        title: 'ប្រព័ន្ធគិតលុយ (POS)',
        roleName: 'អ្នកគិតលុយ',
        roleIcon: 'mdi:cash-register',
        userInitials: 'ចម',
        userName: 'ចន្ទ មករា',
        userRole: 'អ្នកគិតលុយ',
        policyNote: 'ជាប់សោរត្រឹមវេនបច្ចុប្បន្ន។ មិនអាចរុករកប្រតិបត្តិការ ឬចំណូលពីវេនមុនបានឡើយ។ ការលុបចោល និងការប្រគល់ទំនិញវិញ ត្រូវការការអនុម័តពីអ្នកគ្រប់គ្រង · តម្លៃបញ្ចុះមកពីអ្នកគ្រប់គ្រងតែប៉ុណ្ណោះ។',
        nav: [
            { id: 'pos', label: 'ផ្ទាំងគិតលុយ', icon: 'mdi:point-of-sale', href: 'cashier/terminal/pos-terminal.html' },
            { id: 'tables', label: 'តុ', icon: 'mdi:table-chair', href: 'cashier/tables/tables.html', ops: 'tables', badgeFn: 'opsTablesBadge', badgeTone: 'amber' },
            { id: 'online', label: 'ការកម្មង់ OBM/OCM', icon: 'mdi:send-outline', href: 'ops/online/online-orders.html', ops: 'online', badgeFn: 'opsOnlineBadge', badgeTone: 'amber' },
            { id: 'delivery-new', label: 'ដឹកជូនភ្ញៀវ', icon: 'mdi:moped-outline', href: 'ops/delivery/new-delivery.html', ops: 'delivery' },
            { id: 'customers', label: 'ទទួលប្រាក់វិក្កយបត្រ', icon: 'mdi:cash-plus', href: 'manager/customers/customers.html', ops: 'invoices' },
            { id: 'kitchen', label: 'អេក្រង់ផ្ទះបាយ', icon: 'mdi:chef-hat', href: 'ops/kitchen/kitchen.html', ops: 'kitchen', badgeFn: 'opsKitchenBadge' },
            { id: 'receipts', label: 'វិក្កយបត្រក្នុងវេន', icon: 'mdi:receipt-text-outline', href: 'cashier/receipts/receipts.html', badge: true },
            { id: 'close-shift', label: 'បិទវេន និងរាប់សាច់ប្រាក់', icon: 'mdi:lock-outline', href: 'cashier/shift/close-shift.html' }
        ]
    },
    /* អ្នកគ្រប់គ្រង (ឯកសាររចនាលេខ 02 ផ្នែក 4)
       badgeFn = ឈ្មោះអនុគមន៍ក្នុង manager-data.js ដែលត្រឡប់ចំនួនសម្រាប់ផ្លាកលេខ */
    managerPortal: {
        sidebarV2: true,
        title: 'អ្នកគ្រប់គ្រងសាខា',
        roleName: 'អ្នកគ្រប់គ្រងសាខា',
        roleIcon: 'mdi:shield-account-outline',
        userInitials: 'សវ',
        userName: 'សុខ វណ្ណា',
        userRole: 'អ្នកគ្រប់គ្រងសាខា',
        policyNote: 'មើលឃើញគ្រប់វេនក្នុងសាខា · មិនមើលឃើញថ្លៃដើម · មិនអាចអនុម័តសំណើរបស់ខ្លួនឯង · រាល់ការអនុម័តត្រូវបានកត់ត្រា ហើយមិនអាចត្រឡប់វិញបាន។',
        nav: [
            { group: 'ថ្ងៃនេះ', id: 'dashboard', label: 'ផ្ទាំងគ្រប់គ្រង', icon: 'mdi:view-dashboard-outline', href: 'manager/dashboard/dashboard.html' },
            { id: 'approvals', label: 'សំណើ និងការពិនិត្យ', icon: 'mdi:shield-check-outline', href: 'manager/approvals/inbox.html', badgeFn: 'inboxBadgeCount', badgeTone: 'red' },
            { id: 'shifts', label: 'វេន និងបញ្ជរគិតលុយ', icon: 'mdi:cash-register', href: 'manager/shifts/shifts.html', badgeFn: 'mgrAwaitingReviewCount', badgeTone: 'amber' },
            { id: 'cash', label: 'ចលនាសាច់ប្រាក់', icon: 'mdi:safe', href: 'manager/cash/cash.html', badgeFn: 'mgrPendingDropCount', badgeTone: 'amber' },
            { group: 'កម្មង់ និងដឹកជញ្ជូន', id: 'online', label: 'ការកម្មង់ OBM/OCM', icon: 'mdi:send-outline', href: 'ops/online/online-orders.html', ops: 'online', badgeFn: 'opsOnlineBadge', badgeTone: 'amber' },
            { id: 'delivery-new', label: 'ដឹកជូនភ្ញៀវ', icon: 'mdi:moped-outline', href: 'ops/delivery/new-delivery.html', ops: 'delivery' },
            { id: 'delivery', label: 'ចាត់អ្នកដឹក និងប្រាក់ COD', icon: 'mdi:map-marker-path', href: 'ops/delivery/delivery.html', ops: 'delivery', badgeFn: 'opsDeliveryBadge', badgeTone: 'amber' },
            { group: 'ភោជនីយដ្ឋាន', id: 'kitchen', label: 'អេក្រង់ផ្ទះបាយ', icon: 'mdi:chef-hat', href: 'ops/kitchen/kitchen.html', ops: 'kitchen', badgeFn: 'opsKitchenBadge' },
            { id: 'tables', label: 'តុ', icon: 'mdi:table-chair', href: 'cashier/tables/tables.html', ops: 'tables', badgeFn: 'opsTablesBadge', badgeTone: 'amber' },
            { id: 'daily-close', label: 'បិទស្តុកប្រចាំថ្ងៃ', icon: 'mdi:weather-night', href: 'manager/daily-close/daily-close.html', ops: 'restaurant', badgeFn: 'opsCloseBadge', badgeTone: 'amber' },
            { id: 'waste', label: 'ម្ហូប និងគ្រឿងផ្សំខូច', icon: 'mdi:delete-variant', href: 'manager/waste/waste.html', ops: 'restaurant' },
            { group: 'ស្តុក', id: 'stock', label: 'ស្តុកទំនិញ', icon: 'mdi:package-variant-closed', href: 'manager/stock/stock.html', badgeFn: 'mgrLowStockCount', badgeTone: 'amber' },
            { id: 'catalog', label: 'ទំនិញ និងតម្លៃសាខា', icon: 'mdi:tag-outline', href: 'ops/catalog/catalog.html?tab=branch' },
            { id: 'discounts', label: 'បញ្ចុះតម្លៃទំនិញ', icon: 'mdi:tag-outline', href: 'manager/discounts/discounts.html', badgeFn: 'mgrMarkdownBadge', badgeTone: 'amber' },
            { id: 'purchase', label: 'បញ្ជាទិញ', icon: 'mdi:cart-arrow-down', href: 'manager/purchase/purchase-orders.html', badgeFn: 'lateOrderCount', badgeTone: 'amber' },
            { id: 'stock-transfer', label: 'ផ្ទេរស្តុក', icon: 'mdi:truck-delivery-outline', href: 'manager/stock-transfer/transfers.html', badgeFn: 'mgrIncomingTransferCount', badgeTone: 'amber', multiBranch: true },
            { id: 'stock-requests', label: 'សំណើស្តុកពីឃ្លាំង', icon: 'mdi:clipboard-arrow-down-outline', href: 'manager/stock-request/requests.html', ops: 'stockRequest', badgeFn: 'myOpenRequestCount', badgeTone: 'amber' },
            { id: 'wh-requests', label: 'សំណើពីសាខា', icon: 'mdi:clipboard-arrow-up-outline', href: 'manager/warehouse/requests.html', ops: 'warehouse', badgeFn: 'whRequestBadge', badgeTone: 'amber' },
            { id: 'stock-places', label: 'ស្តុកតាមទីតាំង', icon: 'mdi:map-marker-radius-outline', href: 'manager/reports/stock-places.html', ops: 'warehouse' },
            { id: 'stock-history', label: 'ប្រវត្តិស្តុក', icon: 'mdi:history', href: 'manager/stock-history/stock-history.html' },
            { id: 'stock-count', label: 'រាប់ស្តុក', icon: 'mdi:clipboard-check-outline', href: 'manager/stock-count/stock-count.html' },
            { group: 'បុគ្គលិក', id: 'roster', label: 'កាលវិភាគវេន', icon: 'mdi:calendar-account-outline', href: 'manager/roster/roster.html' },
            { group: 'វិភាគ', id: 'exceptions', label: 'ករណីមិនប្រក្រតី', icon: 'mdi:alert-octagon-outline', href: 'manager/exceptions/exceptions.html' },
            { id: 'reports', label: 'របាយការណ៍លក់', icon: 'mdi:chart-box-outline', href: 'manager/reports/sales-report.html' },
            { group: 'ប្រព័ន្ធ', id: 'settings', label: 'ការកំណត់', icon: 'mdi:cog-outline', href: 'manager/settings/settings.html' }
        ]
    },
    /* ម្ចាស់ក្រុមហ៊ុន (ឯកសាររចនាលេខ 03) — ទិដ្ឋភាពអាជីវកម្ម បុគ្គលិក ទំនិញ ច្បាប់ និងសវនកម្ម
       មិនឈរបញ្ជរ · អាចប្តូរទៅទិដ្ឋភាពអ្នកគ្រប់គ្រងដើម្បីជួយសម្រេចពេលចាំបាច់ */
    adminPortal: {
        sidebarV2: true,
        title: 'ម្ចាស់ក្រុមហ៊ុន',
        roleName: 'ម្ចាស់ក្រុមហ៊ុន',
        roleIcon: 'mdi:crown-outline',
        userInitials: 'ហច',
        userName: 'ហេង ចាន់ថា',
        userRole: 'ម្ចាស់ក្រុមហ៊ុន',
        policyNote: 'មើលឃើញថ្លៃដើម ប្រាក់ចំណេញ និងប្រវត្តិទាំងអស់ · កំណត់បុគ្គលិក តម្លៃ និងច្បាប់សាច់ប្រាក់ · មិនអាចកែ ឬលុបប្រតិបត្តិការដែលបានកត់ត្រារួច · រាល់ការកែប្រែត្រូវកត់ត្រាក្នុងសវនកម្ម។',
        nav: [
            { group: 'អាជីវកម្ម', id: 'dashboard', label: 'ទិដ្ឋភាពរួម', icon: 'mdi:view-dashboard-outline', href: 'admin/dashboard/dashboard.html' },
            { id: 'approvals', label: 'សំណើ និងការពិនិត្យ', icon: 'mdi:shield-check-outline', href: 'manager/approvals/inbox.html', badgeFn: 'inboxBadgeCount', badgeTone: 'red' },
            { id: 'obm-report', label: 'របាយការណ៍ប្រតិបត្តិ OBM', icon: 'mdi:clipboard-pulse-outline', href: 'admin/reports/obm-report.html' },
            { id: 'reports', label: 'ចំណូល និងប្រាក់ចំណេញ', icon: 'mdi:finance', href: 'admin/reports/profit-report.html', ops: 'till' },
            { group: 'ប្រតិបត្តិការ', id: 'online', label: 'ការកម្មង់ OBM/OCM', icon: 'mdi:send-outline', href: 'ops/online/online-orders.html', ops: 'online', badgeFn: 'opsOnlineBadge', badgeTone: 'amber' },
            { id: 'delivery', label: 'ដឹកជញ្ជូន និងប្រាក់ពីអ្នកដឹក', icon: 'mdi:moped-outline', href: 'ops/delivery/delivery.html', ops: 'delivery', badgeFn: 'opsDeliveryBadge', badgeTone: 'amber' },
            { id: 'bills', label: 'វិក្កយបត្រអ្នកផ្គត់ផ្គង់', icon: 'mdi:file-document-multiple-outline', href: 'admin/bills/bills.html', badgeFn: 'opsBillDueCount', badgeTone: 'amber' },
            { group: 'ស្តុក', id: 'stock-in', label: 'បញ្ជាក់ថ្លៃដើមស្តុកចូល', icon: 'mdi:truck-delivery-outline', href: 'admin/stock/stock-in.html', badgeFn: 'unconfirmedStockInCount', badgeTone: 'amber' },
            { id: 'stock-value', label: 'តម្លៃស្តុកសរុប', icon: 'mdi:chart-pie', href: 'admin/reports/stock-value.html' },
            { id: 'stock-places', label: 'ស្តុកតាមទីតាំង', icon: 'mdi:map-marker-radius-outline', href: 'manager/reports/stock-places.html' },
            { id: 'shrinkage', label: 'ការខាតបង់ស្តុក', icon: 'mdi:package-variant-closed-remove', href: 'admin/reports/shrinkage.html' },
            { id: 'daily-variance', label: 'ស្តុកខ្វះប្រចាំថ្ងៃ', icon: 'mdi:scale-unbalanced', href: 'admin/reports/daily-variance.html', ops: 'restaurant' },
            { group: 'គ្រប់គ្រង', id: 'branches', label: 'អាជីវកម្ម និងសាខា', icon: 'mdi:source-branch', href: 'admin/branches/branches.html' },
            { id: 'locations', label: 'ប្រភេទអាជីវកម្ម និងទីតាំង', icon: 'mdi:store-cog-outline', href: 'admin/locations/locations.html' },
            { id: 'roles', label: 'តួនាទី និងសិទ្ធិ', icon: 'mdi:shield-key-outline', href: 'admin/roles/roles.html' },
            { id: 'telegram', label: 'Telegram', icon: 'mdi:send-circle-outline', href: 'admin/telegram/telegram.html' },
            { id: 'staff', label: 'បុគ្គលិក និងតួនាទី', icon: 'mdi:account-group-outline', href: 'admin/staff/staff.html' },
            { id: 'payroll', label: 'ម៉ោងការងារ និងប្រាក់បៀវត្សរ៍', icon: 'mdi:cash-multiple', href: 'admin/reports/payroll.html' },
            { id: 'products', label: 'ទំនិញ និងតម្លៃ', icon: 'mdi:tag-outline', href: 'admin/products/products.html' },
            { id: 'catalog', label: 'ទំនិញក្រុមហ៊ុន និងកាតាឡុក', icon: 'mdi:layers-outline', href: 'ops/catalog/catalog.html' },
            { id: 'assortment', label: 'សាខា × ទំនិញ', icon: 'mdi:table-check', href: 'admin/products/assortment.html' },
            { id: 'discounts', label: 'ការបញ្ចុះតម្លៃ', icon: 'mdi:sale-outline', href: 'admin/discounts/discounts.html', ops: 'markdown', badgeFn: 'pendingMarkdownCount', badgeTone: 'amber' },
            { id: 'settings', label: 'ច្បាប់ និងការកំណត់', icon: 'mdi:tune-variant', href: 'admin/settings/settings.html' },
            { group: 'ត្រួតពិនិត្យ', id: 'audit', label: 'កំណត់ហេតុសវនកម្ម', icon: 'mdi:clipboard-text-clock-outline', href: 'admin/audit/audit.html' }
        ]
    },
    deliveryPortal: {
        sidebarV2: true,
        title: 'ផ្ទាំងដឹកជញ្ជូន',
        roleName: 'អ្នកដឹកជញ្ជូន',
        roleIcon: 'mdi:moped-outline',
        userInitials: 'ដក',
        userName: 'អ្នកដឹកជញ្ជូន',
        userRole: 'អ្នកដឹកជញ្ជូន',
        policyNote: 'ឃើញតែការដឹកដែលចាត់ឱ្យខ្លួន · ចេញដឹក ដឹកដល់ ឬដឹកមិនដល់ · ប្រគល់ប្រាក់ COD ជូនអ្នកគ្រប់គ្រងទីតាំង ឬហិរញ្ញវត្ថុ (មិនទទួលប្រាក់ខ្លួនឯង)។',
        nav: [
            { group: 'ការងារដឹក', id: 'tasks', label: 'ភារកិច្ចថ្មី', icon: 'mdi:bell-ring-outline', href: 'ops/delivery/tasks.html', badgeFn: 'opsRiderTaskBadge', badgeTone: 'amber' },
            { id: 'mine', label: 'ការដឹករបស់ខ្ញុំ', icon: 'mdi:moped-outline', href: 'ops/delivery/my-deliveries.html', badgeFn: 'opsMyDeliveryBadge', badgeTone: 'amber' },
            { id: 'rcash', label: 'ប្រាក់ត្រូវប្រគល់', icon: 'mdi:hand-coin-outline', href: 'ops/delivery/my-cash.html', badgeFn: 'opsMyCodBadge', badgeTone: 'amber' }
        ]
    },
    salesPortal: {
        sidebarV2: true,
        title: 'ផ្ទាំងការលក់',
        roleName: 'អ្នកលក់',
        roleIcon: 'mdi:briefcase-outline',
        userInitials: 'លក',
        userName: 'អ្នកលក់',
        userRole: 'អ្នកលក់',
        policyNote: 'វិក្កយបត្រលក់ដុំ អតិថិជន និងទទួលប្រាក់ពីអតិថិជន នៅទីតាំងដែលបានជ្រើស · លើសដែនជំពាក់ ឬលុបចោលវិក្កយបត្របានបញ្ជាក់ = ម្ចាស់ក្រុមហ៊ុនអនុម័ត · មិនលុបការបង់។',
        nav: [
            { group: 'លក់ដុំ និងប្រឹក្សា', id: 'invoices', label: 'វិក្កយបត្រលក់ដុំ', icon: 'mdi:file-document-outline', href: 'manager/invoices/invoices.html', badgeFn: 'opsOverdueInvoiceCount', badgeTone: 'amber' },
            { id: 'online', label: 'ការកម្មង់ OBM/OCM', icon: 'mdi:send-outline', href: 'ops/online/online-orders.html', ops: 'online', badgeFn: 'opsOnlineBadge', badgeTone: 'amber' },
            { id: 'customers', label: 'អតិថិជន', icon: 'mdi:account-box-outline', href: 'manager/customers/customers.html' },
            { id: 'stock', label: 'ស្តុក', icon: 'mdi:package-variant-closed', href: 'manager/stock/stock.html' },
            { id: 'my-report', label: 'របាយការណ៍លក់របស់ខ្ញុំ', icon: 'mdi:chart-box-outline', href: 'manager/invoices/my-report.html' }
        ]
    },
    purchaserPortal: {
        sidebarV2: true,
        title: 'ផ្ទាំងបញ្ជាទិញ',
        roleName: 'អ្នកបញ្ជាទិញ',
        roleIcon: 'mdi:cart-arrow-down',
        userInitials: 'ទញ',
        userName: 'អ្នកបញ្ជាទិញ',
        userRole: 'អ្នកបញ្ជាទិញ',
        policyNote: 'អ្នកផ្គត់ផ្គង់ ការបញ្ជាទិញតាមតម្លៃព្រមព្រៀង និងប្រៀបធៀបតម្លៃទិញ · លើស $200 = ម្ចាស់ក្រុមហ៊ុនអនុម័ត · មិនទទួលទំនិញ មិនបង់ប្រាក់។',
        nav: [
            { group: 'ការទិញ', id: 'suppliers', label: 'អ្នកផ្គត់ផ្គង់', icon: 'mdi:truck-outline', href: 'manager/suppliers/suppliers.html' },
            { id: 'purchase', label: 'ការបញ្ជាទិញ', icon: 'mdi:cart-arrow-down', href: 'manager/purchase/purchase-orders.html', badgeFn: 'lateOrderCount', badgeTone: 'amber' },
            { id: 'prices', label: 'តម្លៃទិញ', icon: 'mdi:scale-balance', href: 'manager/purchase/prices.html' }
        ]
    },
    financePortal: {
        sidebarV2: true,
        title: 'ផ្ទាំងហិរញ្ញវត្ថុ',
        roleName: 'ហិរញ្ញវត្ថុ',
        roleIcon: 'mdi:file-document-check-outline',
        userInitials: 'ហវ',
        userName: 'ហិរញ្ញវត្ថុ',
        userRole: 'ហិរញ្ញវត្ថុ',
        policyNote: 'ពិនិត្យវិក្កយបត្រអ្នកផ្គត់ផ្គង់ កត់ការទូទាត់ (ដល់ $500 · លើសនេះ = ម្ចាស់ក្រុមហ៊ុន) ទទួលប្រាក់ COD និងមើលថ្លៃដើម/ចំណេញ · មិនអនុម័តការងារខ្លួនឯង មិនលុបការបង់ មិនកែតម្លៃ បុគ្គលិក តួនាទី ឬការកំណត់។',
        nav: [
            { group: 'ហិរញ្ញវត្ថុ', id: 'bills', label: 'វិក្កយបត្រអ្នកផ្គត់ផ្គង់', icon: 'mdi:file-document-multiple-outline', href: 'admin/bills/bills.html', badgeFn: 'opsBillDueCount', badgeTone: 'amber' },
            { id: 'payments', label: 'ការទូទាត់', icon: 'mdi:cash-check', href: 'admin/bills/payments.html' },
            { id: 'delivery', label: 'ទូទាត់ COD', icon: 'mdi:moped-outline', href: 'ops/delivery/delivery.html', ops: 'delivery', badgeFn: 'opsDeliveryBadge', badgeTone: 'amber' },
            { id: 'obm-report', label: 'របាយការណ៍ OBM & ចំណាយ', icon: 'mdi:clipboard-pulse-outline', href: 'admin/reports/obm-report.html' },
            { id: 'reports', label: 'របាយការណ៍ចំណេញ', icon: 'mdi:finance', href: 'admin/reports/profit-report.html', ops: 'till' },
            { group: 'ផ្សេងទៀត', id: 'invoices', label: 'ការបង់លើវិក្កយបត្រលក់ដុំ', icon: 'mdi:file-document-outline', href: 'manager/invoices/invoices.html', ops: 'invoices', badgeFn: 'opsOverdueInvoiceCount', badgeTone: 'amber' },
            { id: 'payroll', label: 'ប្រាក់ខែបុគ្គលិក', icon: 'mdi:cash-multiple', href: 'admin/reports/payroll.html' },
            { id: 'stock-in', label: 'បញ្ជាក់ថ្លៃដើមស្តុកចូល', icon: 'mdi:truck-check-outline', href: 'admin/stock/stock-in.html', badgeFn: 'unconfirmedStockInCount', badgeTone: 'amber' },
            { id: 'audit', label: 'កំណត់ហេតុសវនកម្ម', icon: 'mdi:clipboard-text-clock-outline', href: 'admin/audit/audit.html' }
        ]
    },
    /* ផ្ទះបាយ · ចុងភៅ៖ អេក្រង់ផ្ទះបាយ ម្ហូបខូច និងបិទស្តុកប្រចាំថ្ងៃ (ពេលតួនាទីមានសិទ្ធិ) */
    kitchenPortal: {
        sidebarV2: true,
        title: 'អេក្រង់ផ្ទះបាយ',
        roleName: 'អេក្រង់ផ្ទះបាយ',
        roleIcon: 'mdi:chef-hat',
        userInitials: 'ផប',
        userName: 'អេក្រង់ផ្ទះបាយ',
        userRole: 'អេក្រង់ផ្ទះបាយ',
        policyNote: 'មើលសំបុត្រម្ហូប កត់ម្ហូប និងគ្រឿងផ្សំខូច និងរាប់ស្តុកពេលបិទថ្ងៃ · មិនមើលឃើញថ្លៃដើម និងការលក់។',
        nav: [
            { group: 'ផ្ទះបាយ', id: 'kitchen', label: 'អេក្រង់ផ្ទះបាយ', icon: 'mdi:chef-hat', href: 'cashier/display/kitchen.html', badgeFn: 'opsKitchenBadge' },
            { id: 'waste', label: 'ម្ហូប និងគ្រឿងផ្សំខូច', icon: 'mdi:delete-variant', href: 'manager/waste/waste.html', ops: 'restaurant' },
            { id: 'daily-close', label: 'បិទស្តុកប្រចាំថ្ងៃ', icon: 'mdi:weather-night', href: 'manager/daily-close/daily-close.html', ops: 'restaurant', badgeFn: 'opsCloseBadge', badgeTone: 'amber' },
            { group: 'ស្តុក', id: 'stock', label: 'ស្តុកទំនិញ', icon: 'mdi:package-variant-closed', href: 'manager/stock/stock.html' },
            { id: 'stock-count', label: 'រាប់ស្តុក', icon: 'mdi:clipboard-check-outline', href: 'manager/stock-count/stock-count.html' }
        ]
    },
    stockPortal: {
        sidebarV2: true,
        title: 'អ្នកថែស្តុក',
        roleName: 'អ្នកថែស្តុក',
        roleIcon: 'mdi:package-variant-closed',
        userInitials: 'ឃល',
        userName: 'អ្នកថែស្តុក',
        userRole: 'អ្នកថែស្តុក',
        policyNote: 'ទទួលទំនិញ រាប់ស្តុក និងផ្ទេរស្តុករវាងទីតាំង · មិនមើលឃើញថ្លៃដើម និងប្រាក់ចំណេញ។',
        nav: [
            { group: 'ស្តុក', id: 'stock', label: 'ស្តុកទំនិញ', icon: 'mdi:package-variant-closed', href: 'manager/stock/stock.html', badgeFn: 'mgrLowStockCount', badgeTone: 'amber' },
            { id: 'stock-count', label: 'រាប់ស្តុក', icon: 'mdi:clipboard-check-outline', href: 'manager/stock-count/stock-count.html' },
            { id: 'stock-transfer', label: 'ផ្ទេរស្តុក', icon: 'mdi:truck-delivery-outline', href: 'manager/stock-transfer/transfers.html', multiBranch: true, badgeFn: 'mgrIncomingTransferCount', badgeTone: 'amber' },
            { id: 'wh-requests', label: 'សំណើពីសាខា · រៀបចំ', icon: 'mdi:clipboard-arrow-up-outline', href: 'manager/warehouse/requests.html', ops: 'warehouse', badgeFn: 'whRequestBadge', badgeTone: 'amber' },
            { id: 'stock-history', label: 'ប្រវត្តិស្តុក', icon: 'mdi:history', href: 'manager/stock-history/stock-history.html' }
        ]
    }
};

/* ===== វិសាលភាពមើល និងការប្តូរសាខា (ម្ចាស់ក្រុមហ៊ុន & អ្នកគ្រប់គ្រងតំបន់) ===== */
function isOwnerNavMode() {
    return typeof SESSION !== 'undefined' && !!SESSION
        && typeof isMultiBranchOverviewUser === 'function' && isMultiBranchOverviewUser(SESSION.userId)
        && typeof branchesOf === 'function' && branchesOf(personById(SESSION.userId)).length > 1;
}

function setViewScope(nextScope, opts) {
    if (typeof SESSION === 'undefined' || !SESSION) return;
    const o = opts || {};
    const me = SESSION.userId;
    const mine = branchesOf(personById(me));
    const sess = lsGet('pos_session', null);
    if (!sess) return;
    let sc = Object.assign({}, nextScope || { level: 'all' });

    const prevScope = sess.viewScope || { level: 'all' };
    const prevLevel = prevScope.level;
    if (sc.level === 'branch') {
        if (!mine.includes(sc.branchId)) { showToast('ទីតាំងនេះនៅក្រៅវិសាលភាពរបស់លោកអ្នក', 'error'); return; }
        sess.branchId = sc.branchId;
        recordRecentBranch(sc.branchId, me, sess.shopId);
        const lb = posRead('pos_last_branch', {}) || {};
        lb[`${me}|${sess.shopId}`] = sc.branchId;
        posWrite('pos_last_branch', lb);
    } else if (sc.level === 'business') {
        const brs = businessBranches(sc.businessId).filter(b => mine.includes(b.id));
        if (!brs.length) { showToast('អាជីវកម្មនេះនៅក្រៅវិសាលភាពរបស់លោកអ្នក', 'error'); return; }
        // ឃ្លាំងកណ្តាលមាន 1 ទីតាំង → ចូលកម្រិតសាខា (Level 3) ផ្ទាល់
        if (brs.length === 1 && (businessById(sc.businessId) || {}).type === 'warehouse') {
            sc = { level: 'branch', branchId: brs[0].id };
            sess.branchId = brs[0].id;
            recordRecentBranch(brs[0].id, me, sess.shopId);
        } else if (!brs.some(b => b.id === sess.branchId) || (!branchHasTill(sess.branchId) && brs.some(b => branchHasTill(b.id)))) {
            sess.branchId = (brs.find(b => branchHasTill(b.id)) || brs[0]).id;
        }
    } else if (sc.level === 'custom') {
        const ids = (sc.branchIds || []).filter(id => mine.includes(id));
        if (!ids.length) sc = { level: 'all' };
        else {
            sc = { level: 'custom', branchIds: ids };
            if (!ids.includes(sess.branchId) || (!branchHasTill(sess.branchId) && ids.some(id => branchHasTill(id)))) {
                sess.branchId = ids.find(id => branchHasTill(id)) || ids[0];
            }
        }
    } else {
        sc = { level: 'all' };
        if (!mine.includes(sess.branchId) || (!branchHasTill(sess.branchId) && mine.some(id => branchHasTill(id)))) {
            sess.branchId = mine.find(id => branchHasTill(id)) || mine[0] || 'BR-01';
        }
    }

    // ប្រាប់ម្ចាស់ក្រុមហ៊ុនថារបៀបប្តូរ (សារលើទំព័របន្ទាប់) · ចូល = ម៉ឺនុយមានតែការងារទីតាំង · ចេញ = ត្រឡប់ទៅក្រុមហ៊ុន
    if (isOwnerNavMode()) {
        if (sc.level === 'branch' && prevLevel !== 'branch') {
            const retSc = (o.keepReturn && typeof returnScopeGet === 'function' ? returnScopeGet() : prevScope) || { level: 'all' };
            const back = retSc.level === 'business' ? `ត្រឡប់ទៅ${bizShortName(businessById(retSc.businessId))}ទាំងអស់` : 'ត្រឡប់ទៅក្រុមហ៊ុន';
            flashToast(`កំពុងគ្រប់គ្រង ${branchShortName(sc.branchId)} · ម៉ឺនុយខាងឆ្វេងមានតែការងារទីតាំងនេះ · ចុច «${back}» ខាងលើដើម្បីចេញ`, 'info', 7000);
        }
        else if (sc.level === 'branch') flashToast(`បានប្តូរទៅ ${branchShortName(sc.branchId)}`, 'info');
        else if (prevLevel === 'branch') {
            const cameFrom = sc.level === 'business' && (businessOf(prevScope.branchId) || {}).id === sc.businessId;
            flashToast(sc.level === 'business'
                ? (cameFrom ? `បានត្រឡប់ទៅ${bizShortName(businessById(sc.businessId))}ទាំងអស់` : `កំពុងមើលតែ${bizShortName(businessById(sc.businessId))}`)
                : 'បានត្រឡប់ទៅទិដ្ឋភាពក្រុមហ៊ុន', 'info');
        }
    }
    sess.viewScope = sc;
    lsSet('pos_session', sess);
    // ចូលទីតាំងពីទិដ្ឋភាពក្រុមហ៊ុន/អាជីវកម្ម → ចាំកន្លែងមក ដើម្បី «ត្រឡប់» ទៅកន្លែងដដែល (ឧ. ម៉ាតទាំងអស់)
    if (!o.keepReturn && sc.level === 'branch' && prevScope && prevScope.level !== 'branch' && typeof returnScopeSet === 'function') returnScopeSet(prevScope);
    else if (!o.keepReturn && typeof returnScopeClear === 'function') returnScopeClear();

    const root = getRoleRoot();
    if (o.href) {
        location.href = `${root}/${o.href}`;
        return;
    }

    const here = typeof pagePathKey === 'function' ? pagePathKey(location.pathname) : '';
    const overviewPath = 'admin/dashboard/dashboard.html';
    if (!here) {
        location.reload();
        return;
    }

    // នៅលើទំព័រដដែលបើទំព័រនោះប្រើបាននៅវិសាលភាពថ្មី (ឧ. របាយការណ៍) · បើមិនដូច្នោះ → ទៅទិដ្ឋភាពរួម ព្រមទាំងសារពន្យល់
    let canStay = false;
    let reason = '';
    if (here.startsWith('admin/dashboard/')) {
        canStay = true;
    } else if (sc.level === 'branch') {
        canStay = canOpenPathFor(me, here, sc.branchId);
        if (!canStay) reason = `ទំព័រនេះមិនមាននៅ ${branchShortName(sc.branchId)} ទេ · បានបើកទិដ្ឋភាពរួម`;
    } else {
        if (typeof isBranchOnlyPage === 'function' && isBranchOnlyPage(here)) {
            canStay = false;
            reason = 'ទំព័រនេះសម្រាប់តែសាខាមួយ · បានបើកទិដ្ឋភាពរួម';
        } else {
            const ids = scopeBranchIds(sc, me);
            const f = typeof pageFeature === 'function' ? pageFeature(here) : '';
            const perms = typeof pagePerms === 'function' ? pagePerms(here) : [];
            const featOk = !f || ids.some(bid => featureOn(f, bid));
            const permOk = perms === null || ids.some(bid => (perms || []).some(pm => canFor(me, pm, { branchId: bid })));
            canStay = featOk && permOk;
            if (!canStay) reason = `មុខងារនេះមិនមានក្នុង «${scopeChipLabel(sc, me)}» ទេ · បានបើកទិដ្ឋភាពរួម`;
        }
    }

    if (canStay) {
        location.href = `${root}/${here}${location.search}`;
    } else {
        flashToast(reason || `បានប្តូរទៅ ${scopeChipLabel(sc, me)}`, 'info');
        location.href = `${root}/${overviewPath}`;
    }
}

function switchBranch(branchId, opts) {
    const me = SESSION.userId;
    if (!branchesOf(personById(me)).includes(branchId)) { showToast('ទីតាំងនេះនៅក្រៅវិសាលភាពរបស់លោកអ្នក', 'error'); return; }
    const o = opts || {};
    if (o.returnScope && typeof returnScopeSet === 'function') returnScopeSet(o.returnScope);
    if (isOwnerNavMode()) {
        setViewScope({ level: 'branch', branchId }, Object.assign({ keepReturn: !!o.returnScope }, o));
        return;
    }
    const sess = lsGet('pos_session', null);
    if (!sess) return;
    sess.branchId = branchId;
    sess.viewScope = { level: 'branch', branchId };
    lsSet('pos_session', sess);
    const last = posRead('pos_last_branch', {}) || {};
    last[`${me}|${sess.shopId}`] = branchId;
    posWrite('pos_last_branch', last);
    const root = getRoleRoot();
    const here = location.pathname.replace(/^.*?\/((?:admin|manager|cashier|ops|apps)\/.*)$/, '$1');
    flashToast(`បានប្តូរទៅ ${branchName(branchId)}`);
    location.href = `${root}/${o.href || (canOpenPathFor(me, location.pathname, branchId) ? here + location.search : homeOf(me, branchId))}`;
}

function openWorkItemInBranch(branchId, href) {
    const cur = typeof viewScope === 'function' ? viewScope() : { level: 'all' };
    const ret = cur.level === 'branch' ? (returnScopeGet() || { level: 'all' }) : cur;
    switchBranch(branchId, { returnScope: ret, href, silent: true });
}

function returnToOverviewScope() {
    const ret = (typeof returnScopeGet === 'function' && returnScopeGet()) || { level: 'all' };
    if (typeof returnScopeClear === 'function') returnScopeClear();
    setViewScope(ret, { href: 'admin/dashboard/dashboard.html', silent: true });
}

/* ម៉ឺនុយតម្រង៖ បើក/បិទបញ្ជីសាខារបស់អាជីវកម្មមួយ (មិនបិទម៉ឺនុយ) */
function toggleFilterBiz(event, bizId) {
    if (event) { event.stopPropagation(); event.preventDefault(); }
    const box = document.querySelector(`[data-filter-branches="${bizId}"]`);
    const btn = document.querySelector(`[data-filter-expand="${bizId}"]`);
    if (!box || !btn) return;
    const open = box.classList.contains('hidden');
    box.classList.toggle('hidden', !open);
    btn.setAttribute('aria-expanded', String(open));
    const ic = btn.querySelector('iconify-icon');
    if (ic) ic.classList.toggle('rotate-180', open);
}

/* ទំព័រម្ចាស់ក្រុមហ៊ុនដែលមានប៊ូតុងតម្រង៖ ទិដ្ឋភាពរួម · សំណើ · របាយការណ៍ · បុគ្គលិក · អ្នកផ្គត់ផ្គង់ និងវិក្កយបត្រ
   (ទំនិញ អាជីវកម្ម និងការកំណត់ ជារបស់ក្រុមហ៊ុនទាំងមូល → គ្មានតម្រង) */
const OWNER_FILTER_HUBS = ['reports', 'staff', 'bills'];
function ownerFilterPage() {
    const here = typeof pagePathKey === 'function' ? pagePathKey(location.pathname) : '';
    if (here.startsWith('admin/dashboard/') || here.startsWith('manager/approvals/')) return true;
    const hub = typeof currentOwnerHub === 'function' ? currentOwnerHub(SESSION.userId) : null;
    return !!hub && OWNER_FILTER_HUBS.includes(hub.hub.id);
}

/* ក្បាលទំព័រ៖ ម្ចាស់ក្រុមហ៊ុន = ប៊ូតុងតម្រងទិន្នន័យ · អ្នកផ្សេង = ម៉ឺនុយប្តូរទីតាំង (អ្នកមានសាខាតែមួយ = គ្មាន) */
function branchSwitcherHtml() {
    if (typeof SESSION === 'undefined' || !SESSION || typeof branchesOf !== 'function') return '';
    const mine = branchesOf(personById(SESSION.userId));
    const list = shopBranches().filter(b => mine.includes(b.id));
    if (list.length < 2) return '';

    if (isOwnerNavMode()) {
        const sc = viewScope();
        // គ្រប់គ្រងទីតាំងមួយ៖ របារពណ៌ (ចេញ) + កាតក្នុងម៉ឺនុយ (ប្តូរ) គ្រប់គ្រាន់ · ទំព័រទូទាំងក្រុមហ៊ុន (ទំនិញ ការកំណត់…) គ្មានតម្រង
        if (sc.level === 'branch' || !ownerFilterPage()) return '';
        const one = sc.level === 'custom' && (sc.branchIds || []).length === 1 ? sc.branchIds[0] : '';
        const idn = sc.level === 'all' ? BIZ_IDENTITY.all : sc.level === 'business' ? bizIdentityOf(sc.businessId) : bizIdentityOf(one || (sc.branchIds || [])[0]);
        const label = scopeChipLabel(sc);
        // ប៊ូតុងតម្រង៖ ប្តូរតែទិន្នន័យដែលមើល · មិនប្តូរម៉ឺនុយ (ចូលគ្រប់គ្រងទីតាំង = កាតក្នុងរបារចំហៀង)
        const chipIcon = one && typeof branchLogoHtml === 'function'
            ? branchLogoHtml(one, 'w-5 h-5')
            : `<iconify-icon icon="${idn.icon}" class="text-lg flex-shrink-0"></iconify-icon>`;
        const filtered = sc.level !== 'all';
        // តម្រងជាម៉ឺនុយទម្លាក់តូច (ដូចតម្រងផ្សេងៗ) · ខុសពីផ្ទាំងធំ «ចូលគ្រប់គ្រងទីតាំង» ដើម្បីកុំឱ្យច្រឡំ · គ្មានផ្លាកក្រហម
        const tick = on => on ? '<iconify-icon icon="mdi:check" class="text-lg text-blue-600 flex-shrink-0"></iconify-icon>' : '';
        const row = (onclick, on, inner, attr, indent) => `<button type="button" role="menuitemradio" aria-checked="${on}" ${attr} onclick="${onclick}"
            class="w-full flex items-center gap-2.5 ${indent ? 'pl-8 pr-3' : 'px-3'} py-2 rounded-lg text-left sm-td ${on ? 'bg-slate-100 font-semibold text-slate-900' : 'text-slate-700 hover:bg-slate-50'}">${inner}${tick(on)}</button>`;
        const groups = shopBusinesses().map(z => [z, list.filter(b => branchBusinessId(b) === z.id)]).filter(([, bs]) => bs.length);
        const menuHtml = `<div id="hdScopeMenu" role="menu" aria-label="តម្រងទិន្នន័យ" class="hidden absolute right-0 top-12 w-[320px] max-h-[70vh] overflow-y-auto bg-white rounded-xl shadow-2xl border border-slate-200 p-1.5 z-50 text-left">
            <div data-filter-title class="px-3 pt-1.5 pb-2 mb-1 border-b border-slate-100 sm-td-sub text-slate-500 flex items-center gap-1.5"><iconify-icon icon="mdi:filter-variant" class="text-base text-slate-400"></iconify-icon>តម្រងទិន្នន័យ · ម៉ឺនុយនៅដដែល</div>
            ${row("setViewScope({ level: 'all' })", sc.level === 'all', `<span class="flex-1 truncate">${escapeText(allScopeTitle())} <span class="sm-td-sub font-normal text-slate-400">· ${list.length} ទីតាំង</span></span>`, 'data-filter-all="1"')}
            ${groups.map(([z, bs]) => {
                const zi = bizIdentityOf(z.type);
                const one = bs.length === 1;
                const oneOn = id => sc.level === 'custom' && (sc.branchIds || []).length === 1 && sc.branchIds[0] === id;
                const bizOn = one ? oneOn(bs[0].id) : (sc.level === 'business' && sc.businessId === z.id);
                const bizClick = one ? `setViewScope({ level: 'custom', branchIds: ['${bs[0].id}'] })` : `setViewScope({ level: 'business', businessId: '${z.id}' })`;
                // អាជីវកម្មទាំងអស់មើលឃើញភ្លាម · សាខាបើកដោយ ⌄ (បើកស្រាប់តែអាជីវកម្មដែលកំពុងត្រង)
                const open = !one && (bizOn || bs.some(b => oneOn(b.id)));
                return `<div class="mt-1 pt-1 border-t border-slate-100">
                    <div class="flex items-center gap-1">
                        <div class="flex-1 min-w-0">${row(bizClick, bizOn, `<iconify-icon icon="${zi.icon}" class="text-base ${zi.text} flex-shrink-0"></iconify-icon><span class="flex-1 min-w-0 leading-snug">${escapeText(bizShortName(z))}${one ? ` <span class="sm-td-sub font-normal text-slate-400">· ${escapeText(branchShortName(bs[0].id))}</span>` : ` <span class="sm-td-sub font-normal text-slate-400">· ${bs.length} សាខា</span>`}</span>`, `data-filter-biz="${z.id}"`)}</div>
                        ${one ? '' : `<button type="button" onclick="toggleFilterBiz(event, '${z.id}')" data-filter-expand="${z.id}" aria-expanded="${open}" aria-label="បង្ហាញសាខា ${escapeText(bizShortName(z))}" title="បង្ហាញសាខា"
                            class="w-9 h-9 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 inline-flex items-center justify-center flex-shrink-0 cursor-pointer"><iconify-icon icon="mdi:chevron-down" class="text-lg transition-transform ${open ? 'rotate-180' : ''}"></iconify-icon></button>`}
                    </div>
                    ${one ? '' : `<div data-filter-branches="${z.id}" class="${open ? '' : 'hidden'}">${bs.map(b => row(`setViewScope({ level: 'custom', branchIds: ['${b.id}'] })`, oneOn(b.id), `<span class="flex-1 min-w-0 leading-snug">${escapeText(branchShortName(b.id))}</span>`, `data-filter-branch="${b.id}"`, true)).join('')}</div>`}
                </div>`;
            }).join('')}
        </div>`;
        return `<div class="relative flex items-center gap-1">
            <button id="hdScopeChip" type="button" onclick="toggleRowActionMenu(event, 'hdScopeMenu')" aria-label="តម្រងទិន្នន័យ · ឥឡូវ ${escapeText(label)}" title="តម្រងទិន្នន័យ · មិនប្តូរម៉ឺនុយ" aria-haspopup="menu"
                class="h-10 pl-2.5 pr-2.5 rounded-xl border ${idn.border} ${idn.bg} hover:opacity-90 ${idn.text} inline-flex items-center gap-1.5 max-w-[260px] transition cursor-pointer">
                ${chipIcon}
                <span class="sm-badge font-semibold truncate max-sm:hidden inline">${escapeText(label)}</span>
                <iconify-icon icon="mdi:chevron-down" class="text-base opacity-60 flex-shrink-0"></iconify-icon>
            </button>
            ${filtered ? `<button id="hdScopeClear" type="button" onclick="setViewScope({ level: 'all' })" aria-label="ជម្រះតម្រង · មើលទាំងអស់" title="មើលទាំងអស់"
                class="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 inline-flex items-center justify-center flex-shrink-0 cursor-pointer"><iconify-icon icon="mdi:close" class="text-lg"></iconify-icon></button>` : ''}
            ${menuHtml}
        </div>`;
    }

    const groups = shopBusinesses().map(z => [z, list.filter(b => branchBusinessId(b) === z.id)]).filter(([, bs]) => bs.length);
    const icon = id => bizIdentityOf(id).icon;
    const brIcon = (id, sz) => typeof branchLogoHtml === 'function' ? branchLogoHtml(id, sz) : `<iconify-icon icon="${icon(id)}" class="text-lg text-slate-400 flex-shrink-0"></iconify-icon>`;
    return `<div class="relative">
        <button id="hdBranchBtn" type="button" onclick="toggleRowActionMenu(event, 'hdBranchMenu')" aria-label="ប្តូរទីតាំង" title="ប្តូរទីតាំង" aria-haspopup="menu"
            class="h-10 pl-2 pr-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 inline-flex items-center gap-1.5 max-w-[240px] transition">
            ${brIcon(ACTIVE_BRANCH_ID, 'w-5 h-5')}
            <span class="sm-badge font-semibold truncate">${escapeText(branchName(ACTIVE_BRANCH_ID))}</span>
            <iconify-icon icon="mdi:chevron-down" class="text-base text-slate-400 flex-shrink-0"></iconify-icon>
        </button>
        <div id="hdBranchMenu" role="menu" class="hidden absolute right-0 top-12 w-[280px] max-h-[70vh] overflow-y-auto bg-white rounded-xl shadow-2xl border border-slate-200 p-1.5 z-50 text-left">
            ${groups.map(([z, bs]) => `<p class="px-3 pt-2 pb-1 sm-td-sub text-slate-400">${escapeText(z.name)}</p>
                ${bs.map(b => `<button type="button" role="menuitem" data-branch="${b.id}" onclick="switchBranch('${b.id}')"
                    class="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left sm-td ${b.id === ACTIVE_BRANCH_ID ? 'bg-slate-100 font-semibold text-slate-900' : 'text-slate-700 hover:bg-slate-50'}">
                    ${brIcon(b.id, 'w-6 h-6')}<span class="flex-1 truncate">${escapeText(b.name)}</span>
                    ${b.id === ACTIVE_BRANCH_ID ? '<iconify-icon icon="mdi:check" class="text-lg text-blue-600"></iconify-icon>' : ''}</button>`).join('')}`).join('')}
        </div></div>`;
}

/* ===== ផ្ទាំងជ្រើសវិសាលភាព (Scope Search Picker · Top Sheet លើទូរស័ព្ទ) ===== */
let SCOPE_PICKER_IDX = 0;
/* ផ្ទាំងធំនេះ = «ចូលគ្រប់គ្រងទីតាំង» (កាតក្នុងរបារចំហៀង)៖ ចូលគ្រប់គ្រងទីតាំងមួយ ឬត្រឡប់ទៅទិដ្ឋភាពម្ចាស់ក្រុមហ៊ុន
   (ការត្រងទិន្នន័យ = ម៉ឺនុយទម្លាក់តូចលើក្បាលទំព័រ #hdScopeMenu · រចនាខុសគ្នា ដើម្បីកុំឱ្យច្រឡំ) */
function openScopePicker() {
    if (!isOwnerNavMode()) return;
    closePortalDrawer();
    let modal = document.getElementById('scopePickerModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'scopePickerModal';
        document.body.appendChild(modal);
    }
    modal.__returnFocus = document.activeElement;
    modal.className = 'fixed inset-0 z-[9990] bg-slate-950/60 backdrop-blur-[2px] flex items-start justify-center p-0 md:p-4 md:pt-14';
    modal.style.display = 'flex';
    modal.onclick = closeScopePicker;
    SCOPE_PICKER_IDX = 0;
    modal.innerHTML = `
        <div id="scopePickerSheet" role="dialog" aria-modal="true" aria-label="ចូលគ្រប់គ្រងទីតាំង" onclick="event.stopPropagation()"
            class="scope-picker-sheet w-full md:max-w-lg bg-white rounded-b-2xl md:rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]">
            <div class="p-3.5 border-b border-slate-100 flex items-center gap-2.5">
                <iconify-icon icon="mdi:magnify" class="text-xl text-slate-400 flex-shrink-0"></iconify-icon>
                <input id="scopePickerInput" type="search" autocomplete="off" aria-label="ស្វែងរកអាជីវកម្ម ឬសាខា" placeholder="ស្វែងរកអាជីវកម្ម ឬសាខា (ឧ. ទួល)…"
                    oninput="renderScopePickerList(this.value)"
                    class="flex-1 h-11 bg-transparent text-slate-800 sm-td focus:outline-none">
                <button type="button" onclick="closeScopePicker()" aria-label="បិទ" class="w-11 h-11 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 inline-flex items-center justify-center flex-shrink-0">
                    <iconify-icon icon="mdi:close" class="text-xl"></iconify-icon>
                </button>
            </div>
            <p class="px-4 py-2 border-b border-slate-100 bg-slate-50/60 sm-td-sub text-slate-500 flex items-center gap-1.5">
                <iconify-icon icon="mdi:storefront-edit-outline" class="text-base text-slate-400 flex-shrink-0"></iconify-icon>
                ចូលគ្រប់គ្រងទីតាំង · ម៉ឺនុយប្តូរទៅការងារទីតាំងនោះ
            </p>
            <div id="scopePickerList" role="listbox" aria-label="បញ្ជីវិសាលភាព" class="flex-1 overflow-y-auto p-2 space-y-1"></div>
        </div>`;
    renderScopePickerList('');
    modal.__keyHandler = e => {
        const opts = [...modal.querySelectorAll('[data-scope-opt]')];
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeScopePicker(); }
        else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (opts.length) { SCOPE_PICKER_IDX = (SCOPE_PICKER_IDX + 1) % opts.length; highlightScopeOpt(opts); }
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (opts.length) { SCOPE_PICKER_IDX = (SCOPE_PICKER_IDX - 1 + opts.length) % opts.length; highlightScopeOpt(opts); }
        } else if (e.key === 'Enter') {
            const active = opts[SCOPE_PICKER_IDX];
            if (active) { e.preventDefault(); active.click(); }
        }
    };
    document.addEventListener('keydown', modal.__keyHandler, true);
    const inp = document.getElementById('scopePickerInput');
    if (inp) setTimeout(() => inp.focus(), 20);
}

function highlightScopeOpt(opts) {
    opts.forEach((el, i) => {
        const on = i === SCOPE_PICKER_IDX;
        el.setAttribute('aria-selected', on ? 'true' : 'false');
        el.classList.toggle('scope-opt-focus', on);
        if (on) el.scrollIntoView({ block: 'nearest' });
    });
}

function closeScopePicker() {
    const modal = document.getElementById('scopePickerModal');
    if (!modal) return;
    modal.style.display = 'none';
    modal.innerHTML = '';
    if (modal.__keyHandler) {
        document.removeEventListener('keydown', modal.__keyHandler, true);
        modal.__keyHandler = null;
    }
    const back = modal.__returnFocus;
    modal.__returnFocus = null;
    if (back && typeof back.focus === 'function' && document.contains(back)) {
        try { back.focus({ preventScroll: true }); } catch (e) {}
    }
}

function renderScopePickerList(query) {
    const box = document.getElementById('scopePickerList');
    if (!box) return;
    const me = SESSION.userId;
    const mine = branchesOf(personById(me));
    const branches = shopBranches().filter(b => mine.includes(b.id));
    const bizs = shopBusinesses().filter(z => branches.some(b => branchBusinessId(b) === z.id));
    const sc = viewScope();
    const q = String(query || '').trim().toLowerCase();
    const badge = n => n > 0 ? `<span class="scope-red-badge min-w-[22px] h-[22px] px-1.5 rounded-full bg-rose-600 text-white text-[12px] font-bold inline-flex items-center justify-center sm-figure" aria-label="${n} បញ្ហាត្រូវពិនិត្យ">${n > 99 ? '99+' : n}</span>` : '';
    const check = on => on ? '<iconify-icon icon="mdi:check" class="text-lg text-blue-600 flex-shrink-0"></iconify-icon>' : '';
    const pickBranch = bid => `closeScopePicker(); setViewScope({ level: 'branch', branchId: '${bid}' })`;
    const isCurBranch = bid => sc.level === 'branch' && sc.branchId === bid;

    const parts = [];
    // 1. ថ្មីៗ (3 សាខាចុងក្រោយ · ពេលមិនស្វែងរក · តែពេលចូលគ្រប់គ្រង)
    if (!q) {
        const rec = recentBranches(me).filter(id => mine.includes(id));
        if (rec.length) {
            parts.push(`<p class="px-3 pt-1.5 pb-1 sm-td-sub font-semibold text-slate-400">ថ្មីៗ</p>`);
            rec.forEach(bid => {
                const b = branchById(bid);
                if (!b) return;
                const idn = bizIdentityOf(bid);
                const cnt = branchAttentionCount(bid, me);
                const cur = isCurBranch(bid);
                parts.push(`<button type="button" role="option" data-scope-opt data-pick-branch="${bid}" aria-selected="${cur}" onclick="${pickBranch(bid)}"
                    class="w-full min-h-[44px] flex items-center gap-3 px-3 py-2 rounded-xl text-left transition ${cur ? 'bg-slate-100 font-semibold text-slate-900' : 'text-slate-700 hover:bg-slate-50'}">
                    ${typeof branchLogoHtml === 'function' ? branchLogoHtml(bid, 'w-8 h-8') : `<span class="w-8 h-8 rounded-lg ${idn.bg} ${idn.text} flex items-center justify-center flex-shrink-0"><iconify-icon icon="${idn.icon}" class="text-lg"></iconify-icon></span>`}
                    <span class="flex-1 min-w-0"><span class="block sm-td truncate">${escapeText(b.name)}</span><span class="block sm-td-sub text-slate-400 truncate">${escapeText(bizShortName(businessOf(bid)))}</span></span>
                    ${badge(cnt)}${check(cur)}
                </button>`);
            });
        }
    }

    // 2. ទាំងអស់ / សាខារបស់ខ្ញុំទាំងអស់
    const allTitle = allScopeTitle(me);
    const allSub = bizs.length > 1 ? `${bizs.length} អាជីវកម្ម · ${branches.length} ទីតាំង` : siteCountText(branches);
    if (!q || `${allTitle} all ទាំងអស់`.toLowerCase().includes(q)) {
        const totalAlerts = scopeAttentionCount(mine, me);
        // «ទិដ្ឋភាពម្ចាស់ក្រុមហ៊ុន» = ចេញពីទីតាំង ត្រឡប់ទៅតម្រងមុន
        const cur = sc.level !== 'branch' && sc.level !== 'business';
        const allClick = cur ? 'closeScopePicker()' : sc.level === 'business' ? "closeScopePicker(); setViewScope({ level: 'all' })" : 'closeScopePicker(); returnToOverviewScope()';
        parts.push(`<p class="px-3 pt-2 pb-1 sm-td-sub font-semibold text-slate-400">ម្ចាស់ក្រុមហ៊ុន</p>
            <button type="button" role="option" data-scope-opt data-pick-all="1" aria-selected="${cur}" onclick="${allClick}"
                class="w-full min-h-[44px] flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition ${cur ? 'bg-emerald-50 border border-emerald-200 font-semibold text-slate-900' : 'text-slate-800 hover:bg-slate-50'}">
                <span class="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0"><iconify-icon icon="mdi:domain" class="text-lg"></iconify-icon></span>
                <span class="flex-1 min-w-0"><span class="block sm-td font-semibold truncate">${escapeText('ទិដ្ឋភាពម្ចាស់ក្រុមហ៊ុន')}</span><span class="block sm-td-sub text-slate-500 truncate">${escapeText(allSub)}</span></span>
                ${badge(totalAlerts)}${check(cur)}
            </button>`);
    }

    // 3. អាជីវកម្មនីមួយៗ និងសាខារបស់វា
    bizs.forEach(z => {
        const zBranches = branches.filter(b => branchBusinessId(b) === z.id);
        const idn = bizIdentityOf(z.type);
        const bizMatches = !q || `${z.name} ${idn.label}`.toLowerCase().includes(q);
        const matchedBranches = zBranches.filter(b => bizMatches || `${b.name} ${b.address || ''} ${b.id}`.toLowerCase().includes(q));
        if (!matchedBranches.length) return;
        const bizAlerts = businessAttentionCount(z.id, mine, me);
        const isSingleWh = zBranches.length === 1 && z.type === 'warehouse';
        const bizInner = `<span class="w-7 h-7 rounded-lg ${idn.bg} ${idn.text} flex items-center justify-center flex-shrink-0"><iconify-icon icon="${idn.icon}" class="text-base"></iconify-icon></span>
                <span class="flex-1 min-w-0 sm-td font-semibold truncate">${escapeText(bizShortName(z))} <span class="sm-td-sub font-normal text-slate-400">· ${isSingleWh ? '1 ឃ្លាំង' : `${zBranches.length} សាខា`}</span></span>
                ${badge(bizAlerts)}`;
        // អាជីវកម្មមានច្រើនទីតាំង → ចុចបាន៖ ត្រឡប់ទិដ្ឋភាពម្ចាស់ក្រុមហ៊ុន ត្រងតែអាជីវកម្មនេះ (ម៉ឺនុយម្ចាស់ក្រុមហ៊ុននៅដដែល)
        // អាជីវកម្មមានទីតាំងតែមួយ → ចំណងជើងប៉ុណ្ណោះ (ជួរទីតាំងខាងក្រោមគ្រប់គ្រាន់)
        const bizCur = sc.level === 'business' && sc.businessId === z.id;
        const bizHead = zBranches.length > 1
            ? `<button type="button" role="option" data-scope-opt data-pick-biz="${z.id}" aria-selected="${bizCur}" onclick="closeScopePicker(); setViewScope({ level: 'business', businessId: '${z.id}' })"
                class="w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition ${bizCur ? 'bg-emerald-50 border border-emerald-200 text-slate-900' : 'text-slate-800 hover:bg-slate-50'}">${bizInner}
                ${bizCur ? check(true) : '<span class="sm-td-sub text-slate-400 whitespace-nowrap flex-shrink-0">មើលទាំងអស់ <i class="fas fa-chevron-right text-[9px]"></i></span>'}</button>`
            : `<div data-biz-heading="${z.id}" class="w-full min-h-[36px] flex items-center gap-2.5 px-3 py-1.5 text-slate-800">${bizInner}</div>`;
        parts.push(`<div class="pt-2">
            ${bizHead}
            <div class="pl-4 mt-0.5 space-y-0.5">${matchedBranches.map(b => {
                const cnt = branchAttentionCount(b.id, me);
                const cur = isCurBranch(b.id);
                return `<button type="button" role="option" data-scope-opt data-pick-branch="${b.id}" aria-selected="${cur}" onclick="${pickBranch(b.id)}"
                    class="w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition ${cur ? 'bg-slate-100 font-semibold text-slate-900' : 'text-slate-700 hover:bg-slate-50'}">
                    ${typeof branchLogoHtml === 'function' ? branchLogoHtml(b.id, 'w-7 h-7') : `<span class="w-2 h-2 rounded-full ${idn.dot} flex-shrink-0"></span>`}
                    <span class="flex-1 min-w-0 sm-td truncate">${escapeText(b.name)}</span>
                    ${badge(cnt)}${check(cur)}
                </button>`;
            }).join('')}</div>
        </div>`);
    });

    box.innerHTML = parts.length ? parts.join('') : `<div class="py-10 text-center sm-td-sub text-slate-400">រកមិនឃើញអាជីវកម្ម ឬសាខាត្រូវនឹង «${escapeText(query)}»</div>`;
    SCOPE_PICKER_IDX = 0;
    const opts = [...box.querySelectorAll('[data-scope-opt]')];
    if (opts.length) highlightScopeOpt(opts);
}

// ផ្លូវកាត់ក្តារចុច (Ctrl/⌘+K)៖ មិនទាន់បើក · ពេលក្រោយ

/* ម៉ឺនុយអ្នកគ្រប់គ្រងតាមប្រភេទសាខា (ដំណាក់កាលទី 3)៖ ការងារចម្បងនៃប្រភេទនោះឡើងលើគេ
   ឧ. ឃ្លាំង៖ សំណើពីសាខា ផ្ទេរស្តុក និងបញ្ជាទិញមុន · ភោជនីយដ្ឋាន៖ តុ និងផ្ទះបាយ */
const NAV_PRIORITY = {
    warehouse: ['wh-requests', 'stock-transfer', 'purchase', 'stock'],
    restaurant: ['tables', 'kitchen', 'daily-close'],
    mart: []
};
function navForBranch(nav, portalId) {
    let g = null;
    const list = nav.map(item => { g = item.group || g; return Object.assign({}, item, { group: g }); });
    if (portalId !== 'managerPortal' || typeof branchTypeOf !== 'function') return list;
    const ids = NAV_PRIORITY[branchTypeOf()] || [];
    if (!ids.length) return list;
    const top = ids.map(id => list.find(i => i.id === id)).filter(Boolean).map(i => Object.assign({}, i, { group: 'ការងារចម្បង' }));
    const rest = list.filter(i => !ids.includes(i.id));
    // ដាក់បន្ទាប់ពីក្រុម "ថ្ងៃនេះ" ទាំងមូល កុំកាត់ក្រុមជាពីរ (ចំណងជើងក្រុមលេចពីរដង)
    const firstGroup = (rest.find(i => i.id === 'dashboard') || rest[0] || {}).group;
    let at = 0;
    while (at < rest.length && rest[at].group === firstGroup) at++;
    return rest.slice(0, at).concat(top, rest.slice(at));
}

const NAV_ACTIVE_CLASS = 'flex items-center justify-between p-3 bg-white/15 text-white rounded-xl shadow-sm transition-all whitespace-nowrap border border-white/10';
const NAV_IDLE_CLASS = 'flex items-center justify-between p-3 text-blue-100 hover:bg-white/10 hover:text-white rounded-xl transition-all whitespace-nowrap';

function getRoleRoot() {
    if (document.body.dataset.roleRoot) {
        return document.body.dataset.roleRoot;
    }
    const loc = window.location.pathname.replace(/\\/g, '/');
    const isSub = /\/(stock-[a-z]+|movements|approvals|pipeline|reports|companies|subscriptions|audit-logs|users|company-profile|system-settings|customers|quotes|invoices|receipts|purchase-orders|vendor-bills|suppliers|financial-statements|tax-reports|vouchers|ledger)(\/|$)/.test(loc);
    return isSub ? '..' : '.';
}

/* ===== របារចំហៀងកំណែទី 2 =====
   បើកដោយដាក់ sidebarV2: true ក្នុងការកំណត់ច្រកនីមួយៗ។
   កែលម្អធៀបនឹងកំណែដើម៖
     • បង្ហាញអ្នកប្រើដែលកំពុងចូល (ប្រើ userName/userInitials/userRole ដែលមានស្រាប់)
     • បង្រួមបាន ហើយចងចាំស្ថានភាព
     • ផ្លាកលេខលាក់ពេលគ្មានអ្វី
     • ធាតុសកម្មមានបន្ទាត់សម្គាល់ និង aria-current
     • សេចក្តីណែនាំគោលការណ៍បត់បាន ដើម្បីសន្សំទីធ្លា */

function togglePolicyNote() {
    const box = document.getElementById('sbPolicyBody');
    const icon = document.getElementById('sbPolicyIcon');
    if (!box) return;
    const hidden = box.classList.toggle('hidden');
    if (icon) icon.setAttribute('icon', hidden ? 'mdi:chevron-down' : 'mdi:chevron-up');
}

/* អ្នកដែលបានចូលប្រើ (data.js) ជំនួសឈ្មោះថេរក្នុងការកំណត់ច្រក
   ប៊ូតុងប្តូរតួនាទីបង្ហាញលើផ្ទាំងគិតលុយ តែពេលអ្នកចូលប្រើជាអ្នកគ្រប់គ្រងប៉ុណ្ណោះ */
const ROLE_VIEW = {
    admin: { label: 'ម្ចាស់ក្រុមហ៊ុន', icon: 'mdi:crown-outline', href: 'admin/dashboard/dashboard.html', portal: 'adminPortal' },
    manager: { label: 'អ្នកគ្រប់គ្រង', icon: 'mdi:shield-account-outline', href: 'manager/dashboard/dashboard.html', portal: 'managerPortal' },
    cashier: { label: 'ប្រព័ន្ធគិតលុយ (POS)', icon: 'mdi:point-of-sale', href: 'cashier/terminal/pos-terminal.html', portal: 'posPortal' }
};

function sessionPortalConfig(cfg, portalId) {
    if (typeof posSession !== 'function') return cfg;
    const session = posSession();
    const person = session && personById(session.userId);
    if (!person) return cfg;
    const role = roleOf(person.id);
    const label = (typeof roleNameOf === 'function' && roleNameOf(person)) || cfg.roleName || 'បុគ្គលិក';
    const out = Object.assign({}, cfg, {
        userId: person.id,
        userInitials: person.initials,
        userName: person.name,
        userRole: (role === 'manager' || role === 'cashier') && portalId === 'posPortal' && typeof MY_REGISTER !== 'undefined'
            ? `${label} · ${MY_REGISTER}` : label
    });
    // ទិដ្ឋភាពដែលអ្នកប្រើម្នាក់ៗអាចប្តូរបាន៖ ម្ចាស់ក្រុមហ៊ុន ↔ អ្នកគ្រប់គ្រង · អ្នកគ្រប់គ្រង ↔ ប្រព័ន្ធគិតលុយ (POS)
    const views = { admin: ['admin', 'manager'], manager: ['manager', 'cashier'] }[role] || [];
    out.views = views.map(v => Object.assign({ id: v, current: ROLE_VIEW[v].portal === portalId }, ROLE_VIEW[v]))
        .filter(v => v.current || typeof canOpenPage !== 'function' || canOpenPage(v.href));
    return out;
}

/* ស្ថានភាពផ្ទាល់ក្រោមឈ្មោះម៉ាក៖ មានតែអ្នកគិតលុយទេ (វេន និងពេលនៅសល់)
   អ្នកគ្រប់គ្រង និងម្ចាស់ក្រុមហ៊ុនឃើញតួលេខទាំងនេះនៅលើផ្ទាំងគ្រប់គ្រងរួចហើយ */
/* កំណត់ច្រករបារចំហៀងតាមតួនាទីអ្នកចូលប្រើ៖ តួនាទីឯកទេស (Sales · Purchaser · Finance · Delivery · Storekeeper) ប្រើរបារចំហៀងផ្ទាល់របស់ខ្លួនគ្រប់ទំព័រ */
function effectivePortalId() {
    const raw = (document.body && (document.body.dataset.portal || document.body.id)) || 'smPortal';
    if (typeof SESSION !== 'undefined' && SESSION && typeof roleOf === 'function' && typeof roleConfig === 'function') {
        const role = roleOf(SESSION.userId);
        if (!['admin', 'manager', 'cashier'].includes(role)) {
            const p = roleConfig(role).portal;
            if (p && PORTAL_CONFIGS[p]) return p;
        }
    }
    return raw;
}

function sidebarStatusHtml() {
    const portal = effectivePortalId();
    if (portal === 'posPortal' && typeof currentShift === 'function') {
        const sh = currentShift();
        if (!sh) {
            return `<p class="sm-nav-note sb-accent-soft">មិនទាន់បើកវេន · ${typeof MY_REGISTER !== 'undefined' ? MY_REGISTER : ''}</p>`;
        }
        const now = Date.now();
        const start = new Date(sh.openedAt).getTime();
        const end = shiftEndDate(sh).getTime();
        const pct = Math.min(Math.max((now - start) / (end - start) * 100, 0), 100);
        const left = end - now;
        return `<div class="flex items-center justify-between gap-2">
                <span class="sm-nav-label sb-strong truncate">${sh.templateName} · ${sh.register}</span>
                <span class="w-2 h-2 rounded-full ${left < 0 ? 'bg-rose-400' : 'bg-emerald-400'} flex-shrink-0"></span>
            </div>
            <p class="sm-nav-note sb-accent-soft mt-0.5 whitespace-nowrap">${left < 0 ? `ហួសម៉ោងបិទ ${fmtDuration(-left)}` : `បិទ ${sh.end} · នៅសល់ ${Math.floor(left / 3600000)}:${pad2(Math.floor(left / 60000) % 60)}`}</p>
            <div class="h-1 rounded-full sb-track mt-2 overflow-hidden"><div class="h-full ${left < 0 ? 'bg-rose-400' : 'sb-progress'}" style="width:${pct}%"></div></div>`;
    }
    return '';
}

function refreshSidebarStatus() {
    const box = document.getElementById('sbStatus');
    if (!box) return;
    const html = sidebarStatusHtml();
    box.innerHTML = html;
    box.classList.toggle('hidden', !html);
}

/* ===== ម៉ឺនុយលេចចេញពីរបារចំហៀង (ប្តូរតួនាទី · គណនី) =====
   ប្រើទីតាំង fixed ដូច្នេះមិនត្រូវកាត់ដោយរបាររំកិល */
function openSidebarMenu(btn, menuId, placement) {
    const menu = document.getElementById(menuId);
    if (!menu) return;
    const wasOpen = !menu.classList.contains('hidden');
    closeSidebarMenus();
    if (wasOpen) return;
    const r = btn.getBoundingClientRect();
    menu.style.position = 'fixed';
    menu.classList.remove('hidden');
    const h = menu.offsetHeight;
    menu.style.left = `${r.left}px`;
    menu.style.width = `${Math.max(r.width, 232)}px`;
    menu.style.top = placement === 'up' ? `${r.top - h - 6}px` : `${r.bottom + 6}px`;
    btn.setAttribute('aria-expanded', 'true');
}

function closeSidebarMenus() {
    document.querySelectorAll('.sb-menu').forEach(m => m.classList.add('hidden'));
    document.querySelectorAll('[data-sb-menu]').forEach(b => b.setAttribute('aria-expanded', 'false'));
}

document.addEventListener('click', e => {
    if (!e.target.closest('.sb-menu') && !e.target.closest('[data-sb-menu]')) closeSidebarMenus();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSidebarMenus(); });

/* របារចំហៀងមិនអាចបង្រួមបានទេ (សម្រេចដោយម្ចាស់ផលិតផល) · លើទូរស័ព្ទប្រើថតចល័តជំនួសវិញ */

/* ក្រុមដែលបានបង្រួមក្នុង «ការងារនៅ [សាខា]» · ចងចាំតាមអ្នកប្រើ (localStorage ឧបករណ៍នេះ · ប្រព័ន្ធពិត៖ ចំណូលចិត្តអ្នកប្រើនៅម៉ាស៊ីនមេ) */
function sbCollapsedGroups(me) {
    const all = lsGet('pos_sb_collapsed', {}) || {};
    return all[me] || [];
}
function toggleSbGroup(groupId, btn) {
    const me = SESSION.userId;
    const all = lsGet('pos_sb_collapsed', {}) || {};
    const set = new Set(all[me] || []);
    const box = btn.closest('[data-sb-group]');
    const items = box.querySelector('.sb-group-items');
    const closing = !items.classList.contains('hidden');
    items.classList.toggle('hidden', closing);
    btn.setAttribute('aria-expanded', String(!closing));
    const chev = btn.querySelector('.sb-chev');
    if (chev) chev.classList.toggle('-rotate-90', closing);
    if (closing) set.add(groupId); else set.delete(groupId);
    all[me] = [...set];
    lsSet('pos_sb_collapsed', all);
}

/* ===== មជ្ឈមណ្ឌលម្ចាស់ក្រុមហ៊ុន (hubs) =====
   ធាតុថេរនីមួយៗក្នុងរបារចំហៀង «ម្ចាស់ក្រុមហ៊ុន» បើកមជ្ឈមណ្ឌលមួយ · ទំព័រទាំងអស់ក្នុងមជ្ឈមណ្ឌលបង្ហាញរបារផ្ទាំងដូចគ្នានៅខាងលើ
   ដូច្នេះគ្មានទំព័រណាលាក់ (ឯកសារទំព័រដដែល · គ្រាន់តែបន្ថែមរបារ) · ផ្ទាំងបង្ហាញតែទំព័រដែលបើកបាន (សិទ្ធិ + មុខងារសាខា) */
function ownerHubs() {
    const bizTabs = typeof shopBusinesses === 'function' ? shopBusinesses() : [];
    const firstBiz = bizTabs[0];
    return [
        { id: 'reports', label: 'របាយការណ៍', icon: 'mdi:chart-box-outline', tabs: [
            { label: 'ប្រតិបត្តិការ OBM', href: 'admin/reports/obm-report.html' },
            { label: 'ចំណេញ', href: 'admin/reports/profit-report.html' },
            { label: 'ការលក់', href: 'manager/reports/sales-report.html' },
            { label: 'លក់ដុំ', href: 'manager/invoices/invoices.html', also: ['manager/invoices/view-invoice.html', 'manager/invoices/create-invoice.html', 'manager/customers/customers.html', 'manager/customers/view-customer.html', 'manager/customers/create-customer.html'] },
            { label: 'តម្លៃស្តុក', href: 'admin/reports/stock-value.html' },
            { label: 'ការបាត់បង់', href: 'admin/reports/shrinkage.html' },
            { label: 'ស្តុកតាមទីតាំង', href: 'manager/reports/stock-places.html' },
            { label: 'ភាពខុសគ្នាប្រចាំថ្ងៃ', href: 'admin/reports/daily-variance.html' },
            { label: 'ប្រាក់បៀវត្សរ៍', href: 'admin/reports/payroll.html' }
        ] },
        { id: 'catalog', label: 'ទំនិញ និងកាតាឡុក', icon: 'mdi:layers-outline', tabs: [
            { label: 'ទំនិញក្រុមហ៊ុន', href: 'ops/catalog/catalog.html?tab=items', also: ['admin/products/create-product.html'] },
            ...(firstBiz ? [{ label: 'កាតាឡុកអាជីវកម្ម', href: `ops/catalog/catalog.html?tab=biz:${firstBiz.id}`, matchQuery: ['tab=biz:', 'tab=branch'] }] : []),
            { label: 'ទំនិញតាមសាខា', href: 'admin/products/assortment.html' },
            { label: 'បញ្ចុះតម្លៃ', href: 'admin/discounts/discounts.html' },
            { label: 'នាំចូល', href: 'admin/products/import-products.html' },
            { label: 'រូបមន្ត', href: 'admin/products/products.html?cat=recipe', also: ['admin/products/products.html', 'admin/products/edit-recipe.html'] }
        ] },
        { id: 'branches', label: 'អាជីវកម្ម និងសាខា', icon: 'mdi:source-branch', tabs: [
            { label: 'សាខា', href: 'admin/branches/branches.html', also: ['admin/branches/create-branch.html', 'admin/branches/edit-branch.html'] },
            { label: 'ប្រភេទអាជីវកម្ម និងមុខងារ', href: 'admin/locations/locations.html' },
            { label: 'ការរៀបចំ', href: 'admin/setup/setup.html' }
        ] },
        { id: 'staff', label: 'បុគ្គលិក និងតួនាទី', icon: 'mdi:account-group-outline', tabs: [
            { label: 'បុគ្គលិក', href: 'admin/staff/staff.html', also: ['admin/staff/view-staff.html'] },
            { label: 'តួនាទី', href: 'admin/roles/roles.html', also: ['admin/roles/edit-role.html'] }
        ] },
        { id: 'bills', label: 'អ្នកផ្គត់ផ្គង់ និងវិក្កយបត្រ', icon: 'mdi:file-document-multiple-outline', tabs: [
            { label: 'អ្នកផ្គត់ផ្គង់', href: 'manager/suppliers/suppliers.html', also: ['manager/suppliers/create-supplier.html', 'manager/suppliers/edit-supplier.html'] },
            { label: 'ការបញ្ជាទិញ', href: 'manager/purchase/purchase-orders.html', also: ['manager/purchase/create-order.html', 'manager/purchase/view-order.html'] },
            { label: 'ទទួលទំនិញ', href: 'admin/stock/stock-in.html', also: ['admin/stock/view-stock-in.html'] },
            { label: 'វិក្កយបត្រអ្នកផ្គត់ផ្គង់', href: 'admin/bills/bills.html', also: ['admin/bills/create-bill.html', 'admin/bills/view-bill.html'] },
            { label: 'ការទូទាត់', href: 'admin/bills/payments.html' },
            { label: 'តម្លៃទិញ', href: 'manager/purchase/prices.html' }
        ] },
        { id: 'settings', label: 'ការកំណត់', icon: 'mdi:tune-variant', tabs: [
            { label: 'ការកំណត់', href: 'admin/settings/settings.html' },
            { label: 'កំណត់ហេតុសកម្មភាព', href: 'admin/audit/audit.html' },
            { label: 'Telegram', href: 'admin/telegram/telegram.html' }
        ] }
    ];
}
/* ផ្ទាំងបើកបានទេ៖ សិទ្ធិ + មុខងារនៅសាខាណាមួយរបស់អ្នកប្រើ (មជ្ឈមណ្ឌលជារបស់ក្រុមហ៊ុន មិនមែនរបស់សាខាតែមួយ) */
function hubTabOk(me, href) {
    const mine = branchesOf(personById(me));
    return mine.some(bid => canOpenPathFor(me, href, bid));
}
function visibleHubTabs(hub, me) { return hub.tabs.filter(t => hubTabOk(me, t.href)); }
/* ផ្ទាំងដែលត្រូវនឹងទំព័របច្ចុប្បន្ន (ផ្លូវ + query ជាក់លាក់ ឧ. ?cat=recipe ឬ ?tab=biz:) */
function hubTabMatches(tab, path, search) {
    const [tPath, tQuery] = tab.href.split('?');
    if ((tab.also || []).includes(path)) {
        // ទំព័រផលិតផល៖ ?cat=recipe = «រូបមន្ត» ទោះជាគ្មាន query ក៏នៅក្នុងមជ្ឈមណ្ឌលនេះ
        return true;
    }
    if (tPath !== path) return false;
    if (tab.matchQuery) return [].concat(tab.matchQuery).some(m => search.includes(m));
    if (!tQuery) return true;
    const want = new URLSearchParams(tQuery);
    const have = new URLSearchParams(search);
    return [...want.keys()].every(k => have.get(k) === want.get(k) || (k === 'tab' && !have.get('tab') && want.get(k) === 'items'));
}
function currentOwnerHub(me) {
    const path = pagePathKey(location.pathname);
    const search = location.search || '';
    for (const hub of ownerHubs()) {
        const tabs = visibleHubTabs(hub, me);
        // ផ្ទាំងជាក់លាក់ជាងមុន (មាន query) មុនផ្ទាំងទូទៅ
        const exact = tabs.find(t => t.href.split('?')[0] === path && hubTabMatches(Object.assign({}, t, { also: [] }), path, search));
        const loose = exact || tabs.find(t => hubTabMatches(t, path, search));
        if (loose) return { hub, tabs, active: loose };
    }
    return null;
}
/* របារផ្ទាំងមជ្ឈមណ្ឌល៖ កុំព្យូទ័រ = របារផ្ទាំង (ដូចទំព័រវេន) · ទូរស័ព្ទ = ក្រឡាកាត 2 ជួរ */
function ownerHubBarHtml() {
    if (typeof isOwnerNavMode !== 'function' || !isOwnerNavMode()) return '';
    const me = SESSION.userId;
    const cur = currentOwnerHub(me);
    if (!cur || cur.tabs.length < 2) return '';
    const root = getRoleRoot();
    const tabBtn = t => {
        const on = t === cur.active;
        return `<a href="${root}/${t.href}" data-hub-tab="${escapeText(t.href)}" ${on ? 'aria-current="page"' : ''}
            class="sm-badge h-9 px-3.5 rounded-xl transition inline-flex items-center whitespace-nowrap flex-shrink-0 ${on ? 'bg-blue-600 text-white font-semibold shadow-sm' : 'text-slate-600 hover:bg-slate-100 font-medium'}">${escapeText(t.label)}</a>`;
    };
    const card = t => {
        const on = t === cur.active;
        return `<a href="${root}/${t.href}" data-hub-card="${escapeText(t.href)}" ${on ? 'aria-current="page"' : ''}
            class="min-h-[44px] px-3 py-2 rounded-xl border text-[13.5px] leading-snug flex items-center ${on ? 'bg-blue-600 border-blue-600 text-white font-semibold' : 'bg-white border-slate-200 text-slate-700'}">${escapeText(t.label)}</a>`;
    };
    return `<nav id="ownerHubBar" data-hub="${cur.hub.id}" aria-label="${escapeText(cur.hub.label)}" class="mb-4 no-print">
        <div class="max-md:hidden bg-white rounded-2xl p-2 border border-slate-200/80 shadow-sm flex items-center gap-2 overflow-x-auto scrollbar-hide">
            <span class="sm-td-sub font-semibold text-slate-400 px-2 whitespace-nowrap flex-shrink-0 inline-flex items-center gap-1.5"><iconify-icon icon="${cur.hub.icon}" class="text-base"></iconify-icon>${escapeText(cur.hub.label)}</span>
            ${cur.tabs.map(tabBtn).join('')}
        </div>
        <div class="md:hidden grid grid-cols-2 gap-2">${cur.tabs.map(card).join('')}</div>
    </nav>`;
}
function injectOwnerHubBar() {
    const html = ownerHubBarHtml();
    const main = document.querySelector('main');
    if (!html || !main || document.getElementById('ownerHubBar')) return;
    main.insertAdjacentHTML('afterbegin', html);
}

/* ===== របៀបពីររបស់ម្ចាស់ក្រុមហ៊ុន (មិនលាយគ្នា) =====
   1) ក្រុមហ៊ុន (ទាំងអស់ / អាជីវកម្មមួយ)៖ ទិដ្ឋភាពរួម · សំណើ · មជ្ឈមណ្ឌល 6 · «ចូលគ្រប់គ្រងទីតាំង»
   2) គ្រប់គ្រងទីតាំងមួយ៖ ម៉ឺនុយមានតែការងាររបស់ទីតាំងនោះ (ដូចអ្នកគ្រប់គ្រងសាខាប្រភេទនោះ) · មជ្ឈមណ្ឌលក្រុមហ៊ុនលាក់
      ចេញវិញតាមរបារពណ៌ខាងលើ «← ត្រឡប់ទៅក្រុមហ៊ុន» (ប៊ូតុងតែមួយ) */
/* ទីតាំងក្នុងអាជីវកម្មដូចគ្នា (ម៉ាត ↔ ម៉ាត · មិនដែលម៉ាត ↔ ភោជនីយដ្ឋាន) */
function ownerSiblingBranches(bid) {
    const me = SESSION.userId;
    const mine = branchesOf(personById(me));
    const bz = businessOf(bid);
    return bz ? businessBranches(bz.id).filter(b => mine.includes(b.id)) : [];
}
/* កាតទីតាំងខាងលើរបារចំហៀង (របៀបគ្រប់គ្រងទីតាំង)៖ ឈ្មោះ + ប្រភេទ · ចុច = ប្តូរទៅទីតាំងផ្សេងក្នុងអាជីវកម្មដូចគ្នា ទំព័រដដែល */
function ownerBranchCardHtml(bid, alertsHere) {
    const me = SESSION.userId;
    const bz = businessOf(bid);
    const sibs = ownerSiblingBranches(bid);
    const canSwitch = sibs.length > 1;
    const logo = typeof branchLogoHtml === 'function' ? branchLogoHtml(bid, 'w-9 h-9') : '';
    const menu = canSwitch ? `<div id="sbSiblingMenu" role="menu" class="sb-menu hidden z-[70] p-1.5 rounded-lg max-h-[70vh] overflow-y-auto">
        <p class="px-3 pt-1.5 pb-1 sb-group">ប្តូរទៅ${escapeText(bizShortName(bz))}ផ្សេង · ទំព័រដដែល</p>
        ${sibs.map(b => {
            const cur = b.id === bid;
            const n = branchAttentionCount(b.id, me);
            return `<button type="button" role="menuitem" data-sibling-branch="${b.id}" ${cur ? 'aria-current="true"' : `onclick="closeSidebarMenus(); setViewScope({ level: 'branch', branchId: '${b.id}' }, { keepReturn: true })"`}
                class="sb-menu-item ${cur ? 'is-current' : ''} w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-left">
                ${typeof branchLogoHtml === 'function' ? branchLogoHtml(b.id, 'w-6 h-6') : ''}
                <span class="flex-1 truncate">${escapeText(branchShortName(b.id))}</span>
                ${n ? `<span class="sb-count sb-count-urgent sm-figure">${n > 99 ? '99+' : n}</span>` : ''}
                ${cur ? '<iconify-icon icon="mdi:check" class="text-[18px] sb-check"></iconify-icon>' : ''}
            </button>`;
        }).join('')}
    </div>` : '';
    return `<div class="px-3 pt-3 pb-1">
        <button id="sbScopeCard" data-branch-card="${bid}" type="button" ${canSwitch ? `data-sb-menu onclick="openSidebarMenu(this, 'sbSiblingMenu', 'down')" aria-haspopup="menu" aria-expanded="false"` : ''}
            aria-label="កំពុងគ្រប់គ្រង ${escapeText(branchName(bid))}${canSwitch ? ' · ចុចដើម្បីប្តូរទីតាំង' : ''}"
            class="sb-scope-card w-full p-2.5 rounded-xl text-left flex items-center gap-2.5 transition ${canSwitch ? 'cursor-pointer' : 'cursor-default'}">
            <span class="relative flex-shrink-0">
                ${logo}
            </span>
            <span class="min-w-0 flex-1">
                <span class="sb-card-name block text-[14.5px] font-semibold sb-strong leading-snug">${escapeText(branchShortName(bid))}</span>
                <span class="sb-card-sub block sb-sub text-[12px] leading-snug mt-0.5">${escapeText(bizShortName(bz))} · កំពុងគ្រប់គ្រង</span>
            </span>
            ${canSwitch ? '<iconify-icon icon="mdi:unfold-more-horizontal" class="text-lg sb-muted flex-shrink-0"></iconify-icon>' : ''}
        </button>
    </div>${menu}`;
}

/* របារចំហៀងសម្រាប់ម្ចាស់ក្រុមហ៊ុន & អ្នកគ្រប់គ្រងតំបន់៖
   1) កាតវិសាលភាពខាងលើ (បើកផ្ទាំងជ្រើសវិសាលភាព)
   2) ផ្នែកខាងលើ «ម្ចាស់ក្រុមហ៊ុន» ថេរជានិច្ច មិនប្តូរលំដាប់ (8 មុខ)
   3) ផ្នែកខាងក្រោមប្តូរតាមវិសាលភាព៖ ទាំងអស់/អាជីវកម្ម → «ចូលធ្វើការនៅទីតាំង» (ទីតាំងបើកថ្មីៗ) · សាខាមួយ → «ការងារនៅ [សាខា]» តាមប្រភេទសាខា */
function buildOwnerSidebarParts(roleRoot, activeId) {
    const me = SESSION.userId;
    const sc = viewScope(me);
    const mine = branchesOf(personById(me));
    const idn = sc.level === 'all' ? BIZ_IDENTITY.all : sc.level === 'business' ? bizIdentityOf(sc.businessId) : bizIdentityOf(sc.branchId);
    const alertsHere = scopeAttentionCount(scopeBranchIds(sc, me), me);
    const inBranch = sc.level === 'branch';
    const isOwner = isOwnerId(me);

    // កាតនេះ = ប្តូររបៀប៖ ទិដ្ឋភាពម្ចាស់ក្រុមហ៊ុន ↔ ចូលគ្រប់គ្រងទីតាំង (ការត្រងទិន្នន័យនៅប៊ូតុងលើទំព័រ)
    const allIdn = BIZ_IDENTITY.all;
    const allSc = { level: 'all' };
    let scopeCardHtml = inBranch ? ownerBranchCardHtml(sc.branchId, alertsHere) : `<div class="px-3 pt-3 pb-1">
        <button id="sbScopeCard" type="button" onclick="openScopePicker()" aria-label="ទិដ្ឋភាពម្ចាស់ក្រុមហ៊ុន · ចុចដើម្បីចូលគ្រប់គ្រងទីតាំង" aria-haspopup="dialog"
            class="sb-scope-card w-full p-2.5 rounded-xl text-left flex items-center gap-2.5 transition cursor-pointer">
            <span class="relative flex-shrink-0">
                <span class="w-9 h-9 rounded-lg ${allIdn.bg} ${allIdn.text} flex items-center justify-center">
                    <iconify-icon icon="${allIdn.icon}" class="text-xl"></iconify-icon>
                </span>
            </span>
            <span class="min-w-0 flex-1">
                <span class="sb-card-name block text-[14.5px] font-semibold sb-strong leading-snug">${escapeText(isOwner ? 'ទិដ្ឋភាពម្ចាស់ក្រុមហ៊ុន' : scopeChipLabel(allSc, me))}</span>
                <span class="sb-card-sub block sb-sub text-[12px] leading-snug mt-0.5">${escapeText(scopeMetaSubtitle(allSc, me))}</span>
            </span>
            <iconify-icon icon="mdi:unfold-more-horizontal" class="text-lg sb-muted flex-shrink-0"></iconify-icon>
        </button>
    </div>`;

    const topGroup = isOwner ? 'ម្ចាស់ក្រុមហ៊ុន' : 'អ្នកគ្រប់គ្រងតំបន់';
    // ធាតុថេរ 8៖ ទិដ្ឋភាពរួម · សំណើ · និងមជ្ឈមណ្ឌល 6 (ចុច = ផ្ទាំងដំបូងដែលបើកបាន · សកម្មពេលនៅទំព័រណាមួយក្នុងមជ្ឈមណ្ឌល)
    const hubs = ownerHubs().map(h => Object.assign({}, h, { tabs: visibleHubTabs(h, me) })).filter(h => h.tabs.length);
    const curHub = currentOwnerHub(me);
    const topItems = [
        { id: 'dashboard', label: inBranch ? 'ទិដ្ឋភាពទីតាំង' : 'ទិដ្ឋភាពរួម', icon: 'mdi:view-dashboard-outline', href: 'admin/dashboard/dashboard.html', always: true },
        { id: 'approvals', match: ['approvals', 'reviews'], label: 'សំណើ និងការពិនិត្យ', icon: 'mdi:shield-check-outline', href: 'manager/approvals/inbox.html', badgeFn: 'inboxBadgeCount', badgeUrgent: true, permAny: ['sale.approve', 'review.mark', 'stock.request.approve', 'bill.pay', 'discount.manage'] }
    ].filter(item => item.always || (item.permAny || []).some(pm => mine.some(bid => canFor(me, pm, { branchId: bid }))))
        .concat(inBranch ? [] : hubs.map(h => ({ id: h.id, hub: true, label: h.label, icon: h.icon, href: h.tabs[0].href })));

    const herePath = typeof pagePathKey === 'function' ? pagePathKey(location.pathname) : '';
    const isTopActive = item => {
        if (item.id === 'dashboard') return herePath.startsWith('admin/dashboard/');
        if (item.hub) return !!curHub && curHub.hub.id === item.id;
        return (item.match || [item.id]).includes(activeId);
    };

    const topHtml = `<div id="sbTopSection" data-sb-section="${inBranch ? 'branch-top' : 'owner-top'}">
        ${inBranch ? '' : `<p class="sb-group px-3 pt-1 pb-1">${topGroup}</p>`}
        ${topItems.map(item => {
            const on = isTopActive(item);
            const badge = item.badgeFn
                ? `<span data-badge-fn="${item.badgeFn}" class="sb-badge sb-count ${item.badgeUrgent ? 'sb-count-urgent' : ''} hidden">0</span>`
                : '';
            return `<a href="${roleRoot}/${item.href}" data-nav-id="${item.id}" ${on ? 'aria-current="page"' : ''} class="sb-nav-item sb-row relative">
                <span class="sb-icon w-5 flex items-center justify-center flex-shrink-0">${getIconHtml(item.icon)}</span>
                <span class="sb-label flex-1 truncate">${escapeText(item.label)}</span>
                ${badge}
            </a>`;
        }).join('')}
    </div>`;

    let bottomHtml = '';
    if (sc.level === 'branch') {
        const bid = sc.branchId;
        const btype = branchTypeOf(bid);
        // ការងារនៅសាខា៖ គ្រប់ឧបករណ៍ដែលអ្នកគ្រប់គ្រងសាខាប្រភេទនោះមាន (ដូចរបារចំហៀងអ្នកគ្រប់គ្រង) · ត្រងតាម featureOn + canFor
        const isWh = btype === 'warehouse';
        const groups = isWh ? [
            { id: 'wh', label: 'ឃ្លាំងកណ្តាល', items: [
                { id: 'wh-requests', label: 'សំណើពីសាខា', icon: 'mdi:clipboard-arrow-up-outline', href: 'manager/warehouse/requests.html', feat: 'warehouse', perm: 'stock.request.approve', badgeFn: 'whRequestBadge' },
                { id: 'wh-pick', label: 'រៀបចំ និងផ្ញើ', icon: 'mdi:package-up', href: 'manager/warehouse/requests.html?tab=pick', feat: 'warehouse', perm: 'stock.transfer' },
                { id: 'stock-in', label: 'ទទួលពីអ្នកផ្គត់ផ្គង់', icon: 'mdi:truck-check-outline', href: 'manager/stock/create-stock-in.html', perm: 'stock.receive' },
                { id: 'stock-transfer', label: 'ផ្ទេរស្តុក', icon: 'mdi:truck-delivery-outline', href: 'manager/stock-transfer/transfers.html', perm: 'stock.transfer' },
                { id: 'purchase', label: 'បញ្ជាទិញ', icon: 'mdi:cart-arrow-down', href: 'manager/purchase/purchase-orders.html', perm: 'po.create' },
                { id: 'stock-count', label: 'រាប់ស្តុក', icon: 'mdi:clipboard-check-outline', href: 'manager/stock-count/stock-count.html', perm: 'stock.count' },
                { id: 'stock-history', label: 'ប្រវត្តិស្តុក', icon: 'mdi:history', href: 'manager/stock-history/stock-history.html', perm: 'stock.view' },
                { id: 'stock', label: 'ស្តុកទំនិញ', icon: 'mdi:package-variant-closed', href: 'manager/stock/stock.html', perm: 'stock.view' }
            ] },
            { id: 'branch', label: 'ទីតាំង', items: [
                { id: 'branch-settings', label: 'ការកំណត់ឃ្លាំង', icon: 'mdi:cog-outline', href: 'manager/settings/settings.html' }
            ] }
        ] : [
            { id: 'today', label: 'ថ្ងៃនេះ', items: [
                { id: 'shifts', label: 'វេន និងបញ្ជរ', icon: 'mdi:cash-register', href: 'manager/shifts/shifts.html', feat: 'till', perm: 'shift.review', badgeFn: 'mgrAwaitingReviewCount' },
                { id: 'cash', label: 'ចលនាសាច់ប្រាក់', icon: 'mdi:safe', href: 'manager/cash/cash.html', feat: 'till', perm: 'cash.manage' },
                { id: 'exceptions', label: 'ករណីមិនប្រក្រតី', icon: 'mdi:alert-octagon-outline', href: 'manager/exceptions/exceptions.html', feat: 'till' }
            ] },
            { id: 'sale', label: 'លក់', items: [
                { id: 'tables', label: 'តុ', icon: 'mdi:table-chair', href: 'cashier/tables/tables.html', feat: 'tables', perm: 'table.serve' },
                { id: 'waste', label: 'ម្ហូប និងគ្រឿងផ្សំខូច', icon: 'mdi:delete-variant', href: 'manager/waste/waste.html', feat: 'recipe', perm: 'kitchen.waste' },
                { id: 'catalog-branch', label: 'ទំនិញ និងតម្លៃសាខា', icon: 'mdi:tag-outline', href: `ops/catalog/catalog.html?tab=branch&branch=${bid}`, perm: 'price.override' },
                { id: 'discounts', label: 'បញ្ចុះតម្លៃទំនិញ', icon: 'mdi:sale-outline', href: 'manager/discounts/discounts.html', badgeFn: 'mgrMarkdownBadge' }
            ] },
            // ដឹកជញ្ជូន (តែទីតាំងបើក delivery)៖ ចាត់អ្នកដឹក តាមដាន និងទទួលប្រាក់ COD
            { id: 'delivery', label: 'ដឹកជញ្ជូន', items: [
                { id: 'delivery', label: 'ចាត់អ្នកដឹក តាមដាន និងប្រាក់ COD', icon: 'mdi:map-marker-path', href: 'ops/delivery/delivery.html', feat: 'delivery', perm: 'delivery.assign', badgeFn: 'opsDeliveryBadge' },
                { id: 'delivery-new', label: 'ដឹកជូនភ្ញៀវ', icon: 'mdi:moped-outline', href: 'ops/delivery/new-delivery.html', feat: 'delivery', perm: 'delivery.create' }
            ] },
            { id: 'stock', label: 'ស្តុក', items: [
                { id: 'stock', label: 'ស្តុកទំនិញ', icon: 'mdi:package-variant-closed', href: 'manager/stock/stock.html', perm: 'stock.view', badgeFn: 'mgrLowStockCount' },
                { id: 'stock-in', label: 'ទទួលទំនិញ', icon: 'mdi:truck-check-outline', href: 'manager/stock/create-stock-in.html', perm: 'stock.receive' },
                { id: 'adjust', label: 'កែស្តុក / ខូចខាត', icon: 'mdi:pencil-box-outline', href: 'manager/stock/create-adjustment.html', perm: 'stock.adjust' },
                { id: 'stock-count', label: 'រាប់ស្តុក', icon: 'mdi:clipboard-check-outline', href: 'manager/stock-count/stock-count.html', feat: 'cycleCount', perm: 'stock.count' },
                { id: 'daily-close', label: 'បិទស្តុកប្រចាំថ្ងៃ', icon: 'mdi:weather-night', href: 'manager/daily-close/daily-close.html', feat: 'recipe', perm: 'stock.count' },
                { id: 'stock-transfer', label: 'ផ្ទេរស្តុក', icon: 'mdi:truck-delivery-outline', href: 'manager/stock-transfer/transfers.html', perm: 'stock.transfer', badgeFn: 'mgrIncomingTransferCount' },
                { id: 'stock-requests', label: 'សំណើស្តុកពីឃ្លាំង', icon: 'mdi:clipboard-arrow-down-outline', href: 'manager/stock-request/requests.html', feat: 'stockRequest', perm: 'stock.request' },
                { id: 'stock-history', label: 'ប្រវត្តិស្តុក', icon: 'mdi:history', href: 'manager/stock-history/stock-history.html', perm: 'stock.view' },
                { id: 'purchase', label: 'បញ្ជាទិញ', icon: 'mdi:cart-arrow-down', href: 'manager/purchase/purchase-orders.html', perm: 'po.create' }
            ] },
            { id: 'people', label: 'បុគ្គលិក', items: [
                { id: 'roster', label: 'កាលវិភាគវេន', icon: 'mdi:calendar-account-outline', href: 'manager/roster/roster.html', feat: 'till' }
            ] },
            { id: 'branch', label: 'សាខា', items: [
                { id: 'branch-settings', label: 'ការកំណត់សាខា', icon: 'mdi:cog-outline', href: 'manager/settings/settings.html' }
            ] }
        ];
        // មើលឃើញ៖ មុខងារបើកនៅសាខានេះ + សិទ្ធិនៅសាខានេះ + ទំព័របើកបាន (PAGE_PERMS)
        const toolOk = t => (!t.feat || featureOn(t.feat, bid)) && (!t.perm || canFor(me, t.perm, { branchId: bid })) && canOpenPathFor(me, t.href, bid);
        const shown = groups.map(g => Object.assign({}, g, { items: g.items.filter(toolOk) })).filter(g => g.items.length);
        const collapsed = sbCollapsedGroups(me);
        const hereFull = herePath + (location.search || '');
        const toolActive = t => {
            const [p, q] = t.href.split('?');
            if (p !== herePath) return false;
            if (!q) return !(t.id === 'wh-requests' && /tab=pick/.test(location.search)) && !(herePath === 'ops/catalog/catalog.html');
            return new URLSearchParams(q).get('tab') === new URLSearchParams(location.search).get('tab');
        };

        // «បើកកម្មវិធី»៖ ម្ចាស់ក្រុមហ៊ុនមិនប្រើផ្ទាំងគិតលុយ · តុ និងអេក្រង់ផ្ទះបាយ/បារ (ភោជនីយដ្ឋាន) · បើកជាម្ចាស់ក្រុមហ៊ុន (by_owner) មិនប្តូរតួនាទី
        const apps = [
            { id: 'app-tables', label: 'តុ', icon: 'mdi:table-chair', href: 'cashier/tables/tables.html', feat: 'tables', perm: 'table.serve' },
            { id: 'app-kitchen', label: btype === 'restaurant' ? 'ផ្ទះបាយ / បារ' : 'ផ្ទះបាយ', icon: 'mdi:chef-hat', href: 'ops/kitchen/kitchen.html', feat: 'kitchen', perm: 'kitchen.view' }
        ].filter(a => !isWh && (!a.feat || featureOn(a.feat, bid)) && (!a.perm || canFor(me, a.perm, { branchId: bid })));
        const appsHtml = apps.length ? `<div data-sb-apps class="px-3 pb-2 pt-1">
            <p class="sb-group pb-1.5">បើកកម្មវិធី</p>
            <div class="grid grid-cols-${Math.min(3, apps.length)} gap-1.5">${apps.map(a => `<a href="${roleRoot}/${a.href}" data-branch-app="${a.id}" title="${escapeText(a.label)} · ${escapeText(branchShortName(bid))} (ជាម្ចាស់ក្រុមហ៊ុន)"
                class="sb-app-tile rounded-xl px-1.5 py-2 flex flex-col items-center gap-1 text-center transition">
                <iconify-icon icon="${a.icon}" class="text-xl"></iconify-icon><span class="text-[12px] leading-tight">${escapeText(a.label)}</span></a>`).join('')}</div>
        </div>` : '';

        bottomHtml = `<div id="sbBottomSection" data-sb-section="branch-work" data-branch-type="${btype}" class="pt-3">
            ${appsHtml}
            ${shown.map(g => {
                const isClosed = collapsed.includes(g.id) && !g.items.some(toolActive);
                return `<div data-sb-group="${g.id}" class="${isClosed ? 'sb-collapsed' : ''}">
                    <button type="button" onclick="toggleSbGroup('${g.id}', this)" aria-expanded="${!isClosed}"
                        class="w-full px-3 pt-2 pb-1 flex items-center justify-between sb-group cursor-pointer">
                        <span>${escapeText(g.label)}</span>
                        <iconify-icon icon="mdi:chevron-down" class="sb-chev text-base transition-transform ${isClosed ? '-rotate-90' : ''}"></iconify-icon>
                    </button>
                    <div class="sb-group-items ${isClosed ? 'hidden' : ''}">
                    ${g.items.map(t => {
                        const on = toolActive(t);
                        const badge = t.badgeFn ? `<span data-badge-fn="${t.badgeFn}" class="sb-badge sb-count sb-count-warn hidden">0</span>` : '';
                        return `<a href="${roleRoot}/${t.href}" data-branch-tool="${t.id}" ${on ? 'aria-current="page"' : ''} class="sb-nav-item sb-row relative">
                            <span class="sb-icon w-5 flex items-center justify-center flex-shrink-0">${getIconHtml(t.icon)}</span>
                            <span class="sb-label flex-1 truncate">${escapeText(t.label)}</span>
                            ${badge}
                        </a>`;
                    }).join('')}
                    </div>
                </div>`;
            }).join('')}
        </div>`;
    } else {
        const rec = recentBranches(me);
        const pool = scopeBranchIds({ level: 'all' }, me);
        const list = rec.concat(pool.filter(id => !rec.includes(id))).slice(0, 3);
        // ទីតាំងប្រើថ្មីៗ 3 · ជួរ «ទីតាំងផ្សេងទៀត…» តែពេលមានច្រើនជាងនេះ
        const more = pool.length - list.length;
        bottomHtml = `<div id="sbBottomSection" data-sb-section="recent-branches" class="mt-3 pt-3 border-t" style="border-color:var(--sb-line)">
            <p class="sb-group px-3 pt-1 pb-1 flex items-center justify-between"><span>ចូលគ្រប់គ្រងទីតាំង</span><span class="sm-figure">${pool.length}</span></p>
            ${list.map(bid => {
                const bidn = bizIdentityOf(bid);
                const cnt = branchAttentionCount(bid, me);
                return `<button type="button" onclick="setViewScope({ level: 'branch', branchId: '${bid}' })" data-recent-branch="${bid}"
                    class="sb-nav-item sb-row relative w-full text-left cursor-pointer">
                    ${typeof branchLogoHtml === 'function' ? branchLogoHtml(bid, 'w-5 h-5') : `<span class="sb-icon w-5 flex items-center justify-center flex-shrink-0"><iconify-icon icon="${bidn.icon}" class="text-lg"></iconify-icon></span>`}
                    <span class="sb-label flex-1 truncate">${escapeText(branchShortName(bid))}</span>
                    <span data-branch-count="${bid}" class="sb-count sb-count-urgent sm-figure ${cnt ? '' : 'hidden'}">${cnt > 99 ? '99+' : cnt}</span>
                </button>`;
            }).join('')}
            ${more > 0 ? `<button type="button" onclick="openScopePicker()" data-pick-branch-btn
                class="sb-nav-item sb-row relative w-full text-left cursor-pointer">
                <span class="sb-icon w-5 flex items-center justify-center flex-shrink-0"><iconify-icon icon="mdi:dots-horizontal" class="text-lg"></iconify-icon></span>
                <span class="sb-label flex-1 truncate">ទីតាំងផ្សេងទៀត…</span>
                <span class="text-xs sm-figure" style="color:var(--sb-muted)">+${more}</span>
            </button>` : ''}
        </div>`;
    }

    return { scopeCardHtml, navHtml: topHtml + bottomHtml };
}

function renderPortalSidebarV2(host, cfg, roleRoot, activeId, sharedRoot, portalIdArg) {
    const portalId = portalIdArg || effectivePortalId();
    const ownerMode = isOwnerNavMode();

    let scopeCardHtml = '';
    let navHtml = '';
    if (ownerMode) {
        const built = buildOwnerSidebarParts(roleRoot, activeId);
        scopeCardHtml = built.scopeCardHtml;
        navHtml = built.navHtml;
    } else {
        let lastGroup = null;
        // multiBranch = បង្ហាញតែហាងដែលមានសាខាច្រើន (ឧ. ផ្ទេរស្តុក)
        const multi = typeof shopBranches === 'function' && shopBranches().length > 1;
        // ops = បង្ហាញតែពេលសាខាបើកមុខងារនោះ (ops-data.js opsNavOn)
        // បង្ហាញតែធាតុដែលមុខងារសាខាបើក ហើយអ្នកចូលមានសិទ្ធិបើកទំព័រ (can + PAGE_PERMS)
        navHtml = navForBranch(cfg.nav, portalId).filter(item => (!item.multiBranch || multi) && (!item.ops || (typeof opsNavOn === 'function' && opsNavOn(item.ops)))
            && (typeof canOpenPage !== 'function' || canOpenPage(item.href))).map(item => {
            let groupHtml = '';
            const group = item.group || (portalId === 'posPortal' ? 'វេនរបស់ខ្ញុំ' : lastGroup);
            if (group && group !== lastGroup) {
                groupHtml = `<p class="sb-group px-3 ${lastGroup ? 'pt-4' : 'pt-1'} pb-1">${group}</p>`;
                lastGroup = group;
            }
            const isActive = item.id === activeId;
            let badgeHtml = '';
            if (item.badge) badgeHtml += '<span id="navQueueBadge" class="sb-badge sb-count hidden">0</span>';
            if (item.alertBadge) badgeHtml += '<span id="navAlertBadge" class="sb-badge sb-count sb-count-warn hidden">0</span>';
            if (item.badgeFn) badgeHtml += `<span data-badge-fn="${item.badgeFn}" class="sb-badge sb-count ${item.badgeTone === 'red' ? 'sb-count-urgent' : item.badgeTone === 'amber' ? 'sb-count-warn' : ''} hidden">0</span>`;
            return `${groupHtml}
                <a href="${roleRoot}/${item.href}" ${isActive ? 'aria-current="page"' : ''} class="sb-nav-item sb-row relative">
                    <span class="sb-icon w-5 flex items-center justify-center flex-shrink-0">${getIconHtml(item.icon)}</span>
                    <span class="sb-label flex-1 truncate">${item.label}</span>
                    ${badgeHtml}
                </a>`;
        }).join('');
    }

    const avatar = cfg.userId && typeof avatarHtml === 'function'
        ? avatarHtml(cfg.userId, 'w-8 h-8')
        : `<div class="w-8 h-8 rounded-full sb-avatar border flex items-center justify-center font-semibold text-xs flex-shrink-0">${cfg.userInitials}</div>`;
    // ឈ្មោះតួនាទីពិតរបស់អ្នកប្រើ (ឧ. អ្នកគ្រប់គ្រងឃ្លាំងកណ្តាល) ពេលនៅទិដ្ឋភាពរបស់ខ្លួន · ប្តូរទិដ្ឋភាព = ឈ្មោះទិដ្ឋភាព
    const myRole = cfg.userId && typeof roleOfPerson === 'function' && typeof personById === 'function' ? roleOfPerson(personById(cfg.userId)) : null;
    const ownRoleName = myRole && ((ROLE_REGISTRY[myRole.base] || {}).portal === portalId || ownerMode) ? (typeof roleNameOf === 'function' ? roleNameOf(personById(cfg.userId)) : myRole.name) : '';
    const roleLabel = ownRoleName || {
        adminPortal: 'ម្ចាស់ក្រុមហ៊ុន',
        managerPortal: 'អ្នកគ្រប់គ្រងសាខា',
        posPortal: 'ប្រព័ន្ធគិតលុយ (POS)',
        salesPortal: 'ផ្ទាំងការលក់',
        purchaserPortal: 'ផ្ទាំងបញ្ជាទិញ',
        financePortal: 'ផ្ទាំងហិរញ្ញវត្ថុ',
        deliveryPortal: 'ផ្ទាំងដឹកជញ្ជូន',
        stockPortal: 'អ្នកថែស្តុក',
        kitchenPortal: 'អេក្រង់ផ្ទះបាយ'
    }[portalId] || cfg.title;
    const canSwitch = !ownerMode && (cfg.views || []).length > 1;
    // ចំណុចពណ៌ទិដ្ឋភាព៖ សម្គាល់ទិដ្ឋភាពនីមួយៗ (របារចំហៀងខ្លួនឯងនៅតែអព្យាក្រឹត)
    const viewOf = { adminPortal: 'admin', managerPortal: 'manager', posPortal: 'cashier', salesPortal: 'manager', purchaserPortal: 'manager', financePortal: 'admin', deliveryPortal: 'manager', stockPortal: 'manager', kitchenPortal: 'cashier' };
    const dot = id => `<span class="sb-view-dot view-${id}" aria-hidden="true"></span>`;
    const menuItem = (icon, label, attrs, tone) => `<button type="button" ${attrs}
        class="sb-menu-item w-full flex items-center gap-3 px-3 py-2 rounded-md text-left ${tone || ''}">
        <iconify-icon icon="${icon}" class="text-[18px] flex-shrink-0 opacity-80"></iconify-icon><span class="flex-1">${label}</span></button>`;

    host.outerHTML = `
        <aside id="portalSidebar" class="w-[272px] flex flex-col flex-shrink-0 select-none z-20">
            <div class="sb-brand h-[72px] px-6 flex items-center justify-between flex-shrink-0 border-b">
                <button type="button" data-sb-menu onclick="if(${canSwitch}){openSidebarMenu(this, 'sbRoleMenu', 'down');}" aria-haspopup="${canSwitch ? 'menu' : 'false'}" aria-expanded="false"
                    class="sb-switcher relative -mx-2 px-2 py-1.5 flex-1 min-w-0 flex items-center gap-3 rounded-lg text-left transition-colors ${canSwitch ? 'cursor-pointer' : 'cursor-default'}" aria-label="${canSwitch ? `ប្តូរទិដ្ឋភាព · ឥឡូវ ${roleLabel}` : roleLabel}">
                    <span class="sb-logo w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0">
                        <img src="${typeof shopLogoSrc !== 'function' ? `${sharedRoot}/assets/spg-logo-mark.png` : shopLogoSrc(MERCHANT, roleRoot)}" alt="" class="w-[34px] h-[34px] object-contain">
                    </span>
                    <span class="min-w-0 flex-1 sb-brand-text">
                        <span class="block text-[16px] font-semibold sb-strong leading-tight truncate">SPG System</span>
                        <span class="flex items-center gap-1.5 sb-sub sb-view truncate">${dot(viewOf[portalId] || 'cashier')}<span class="truncate">${roleLabel}</span></span>
                    </span>
                    ${canSwitch ? '<iconify-icon icon="mdi:unfold-more-horizontal" class="text-lg sb-muted flex-shrink-0"></iconify-icon>' : ''}
                </button>
            </div>
            ${canSwitch ? `<div id="sbRoleMenu" role="menu" class="sb-menu hidden z-[70] p-1.5 rounded-lg">
                <p class="px-3 pt-1.5 pb-1 sb-group">ប្តូរទិដ្ឋភាព</p>
                ${cfg.views.map(v => v.current
                    ? `<div class="sb-menu-item is-current flex items-center gap-3 px-3 py-2 rounded-md">
                        ${dot(v.id)}<span class="flex-1">${v.label}</span>
                        <iconify-icon icon="mdi:check" class="text-[18px] sb-check"></iconify-icon></div>`
                    : `<button type="button" role="menuitem" onclick="location.href='${roleRoot}/${v.href}'" class="sb-menu-item w-full flex items-center gap-3 px-3 py-2 rounded-md text-left">${dot(v.id)}<span class="flex-1">${v.label}</span><iconify-icon icon="mdi:arrow-right" class="text-[16px] opacity-60"></iconify-icon></button>`).join('')}
            </div>` : ''}

            ${scopeCardHtml}
            <div id="sbStatus" class="mx-3 mt-3 px-3 py-2.5 rounded-lg"></div>

            <nav aria-label="ម៉ឺនុយរុករក" class="flex-1 overflow-y-auto px-3 py-3 space-y-0.5 scrollbar-hide">
                ${navHtml}
            </nav>

            <div class="sb-foot p-2.5 border-t">
                <button type="button" data-sb-menu onclick="openSidebarMenu(this, 'sbUserMenu', 'up')" aria-haspopup="menu" aria-expanded="false"
                    class="sb-user sb-row relative w-full !h-auto text-left rounded-xl transition-colors cursor-pointer" aria-label="គណនី · ${cfg.userName}">
                    <div class="relative flex-shrink-0">
                        ${avatar}
                        <span class="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 sb-presence"></span>
                    </div>
                    <span class="min-w-0 flex-1 user-meta">
                        <span class="block text-[14.5px] font-medium sb-strong leading-tight truncate">${cfg.userName}</span>
                        <span class="block sb-sub text-[12px] leading-snug mt-0.5">${cfg.userRole}</span>
                    </span>
                    <iconify-icon icon="mdi:dots-horizontal" class="text-lg sb-muted flex-shrink-0"></iconify-icon>
                </button>
            </div>

            <div id="sbUserMenu" role="menu" class="sb-menu hidden z-[70] p-1.5 rounded-lg">
                <div class="flex items-center gap-3 px-3 py-2.5">
                    ${avatar}
                    <span class="min-w-0"><span class="block text-[14.5px] font-medium sb-strong truncate">${cfg.userName}</span><span class="block sb-sub text-[12px] mt-0.5">${cfg.userRole}</span></span>
                </div>
                <div class="sb-divider h-px my-1"></div>
                ${typeof SESSION !== 'undefined' && SESSION && (typeof myRole !== 'function' || (myRole() || {}).multiApp) ? menuItem('mdi:apps', 'ផ្ទាំងកម្មវិធី BMS', `onclick="location.href='${roleRoot}/apps/home/home.html'"`) : ''}
                ${!ownerMode ? (cfg.views || []).filter(v => !v.current).map(v => menuItem(v.icon, `ប្តូរទៅ${v.label}`, `onclick="location.href='${roleRoot}/${v.href}'"`)).join('') : ''}
                ${ownerMode ? menuItem('mdi:storefront-edit-outline', 'ចូលគ្រប់គ្រងទីតាំង…', `onclick="closeSidebarMenus(); openScopePicker()"`)
                    : (typeof SESSION !== 'undefined' && SESSION && typeof branchesOf === 'function' && branchesOf(personById(SESSION.userId)).length > 1
                        ? menuItem('mdi:source-branch', `ប្តូរទីតាំង · ${escapeText(MERCHANT.branch)}`, `onclick="location.href='${roleRoot}/index.html?branch=1'"`) : '')}
                ${menuItem('mdi:lifebuoy', 'ជំនួយ និងទំនាក់ទំនង', 'onclick="closeSidebarMenus(); showSupportInfo()"')}
                ${menuItem('mdi:theme-light-dark', 'ទម្រង់ភ្លឺ ឬងងឹត', 'onclick="toggleDarkMode(); closeSidebarMenus()"')}
                ${menuItem('mdi:shield-check-outline', 'គោលការណ៍សិទ្ធិ', "onclick=\"document.getElementById('sbPolicyBody').classList.toggle('hidden')\"")}
                <p id="sbPolicyBody" class="hidden mx-3 mb-1.5 mt-0.5 sb-sub leading-relaxed">${cfg.policyNote}</p>
                <div class="sb-divider h-px my-1"></div>
                ${menuItem('mdi:logout', 'ចាកចេញ', 'onclick="handleLogout()"', 'sb-danger')}
            </div>
        </aside>`;
}

/* ===== ក្បាលទំព័ររួម =====
   ទំព័រគ្រាន់តែដាក់ <div id="headerHost" data-title="..." data-subtitle="..."></div>
   រួចក្បាលទំព័របង្កើតចេញពីអនុគមន៍តែមួយ ដូច្នេះគ្រប់ទំព័រដូចគ្នា 100%។
   រចនា៖ ចំណងជើង និងចំណងជើងរងខាងឆ្វេង · ជូនដំណឹង និងប្រវត្តិរូបខាងស្តាំ។

   ទិន្នន័យជូនដំណឹងមកពីអនុគមន៍ portalNotifications() ក្នុង data.js របស់តួនាទី
   នីមួយៗ (ស្រេចចិត្ត)។ បើគ្មាន ប្រអប់នឹងបង្ហាញសារថាគ្មានដំណឹងថ្មី។ */

function portalNotificationList() {
    if (typeof portalNotifications === 'function') {
        try {
            return portalNotifications() || [];
        } catch (e) {
            return [];
        }
    }
    return [];
}

/* ទំព័រខ្លះកំណត់ចំណងជើង និងចំណងជើងរងតាមទិន្នន័យពេលដំណើរការ (ឧ. លេខវេន ឬលេខវិក្កយបត្រ) */
function setPortalSubtitle(text) {
    const el = document.getElementById('portalSubtitle');
    if (el) el.textContent = text;
}

function setPortalTitle(text) {
    const el = document.getElementById('portalTitle');
    if (el) el.textContent = text;
}

/* ប្តូរគោលដៅប៊ូតុងត្រឡប់ក្រោយពេលដំណើរការ (ទំព័រកែប្រែខ្លះត្រឡប់ទៅទំព័រលម្អិត) */
function setPortalBackHref(href) {
    const el = document.getElementById('portalBackBtn');
    if (el) el.href = href;
}

function isDarkMode() {
    try {
        return localStorage.getItem('bms_theme') === 'dark';
    } catch (e) {
        return false;
    }
}

function updateDarkModeUI(isDark) {
    const icons = document.querySelectorAll('#darkModeIcon, [data-dark-toggle-icon]');
    icons.forEach(icon => {
        icon.setAttribute('icon', isDark ? 'mdi:weather-sunny' : 'mdi:weather-night');
        icon.classList.remove('text-amber-400', 'text-slate-500'); // ពណ៌តាមប៊ូតុង (ប្រផេះ) ដូចរូបតំណាងផ្សេងទៀត · រក្សាទំហំដើម
    });
    if (isDark) {
        document.documentElement.classList.add('dark');
        if (document.body) document.body.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
        if (document.body) document.body.classList.remove('dark');
    }

    // Call page callbacks if defined
    if (typeof window.onThemeChanged === 'function') {
        try { window.onThemeChanged(isDark); } catch (e) { console.error(e); }
    }
    if (typeof window.renderAll === 'function') {
        try { window.renderAll(); } catch (e) { console.error(e); }
    }

    // Dispatch custom event for pages with specialized widgets
    window.dispatchEvent(new CustomEvent('bms-theme-change', { detail: { isDark } }));

    // Trigger chart resize / update if chart exists
    if (window.echarts) {
        const charts = document.querySelectorAll('[_echarts_instance_]');
        charts.forEach(el => {
            const chart = echarts.getInstanceByDom(el);
            if (chart) {
                chart.resize();
            }
        });
    }
}

function toggleDarkMode() {
    const nextDark = !isDarkMode();
    try {
        localStorage.setItem('bms_theme', nextDark ? 'dark' : 'light');
    } catch (e) {}
    updateDarkModeUI(nextDark);
    if (typeof showToast === 'function') {
        showToast(nextDark ? 'បានប្តូរទៅទម្រង់ងងឹត' : 'បានប្តូរទៅទម្រង់ភ្លឺ', 'info');
    }
}

function initDarkMode() {
    updateDarkModeUI(isDarkMode());
}

/* ===== ផ្ទាំងជូនដំណឹង =====
   ក្រុមតាមភាពបន្ទាន់៖ «ត្រូវធ្វើភ្លាម» (danger) → «ត្រូវយកចិត្តទុកដាក់» (warning) → «ព័ត៌មាន» (info · success)
   រូបតំណាងគ្មានប្រអប់ពណ៌ · ពណ៌តែលើរូបតំណាងនៃការងារបន្ទាន់ ឬត្រូវយកចិត្តទុកដាក់ប៉ុណ្ណោះ
   ធាតុ kind: 'status' (ឧ. វេនបើកបានប៉ុន្មានម៉ោង) មិនមែនជាដំណឹងទេ — បង្ហាញជាបន្ទាត់ស្ថានភាពខាងក្រោម មិនរាប់ក្នុងចំនួន
   ផ្ទាំងទាំងមូលគូរនៅទីនេះ ដូច្នេះក្បាលទំព័ររួម និងផ្ទាំងគិតលុយដូចគ្នា 100% */
const NOTE_GROUPS = [
    { id: 'danger', label: 'ត្រូវធ្វើភ្លាម', icon: 'text-rose-600' },
    { id: 'warning', label: 'ត្រូវយកចិត្តទុកដាក់', icon: 'text-amber-600' },
    { id: 'info', label: 'ព័ត៌មាន', icon: 'text-slate-400' }
];

function noteGroupOf(n) {
    return n.tone === 'danger' ? 'danger' : n.tone === 'warning' ? 'warning' : 'info';
}

/* បង្កើតបញ្ជីជូនដំណឹងឡើងវិញ — ហៅពេលបើកទំព័រ និងពេលឃ្លាំងទិន្នន័យផ្លាស់ប្តូរ (រួមទាំងពីផ្ទាំងរុករកផ្សេង) */
function refreshPortalNotifications() {
    const menu = document.getElementById('portalNotifMenu');
    if (!menu) return;
    const all = portalNotificationList();
    const status = all.filter(n => n.kind === 'status');
    const notes = all.filter(n => n.kind !== 'status');
    const urgent = notes.filter(n => n.tone === 'danger').length;

    const row = n => {
        const g = NOTE_GROUPS.find(x => x.id === noteGroupOf(n));
        const inner = `
            <iconify-icon icon="${n.icon || 'mdi:bell-outline'}" class="text-[18px] ${g.icon} flex-shrink-0 mt-0.5"></iconify-icon>
            <span class="min-w-0 flex-1">
                <span class="flex items-baseline gap-2">
                    <span class="notif-title text-slate-800 flex-1 min-w-0">${n.title}</span>
                    ${n.time ? `<span class="notif-time text-slate-500 sm-figure whitespace-nowrap flex-shrink-0">${n.time}</span>` : ''}
                </span>
                ${n.note ? `<span class="notif-note text-slate-500 block mt-0.5">${n.note}</span>` : ''}
            </span>
            ${n.href ? '<i class="fas fa-chevron-right text-[10px] text-slate-300 flex-shrink-0 self-center"></i>' : ''}`;
        const cls = 'flex items-start gap-3 px-4 py-2.5 transition-colors';
        return n.href ? `<a href="${n.href}" class="${cls} hover:bg-slate-50">${inner}</a>` : `<div class="${cls}">${inner}</div>`;
    };

    const groups = NOTE_GROUPS.map(g => {
        const items = notes.filter(n => noteGroupOf(n) === g.id);
        return items.length ? `<div class="py-1">
            <p class="notif-group text-slate-500 px-4 pt-2 pb-1">${g.label} · <span class="sm-figure">${items.length}</span></p>
            ${items.map(row).join('')}
        </div>` : '';
    }).join('');

    menu.innerHTML = `
        <div class="px-4 h-12 border-b border-slate-100 flex items-center justify-between gap-2">
            <span class="flex items-center gap-2">
                <span class="notif-head text-slate-800">ការជូនដំណឹង</span>
                ${notes.length ? `<span class="notif-count sm-figure ${urgent ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-600'}">${notes.length}</span>` : ''}
            </span>
            ${urgent ? `<span class="notif-time text-rose-600 font-semibold">${urgent} បន្ទាន់</span>` : ''}
        </div>
        <div class="max-h-[min(480px,70vh)] overflow-y-auto scrollbar-hide divide-y divide-slate-100">
            ${notes.length ? groups : `<div class="py-10 px-6 text-center">
                <iconify-icon icon="mdi:bell-check-outline" class="text-3xl text-slate-300"></iconify-icon>
                <p class="notif-title text-slate-700 mt-2">គ្មានដំណឹងថ្មីទេ</p>
                <p class="notif-note text-slate-500 mt-0.5">អ្វីៗដំណើរការធម្មតា</p>
            </div>`}
        </div>
        ${status.map(n => `<div class="px-4 py-2.5 border-t border-slate-100 bg-slate-50/70 flex items-center gap-2.5 rounded-b-xl">
            <iconify-icon icon="${n.icon || 'mdi:information-outline'}" class="text-[16px] text-slate-400 flex-shrink-0"></iconify-icon>
            <span class="notif-note text-slate-600 min-w-0 flex-1 truncate">${n.title}${n.note ? ` · ${n.note}` : ''}</span>
        </div>`).join('')}`;

    // ផ្លាកលេខលើកណ្តឹង៖ ចំនួនដំណឹង · ពណ៌ប្រផេះចាស់ ក្រហមពេលមានការងារបន្ទាន់ (ដូចផ្លាកលេខក្នុងរបារចំហៀង)
    const dot = document.getElementById('portalNotifDot');
    if (dot) {
        dot.textContent = notes.length > 9 ? '9+' : String(notes.length);
        dot.classList.toggle('hidden', !notes.length);
        dot.classList.toggle('is-urgent', !!urgent);
    }
}

function markPortalNotificationsRead() {
    if (typeof markNotificationsRead === 'function') markNotificationsRead();
}

/* ប៊ូតុងផ្ទាំងកម្មវិធី៖ ត្រឡប់ទៅជ្រើសកម្មវិធីផ្សេង (គិតលុយ ស្តុក ដឹកជញ្ជូន…) ពីគ្រប់ទំព័រ
   tone 'dark' សម្រាប់របារខ្មៅនៃផ្ទាំងគិតលុយ និងការបើកវេន */
/* «សំណើរង់ចាំ» គ្រប់ទំព័រ៖ ចំនួនក្រហម = សំណើដែលខ្ញុំសម្រេចបាន · ចុចទៅបញ្ជីតែមួយ (ម្ចាស់ក្រុមហ៊ុនគ្មានបញ្ជរ → ទំព័រពិនិត្យ) */
function pendingRequestsBtnHtml() {
    const me = typeof sessionUserId === 'function' ? sessionUserId() : '';
    if (!me || typeof inboxBadgeCount !== 'function') return '';
    const canInbox = typeof canOpenPathFor === 'function' && canOpenPathFor(me, '/manager/approvals/inbox.html');
    if (!canInbox) return '';
    const n = inboxBadgeCount();
    const root = (document.body && document.body.dataset.roleRoot) || '../..';
    const href = `${root}/manager/approvals/inbox.html`;
    return `<a id="hdPendingBtn" href="${href}" aria-label="សំណើ និងការពិនិត្យ ${n}" title="សំណើ និងការពិនិត្យ"
        class="relative w-10 h-10 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition">
        <iconify-icon icon="mdi:clipboard-clock-outline" class="text-xl"></iconify-icon>
        <span id="hdPendingCount" data-badge-fn="inboxBadgeCount" class="${n ? '' : 'hidden'} absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[11px] font-bold leading-[18px] text-center sm-figure">${n > 99 ? '99+' : n}</span>
    </a>`;
}
/* ប៊ូតុង «⋮» លើទូរស័ព្ទ៖ សំណើ (មានចំនួន) · ផ្ទាំងកម្មវិធី · ទម្រង់ភ្លឺ/ងងឹត — ចំណុចក្រហមពេលមានសំណើរង់ចាំ */
function headerMoreMenuHtml() {
    const me = typeof sessionUserId === 'function' ? sessionUserId() : '';
    const root = (document.body && document.body.dataset.roleRoot) || '../..';
    const inbox = me && typeof inboxBadgeCount === 'function' && typeof canOpenPathFor === 'function' && canOpenPathFor(me, '/manager/approvals/inbox.html');
    const n = inbox ? inboxBadgeCount() : 0;
    const apps = typeof SESSION !== 'undefined' && SESSION && !(typeof myRole === 'function' && !(myRole() || {}).multiApp);
    const item = (icon, label, attrs, extra = '') => `<a ${attrs} class="flex items-center gap-3 h-11 px-3 rounded-lg hover:bg-slate-100 text-slate-700 sm-td cursor-pointer">
            <iconify-icon icon="${icon}" class="text-xl text-slate-500"></iconify-icon><span class="flex-1">${label}</span>${extra}</a>`;
    return `<div class="relative hd-phone-only">
        <button type="button" onclick="toggleRowActionMenu(event, 'hdMoreMenu')" aria-label="ម៉ឺនុយបន្ថែម" aria-haspopup="menu" title="បន្ថែម"
            class="relative w-10 h-10 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition cursor-pointer">
            <iconify-icon icon="mdi:dots-vertical" class="text-[22px]"></iconify-icon>
            <span data-badge-fn="inboxBadgeCount" class="${n ? '' : 'hidden'} absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-rose-600 ring-2 ring-white overflow-hidden" style="font-size:0;color:transparent">${n}</span>
        </button>
        <div id="hdMoreMenu" role="menu" class="hidden bg-white rounded-xl shadow-2xl border border-slate-200 p-1.5 text-left min-w-[230px] z-50">
            ${inbox ? item('mdi:clipboard-clock-outline', 'សំណើ និងការពិនិត្យ', `href="${root}/manager/approvals/inbox.html" role="menuitem"`,
                `<span data-badge-fn="inboxBadgeCount" class="${n ? '' : 'hidden'} min-w-[20px] h-5 px-1.5 rounded-full bg-rose-600 text-white text-[11px] font-bold inline-flex items-center justify-center sm-figure">${n > 99 ? '99+' : n}</span>`) : ''}
            ${apps ? item('mdi:apps', 'ផ្ទាំងកម្មវិធី', `href="${getRoleRoot()}/apps/home/home.html" role="menuitem"`) : ''}
            ${item('mdi:theme-light-dark', 'ទម្រង់ភ្លឺ ឬងងឹត', 'role="menuitem" onclick="toggleDarkMode()"')}
        </div>
    </div>`;
}

function appsButtonHtml(tone) {
    if (typeof SESSION === 'undefined' || !SESSION) return '';
    if (typeof myRole === 'function' && !(myRole() || {}).multiApp) return '';
    const cls = tone === 'dark'
        ? 'pos-tap px-3 rounded-lg text-slate-300 hover:text-white hover:bg-white/10'
        : 'h-10 px-3 rounded-xl text-slate-600 hover:text-slate-800 hover:bg-slate-100';
    return `<a href="${getRoleRoot()}/apps/home/home.html" id="appsHomeBtn" aria-label="ផ្ទាំងកម្មវិធី BMS" title="ផ្ទាំងកម្មវិធី BMS"
        class="${cls} inline-flex items-center justify-center gap-2 transition flex-shrink-0">
        <iconify-icon icon="mdi:apps" class="text-[22px]"></iconify-icon><span class="sm-badge hidden lg:!inline">កម្មវិធី</span></a>`;
}

/* របារវិសាលភាពក្រោមក្បាលទំព័រ (ម្ចាស់ក្រុមហ៊ុន & អ្នកគ្រប់គ្រងតំបន់) — ឧបករណ៍តែមួយ មិនស្ទួន៖
   • គ្រប់គ្រងទីតាំងមួយ → របារពណ៌ប្រភេទអាជីវកម្ម «កំពុងគ្រប់គ្រង [ទីតាំង]» + ប៊ូតុងតែមួយ «← ត្រឡប់ទៅក្រុមហ៊ុន»
   • ទិដ្ឋភាពម្ចាស់ក្រុមហ៊ុន → គ្មាន (ប៊ូតុងតម្រងលើក្បាលទំព័របង្ហាញតម្រងរួចហើយ) */
function ownerContextBarsHtml() {
    if (!isOwnerNavMode()) return '';
    const me = SESSION.userId;
    const sc = viewScope(me);

    if (sc.level === 'branch') {
        const bid = sc.branchId;
        const idn = bizIdentityOf(bid);
        const ret = typeof returnScopeGet === 'function' ? returnScopeGet() : null;
        const retLabel = ret && ret.level === 'business' ? `ត្រឡប់ទៅ${bizShortName(businessById(ret.businessId))}ទាំងអស់` : 'ត្រឡប់ទៅក្រុមហ៊ុន';
        return `<div id="workingInStrip" class="${idn.strip} text-white px-3 md:px-6 py-1.5 flex items-center justify-between gap-3 flex-shrink-0 no-print">
            <span class="inline-flex items-center gap-2 text-[13.5px] font-semibold min-w-0">
                <iconify-icon icon="${idn.icon}" class="text-base flex-shrink-0"></iconify-icon>
                <span class="truncate">កំពុងគ្រប់គ្រង ${escapeText(branchShortName(bid))}</span>
            </span>
            <button type="button" id="workingInReturnBtn" onclick="${ret ? 'returnToOverviewScope()' : "setViewScope({ level: 'all' }, { href: 'admin/dashboard/dashboard.html' })"}"
                class="min-h-[32px] px-3 rounded-lg bg-white/95 hover:bg-white text-slate-800 text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 shadow-sm cursor-pointer">
                <i class="fas fa-arrow-left text-[11px]"></i>${escapeText(retLabel)}
            </button>
        </div>`;
    }

    return '';
}

/* របារខាងក្រោមសម្រាប់ទូរស័ព្ទ (< 768px · ម្ចាស់ក្រុមហ៊ុន & អ្នកគ្រប់គ្រងតំបន់) · ទំហំប៉ះ ≥ 44px */
function initOwnerMobileTabBar() {
    if (!isOwnerNavMode() || document.getElementById('ownerMobileTabBar')) return;
    const root = getRoleRoot();
    const activeId = (document.body && document.body.dataset.active) || '';
    const here = typeof pagePathKey === 'function' ? pagePathKey(location.pathname) : '';
    const n = typeof inboxBadgeCount === 'function' ? inboxBadgeCount() : 0;
    // គ្រប់គ្រងទីតាំងមួយ៖ ផ្ទាំងទី 3 = ស្តុកទីតាំងនោះ (មិនមែនរបាយការណ៍ក្រុមហ៊ុន) — របៀបទាំងពីរមិនលាយគ្នា
    const inBranch = viewScope().level === 'branch';
    const reportHref = inBranch ? 'manager/stock/stock.html' : (can('cost.view') ? 'admin/reports/profit-report.html' : 'manager/reports/sales-report.html');
    const isDash = here.startsWith('admin/dashboard/') || activeId === 'dashboard';
    const isApr = activeId === 'approvals' || activeId === 'reviews';
    const isRep = inBranch ? here.startsWith('manager/stock/') : (here.includes('/reports/') || activeId === 'reports');

    const bar = document.createElement('nav');
    bar.id = 'ownerMobileTabBar';
    bar.setAttribute('aria-label', 'ម៉ឺនុយរហ័សទូរស័ព្ទ');
    bar.className = 'md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 grid grid-cols-4 px-1 pt-1 pb-1.5 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] no-print';
    const tabCls = on => `min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition relative ${on ? 'text-blue-700 font-semibold' : 'text-slate-500 hover:text-slate-800'}`;
    bar.innerHTML = `
        <a href="${root}/admin/dashboard/dashboard.html" class="${tabCls(isDash)}" ${isDash ? 'aria-current="page"' : ''}>
            <iconify-icon icon="mdi:view-dashboard-outline" class="text-[22px]"></iconify-icon>
            <span class="text-[11.5px] leading-tight">${inBranch ? 'ទីតាំង' : 'ទិដ្ឋភាពរួម'}</span>
        </a>
        <a href="${root}/manager/approvals/inbox.html" class="${tabCls(isApr)}" ${isApr ? 'aria-current="page"' : ''}>
            <span class="relative inline-flex">
                <iconify-icon icon="mdi:shield-check-outline" class="text-[22px]"></iconify-icon>
                <span data-badge-fn="inboxBadgeCount" class="${n ? '' : 'hidden'} absolute -top-1.5 -right-3 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10.5px] font-bold inline-flex items-center justify-center sm-figure">${n > 99 ? '99+' : n}</span>
            </span>
            <span class="text-[11.5px] leading-tight">សំណើ</span>
        </a>
        <a href="${root}/${reportHref}" class="${tabCls(isRep)}" ${isRep ? 'aria-current="page"' : ''}>
            <iconify-icon icon="${inBranch ? 'mdi:package-variant-closed' : 'mdi:chart-box-outline'}" class="text-[22px]"></iconify-icon>
            <span class="text-[11.5px] leading-tight">${inBranch ? 'ស្តុក' : 'របាយការណ៍'}</span>
        </a>
        <button type="button" onclick="openPortalDrawer()" class="${tabCls(false)}">
            <iconify-icon icon="mdi:dots-horizontal" class="text-[22px]"></iconify-icon>
            <span class="text-[11.5px] leading-tight">ច្រើនទៀត</span>
        </button>`;
    document.body.appendChild(bar);
    document.body.classList.add('has-owner-mobile-tabs');
    const main = document.querySelector('main');
    if (main) main.classList.add('max-md:pb-20');
}

/* ទំព័រសម្រាប់តែសាខាមួយ (POS · រាប់ស្តុក · បិទស្តុក · តុ · ផ្ទះបាយ · កែស្តុក · ផ្ទេរ)៖
   ពេលបើកពីវិសាលភាព «ទាំងអស់» ឬ «អាជីវកម្ម» → បង្ហាញផ្ទាំងជ្រើសសាខាសិន (តែសាខាដែលបើកមុខងារនោះ) · មិនដែលធ្វើលើសាខាដែលមិនបានជ្រើស */
function enforceBranchOnlyGate() {
    if (!isOwnerNavMode()) return;
    const sc = viewScope();
    if (sc.level === 'branch') return;
    const here = typeof pagePathKey === 'function' ? pagePathKey(location.pathname) : '';
    if (!here || typeof isBranchOnlyPage !== 'function' || !isBranchOnlyPage(here)) return;
    window.__branchGateActive = true;

    const me = SESSION.userId;
    const mine = branchesOf(personById(me));
    const f = typeof pageFeature === 'function' ? pageFeature(here) : '';
    const eligible = shopBranches().filter(b => mine.includes(b.id) && (!f || featureOn(f, b.id)) && canOpenPathFor(me, here, b.id));
    const root = getRoleRoot();
    const title = (document.getElementById('portalTitle') && document.getElementById('portalTitle').textContent) || document.title || 'ជ្រើសសាខា';

    let gate = document.getElementById('branchOnlyGateModal');
    if (!gate) {
        gate = document.createElement('div');
        gate.id = 'branchOnlyGateModal';
        document.body.appendChild(gate);
    }
    gate.className = 'fixed inset-0 z-[9995] bg-slate-950/70 backdrop-blur-[3px] flex items-center justify-center p-4';
    gate.innerHTML = `
        <div role="dialog" aria-modal="true" aria-labelledby="branchGateTitle" class="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-5 sm:p-6">
            <div class="flex items-start gap-3">
                <span class="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center flex-shrink-0"><iconify-icon icon="mdi:source-branch" class="text-2xl"></iconify-icon></span>
                <div class="min-w-0 flex-1">
                    <h3 id="branchGateTitle" class="sm-card-title text-slate-900">ជ្រើសសាខាមុនចាប់ផ្តើម</h3>
                    <p class="sm-td-sub text-slate-500 mt-0.5">«${escapeText(title)}» ធ្វើការលើសាខាមួយជាក់លាក់ · បង្ហាញតែសាខាដែលបើកមុខងារនេះ</p>
                </div>
            </div>
            <div class="mt-4 space-y-2 max-h-[55vh] overflow-y-auto">
                ${eligible.length ? eligible.map(b => {
                    const idn = bizIdentityOf(b.id);
                    return `<button type="button" data-gate-branch="${b.id}" onclick="openWorkItemInBranch('${b.id}', '${here}${location.search.replace(/'/g, "\\'")}')"
                        class="w-full min-h-[52px] px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-400 hover:bg-slate-50 flex items-center gap-3 text-left transition cursor-pointer">
                        <span class="w-9 h-9 rounded-lg ${idn.bg} ${idn.text} flex items-center justify-center flex-shrink-0"><iconify-icon icon="${idn.icon}" class="text-xl"></iconify-icon></span>
                        <span class="min-w-0 flex-1">
                            <span class="block sm-td font-semibold text-slate-900 truncate">${escapeText(b.name)}</span>
                            <span class="block sm-td-sub text-slate-500 truncate">${escapeText(bizShortName(businessOf(b.id)))}</span>
                        </span>
                        <iconify-icon icon="mdi:arrow-right" class="text-lg text-slate-400"></iconify-icon>
                    </button>`;
                }).join('') : `<p class="py-6 text-center sm-td-sub text-slate-500">គ្មានសាខាណាបើកមុខងារនេះទេ</p>`}
            </div>
            <div class="mt-4 pt-3 border-t border-slate-100 flex justify-end">
                <a href="${root}/admin/dashboard/dashboard.html" class="h-11 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 sm-badge font-semibold inline-flex items-center gap-2">
                    <iconify-icon icon="mdi:arrow-left" class="text-base"></iconify-icon> ត្រឡប់ទៅទិដ្ឋភាពរួម
                </a>
            </div>
        </div>`;
}

function renderPortalHeader() {
    const host = document.getElementById('headerHost');
    if (!host) return;

    const portalId = effectivePortalId();
    const cfg = PORTAL_CONFIGS[portalId] || PORTAL_CONFIGS.smPortal;
    const title = host.dataset.title || '';
    const subtitle = host.dataset.subtitle || '';
    // ?back=… (ផ្លូវទាក់ទងប៉ុណ្ណោះ) ឱ្យទំព័រមើលលម្អិតត្រឡប់ទៅទំព័រដែលបើកវា · ឧ. ពីទំព័របុគ្គលិកទៅវេនមួយ
    const backParam = new URLSearchParams(location.search).get('back') || '';
    const safeBack = /^(\.\.\/|[\w-])[\w./?=&%-]*$/.test(backParam) && !backParam.includes('//') ? backParam : '';
    const backHref = host.dataset.back ? (safeBack || host.dataset.back) : '';

    const notes = portalNotificationList();

    const backBtn = backHref
        ? `<a id="portalBackBtn" href="${backHref}" aria-label="ត្រឡប់ក្រោយ"
              class="w-10 h-10 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 flex items-center justify-center transition border border-slate-200/70 flex-shrink-0">
               <i class="fas fa-arrow-left text-sm"></i>
           </a>`
        : '';

    host.outerHTML = `
        <header class="bg-white px-3 sm:px-6 h-[64px] sm:h-[72px] flex justify-between items-center gap-2 shadow-sm z-10 flex-shrink-0 w-full transition-colors duration-200">
            <div class="flex items-center gap-3 sm:gap-4 min-w-0">
                ${backBtn}
                <div class="min-w-0">
                    <h2 id="portalTitle" class="text-[17px] sm:text-xl font-semibold text-gray-800 leading-tight truncate">${title}</h2>
                    <p id="portalSubtitle" class="text-xs text-gray-400 mt-0.5 truncate">${subtitle}</p>
                </div>
            </div>

            <div class="flex items-center gap-0.5 sm:gap-1.5 flex-shrink-0">
                ${branchSwitcherHtml()}
                <!-- ទូរស័ព្ទ (< 640px)៖ សំណើ + កម្មវិធី ចូលក្នុងប៊ូតុង «⋮» ទុកកន្លែងឲ្យចំណងជើង -->
                <span class="hd-wide-only">${pendingRequestsBtnHtml()}${appsButtonHtml()}</span>
                ${headerMoreMenuHtml()}
                <!-- Language: flag dropdown (shared/scripts/i18n.js) -->
                <div data-lang-menu></div>
                <!-- Dark Mode Toggle Button · ទូរស័ព្ទ/ថេប្លេត (មានប៊ូតុងម៉ឺនុយ)៖ លាក់ (មានក្នុងម៉ឺនុយគណនី និង «⋮») ទុកកន្លែងឲ្យចំណងជើងទំព័រ -->
                <button onclick="toggleDarkMode()" type="button" aria-label="ប្តូររវាងទម្រង់ភ្លឺ និងទម្រង់ងងឹត" id="darkModeToggleBtn"
                    class="max-lg:!hidden w-10 h-10 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition cursor-pointer">
                    <iconify-icon id="darkModeIcon" icon="mdi:weather-night" class="text-xl"></iconify-icon>
                </button>

                <!-- Notification Menu -->
                <div class="relative">
                    <button onclick="toggleRowActionMenu(event, 'portalNotifMenu')" type="button" aria-label="ការជូនដំណឹង"
                        class="relative w-10 h-10 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition cursor-pointer">
                        <iconify-icon icon="mdi:bell-outline" class="text-xl"></iconify-icon>
                        <span id="portalNotifDot" class="hidden sm-figure" aria-hidden="true"></span>
                    </button>
                    <div id="portalNotifMenu" role="dialog" aria-label="ការជូនដំណឹង" class="hidden bg-white rounded-xl shadow-2xl border border-slate-200 text-left z-50 overflow-hidden"></div>
                </div>
            </div>
        </header>
        ${ownerContextBarsHtml()}`;

    refreshPortalNotifications();
    initDarkMode();
}

function renderPortalSidebar() {
    // ច្រកខាងក្រៅ (អតិថិជន/អ្នកផ្គត់ផ្គង់) មាន <aside> ផ្ទាល់ខ្លួន ដូច្នេះមិនជំនួសទេ
    const host = document.getElementById('sidebarHost');
    if (!host) return;

    const portalId = effectivePortalId();
    const cfg = PORTAL_CONFIGS[portalId] || PORTAL_CONFIGS.smPortal;
    const roleRoot = getRoleRoot();
    const activeId = document.body.dataset.active || '';
    const sharedRoot = `${roleRoot}/shared`;

    if (cfg.sidebarV2) {
        let resolvedActive = activeId;
        if (portalId === 'financePortal' && activeId === 'reports' && location.pathname.includes('/manager/reports/')) resolvedActive = 'sales-report';
        if (portalId === 'purchaserPortal' && location.pathname.includes('/manager/suppliers/')) resolvedActive = 'suppliers';
        renderPortalSidebarV2(host, sessionPortalConfig(cfg, portalId), roleRoot, resolvedActive, sharedRoot, portalId);
        refreshSidebarStatus();
        setInterval(refreshSidebarStatus, 60000);
        return;
    }

    const navHtml = cfg.nav.map(item => {
        const isActive = item.id === activeId;
        let badgeHtml = '';
        if (item.badge) {
            badgeHtml += '<span id="navQueueBadge" class="sm-badge bg-rose-500 text-white px-2 py-0.5 rounded-full flex-shrink-0">0</span>';
        }
        if (item.alertBadge) {
            badgeHtml += '<span id="navAlertBadge" class="sm-badge bg-amber-400 text-amber-950 px-2 py-0.5 rounded-full flex-shrink-0">0</span>';
        }
        if (badgeHtml) badgeHtml = `<span class="flex items-center gap-1 flex-shrink-0">${badgeHtml}</span>`;
        return `
            <a href="${roleRoot}/${item.href}" class="${isActive ? NAV_ACTIVE_CLASS : NAV_IDLE_CLASS}">
                <span class="flex items-center min-w-0">
                    <span class="w-6 flex items-center justify-center text-blue-300 flex-shrink-0">
                        ${getIconHtml(item.icon)}
                    </span>
                    <span class="ml-3 sm-nav-label truncate">${item.label}</span>
                </span>
                ${badgeHtml}
            </a>`;
    }).join('');

    host.outerHTML = `
        <aside class="w-64 bg-[#393939] text-white flex flex-col flex-shrink-0 select-none z-20 border-r border-slate-700">
            <div class="h-[72px] px-6 flex items-center gap-3 border-b border-white/10 flex-shrink-0">
                <div class="w-8 h-8 flex items-center justify-center flex-shrink-0">
                    <img src="${sharedRoot}/assets/spg-logo-mark.png" alt="" class="w-full h-full object-contain">
                </div>
                <div class="min-w-0">
                    <h1 class="text-lg font-semibold whitespace-nowrap text-white">SPG System</h1>
                    <span class="sm-nav-note font-medium text-blue-300 uppercase tracking-wider block">${cfg.title}</span>
                </div>
            </div>

            <div class="px-5 py-3 border-b border-white/5 bg-black/15">
                <div class="flex items-center justify-between">
                    <span class="sm-nav-note text-blue-200">តួនាទី:</span>
                    <span class="sm-badge inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30">
                        ${getIconHtml(cfg.roleIcon, 'text-[13px]')} ${cfg.roleName}
                    </span>
                </div>
            </div>

            <nav class="flex-1 overflow-y-auto px-4 py-4 space-y-1.5 scrollbar-hide">
                ${navHtml}
                <div class="p-3 rounded-xl bg-white/5 border border-white/10 sm-nav-note text-blue-200 mt-6 flex items-start gap-2">
                    <iconify-icon icon="mdi:information-outline" class="text-blue-300 text-base mt-0.5 flex-shrink-0"></iconify-icon>
                    <span>${cfg.policyNote}</span>
                </div>
            </nav>

            <div class="p-3.5 border-t border-white/10 bg-black/20">
                <button onclick="handleLogout()" type="button"
                    class="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white/10 hover:bg-rose-600 text-blue-100 hover:text-white text-sm font-semibold transition border border-white/10 shadow-sm cursor-pointer group">
                    <iconify-icon icon="mdi:logout" class="text-lg text-rose-300 group-hover:text-white group-hover:translate-x-0.5 transition-transform"></iconify-icon>
                    <span>ចាកចេញ</span>
                </button>
            </div>
        </aside>`;
}

/* ជំនួយសម្រាប់ក្រុមហ៊ុនដែលប្រើប្រព័ន្ធ៖ របៀបទាក់ទងក្រុម Rv-Tech Consultant & Solution (មិនមែនព័ត៌មានបច្ចេកទេស) */
function showSupportInfo() {
    showCustomConfirm({
        title: 'ជំនួយ និងទំនាក់ទំនង',
        message: `សេវាថែទាំប្រព័ន្ធ (ប្រចាំខែ ឬប្រចាំឆ្នាំ)៖ ក្រុម Rv-Tech Consultant &amp; Solution ជួសជុលបញ្ហា ធ្វើបច្ចុប្បន្នភាព និងជួយបុគ្គលិករៀនប្រើ<br><br>
            <span class="block">ទូរស័ព្ទ៖ <b class="sm-figure">010 888 777</b></span>
            <span class="block">តេឡេក្រាម៖ <b>@rvtech_support</b></span>
            <span class="block">ម៉ោង៖ ថ្ងៃច័ន្ទ ដល់ថ្ងៃសៅរ៍ <span class="sm-figure">08:00–20:00</span></span>
            <span class="block mt-2">ពេលទាក់ទង សូមប្រាប់ឈ្មោះក្រុមហ៊ុន សាខា និងរៀបរាប់បញ្ហា។</span>`,
        confirmText: 'យល់ព្រម',
        hideCancel: true
    });
}

function handleLogout() {
    showCustomConfirm({
        title: 'ចាកចេញពីប្រព័ន្ធ',
        message: 'តើលោកអ្នកពិតជាចង់ចាកចេញពីប្រព័ន្ធមែនទេ?',
        confirmText: 'ចាកចេញ',
        cancelText: 'បោះបង់',
        danger: true,
        onConfirm: () => {
            if (typeof posLogout === 'function') posLogout();
            showToast('កំពុងចាកចេញពីប្រព័ន្ធ...', 'info');
            const roleRoot = getRoleRoot();
            setTimeout(() => {
                window.location.href = `${roleRoot}/index.html`;
            }, 400);
        }
    });
}

/* ===== 1. របារចំហៀងចល័តសម្រាប់អេក្រង់តូច (< 1024px) ===== */
function initPortalMobileDrawer() {
    const aside = document.querySelector('aside');
    const header = document.querySelector('header');
    if (!aside || !header) return;

    let backdrop = document.getElementById('bmsMobileBackdrop');
    if (!backdrop) {
        backdrop = document.createElement('div');
        backdrop.id = 'bmsMobileBackdrop';
        backdrop.onclick = closePortalDrawer;
        document.body.appendChild(backdrop);
    }

    // ទំព័ររងដែលមានប៊ូតុងត្រឡប់ក្រោយស្រាប់ មិនបញ្ចូលប៊ូតុងម៉ឺនុយទេ ដើម្បីកុំឱ្យក្បាលទំព័ររញ៉េរញ៉ៃ
    const hasBackButton = header.querySelector('a i.fa-arrow-left');
    if (!hasBackButton && !document.getElementById('bmsMobileMenuBtn')) {
        const btn = document.createElement('button');
        btn.id = 'bmsMobileMenuBtn';
        btn.type = 'button';
        btn.title = 'បើកម៉ឺនុយ';
        btn.className = 'lg:hidden w-10 h-10 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 flex items-center justify-center transition border border-slate-200/70 flex-shrink-0 mr-1 sm:mr-3';
        btn.innerHTML = '<i class="fas fa-bars text-sm"></i>';
        btn.onclick = openPortalDrawer;
        header.insertBefore(btn, header.firstElementChild);
    }

    if (!document.getElementById('bmsSidebarCloseBtn')) {
        const brand = aside.firstElementChild;
        if (brand) {
            const close = document.createElement('button');
            close.id = 'bmsSidebarCloseBtn';
            close.type = 'button';
            close.title = 'បិទម៉ឺនុយ';
            close.className = 'lg:hidden w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition flex-shrink-0 ml-auto';
            close.innerHTML = '<i class="fas fa-xmark text-sm"></i>';
            close.onclick = closePortalDrawer;
            brand.appendChild(close);
        }
    }
}

function openPortalDrawer() {
    const aside = document.querySelector('aside');
    const backdrop = document.getElementById('bmsMobileBackdrop');
    if (aside) aside.classList.add('mobile-open');
    if (backdrop) backdrop.classList.add('active');
}

function closePortalDrawer() {
    const aside = document.querySelector('aside');
    const backdrop = document.getElementById('bmsMobileBackdrop');
    if (aside) aside.classList.remove('mobile-open');
    if (backdrop) backdrop.classList.remove('active');
}

/* ===== 2. តម្រងកាលបរិច្ឆេទរួម (ស្តង់ដារលេខ 3) =====
   ទម្រង់ HTML ត្រូវបានបង្កើតចេញពីអនុគមន៍តែមួយ ដូច្នេះគ្រប់ទំព័រទាំងអស់ដូចគ្នាបេះបិទ 100% ដោយស្វ័យប្រវត្តិ */

const MONTH_NAMES_KH = {
    1: 'មករា', 2: 'កុម្ភៈ', 3: 'មីនា', 4: 'មេសា',
    5: 'ឧសភា', 6: 'មិថុនា', 7: 'កក្កដា', 8: 'សីហា',
    9: 'កញ្ញា', 10: 'តុលា', 11: 'វិច្ឆិកា', 12: 'ធ្នូ'
};

const DATE_PRESETS = [
    'ថ្ងៃនេះ', 'ម្សិលមិញ', 'សប្តាហ៍នេះ', 'សប្តាហ៍មុន', 'ខែនេះ',
    'ខែមុន', 'ឆ្នាំនេះ', '7 ថ្ងៃចុងក្រោយ', '14 ថ្ងៃចុងក្រោយ', '30 ថ្ងៃចុងក្រោយ'
];

let rangeStartDate = null;
let rangeEndDate = null;
let selectingRangeStart = false;
/* ច្រកដែលបានផ្លាស់ទៅប្រើឃ្លាំងរួច (មាន store.js) ប្រើ BMS_TODAY ពិត និងជួរ «ខែនេះ» ដល់ថ្ងៃនេះ (ឯកសារ 18 ផ្នែក C)
   ច្រកដែលមិនទាន់ផ្លាស់ទៅ នៅរក្សាអាកប្បកិរិយាដើម (BMS_TODAY ក្នុង data.js របស់ខ្លួន ឬថ្ងៃពិត) រហូតដល់ត្រូវផ្លាស់ */
const PORTAL_USES_STORE = typeof BMS_STORE !== 'undefined';

function portalToday() {
    return typeof BMS_TODAY !== 'undefined' ? new Date(BMS_TODAY) : new Date(new Date().setHours(0, 0, 0, 0));
}

// ទិន្នន័យគំរូក្នុងឃ្លាំងរួចត្រូវបង្កើតធៀបនឹងថ្ងៃនេះ ដូច្នេះ 30 ថ្ងៃចុងក្រោយ តែងតែមានទិន្នន័យ ទោះថ្ងៃដើមខែក៏ដោយ
const DEFAULT_PRESET = PORTAL_USES_STORE ? '30 ថ្ងៃចុងក្រោយ' : 'ខែនេះ';
let currentPresetName = DEFAULT_PRESET;
let calCurrentMonth = portalToday().getMonth() + 1;
let calCurrentYear = portalToday().getFullYear();

function renderDateRangePicker(hostId) {
    const host = document.getElementById(hostId);
    if (!host) return;

    const presetButtons = DATE_PRESETS.map(name => {
        const isDefault = name === DEFAULT_PRESET;
        const cls = isDefault
            ? 'preset-btn w-full text-left px-3 py-1.5 rounded-lg bg-[#047857] text-white font-medium shadow-sm transition-colors'
            : 'preset-btn w-full text-left px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors text-slate-600';
        return `<button class="${cls}" onclick="selectPreset('${name}')">${name}</button>`;
    }).join('');

    host.classList.add('relative');
    host.innerHTML = `
        <span class="text-xs text-slate-400 hidden sm:!inline mr-1.5">កាលបរិច្ឆេទ:</span>
        <button onclick="toggleDatePicker(event)" class="h-9 px-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs rounded-xl inline-flex items-center gap-2 shadow-sm transition-all focus:outline-none cursor-pointer">
            <i class="fas fa-calendar-days text-primary text-xs"></i>
            <span id="selectedDateLabel" class="font-medium text-slate-800"></span>
            <i class="fas fa-chevron-down text-[10px] text-slate-400 transition-transform duration-200 ml-0.5" id="datePickerChevron"></i>
        </button>
        <div id="datePickerPopover" onclick="event.stopPropagation()" class="hidden absolute right-0 top-full mt-1.5 w-[480px] max-w-[92vw] bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 select-none">
            <div class="grid grid-cols-[140px_1fr]">
                <div class="p-3 border-r border-slate-100 space-y-0.5 text-xs">${presetButtons}</div>
                <div class="p-3.5">
                    <div class="flex items-center justify-between mb-2">
                        <button onclick="changeCalendarMonth(-1)" class="w-6 h-6 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500 transition">
                            <i class="fas fa-chevron-left text-[10px]"></i>
                        </button>
                        <span id="calMonthYearLabel" class="text-xs font-semibold text-slate-800"></span>
                        <button onclick="changeCalendarMonth(1)" class="w-6 h-6 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500 transition">
                            <i class="fas fa-chevron-right text-[10px]"></i>
                        </button>
                    </div>
                    <div class="grid grid-cols-7 gap-y-1 text-center text-[10px] text-slate-400 font-semibold mb-1">
                        <span>ច</span><span>អ</span><span>ព</span><span>ព្រ</span><span>សុ</span><span>ស</span><span>អា</span>
                    </div>
                    <div id="calendarDaysGrid" class="grid grid-cols-7 gap-y-1 text-center text-xs"></div>
                </div>
            </div>
            <div class="flex items-center justify-between gap-2 p-3 border-t border-slate-100 bg-slate-50 rounded-b-2xl">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-medium text-slate-700">
                    <span id="rangeTagLabel"></span>
                    <button onclick="clearRangeTag()" class="text-slate-400 hover:text-rose-500 transition"><i class="fas fa-xmark text-[10px]"></i></button>
                </span>
                <div class="flex items-center gap-2">
                    <button onclick="toggleDatePicker(event)" class="px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-200 text-[11px] font-medium transition">បោះបង់</button>
                    <button onclick="applyDateRange()" class="px-3.5 py-1.5 rounded-lg bg-[#047857] hover:bg-[#065f46] text-white text-[11px] font-semibold shadow-sm transition">ជ្រើសរើស</button>
                </div>
            </div>
        </div>`;

    selectPreset(DEFAULT_PRESET);
}

function toggleDatePicker(e) {
    if (e && e.stopPropagation) e.stopPropagation();
    const popover = document.getElementById('datePickerPopover');
    const chevron = document.getElementById('datePickerChevron');
    if (!popover) return;
    if (popover.classList.contains('hidden')) {
        popover.classList.remove('hidden');
        if (chevron) chevron.classList.add('rotate-180');
        renderCalendarGrid();
    } else {
        popover.classList.add('hidden');
        if (chevron) chevron.classList.remove('rotate-180');
    }
}

function changeCalendarMonth(delta) {
    calCurrentMonth += delta;
    if (calCurrentMonth > 12) { calCurrentMonth = 1; calCurrentYear += 1; }
    else if (calCurrentMonth < 1) { calCurrentMonth = 12; calCurrentYear -= 1; }
    renderCalendarGrid();
}

function updateRangeLabels(btnText, tagText) {
    const btnEl = document.getElementById('selectedDateLabel');
    const tagEl = document.getElementById('rangeTagLabel');
    if (btnEl) btnEl.textContent = btnText;
    if (tagEl) tagEl.textContent = tagText;
}

function highlightPresetButton(name) {
    document.querySelectorAll('.preset-btn').forEach(btn => {
        if (name && btn.textContent.trim() === name) {
            btn.className = 'preset-btn w-full text-left px-3 py-1.5 rounded-lg bg-[#047857] text-white font-medium shadow-sm transition-colors';
        } else {
            btn.className = 'preset-btn w-full text-left px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors text-slate-600';
        }
    });
}

function handleDateClick(year, month, day) {
    const clickedDate = new Date(year, month - 1, day);
    clickedDate.setHours(0, 0, 0, 0);

    if (!selectingRangeStart || (rangeStartDate && rangeEndDate)) {
        rangeStartDate = clickedDate;
        rangeEndDate = null;
        selectingRangeStart = true;
        currentPresetName = null;
        const tagEl = document.getElementById('rangeTagLabel');
        if (tagEl) tagEl.textContent = `${day} ${MONTH_NAMES_KH[month]} (សូមជ្រើសថ្ងៃបញ្ចប់)`;
    } else {
        if (clickedDate < rangeStartDate) {
            rangeEndDate = rangeStartDate;
            rangeStartDate = clickedDate;
        } else {
            rangeEndDate = clickedDate;
        }
        selectingRangeStart = false;

        const sD = rangeStartDate.getDate();
        const sM = MONTH_NAMES_KH[rangeStartDate.getMonth() + 1];
        const eD = rangeEndDate.getDate();
        const eM = MONTH_NAMES_KH[rangeEndDate.getMonth() + 1];
        const rangeText = `${sD} ${sM} - ${eD} ${eM}`;
        updateRangeLabels(rangeText, rangeText);
    }

    highlightPresetButton(null);
    renderCalendarGrid();
}

function renderCalendarGrid() {
    const grid = document.getElementById('calendarDaysGrid');
    const monthLabel = document.getElementById('calMonthYearLabel');
    if (!grid) return;

    monthLabel.textContent = `${MONTH_NAMES_KH[calCurrentMonth]} ${calCurrentYear}`;
    grid.innerHTML = '';

    const daysInMonth = new Date(calCurrentYear, calCurrentMonth, 0).getDate();
    const firstDayIndex = new Date(calCurrentYear, calCurrentMonth - 1, 1).getDay();
    const leadingBlanks = firstDayIndex === 0 ? 6 : firstDayIndex - 1;

    for (let i = 0; i < leadingBlanks; i++) {
        grid.appendChild(document.createElement('span'));
    }

    let effectiveStart = rangeStartDate ? new Date(rangeStartDate) : null;
    let effectiveEnd = rangeEndDate ? new Date(rangeEndDate) : null;
    if (effectiveStart) effectiveStart.setHours(0, 0, 0, 0);
    if (effectiveEnd) effectiveEnd.setHours(0, 0, 0, 0);

    for (let d = 1; d <= daysInMonth; d++) {
        const currentD = new Date(calCurrentYear, calCurrentMonth - 1, d);
        currentD.setHours(0, 0, 0, 0);

        const isStart = effectiveStart && currentD.getTime() === effectiveStart.getTime();
        const isEnd = effectiveEnd && currentD.getTime() === effectiveEnd.getTime();
        const isInRange = effectiveStart && effectiveEnd && currentD > effectiveStart && currentD < effectiveEnd;

        const cell = document.createElement('div');
        cell.className = 'flex items-center justify-center cursor-pointer h-7';
        cell.onclick = () => handleDateClick(calCurrentYear, calCurrentMonth, d);

        if (isStart && isEnd) {
            cell.innerHTML = `<span class="w-7 h-7 rounded-full bg-[#047857] text-white flex items-center justify-center font-bold text-xs shadow">${d}</span>`;
        } else if (isStart && effectiveEnd) {
            cell.className += ' bg-slate-100 rounded-l-full';
            cell.innerHTML = `<span class="w-7 h-7 rounded-full bg-[#047857] text-white flex items-center justify-center font-bold text-xs shadow">${d}</span>`;
        } else if (isStart && !effectiveEnd) {
            cell.innerHTML = `<span class="w-7 h-7 rounded-full bg-[#047857] text-white flex items-center justify-center font-bold text-xs ring-2 ring-primary/30 shadow">${d}</span>`;
        } else if (isEnd) {
            cell.className += ' bg-slate-100 rounded-r-full';
            cell.innerHTML = `<span class="w-7 h-7 rounded-full bg-[#047857] text-white flex items-center justify-center font-bold text-xs shadow">${d}</span>`;
        } else if (isInRange) {
            cell.className += ' bg-slate-100 text-slate-800 font-medium text-xs';
            cell.innerHTML = `<span>${d}</span>`;
        } else {
            cell.className += ' rounded-lg hover:bg-slate-100 text-slate-700 transition text-xs';
            cell.innerHTML = `<span>${d}</span>`;
        }

        grid.appendChild(cell);
    }
}

/* ជួរកាលបរិច្ឆេទទាំងអស់គណនាពី BMS_TODAY (ឯកសារ 18 ផ្នែក C) មិនមានកាលបរិច្ឆេទចាក់សោរទេ
   ទិន្នន័យគំរូក៏ត្រូវបង្កើតធៀបនឹងថ្ងៃដដែល ដូច្នេះតម្រង «7 ថ្ងៃចុងក្រោយ» តែងតែមានកំណត់ត្រា។ */
function presetRange(name) {
    const t = portalToday();
    const at = (y, m, d) => new Date(y, m, d);
    const shift = days => at(t.getFullYear(), t.getMonth(), t.getDate() + days);
    const dow = (t.getDay() + 6) % 7; // ច័ន្ទ = 0
    switch (name) {
        case 'ថ្ងៃនេះ': return [t, t];
        case 'ម្សិលមិញ': return [shift(-1), shift(-1)];
        case 'សប្តាហ៍នេះ': return [shift(-dow), t];
        case 'សប្តាហ៍មុន': return [shift(-dow - 7), shift(-dow - 1)];
        case 'ខែនេះ': return [at(t.getFullYear(), t.getMonth(), 1), PORTAL_USES_STORE ? t : at(t.getFullYear(), t.getMonth() + 1, 0)];
        case 'ខែមុន': return [at(t.getFullYear(), t.getMonth() - 1, 1), at(t.getFullYear(), t.getMonth(), 0)];
        case 'ឆ្នាំនេះ': return [at(t.getFullYear(), 0, 1), PORTAL_USES_STORE ? t : at(t.getFullYear(), 11, 31)];
        case '7 ថ្ងៃចុងក្រោយ': return [shift(-6), t];
        case '14 ថ្ងៃចុងក្រោយ': return [shift(-13), t];
        case '30 ថ្ងៃចុងក្រោយ': return [shift(-29), t];
        default: return null;
    }
}

function rangeLabel(name, start, end) {
    if (name === 'ឆ្នាំនេះ') return `ឆ្នាំ ${start.getFullYear()}`;
    const part = d => `${d.getDate()} ${MONTH_NAMES_KH[d.getMonth() + 1]}`;
    return start.getTime() === end.getTime() ? part(start) : `${part(start)} - ${part(end)}`;
}

function selectPreset(name) {
    currentPresetName = name;
    selectingRangeStart = false;

    const range = presetRange(name);
    if (range) {
        rangeStartDate = range[0];
        rangeEndDate = range[1];
        calCurrentMonth = range[0].getMonth() + 1;
        calCurrentYear = range[0].getFullYear();
        const text = rangeLabel(name, range[0], range[1]);
        updateRangeLabels(text, text);
    }

    highlightPresetButton(name);
    renderCalendarGrid();
}

function clearRangeTag() {
    currentPresetName = 'ទាំងអស់';
    rangeStartDate = null;
    rangeEndDate = null;
    selectingRangeStart = false;
    updateRangeLabels('ទាំងអស់', 'ទាំងអស់');
    highlightPresetButton(null);
    renderCalendarGrid();
}

function applyDateRange() {
    if (selectingRangeStart && rangeStartDate && !rangeEndDate) {
        rangeEndDate = new Date(rangeStartDate);
        selectingRangeStart = false;
        const text = `${rangeStartDate.getDate()} ${MONTH_NAMES_KH[rangeStartDate.getMonth() + 1]}`;
        updateRangeLabels(text, text);
    }
    toggleDatePicker();
    const label = document.getElementById('selectedDateLabel');
    showToast('បានអនុវត្តតម្រងកាលបរិច្ឆេទ៖ ' + (label ? label.textContent : ''), 'info');
    notifyRangeChanged();
}

/* រូបថតជួរកាលបរិច្ឆេទ សម្រាប់ចងចាំតម្រងបញ្ជី (saveListState) · ឈ្មោះជម្រើសរហ័សត្រូវបានគណនាឡើងវិញតាមថ្ងៃនេះ */
function dateRangeSnapshot() {
    return {
        preset: currentPresetName,
        start: rangeStartDate ? rangeStartDate.toISOString() : null,
        end: rangeEndDate ? rangeEndDate.toISOString() : null
    };
}

/* ខ្សែអក្សរតំណាងជួរកាលបរិច្ឆេទ សម្រាប់ sig របស់ pagerSlice — ឈ្មោះជម្រើសរហ័សមិនប្រែប្រួលពេលផ្ទុកទំព័រឡើងវិញ */
function dateRangeKey() {
    if (currentPresetName && presetRange(currentPresetName)) return currentPresetName;
    return `${rangeStartDate ? isoDate(rangeStartDate) : ''}~${rangeEndDate ? isoDate(rangeEndDate) : ''}`;
}

function restoreDateRange(snap) {
    if (!snap) return;
    if (snap.preset && presetRange(snap.preset)) { selectPreset(snap.preset); return; }
    if (!snap.start) { clearRangeTag(); return; }
    currentPresetName = null;
    rangeStartDate = new Date(snap.start);
    rangeEndDate = new Date(snap.end || snap.start);
    const text = rangeLabel(null, rangeStartDate, rangeEndDate);
    updateRangeLabels(text, text);
    highlightPresetButton(null);
    renderCalendarGrid();
}

function getSelectedRange() {
    return { start: rangeStartDate, end: rangeEndDate };
}

function notifyRangeChanged() {
    if (typeof window.onDateRangeApplied === 'function') {
        window.onDateRangeApplied(getSelectedRange());
    }
}

/* ===== 3. ម៉ឺនុយសកម្មភាពជួរតារាង (ស្តង់ដារលេខ 9) ===== */
function toggleRowActionMenu(event, menuId) {
    if (event && event.stopPropagation) event.stopPropagation();
    const btn = event ? event.currentTarget : null;
    const menu = document.getElementById(menuId);
    if (!menu) return;

    if (menu.dataset.floatingActive === 'true') {
        if (typeof closeFloatingDropdown === 'function') closeFloatingDropdown(menu);
    } else {
        if (typeof openFloatingDropdown === 'function') openFloatingDropdown(btn, menu);
    }
}

function updatePortalBadges() {
    // ផ្លាកលេខបង្ហាញតែពេលមានចំនួនពិតប្រាកដ — លេខ 0 ជារំខាន
    const paint = (id, value) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.textContent = value;
        el.classList.toggle('hidden', !value);
    };
    if (typeof totalPending === 'function') paint('navQueueBadge', totalPending());
    if (typeof totalAlerts === 'function') paint('navAlertBadge', totalAlerts());
    const put = (el, value) => {
        el.textContent = value > 99 ? '99+' : String(value);
        el.classList.toggle('hidden', !value);
    };
    document.querySelectorAll('[data-badge-fn]').forEach(el => {
        const fn = window[el.dataset.badgeFn];
        put(el, typeof fn === 'function' ? fn() : 0);
    });
    // កាតវិសាលភាព និងសាខាថ្មីៗ៖ ចំនួនដូចគ្នានឹងប្រអប់សំណើ (inboxBadgeCount) · គណនាឡើងវិញក្រោយទំព័របង្កើតទិន្នន័យគំរូ
    const me = typeof SESSION !== 'undefined' && SESSION ? SESSION.userId : null;
    if (me && typeof scopeAttentionCount === 'function') {
        // ចំនួនលើកាតវិសាលភាពត្រូវបានដកចេញ (ស្ទួននឹង «សំណើ» ខាងក្រោម)
        document.querySelectorAll('[data-branch-count]').forEach(el => put(el, branchAttentionCount(el.dataset.branchCount, me)));
    }
}
/* ទំព័រហៅបន្ទាប់ពីបង្កើតទិន្នន័យគំរូ ឬសម្រេចលើសំណើ */
function refreshSidebarBadges() { updatePortalBadges(); }

/* ពេលឃ្លាំងទិន្នន័យផ្លាស់ប្តូរ (ក្នុងផ្ទាំងនេះ ឬផ្ទាំងរុករកផ្សេង) ធ្វើបច្ចុប្បន្នភាពផ្លាកលេខ ជូនដំណឹង
   និងទំព័រ (ទំព័រកំណត់ window.onStoreChanged ដើម្បីគូរបញ្ជីឡើងវិញ) */
window.addEventListener('bms-store-changed', e => {
    updatePortalBadges();
    refreshSidebarStatus();
    refreshPortalNotifications();
    if (typeof window.onStoreChanged === 'function') window.onStoreChanged(e.detail || {});
});

document.addEventListener('DOMContentLoaded', () => {
    const ico = document.querySelector('link[rel*="icon"]');
    if (ico && ico.getAttribute('href') && !ico.getAttribute('href').includes('v=spg')) {
        ico.setAttribute('href', ico.getAttribute('href').split('?')[0] + '?v=spg');
    }
    initDarkMode();
    renderPortalSidebar();
    // ក្បាលទំព័រត្រូវបង្កើតមុនថតចល័ត ព្រោះថតចល័តបញ្ចូលប៊ូតុងម៉ឺនុយទៅក្នុងក្បាលទំព័រ
    renderPortalHeader();
    // ផ្ទាំងគិតលុយ និងការបើកវេនមានរបារខ្មៅផ្ទាល់ខ្លួន · ដាក់ប៊ូតុងកម្មវិធីទីនោះ
    const appsHost = document.getElementById('appsBtnHost');
    if (appsHost) appsHost.outerHTML = appsButtonHtml('dark');
    initPortalMobileDrawer();
    initOwnerMobileTabBar();
    injectOwnerHubBar();
    enforceBranchOnlyGate();
    updatePortalBadges();

    document.addEventListener('click', (e) => {
        const popover = document.getElementById('datePickerPopover');
        if (popover && !popover.classList.contains('hidden') && !popover.contains(e.target)) {
            const trigger = e.target.closest('button');
            const isTrigger = trigger && trigger.querySelector('#selectedDateLabel');
            if (!isTrigger) {
                popover.classList.add('hidden');
                const chevron = document.getElementById('datePickerChevron');
                if (chevron) chevron.classList.remove('rotate-180');
            }
        }
    });
});

/* ============================================================================
   ធាតុជ្រើសរើសផ្ទាល់ខ្លួន (BMS Select) — ជំនួស <select> ដើមរបស់កម្មវិធីរុករក
   ----------------------------------------------------------------------------
   ច្បាប់ GEMINI.md §4 ហាមប្រើ <select> ដើម។ សមាសភាគនេះផ្តល់ជម្រើសតែមួយ
   ដែលប្រើក្នុងគ្រប់ទំព័រទាំងអស់ ដើម្បីកុំឲ្យនីមួយៗសរសេរកូដផ្ទាល់ខ្លួនម្តងទៀត។

   របៀបប្រើក្នុង HTML:
     <div id="statusFilter" data-bms-select
          data-placeholder="ទាំងអស់"
          data-onchange="refreshList()"
          data-options='[{"value":"all","label":"ទាំងអស់"}]'></div>

   បន្ទាប់ពីចាប់ផ្តើម ធាតុនេះមានលក្ខណសម្បត្តិ .value ដូច <select> ដើម
   ដូច្នេះកូដចាស់ដែលសរសេរ el.value ឬ el.value = 'x' នៅតែដំណើរការដដែល។

   សម្រាប់ជម្រើសដែលបង្កើតដោយ JavaScript សូមប្រើ៖
     bmsSetSelectOptions('adjSku', [{ value, label }], 'ជ្រើសរើស...')
   ========================================================================== */

const BMS_SELECT_STATE = {};

function bmsSelectOptions(hostId) {
    return (BMS_SELECT_STATE[hostId] || {}).options || [];
}

/** អត្ថបទដែលត្រូវបង្ហាញលើប៊ូតុង តាមតម្លៃបច្ចុប្បន្ន */
function bmsSelectLabel(hostId) {
    const st = BMS_SELECT_STATE[hostId];
    if (!st) return '';
    const hit = st.options.find(o => String(o.value) === String(st.value));
    return hit ? hit.label : (st.placeholder || '');
}

function bmsRenderSelect(hostId) {
    const host = document.getElementById(hostId);
    const st = BMS_SELECT_STATE[hostId];
    if (!host || !st) return;

    const chosen = st.options.find(o => String(o.value) === String(st.value));
    const label = chosen ? chosen.label : (st.placeholder || 'ជ្រើសរើស...');
    const muted = chosen ? 'text-slate-700' : 'text-slate-400';
    const menuId = `${hostId}__menu`;

    host.innerHTML = `
        <button type="button" ${st.disabled ? 'disabled' : `onclick="toggleRowActionMenu(event, '${menuId}')"`}
            class="w-full h-full flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 hover:bg-slate-100 focus:border-blue-500 outline-none transition text-left ${st.disabled ? 'opacity-60 cursor-not-allowed' : ''}">
            <span class="text-xs font-medium ${muted} truncate">${label}</span>
            <i class="fas fa-chevron-down text-[10px] text-slate-400 flex-shrink-0 transition-transform"></i>
        </button>
        <div id="${menuId}" class="hidden bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 text-left">
            ${st.title ? `<div class="px-3 py-2 mb-1 rounded-xl bg-slate-50 border border-slate-100">
                <p class="text-[11px] text-slate-400 font-medium">${st.title}</p>
            </div>` : ''}
            ${st.options.length
                ? st.options.map((o, i) => `
                    <button type="button" onclick="bmsPickSelect('${hostId}', ${i})"
                        class="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-slate-700 hover:bg-slate-50 transition text-left text-xs">
                        <span class="truncate">${o.label}</span>
                        ${String(o.value) === String(st.value) ? '<i class="fas fa-check text-[11px] text-emerald-600 flex-shrink-0"></i>' : ''}
                    </button>`).join('')
                : '<p class="px-3 py-4 text-center text-[11px] text-slate-400">គ្មានជម្រើស</p>'}
        </div>`;
}

function bmsPickSelect(hostId, index) {
    const st = BMS_SELECT_STATE[hostId];
    if (!st) return;
    const opt = st.options[index];
    if (!opt) return;

    st.value = opt.value;
    if (typeof closeAllFloatingDropdowns === 'function') closeAllFloatingDropdowns();
    bmsRenderSelect(hostId);

    const host = document.getElementById(hostId);
    if (host) host.dispatchEvent(new Event('change', { bubbles: true }));
    if (st.onChange) st.onChange();
}

/** កំណត់ជម្រើសថ្មី (សម្រាប់បញ្ជីដែលបង្កើតដោយ JavaScript) */
function bmsSetSelectOptions(hostId, options, placeholder) {
    const st = BMS_SELECT_STATE[hostId];
    if (!st) return;
    // រក្សាទុកវាលបន្ថែមទាំងអស់ (ឧ. ឯកតា, តម្លៃ) ដើម្បីឲ្យទំព័រអានបានវិញ
    st.options = (options || []).map(o =>
        (typeof o === 'string') ? { value: o, label: o } : Object.assign({}, o));
    if (placeholder !== undefined) st.placeholder = placeholder;
    // បើតម្លៃចាស់លែងមានក្នុងបញ្ជីថ្មី ត្រូវសម្អាតចោល
    if (!st.options.some(o => String(o.value) === String(st.value))) st.value = '';
    bmsRenderSelect(hostId);
}

/**
 * ជម្រើសពេញលេញដែលបានជ្រើសរើស — ជំនួស select.options[select.selectedIndex]
 * ត្រឡប់វត្ថុដើមទាំងមូល ដូច្នេះវាលបន្ថែមដូចជា unit ឬ price នៅតែអានបាន
 */
function bmsSelectedOption(hostId) {
    const st = BMS_SELECT_STATE[hostId];
    if (!st) return null;
    return st.options.find(o => String(o.value) === String(st.value)) || null;
}

function bmsGetSelect(hostId) {
    return (BMS_SELECT_STATE[hostId] || {}).value || '';
}

function bmsSetSelect(hostId, value) {
    const st = BMS_SELECT_STATE[hostId];
    if (!st) return;
    st.value = value;
    bmsRenderSelect(hostId);
}

/** ចាប់ផ្តើមធាតុជ្រើសរើសទាំងអស់ក្នុងទំព័រ */
function initBmsSelects(root) {
    (root || document).querySelectorAll('[data-bms-select]').forEach(host => {
        if (host.dataset.bmsReady === 'true') return;
        const id = host.id;
        if (!id) return;

        let options = [];
        try {
            options = JSON.parse(host.dataset.options || '[]');
        } catch (e) {
            console.warn(`[bmsSelect] ជម្រើសមិនត្រឹមត្រូវសម្រាប់ #${id}`, e);
        }
        options = options.map(o => (typeof o === 'string') ? { value: o, label: o } : o);

        const onchange = host.dataset.onchange || '';
        BMS_SELECT_STATE[id] = {
            options,
            value: host.dataset.value !== undefined ? host.dataset.value : (options[0] ? options[0].value : ''),
            placeholder: host.dataset.placeholder || '',
            title: host.dataset.title || '',
            onChange: onchange ? () => { try { (new Function(onchange))(); } catch (e) { console.error(e); } } : null
        };

        // ធ្វើឲ្យ .value ដំណើរការដូច <select> ដើម ដើម្បីកុំឲ្យកូដចាស់ខូច
        Object.defineProperty(host, 'value', {
            configurable: true,
            get() { return bmsGetSelect(id); },
            set(v) { bmsSetSelect(id, v); }
        });
        // .disabled ដូច <select> ដើម (ទំព័រអានតែប៉ុណ្ណោះ)
        Object.defineProperty(host, 'disabled', {
            configurable: true,
            get() { return !!BMS_SELECT_STATE[id].disabled; },
            set(v) { BMS_SELECT_STATE[id].disabled = !!v; bmsRenderSelect(id); }
        });

        host.dataset.bmsReady = 'true';
        if (!host.classList.contains('relative')) host.classList.add('relative');
        bmsRenderSelect(id);
    });
}

document.addEventListener('DOMContentLoaded', () => initBmsSelects());

/* ============================================================================
   របារដំណាក់កាល (BMS Stepper) — បង្ហាញវឌ្ឍនភាព និងស្ថានភាព
   ----------------------------------------------------------------------------
   ប្រើសម្រាប់ទាំងទម្រង់ច្រើនជំហាន (ឧ. បិទវេន) និងការតាមដានស្ថានភាព
   (ឧ. ដំណាក់កាលដឹកជញ្ជូន) ដើម្បីកុំឲ្យទំព័រនីមួយៗសរសេរកូដផ្ទាល់ខ្លួនម្តងទៀត។

   bmsStepper('hostId', {
       steps:   [{ label: 'ចុះឈ្មោះ', icon: 'fa-user-plus' }, …],
       current: 2,                 // ជំហានបច្ចុប្បន្ន ចាប់ពី 1
       variant: 'numbered',        // 'numbered' (លេខ) ឬ 'icon' (រូបតំណាង)
       tone:    'teal',            // ពណ៌សម្គាល់ជំហានដែលបានបញ្ចប់
       onStep:  n => goStep(n),    // ទទេ = មិនអាចចុចបាន (សម្រាប់ស្ថានភាព)
       labelAt: 'side'             // 'side' (ក្បែរ) ឬ 'below' (ខាងក្រោម)
   });
   ========================================================================== */

const BMS_STEPPER_STATE = {};

/**
 * ពណ៌ត្រូវសរសេរជាឈ្មោះថ្នាក់ពេញលេញ មិនត្រូវផ្សំដោយអក្សរទេ
 * ព្រោះពេលប្តូរទៅ Tailwind ប្រភេទចងក្រង ថ្នាក់ដែលផ្សំពេលដំណើរការនឹងបាត់
 */
const BMS_STEPPER_TONES = {
    teal: { fill: 'bg-blue-600', ring: 'ring-blue-100', bar: 'bg-blue-600', text: 'text-blue-700', rgb: '13,148,136' },
    emerald: { fill: 'bg-emerald-600', ring: 'ring-emerald-100', bar: 'bg-emerald-600', text: 'text-emerald-700', rgb: '5,150,105' },
    sky: { fill: 'bg-blue-600', ring: 'ring-blue-100', bar: 'bg-blue-600', text: 'text-blue-700', rgb: '2,132,199' },
    purple: { fill: 'bg-blue-600', ring: 'ring-blue-100', bar: 'bg-blue-600', text: 'text-blue-700', rgb: '147,51,234' },
    indigo: { fill: 'bg-blue-600', ring: 'ring-blue-100', bar: 'bg-blue-600', text: 'text-blue-700', rgb: '79,70,229' },
    rose: { fill: 'bg-rose-600', ring: 'ring-rose-100', bar: 'bg-rose-600', text: 'text-rose-700', rgb: '225,29,72' },
    /*
     * ពណ៌លឿងតាមរូបគំរូ #E9A23B — ប៉ុន្តែរូបតំណាងពណ៌សលើពណ៌នេះមានកម្រិតពន្លឺ
     * ត្រឹម 2.17:1 (ត្រូវការ 3:1) ដូច្នេះរង្វង់ប្រើ #C88016 — ហ្វ័រដូចគ្នា (35.7°)
     * តែងងឹតល្មមសម្រាប់រូបតំណាងពណ៌ស (3.20:1)។ amber-600 មិនប្រើ ព្រោះវាទៅខាងពណ៌ទឹកក្រូច
     * អក្សរប្រើ amber-700 (5.02:1) ព្រោះ custom.css មានការកែពណ៌សម្រាប់ទម្រង់ងងឹតរួចហើយ
     */
    amber: { fill: 'bg-[#C88016]', ring: 'ring-amber-100', bar: 'bg-[#E9A23B]', text: 'bms-amber-text', rgb: '233,162,59' },
    /* ពណ៌ខៀវដែនរបស់ម៉ាក (btn-navy #065F46) — រូបតំណាងពណ៌សមានកម្រិតពន្លឺ 14.5:1 */
    navy: { fill: 'bms-navy-fill', ring: 'ring-blue-100', bar: 'bms-navy-fill', text: 'bms-navy-text', rgb: '22,37,92' },
    /*
     * ពណ៌បៃតងរបស់ប្រព័ន្ធ (primary #24692D) — ដូចរបារចំហៀង និងប៊ូតុងចម្បង
     * ក្នុងភាសាពណ៌របស់ប្រព័ន្ធ បៃតង = បានបញ្ចប់ ឯលឿង = កំពុងរង់ចាំ ឬកំពុងដំណើរការ
     */
    brand: { fill: 'bms-brand-fill', ring: 'ring-emerald-100', bar: 'bms-brand-fill', text: 'bms-brand-text', rgb: '36,105,45' }
};
BMS_STEPPER_TONES.yellow = BMS_STEPPER_TONES.amber;
/* ពណ៌ចម្បងរបស់ប្រព័ន្ធ (ខៀវ #047857) — ប្រើលើជំហាននៃទំព័រចូលប្រើ បើកវេន និងបិទវេន */
BMS_STEPPER_TONES.accent = { fill: 'bg-blue-600', ring: 'ring-blue-100', bar: 'bg-blue-600', text: 'text-blue-700', textDark: 'text-blue-300', rgb: '37,99,235' };

/**
 * ចលនាបន្ទាត់ «កំពុងដំណើរការ» — រត់ពីជំហានបច្ចុប្បន្នទៅជំហានបន្ទាប់ម្តងហើយម្តងទៀត
 * បញ្ចូលពី JavaScript ដើម្បីឲ្យសមាសភាគដំណើរការនៅគ្រប់ទំព័រ ដោយមិនពឹងលើឯកសារ CSS
 * អ្នកប្រើដែលបិទចលនា (prefers-reduced-motion) ឃើញបន្ទាត់ឈរនៅ 75% ជំនួសវិញ
 */
function bmsEnsureStepperStyles() {
    if (document.getElementById('bmsStepperStyles')) return;
    const style = document.createElement('style');
    style.id = 'bmsStepperStyles';
    style.textContent = `
        /* រត់ពីជំហាន ក ទៅ ខ — ឈប់បន្តិចពេលដល់ រួចចាប់ផ្តើមម្តងទៀត */
        @keyframes bmsStepRun {
            0%   { width: 0%;   opacity: 1; }
            75%  { width: 100%; opacity: 1; }
            88%  { width: 100%; opacity: 1; }
            100% { width: 100%; opacity: 0; }
        }
        /* រង្វង់ពន្លឺរីកចេញពីជំហានបច្ចុប្បន្ន តាមចង្វាក់ដូចបន្ទាត់ */
        @keyframes bmsStepHalo {
            0%   { transform: scale(1);    opacity: .55; }
            75%  { transform: scale(1.55); opacity: 0; }
            100% { transform: scale(1.55); opacity: 0; }
        }
        /*
         * ពណ៌ដែលមិនមានក្នុងក្ដារពណ៌ Tailwind — កំណត់ទាំងទម្រង់ភ្លឺ និងងឹត
         * ខៀវដែនលើផ្ទៃងងឹតស្ទើរមើលមិនឃើញ ដូច្នេះប្តូរទៅខៀវភ្លឺជាងក្នុងទម្រង់ងងឹត
         * #A46912 = ហ្វ័រដូចពណ៌លឿងរូបគំរូ តែងងឹតល្មមសម្រាប់អក្សរ (4.56:1)
         */
        .bms-navy-fill { background-color: #065F46; }
        .bms-navy-text { color: #065F46; }
        .bms-amber-text { color: #A46912; }
        .bms-brand-fill { background-color: #24692D; }
        .bms-brand-text { color: #1B5223; }
        html.dark .bms-brand-fill { background-color: #2F9E44; }
        html.dark .bms-brand-text { color: #86EFAC; }
        html.dark .bms-navy-fill { background-color: #059669; }
        html.dark .bms-navy-text { color: #6EE7B7; }
        html.dark .bms-amber-text { color: #F5C26B; }
        /* ផ្លូវប្រផេះភ្លឺពេកលើផ្ទៃងងឹត ហើយរង្វង់ពណ៌ស្រាលមើលទៅធ្ងន់ — បន្ថយទាំងពីរ */
        .bms-step-track { background-color: #E7E7E7; }
        html.dark .bms-step-track { background-color: #404040; }
        .bms-step-track.bms-step-track-dark { background-color: rgba(255, 255, 255, .12); }
        html.dark .bms-step-now { --tw-ring-color: rgba(var(--bms-rgb), .28); }
        .bms-step-run  { animation: bmsStepRun 2s cubic-bezier(.4, 0, .2, 1) infinite; }
        .bms-step-halo { animation: bmsStepHalo 2s cubic-bezier(.4, 0, .2, 1) infinite; }
        @media (prefers-reduced-motion: reduce) {
            .bms-step-run  { animation: none; }
            .bms-step-halo { animation: none; opacity: 0; }
        }`;
    document.head.appendChild(style);
}

function bmsStepper(hostId, cfg) {
    const host = document.getElementById(hostId);
    if (!host) return;
    BMS_STEPPER_STATE[hostId] = cfg;
    bmsRenderStepper(hostId);
}

function bmsRenderStepper(hostId) {
    const host = document.getElementById(hostId);
    const cfg = BMS_STEPPER_STATE[hostId];
    if (!host || !cfg) return;
    bmsEnsureStepperStyles();

    const isDark = Boolean(cfg.dark || (typeof isDarkMode === 'function' && isDarkMode()));
    const steps = cfg.steps || [];
    const current = Number(cfg.current) || 1;
    const skin = BMS_STEPPER_TONES[cfg.tone] || BMS_STEPPER_TONES.teal;
    /*
     * doneTone: ពណ៌សម្រាប់ជំហានដែលបានបញ្ចប់ (ឧ. 'emerald')
     * បៃតង = បានបញ្ចប់, លឿង = កំពុងដំណើរការ, ប្រផេះ = មិនទាន់ដល់
     * បើមិនកំណត់ ជំហានបានបញ្ចប់ប្រើពណ៌ដូចជំហានបច្ចុប្បន្ន
     */
    const doneSkin = BMS_STEPPER_TONES[cfg.doneTone] || skin;
    const icons = cfg.variant === 'icon';
    const compact = cfg.compact === true;
    // hideLabels: រង្វង់ទំហំពេញ ប៉ុន្តែលាក់ឈ្មោះជំហាន (នៅតែអានបានដោយកម្មវិធីអានអេក្រង់) — ទំព័រចូលប្រើ
    const below = icons || cfg.labelAt === 'below';
    const clickable = typeof cfg.onStep === 'function';

    // ទំហំរង្វង់ និងកម្រាស់បន្ទាត់ (ភីកសែល) — ប្រើគណនាទីតាំងបន្ទាត់ភ្ជាប់
    // size: 'md' = រូបតំណាងទំហំមធ្យម (48px) សម្រាប់ផ្ទាំងតូចដូចទំព័រចូលប្រើ
    const medium = icons && cfg.size === 'md';
    const small = icons && cfg.size === 'sm';   // 36px · ផ្ទាំងទម្រង់តូច (ទំព័រចូលប្រើ)
    const R = compact ? 14 : small ? 18 : (medium ? 24 : (icons ? 28 : 18));
    const T = compact ? 2 : small ? 3 : (medium ? 4 : (icons ? 5 : 2));
    const circle = compact ? 'w-7 h-7' : small ? 'w-9 h-9' : (medium ? 'w-12 h-12' : (icons ? 'w-14 h-14' : 'w-9 h-9 text-xs'));
    /*
     * ទំហំរូបតំណាងត្រូវដាក់លើ <i> ផ្ទាល់ជារចនាប័ទ្មក្នុងជួរ
     * ព្រោះ custom.css មានច្បាប់ [class*="rounded-full"][class*="text-"]
     * ដែលបង្ខំធាតុមូលទាំងអស់ឲ្យទៅ 13.5px ដោយ !important
     */
    const iconPx = compact ? 11 : small ? 14 : (medium ? 18 : 22);

    /*
     * បន្ទាត់ចេញពីជំហានបច្ចុប្បន្នបំពេញ 75% (វាស់ពីរូបគំរូ) ដើម្បីបង្ហាញថា
     * កំពុងធ្វើដំណើរទៅជំហានបន្ទាប់ — មិនទាន់ដល់ទេ ប៉ុន្តែកំពុងដំណើរការ
     * inProgress: false = ឈប់នៅជំហាននេះ (ឧ. ដឹកមិនជោគជ័យ) គ្មានវឌ្ឍនភាពទេ
     */
    const inProgress = cfg.inProgress !== false && current <= steps.length;
    const duration = Number(cfg.duration) > 0 ? Number(cfg.duration) : 2;
    const partial = Math.round((cfg.progress !== undefined ? cfg.progress : 0.75) * 100);
    const fillFor = (n, at) => n < at ? 100 : (n === at && inProgress ? partial : 0);

    // ចាំជំហានមុន ដើម្បីឲ្យបន្ទាត់រត់ពីទីតាំងចាស់ទៅទីតាំងថ្មីពេលប្តូរជំហាន
    const from = cfg._painted !== undefined ? cfg._painted : current;
    cfg._painted = current;
    const reduceMotion = typeof window !== 'undefined' && window.matchMedia
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animate = from !== current && !reduceMotion;

    const fill = n => {
        // បន្ទាត់ «កំពុងដំណើរការ» រត់ម្តងហើយម្តងទៀត — width ក្នុងជួរជាតម្លៃបម្រុង
        // សម្រាប់អ្នកប្រើដែលបិទចលនា (ចលនា CSS មានអាទិភាពលើ width ក្នុងជួរ)
        if (n === current && inProgress) {
            return `<span class="bms-step-run relative block h-full rounded-full ${skin.bar}"
                style="width:${partial}%;animation-duration:${duration}s;box-shadow:0 0 8px rgba(${skin.rgb},.45)"></span>`;
        }
        return `<span data-bms-fill="${fillFor(n, current)}" class="block h-full rounded-full ${doneSkin.bar}"
            style="width:${fillFor(n, animate ? from : current)}%;transition:width .7s cubic-bezier(.4,0,.2,1)"></span>`;
    };

    // current ធំជាងចំនួនជំហាន = បានបញ្ចប់គ្រប់ដំណាក់កាល
    const aria = current > steps.length
        ? 'បានបញ្ចប់គ្រប់ដំណាក់កាល'
        : `ដំណាក់កាល ${current} នៃ ${steps.length}៖ ${(steps[current - 1] || {}).label || ''}`;

    const face = n => {
        const done = n < current;
        const now = n === current;
        if (done) return `${doneSkin.fill} text-white`;
        if (now) return `${skin.fill} text-white ring-4 ${skin.ring} bms-step-now`;
        return isDark ? 'bg-white/5 text-slate-400 border border-white/15' : 'bg-slate-100 text-slate-500 border border-slate-200';
    };

    // ទម្រង់រូបតំណាងរក្សារូបតំណាងដើម ទោះជំហាននោះបានបញ្ចប់ក៏ដោយ
    // ព្រោះសញ្ញាធីកបាត់ព័ត៌មានថាជាដំណាក់កាលអ្វី
    const glyph = (s, n) => (icons && s.icon)
        ? `<i class="fas ${s.icon}" style="font-size:${iconPx}px"></i>`
        : (n < current ? '<i class="fas fa-check"></i>' : String(n));

    const labelTone = n => n === current
        ? `${isDark && skin.textDark ? skin.textDark : skin.text} font-semibold`
        : (n < current ? (isDark ? 'text-slate-200 font-medium' : 'text-slate-700 font-medium') : (isDark ? 'text-slate-400 font-medium' : 'text-slate-500 font-medium'));

    const wrap = (n, inner, extra) => {
        const reachable = clickable && n <= current;
        return reachable
            ? `<button type="button" onclick="bmsStepperGo('${hostId}', ${n})" class="${extra} cursor-pointer">${inner}</button>`
            : `<span class="${extra}${clickable ? ' cursor-not-allowed' : ''}">${inner}</span>`;
    };

    if (below) {
        /*
         * ប្លង់អក្សរខាងក្រោម (ដូចរូបគំរូទី 1)
         * ជំហាននីមួយៗមានទទឹងស្មើគ្នា ហើយបន្ទាត់ភ្ជាប់ត្រូវគូរពីកណ្តាលរង្វង់មួយ
         * ទៅកណ្តាលរង្វង់បន្ទាប់ — ដូច្នេះបន្ទាត់ប៉ះរង្វង់ជានិច្ច
         * ទោះបីអក្សរវែងជាងរង្វង់ក៏ដោយ
         */
        host.innerHTML = `
            <ol role="group" aria-label="${aria}" class="flex w-full">
                ${steps.map((s, i) => {
                    const n = i + 1;
                    const connector = i < steps.length - 1
                        ? `<span aria-hidden="true" class="absolute rounded-full bms-step-track ${isDark ? 'bms-step-track-dark' : ''}"
                               style="top:${R - T / 2}px;height:${T}px;left:calc(50% + ${R}px);right:calc(-50% + ${R}px)">${fill(n)}</span>`
                        : '';
                    const halo = n === current && inProgress && !compact
                        ? `<span aria-hidden="true" class="bms-step-halo absolute inset-0 rounded-full"
                               style="background:rgba(${skin.rgb},.45);animation-duration:${duration}s"></span>`
                        : '';
                    // សញ្ញាធីកតូចបញ្ជាក់ថាបានបញ្ចប់ ដោយមិនលុបរូបតំណាងដើមចោល
                    const badge = n < current && icons && !compact && cfg.doneBadge === true
                        ? `<span aria-hidden="true" class="absolute -right-1 -bottom-1 w-5 h-5 rounded-full bg-white flex items-center justify-center"
                               style="box-shadow:0 0 0 2px #fff,0 1px 3px rgba(23,23,23,.18)">
                               <span class="w-4 h-4 rounded-full ${doneSkin.fill} flex items-center justify-center">
                                   <i class="fas fa-check text-white" style="font-size:8px"></i>
                               </span>
                           </span>`
                        : '';
                    const body = `
                        <span class="relative z-10 flex-shrink-0">
                            ${halo}
                            <span class="relative ${circle} rounded-full flex items-center justify-center font-bold transition ${face(n)}" style="--bms-rgb:${skin.rgb}">${glyph(s, n)}</span>
                            ${badge}
                        </span>
                        ${compact ? '' : cfg.hideLabels ? `<span class="sr-only">${s.label}</span>` : `<span class="${medium ? 'text-sm mt-2.5' : icons ? 'text-sm mt-3' : 'sm-badge mt-3'} px-1 text-center leading-snug ${labelTone(n)}">${s.label}</span>`}`;
                    return `<li class="relative flex-1 min-w-0 flex justify-center">
                        ${connector}
                        ${wrap(n, body, 'relative flex flex-col items-center')}
                    </li>`;
                }).join('')}
            </ol>`;
        bmsAnimateStepperFill(host, animate);
        return;
    }

    // ប្លង់អក្សរនៅក្បែរ — បន្ទាត់ជាធាតុដាច់ដោយឡែករវាងជំហាន
    host.innerHTML = `
        <div role="group" aria-label="${aria}" class="flex items-center overflow-x-auto scrollbar-hide">
            ${steps.map((s, i) => {
                const n = i + 1;
                const body = `
                    <span class="${circle} rounded-full flex items-center justify-center flex-shrink-0 font-bold transition ${face(n)}">${glyph(s, n)}</span>
                    <span class="sm-badge ${labelTone(n)}">${s.label}</span>`;
                const bar = i < steps.length - 1
                    ? `<span aria-hidden="true" class="w-6 sm:w-12 h-0.5 mx-2 sm:mx-3 rounded-full flex-shrink-0 bms-step-track ${isDark ? 'bms-step-track-dark' : ''} overflow-hidden">${fill(n)}</span>`
                    : '';
                return wrap(n, body, 'px-1 inline-flex items-center gap-2.5 flex-shrink-0') + bar;
            }).join('')}
        </div>`;
    bmsAnimateStepperFill(host, animate);
}

/**
 * បន្ទាត់ត្រូវគូរនៅទីតាំងចាស់សិន រួចទើបប្តូរទៅទីតាំងថ្មីនៅស៊ុមបន្ទាប់
 * បើមិនដូច្នេះទេ កម្មវិធីរុករកនឹងរំលងចលនា ព្រោះធាតុទើបតែបង្កើតថ្មី
 */
function bmsAnimateStepperFill(host, animate) {
    const settle = () => host.querySelectorAll('[data-bms-fill]').forEach(el => {
        el.style.width = el.dataset.bmsFill + '%';
    });
    if (!animate) return;
    if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => requestAnimationFrame(settle));
    } else {
        setTimeout(settle, 30);
    }
}

function bmsStepperGo(hostId, n) {
    const cfg = BMS_STEPPER_STATE[hostId];
    if (!cfg || typeof cfg.onStep !== 'function') return;
    if (n > (Number(cfg.current) || 1)) return;   // មិនអាចរំលងទៅមុខទេ
    cfg.onStep(n);
}

/** ប្តូរជំហានបច្ចុប្បន្នដោយមិនចាំបាច់កំណត់រចនាសម្ព័ន្ធឡើងវិញ */
function bmsStepperSet(hostId, current) {
    const cfg = BMS_STEPPER_STATE[hostId];
    if (!cfg) return;
    cfg.current = current;
    bmsRenderStepper(hostId);
}

// ធ្វើបច្ចុប្បន្នភាព Stepper ឡើងវិញដោយស្វ័យប្រវត្តិតាមស្បែកងងឹត/ភ្លឺ
window.addEventListener('bms-theme-change', () => {
    if (typeof BMS_STEPPER_STATE !== 'undefined') {
        Object.keys(BMS_STEPPER_STATE).forEach(hostId => {
            bmsRenderStepper(hostId);
        });
    }
});

/* ឈ្មោះ និងឡូហ្គោក្រុមហ៊ុនលើទំព័រឋិតិវន្ត៖ <span class="shop-name"> · <span class="shop-branch"> · <img class="shop-logo">
   ប្រភពតែមួយគឺ MERCHANT (data.js) ដូច្នេះហាងពិតកែតែម្តង */
document.addEventListener('DOMContentLoaded', () => {
    const ico = document.querySelector('link[rel*="icon"]');
    if (ico && ico.getAttribute('href') && !ico.getAttribute('href').includes('v=spg')) {
        ico.setAttribute('href', ico.getAttribute('href').split('?')[0] + '?v=spg');
    }
    if (typeof MERCHANT === 'undefined') return;
    const root = (document.body && document.body.dataset.roleRoot) || '.';
    document.querySelectorAll('.shop-name').forEach(el => { el.textContent = MERCHANT.nameKh; });
    document.querySelectorAll('.shop-branch').forEach(el => { el.textContent = MERCHANT.branch; });
    document.querySelectorAll('img.shop-logo').forEach(el => { el.src = shopLogoSrc(MERCHANT, root); });
});

/* ធាតុដែលត្រូវការសិទ្ធិ៖ data-need-perm="perm1 perm2" (មួយណាក៏បាន) · គ្មានសិទ្ធិ = ដកចេញពីទំព័រ
   (លាក់ប៊ូតុងគ្រាន់តែជាបទពិសោធន៍ · ប្រព័ន្ធពិត៖ ម៉ាស៊ីនមេបដិសេធសកម្មភាពដូចគ្នា) */
function applyPermGates(root) {
    if (typeof canAny !== 'function') return;
    (root || document).querySelectorAll('[data-need-perm]').forEach(el => { if (!canAny(el.dataset.needPerm.split(/\s+/))) el.remove(); });
}
document.addEventListener('DOMContentLoaded', () => applyPermGates());

/* ===== ការពារការចុចពីរដង (Confirm Every Action / កុំឲ្យរក្សាទុកស្ទួន) =====
   ទំព័របង្កើត/កែ រក្សាទុកភ្លាម ហើយរង់ចាំ ~600ms មុនចាកចេញ។ ចុចពីរដងក្នុងចន្លោះនោះ = កត់ត្រាពីរដង។
   ប៊ូតុងដែល onclick ចាប់ផ្តើមដោយ save/submit/confirm/create/post/send និងទម្រង់ <form> ទាំងអស់
   ត្រូវបានចាក់សោ 1.2 វិនាទីបន្ទាប់ពីចុចម្តង (មិនប៉ះពាល់ប៊ូតុង +/− ឬ POS ឡើយ)។ */
(function () {
    const GUARD_MS = 1200;
    const isCommit = el => /^\s*(save|submit|confirm|create|post|send)\w*\s*\(/i.test(el.getAttribute('onclick') || '');
    function lock(el) {
        el.dataset.busyUntil = String(Date.now() + GUARD_MS);
        el.setAttribute('aria-busy', 'true');
        el.style.opacity = '.7';
        setTimeout(() => { el.removeAttribute('aria-busy'); el.style.opacity = ''; }, GUARD_MS);
    }
    const locked = el => Number(el.dataset.busyUntil || 0) > Date.now();
    document.addEventListener('click', e => {
        const btn = e.target.closest && e.target.closest('button[onclick], a[onclick]');
        if (!btn || !isCommit(btn)) return;
        if (locked(btn)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
        lock(btn);
    }, true);
    document.addEventListener('submit', e => {
        const f = e.target;
        if (locked(f)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
        f.dataset.busyUntil = String(Date.now() + GUARD_MS);
    }, true);
})();

/* ផ្លូវកាត់ក្តារចុច «/» និង Esc លើប្រអប់ស្វែងរក ត្រូវបានដកចេញ (ui_rule.md §7៖ មិនទាន់មានផ្លូវកាត់ ឬសញ្ញាណែនាំផ្លូវកាត់) */
