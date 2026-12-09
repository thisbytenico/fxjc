import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import * as echarts from 'echarts';
import './dashboard.css';

const country = { adcode: '100000', level: 'country', name: '全国' };
const numberFormat = new Intl.NumberFormat('zh-CN');

export const formatNumber = value => value == null ? '—' : numberFormat.format(value);

export const useRegionalDashboard = (getDashboard, errorText) => {
    const nationalDashboard = shallowRef(null);
    const dashboard = shallowRef(null);
    const loading = ref(true);
    const loadError = ref('');
    const regions = new Map();
    let disposed = false;

    const loadNationalDashboard = async () => {
        loadError.value = '';
        loading.value = true;
        try {
            const data = await getDashboard(country);
            if (disposed) return;
            nationalDashboard.value = data;
            dashboard.value = data;
        } catch (error) {
            loadError.value = error.message || errorText;
        } finally {
            loading.value = false;
        }
    };

    const regionKey = ({ level, adcode, name }) => `${level}:${adcode || name}`;
    const loadMapRegion = async region => {
        const key = regionKey(region);
        if (!regions.has(key)) {
            const entry = {
                request: getDashboard(region).then(data => {
                    entry.data = data;
                    return data;
                }).catch(error => {
                    regions.delete(key);
                    throw error;
                })
            };
            regions.set(key, entry);
        }
        const data = await regions.get(key).request;
        return data.map.values;
    };

    const handleMapRouteChange = ({ current }) => {
        const data = current.level === 'country' ? nationalDashboard.value : regions.get(regionKey(current))?.data;
        if (data) dashboard.value = data;
    };

    onMounted(loadNationalDashboard);
    onBeforeUnmount(() => { disposed = true; });

    return { nationalDashboard, dashboard, loading, loadError, loadNationalDashboard, loadMapRegion, handleMapRouteChange };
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
            if (!chartOption) continue;
            let chart = charts.get(container);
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
