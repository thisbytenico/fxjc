import { computed, onBeforeUnmount, onMounted, shallowReactive, shallowRef, watch } from 'vue';
import * as echarts from 'echarts';
import './dashboard.css';

const country = { adcode: '100000', level: 'country', name: '全国' };
const numberFormat = new Intl.NumberFormat('zh-CN');

export const formatNumber = value => value == null ? '—' : numberFormat.format(value);

export const useRegionalDashboard = (getRequests, filters = {}) => {
    const active = shallowRef(null);
    const regions = new Map();
    let disposed = false;

    const loadSection = async (entry, key) => {
        const { requests, sections } = entry;
        const selection = filters[key]?.value;
        const pending = { selection };
        sections[key] = pending;
        try {
            const data = await requests[key](selection);
            if (!disposed && sections[key] === pending) sections[key] = { selection, data };
        } catch (error) {
            if (!disposed && sections[key] === pending) {
                sections[key] = { selection, error: error?.message || '数据加载失败' };
            }
        }
    };

    const selectRegion = region => {
        const { level, adcode, name } = region;
        const key = `${level}:${adcode || name}`;
        if (!regions.has(key)) {
            regions.set(key, { region, requests: getRequests(region), sections: shallowReactive({}) });
        }
        const entry = regions.get(key);
        if (active.value === entry) return;
        active.value = entry;
        for (const key of Object.keys(entry.requests)) {
            const section = entry.sections[key];
            if (!section || section.error || section.selection !== filters[key]?.value) loadSection(entry, key);
        }
    };

    for (const [key, filter] of Object.entries(filters)) {
        watch(filter, () => {
            const entry = active.value;
            if (entry && entry.sections[key]?.selection !== filter.value) loadSection(entry, key);
        });
    }

    onMounted(() => selectRegion(country));
    onBeforeUnmount(() => { disposed = true; });

    return {
        region: computed(() => active.value?.region ?? country),
        sections: computed(() => ({ ...active.value?.sections })),
        handleMapRouteChange: ({ current, routes, regionNames }) => {
            selectRegion(current.level === 'country' ? country : { ...current, routes, regionNames });
        },
        retrySection: key => loadSection(active.value, key)
    };
};

export const useDashboardCharts = (screen, dashboard, chartConfigs, filterSources = []) => {
    const charts = new Map();
    let resizeObserver;
    let resizeFrame;

    const renderCharts = () => {
        if (!dashboard.value || !screen.value) return;
        const scale = parseFloat(getComputedStyle(screen.value).fontSize) / 16;
        for (const [element, option] of chartConfigs) {
            const container = element.value;
            if (!container?.clientWidth || !container.clientHeight) continue;

            const chartOption = option(dashboard.value, scale, container.clientWidth, container.clientHeight);
            let chart = charts.get(container);
            if (!chartOption) {
                chart?.clear();
                continue;
            }
            if (chart) chart.resize();
            else {
                chart = echarts.init(container);
                charts.set(container, chart);
            }
            chart.setOption(chartOption, true);
        }
    };

    const scheduleRender = () => {
        cancelAnimationFrame(resizeFrame);
        resizeFrame = requestAnimationFrame(renderCharts);
    };

    watch([dashboard, ...filterSources], scheduleRender, { flush: 'post' });

    onMounted(() => {
        if (typeof ResizeObserver !== 'undefined') {
            resizeObserver = new ResizeObserver(scheduleRender);
            chartConfigs.forEach(([element]) => resizeObserver.observe(element.value));
        } else {
            window.addEventListener('resize', scheduleRender);
        }
    });

    onBeforeUnmount(() => {
        resizeObserver?.disconnect();
        window.removeEventListener('resize', scheduleRender);
        cancelAnimationFrame(resizeFrame);
        charts.forEach(chart => chart.dispose());
    });
};
