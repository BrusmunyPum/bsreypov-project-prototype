/* ===== ក្រាហ្វ (Apache ECharts) — រចនាប័ទ្មរួម និងកាត KPI =====
   ទំព័រផ្ទុក echarts.min.js (async) ពី cdnjs។ posChart(el, option) បង្កើត ឬធ្វើបច្ចុប្បន្នភាពក្រាហ្វ
   ជាមួយពុម្ពអក្សរ Kantumruy Pro ពណ៌ជម្រាលទំនើប បន្ទាត់ក្រឡាដាច់ៗ និងប្រអប់ព័ត៌មានកញ្ចក់ងងឹត។
   kpiSparkCard() បង្កើតកាត KPI មានរូបតំណាងខាងឆ្វេង និងតួលេខស្អាតច្បាស់។ */

const CHART_FONT = "'Kantumruy Pro', sans-serif";
const CHART_TONE = {
    accent: '#059669',
    accentSoft: '#a7f3d0',
    accentStrong: '#047857',
    blue: '#0284c7',
    blueSoft: '#bae6fd',
    slate: '#64748b',
    amber: '#f59e0b',
    rose: '#e11d48',
    violet: '#7c3aed'
};

function chartIsDark() {
    return typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
}

function chartTr(km, en) {
    if (typeof window !== 'undefined' && typeof window.t === 'function') {
        return en ? window.t(km, en) : window.t(km);
    }
    return km;
}

function chartPalette() {
    const dark = chartIsDark();
    return {
        dark,
        sales: dark ? '#10b981' : '#059669',
        salesStrong: dark ? '#059669' : '#047857',
        salesLight: dark ? '#34d399' : '#10b981',
        profit: dark ? '#38bdf8' : '#0284c7',
        profitStrong: dark ? '#0284c7' : '#0369a1',
        cost: dark ? '#64748b' : '#94a3b8',
        costStrong: dark ? '#475569' : '#64748b',
        amber: dark ? '#fbbf24' : '#f59e0b',
        rose: dark ? '#fb7185' : '#e11d48',
        text: dark ? '#d4d4d4' : '#525252',
        axisLabel: dark ? '#a3a3a3' : '#737373',
        axisLine: dark ? '#383838' : '#e5e7eb',
        splitLine: dark ? '#262626' : '#f1f5f9',
        pointBorder: dark ? '#171717' : '#ffffff',
        bandHighlight: dark ? 'rgba(16, 185, 129, 0.12)' : 'rgba(5, 150, 105, 0.07)'
    };
}

function chartLinearGrad(topColor, bottomColor, midColor) {
    const stops = midColor
        ? [{ offset: 0, color: topColor }, { offset: 0.55, color: midColor }, { offset: 1, color: bottomColor }]
        : [{ offset: 0, color: topColor }, { offset: 1, color: bottomColor }];
    return { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: stops };
}

function chartHorizGrad(leftColor, rightColor) {
    return {
        type: 'linear', x: 0, y: 0, x2: 1, y2: 0,
        colorStops: [{ offset: 0, color: leftColor }, { offset: 1, color: rightColor }]
    };
}

function chartHexAlpha(hex, alpha) {
    if (!hex || hex[0] !== '#' || (hex.length !== 7 && hex.length !== 4)) return hex;
    let r, g, b;
    if (hex.length === 4) {
        r = parseInt(hex[1] + hex[1], 16);
        g = parseInt(hex[2] + hex[2], 16);
        b = parseInt(hex[3] + hex[3], 16);
    } else {
        r = parseInt(hex.slice(1, 3), 16);
        g = parseInt(hex.slice(3, 5), 16);
        b = parseInt(hex.slice(5, 7), 16);
    }
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function chartBase() {
    const p = chartPalette();
    return {
        animationDuration: 460,
        animationDurationUpdate: 280,
        animationEasing: 'cubicOut',
        textStyle: { fontFamily: CHART_FONT, color: p.text },
        grid: { left: 6, right: 12, top: 22, bottom: 6, containLabel: true },
        tooltip: {
            trigger: 'axis',
            confine: true,
            backgroundColor: 'rgba(15, 23, 42, 0.94)',
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.12)',
            padding: [10, 14],
            textStyle: { color: '#f8fafc', fontFamily: CHART_FONT, fontSize: 13 },
            extraCssText: 'border-radius:10px;box-shadow:0 14px 32px -6px rgba(15,23,42,.38);backdrop-filter:blur(8px);',
            axisPointer: {
                type: 'shadow',
                shadowStyle: { color: p.dark ? 'rgba(255,255,255,.05)' : 'rgba(15, 23, 42, .04)' },
                lineStyle: { color: p.dark ? '#525252' : '#94a3b8', width: 1, type: 'dashed' }
            }
        }
    };
}

/* អ័ក្សប្រភេទ (ថ្ងៃ ម៉ោង ឈ្មោះ) */
function chartCategoryAxis(data, extra) {
    const p = chartPalette();
    return Object.assign({
        type: 'category',
        data,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: p.axisLine } },
        axisLabel: { color: p.axisLabel, fontSize: 12, fontFamily: CHART_FONT, margin: 10 }
    }, extra || {});
}

/* អ័ក្សតម្លៃ — fmt កំណត់ទម្រង់ស្លាក (ឧ. ដុល្លារ ឬភាគរយ) */
function chartValueAxis(fmt, extra) {
    const p = chartPalette();
    return Object.assign({
        type: 'value',
        splitNumber: 4,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: p.axisLabel, fontSize: 11.5, fontFamily: CHART_FONT, formatter: fmt || (v => v) },
        splitLine: { lineStyle: { color: p.splitLine, type: 'dashed' } }
    }, extra || {});
}

/* ជួរមួយក្នុងប្រអប់ព័ត៌មាន៖ ចំណុចពណ៌ · ស្លាក · តម្លៃ (tabular-nums) */
function chartTipRow(color, label, value, sub) {
    const subHtml = sub ? `<span style="color:#94a3b8;font-size:11.5px;margin-left:5px">${sub}</span>` : '';
    return `<div style="display:flex;align-items:center;gap:8px;min-width:195px;margin-top:4px;font-variant-numeric:tabular-nums">
        <span style="width:8px;height:8px;border-radius:99px;background:${color};box-shadow:0 0 0 2px ${chartHexAlpha(color, 0.25)};flex-shrink:0"></span>
        <span style="flex:1;color:#cbd5e1;font-size:12.5px">${label}</span>
        <b style="font-weight:600;color:#ffffff;font-size:13px">${value}${subHtml}</b></div>`;
}

function chartTipTitle(text, badgeText, badgeBg) {
    const badge = badgeText
        ? `<span style="padding:1px 7px;border-radius:99px;font-size:11px;font-weight:600;background:${badgeBg || 'rgba(16,185,129,.22)'};color:#6ee7b7;font-variant-numeric:tabular-nums">${badgeText}</span>`
        : '';
    return `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-weight:600;color:#f8fafc;padding-bottom:6px;margin-bottom:5px;border-bottom:1px solid rgba(255,255,255,.1)">
        <span>${text}</span>${badge}</div>`;
}

function chartTipDivider() {
    return '<div style="height:1px;background:rgba(255,255,255,.09);margin:6px 0 3px"></div>';
}

/* ប៊ូតុងប្តូរប្រភេទក្រាហ្វ (ឧ. ផ្ទៃរលោង | របារ + អត្រា) */
function chartSwitchHtml(activeMode, items, onSelectFnName) {
    return `<div class="bms-chart-switch" role="tablist">${items.map(it => {
        const on = activeMode === it.id;
        return `<button type="button" role="tab" aria-selected="${on}" class="${on ? 'is-active' : ''}" onclick="${onSelectFnName}('${it.id}')">
            ${it.icon ? `<i class="fas ${it.icon} text-[11px]"></i>` : ''}<span>${it.label}</span>
        </button>`;
    }).join('')}</div>`;
}

/* ស៊េរីបន្ទាត់ + ផ្ទៃជម្រាលរលោងទំនើប · points = [{ value, big? }] */
function chartAreaSeries(name, points, color, o) {
    o = o || {};
    const p = chartPalette();
    const vals = points.map(pt => Number(pt && pt.value != null ? pt.value : pt) || 0);
    const maxVal = vals.length ? Math.max(...vals) : 0;

    const markLineData = [];
    if (o.markIndex != null && o.markIndex >= 0) {
        markLineData.push({
            xAxis: o.markIndex,
            lineStyle: { type: 'dashed', color: color, width: 1.5, opacity: 0.75 },
            label: { show: false }
        });
    }
    if (o.showAvg && vals.length > 1 && maxVal > 0) {
        markLineData.push({
            type: 'average',
            lineStyle: { type: 'dashed', color: p.dark ? '#64748b' : '#94a3b8', width: 1.2 },
            label: {
                show: true,
                position: 'insideEndTop',
                formatter: params => `${chartTr('មធ្យម', 'Avg')} ${o.avgFmt ? o.avgFmt(params.value) : '$' + Math.round(params.value)}`,
                color: p.dark ? '#cbd5e1' : '#475569',
                backgroundColor: p.dark ? 'rgba(38,38,38,.9)' : 'rgba(248,250,252,.92)',
                borderColor: p.dark ? '#404040' : '#e2e8f0',
                borderWidth: 1,
                borderRadius: 5,
                padding: [2, 6],
                fontSize: 10.5,
                fontFamily: CHART_FONT
            }
        });
    }

    const markArea = (o.highlightBand && o.markIndex != null && o.markIndex >= 0) ? {
        silent: true,
        itemStyle: { color: p.bandHighlight },
        data: [[{ xAxis: o.markIndex }, { xAxis: o.markIndex }]]
    } : undefined;

    const markPoint = (o.showPeak && vals.length > 2 && maxVal > 0) ? {
        symbol: 'circle',
        symbolSize: 9,
        silent: true,
        itemStyle: {
            color,
            borderColor: p.pointBorder,
            borderWidth: 2,
            shadowBlur: 6,
            shadowColor: chartHexAlpha(color, 0.45)
        },
        label: {
            show: true,
            position: 'top',
            distance: 6,
            backgroundColor: color,
            color: '#ffffff',
            borderRadius: 6,
            padding: [3, 8],
            fontSize: 10.5,
            fontWeight: 600,
            fontFamily: CHART_FONT,
            formatter: params => `${chartTr('ខ្ពស់បំផុត', 'Peak')} ${o.peakFmt ? o.peakFmt(params.value) : ('$' + Math.round(params.value).toLocaleString('en-US'))}`
        },
        data: [{ type: 'max', name: chartTr('ខ្ពស់បំផុត', 'Peak') }]
    } : undefined;

    return {
        name,
        type: 'line',
        smooth: o.smooth != null ? o.smooth : 0.36,
        smoothMonotone: 'x',
        symbol: 'circle',
        symbolSize: o.symbolSize || 7,
        showSymbol: o.showSymbol !== false,
        z: o.z || 3,
        emphasis: {
            focus: 'series',
            scale: 1.25
        },
        data: points.map(pt => {
            const v = Number(pt && pt.value != null ? pt.value : pt) || 0;
            const big = pt && pt.big;
            return {
                value: v,
                symbolSize: big ? 13 : (o.symbolSize || 6),
                itemStyle: big ? {
                    color,
                    borderColor: p.pointBorder,
                    borderWidth: 3,
                    shadowBlur: 12,
                    shadowColor: chartHexAlpha(color, 0.65)
                } : undefined
            };
        }),
        lineStyle: {
            width: o.width || 2.75,
            color,
            type: o.dashed ? 'dashed' : 'solid',
            shadowColor: o.area === false ? 'transparent' : chartHexAlpha(color, 0.22),
            shadowBlur: o.area === false ? 0 : 8,
            shadowOffsetY: o.area === false ? 0 : 3
        },
        itemStyle: { color, borderColor: p.pointBorder, borderWidth: 2 },
        areaStyle: o.area === false ? undefined : {
            color: chartLinearGrad(
                chartHexAlpha(color, o.areaTopAlpha || 0.28),
                chartHexAlpha(color, 0.01),
                chartHexAlpha(color, o.areaMidAlpha || 0.10)
            )
        },
        markLine: markLineData.length ? { silent: true, symbol: 'none', data: markLineData } : undefined,
        markArea,
        markPoint
    };
}

/* ស៊េរីរបារគែមមូល + ពណ៌ជម្រាល (សម្រាប់ប្រៀបធៀប ចំណូល · ចំណេញ ឬ របារជង់) */
function chartBarSeries(name, values, colorTop, colorBottom, o) {
    o = o || {};
    const p = chartPalette();
    const radius = o.borderRadius != null ? o.borderRadius : [6, 6, 0, 0];
    return {
        name,
        type: 'bar',
        stack: o.stack || undefined,
        barMaxWidth: o.barMaxWidth || 22,
        barGap: o.barGap != null ? o.barGap : '22%',
        showBackground: o.showBackground === true,
        backgroundStyle: o.showBackground ? {
            color: p.dark ? 'rgba(255,255,255,0.04)' : 'rgba(148,163,184,0.10)',
            borderRadius: radius
        } : undefined,
        emphasis: { focus: 'series' },
        itemStyle: {
            color: o.horizontal ? chartHorizGrad(colorBottom || colorTop, colorTop) : chartLinearGrad(colorTop, colorBottom || colorTop),
            borderRadius: radius
        },
        data: values.map((v, idx) => {
            const num = Number(v && v.value != null ? v.value : v) || 0;
            const active = o.activeIndex != null && idx === o.activeIndex;
            if (!active) return num;
            return {
                value: num,
                itemStyle: {
                    borderColor: p.dark ? '#ffffff' : '#0f172a',
                    borderWidth: 1.5,
                    shadowBlur: 10,
                    shadowColor: chartHexAlpha(colorTop, 0.45)
                }
            };
        })
    };
}

/* ចាប់ការចុចលើជួរឈរ/ថ្ងៃណាមួយក្នុងក្រាហ្វ (ដំណើរការទាំង boundaryGap: false និង true) */
function chartBindCategoryClick(chart, getCountFn, onIndexFn) {
    if (!chart) return;
    chart.__bmsClickState = { getCountFn, onIndexFn };
    if (chart.__bmsClickBound) return;
    chart.__bmsClickBound = true;

    const trigger = idx => {
        const st = chart.__bmsClickState;
        if (!st) return;
        const n = st.getCountFn();
        if (!n || idx == null || isNaN(idx)) return;
        const clamped = Math.max(0, Math.min(n - 1, Math.round(idx)));
        st.onIndexFn(clamped);
    };

    chart.on('click', params => {
        if (params && typeof params.dataIndex === 'number') trigger(params.dataIndex);
    });
    chart.getZr().on('click', e => {
        if (e.target && e.target.__ecComponentInfo) return;
        const pt = [e.offsetX, e.offsetY];
        if (!chart.containPixel('grid', pt)) return;
        const coord = chart.convertFromPixel({ xAxisIndex: 0 }, pt[0]);
        if (coord != null) trigger(coord);
    });
}

/* ===== កាត KPI មានរូបតំណាងខាងឆ្វេង និងតួលេខច្បាស់ (គ្មាន sparkline) ===== */
const KPI_ICON_THEMES = {
    emerald: { tile: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70' },
    sky:     { tile: 'bg-sky-50 text-sky-700 border border-sky-200/70' },
    amber:   { tile: 'bg-amber-50 text-amber-700 border border-amber-200/70' },
    rose:    { tile: 'bg-rose-50 text-rose-600 border border-rose-200/70' },
    orange:  { tile: 'bg-orange-50 text-orange-700 border border-orange-200/70' },
    slate:   { tile: 'bg-slate-100 text-slate-700 border border-slate-200/80' }
};

function kpiSparkCard(opts) {
    opts = opts || {};
    const label = opts.label || '';
    const value = opts.value != null ? opts.value : '—';
    const sub = opts.sub || '';
    const href = opts.href || '';
    const extraAttr = opts.extraAttr || '';
    let valueTone = opts.valueTone || '';
    if (!/rose|red|amber/.test(valueTone)) valueTone = '';

    const themeKey = KPI_ICON_THEMES[opts.theme] ? opts.theme
        : (valueTone.includes('rose') ? 'rose' : valueTone.includes('amber') ? 'amber' : 'emerald');
    const theme = KPI_ICON_THEMES[themeKey];
    const iconHtml = opts.icon
        ? (opts.icon.includes(':')
            ? `<iconify-icon icon="${opts.icon}" class="text-[21px]"></iconify-icon>`
            : `<i class="fas ${opts.icon}"></i>`)
        : '';

    const tag = href ? `a href="${href}"` : 'div';
    const endTag = href ? 'a' : 'div';
    return `<${tag} ${extraAttr} class="bms-kpi-card bg-white rounded-2xl p-4 sm:px-4 sm:py-4 border border-slate-200/80 shadow-sm min-w-0 ${href ? 'block group cursor-pointer' : ''}">
        <div class="bms-kpi-inner">
            ${iconHtml ? `<span class="bms-kpi-icon ${theme.tile}">${iconHtml}</span>` : ''}
            <div class="bms-kpi-body">
                <span class="sm-kpi-label text-slate-500 flex items-center justify-between gap-1.5">
                    <span>${label}</span>
                    ${href ? '<i class="fas fa-arrow-right text-[10px] text-slate-300 group-hover:text-slate-600 transition flex-shrink-0"></i>' : ''}
                </span>
                <h3 class="sm-kpi-value ${valueTone || 'text-slate-800'} mt-0.5 sm-figure">${value}</h3>
                <p class="sm-kpi-sub text-slate-500 mt-0.5 leading-snug">${sub}</p>
            </div>
        </div>
    </${endTag}>`;
}

function hydrateKpiSparklines() {
    /* Sparklines removed across all KPI cards per user preference */
}

/* echarts.min.js ផ្ទុកជា async ដើម្បីកុំឱ្យទំព័រទាំងមូលរង់ចាំ */
const PENDING_CHARTS = new Map();

function flushPendingEcharts() {
    if (typeof echarts === 'undefined') return;
    PENDING_CHARTS.forEach(([option, ready], el) => posChart(el, option, ready));
    PENDING_CHARTS.clear();
}

(function waitForEcharts() {
    if (typeof document === 'undefined') return;
    const bind = () => {
        if (typeof echarts !== 'undefined') { flushPendingEcharts(); return; }
        const tag = document.querySelector('script[src*="echarts"]');
        if (tag) tag.addEventListener('load', flushPendingEcharts, { once: true });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
    else bind();
})();

function posChart(el, option, ready) {
    if (typeof el === 'string') el = document.getElementById(el);
    if (!el) return null;
    if (typeof echarts === 'undefined') {
        PENDING_CHARTS.set(el, [option, ready]);
        return null;
    }
    let chart = echarts.getInstanceByDom(el);
    if (!chart) {
        el.innerHTML = '';
        chart = echarts.init(el, null, { renderer: 'svg' });
        if (typeof ResizeObserver === 'function') {
            new ResizeObserver(() => {
                requestAnimationFrame(() => { if (!chart.isDisposed()) chart.resize(); });
            }).observe(el);
        }
        chart.setOption(chartBase());
    }
    const base = chartBase();
    const mergedTooltip = Object.assign({}, base.tooltip, option.tooltip || {}, {
        axisPointer: Object.assign({}, base.tooltip.axisPointer, (option.tooltip && option.tooltip.axisPointer) || {})
    });
    const merged = Object.assign({}, base, option, { tooltip: mergedTooltip });
    chart.setOption(merged, { replaceMerge: ['series', 'xAxis', 'yAxis', 'tooltip', 'legend', 'title', 'dataZoom'] });
    if (ready) ready(chart);
    return chart;
}

/* ធ្វើបច្ចុប្បន្នភាពក្រាហ្វពេលប្តូរភាសា ឬប្តូរស្បែក (ពន្លឺ / ងងឹត) */
if (typeof window !== 'undefined') {
    window.addEventListener('bms:langchange', () => {
        if (typeof window.renderAll === 'function') { try { window.renderAll(); } catch (e) {} }
    });
    window.addEventListener('bms-theme-change', () => {
        if (typeof window.onThemeChanged === 'function') {
            try { window.onThemeChanged(); return; } catch (e) {}
        }
        if (window.echarts) {
            document.querySelectorAll('[_echarts_instance_]').forEach(el => {
                const chart = echarts.getInstanceByDom(el);
                if (chart) {
                    chart.setOption(chartBase());
                    chart.resize();
                }
            });
        }
    });
}
