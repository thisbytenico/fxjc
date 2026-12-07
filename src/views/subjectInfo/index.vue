<template>
    <div ref="screen" class="subject-screen" lang="zh-CN">
        <header class="subject-header">
            <h1>国家农产品质量安全追溯管理信息平台—分析决策</h1>
            <nav aria-label="分析决策导航">
                <RouterLink class="nav-item is-active" :to="{ name: 'subjectInfo' }" aria-current="page">主体信息</RouterLink>
                <RouterLink class="nav-item" :to="{ name: 'dataAnalysis' }">业务信息</RouterLink>
                <button class="nav-item" type="button" disabled title="共享信息暂未开放">共享信息</button>
            </nav>
            <FullscreenButton class="screen-expand" :target="screen" label="主体信息大屏" />
        </header>

        <main class="subject-grid" :aria-busy="loading">
            <SubjectPanel title="主体基本情况" class="overview-panel">
                <div class="overview-body panel-body">
                    <div class="subject-total">
                        <span>主体总数(家)</span>
                        <strong>{{ formatNumber(dashboard?.overview.total) }}</strong>
                    </div>
                    <div class="industry-block">
                        <h3>按行业统计主体数量</h3>
                        <div ref="industryChart" class="subject-chart" role="img" aria-label="按行业统计主体数量柱状图"></div>
                    </div>
                    <div class="registration-block">
                        <h3>按注册类型统计主体数量</h3>
                        <div class="registration-content">
                            <div ref="registrationChart" class="subject-chart" role="img" aria-label="按注册类型统计主体数量饼图"></div>
                            <ul class="registration-legend">
                                <li v-for="(item, index) in dashboard?.overview.registrationTypes" :key="item.name">
                                    <i :style="{ backgroundColor: registrationColors[index % registrationColors.length] }" aria-hidden="true"></i>
                                    <span>{{ item.name }}：{{ item.value }}</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </SubjectPanel>

            <SubjectPanel title="主体分布地图" class="distribution-panel">
                <RegionDrilldownMap
                    v-if="nationalDashboard"
                    :data="nationalDashboard.map.values"
                    :load-region-data="loadMapRegion"
                    :colors="mapColors"
                    :appearance="mapAppearance"
                    :show-pedestal="false"
                    breadcrumb-label="当前位置"
                    @route-change="handleMapRouteChange"
                />
                <div v-if="mapLegend.length" class="map-legend" aria-label="地图主体数量色阶">
                    <div class="map-legend-ramp" :style="{ background: mapGradient }"></div>
                    <span v-for="tick in mapLegend" :key="tick.position" class="map-legend-tick" :style="{ top: `${tick.position}%` }">
                        {{ formatNumber(tick.value) }}
                    </span>
                </div>
                <div v-if="!nationalDashboard" class="dashboard-status">
                    <p :role="loadError ? 'alert' : 'status'">{{ loadError || '主体信息加载中…' }}</p>
                    <button v-if="loadError" type="button" @click="loadNationalDashboard">重试</button>
                </div>
            </SubjectPanel>

            <SubjectPanel title="主体注册趋势" class="trend-panel">
                <div class="trend-body panel-body">
                    <p class="trend-summary" v-if="dashboard">
                        近3年主体累计数量{{ growthDescription }}<strong>{{ growthPercent }}</strong>
                    </p>
                    <div ref="trendChart" class="subject-chart" role="img" aria-label="主体注册趋势折线图"></div>
                </div>
            </SubjectPanel>

            <SubjectPanel title="认证主体情况" class="certification-panel">
                <div class="certification-body panel-body">
                    <div class="subject-total">
                        <span>认证主体总数(家)</span>
                        <strong>{{ formatNumber(dashboard?.certifications.total) }}</strong>
                    </div>
                    <div class="certification-table">
                        <table aria-label="认证主体数量明细">
                            <thead><tr><th scope="col">序号</th><th scope="col">认证类型</th><th scope="col">主体数量</th></tr></thead>
                            <tbody>
                                <tr v-for="(item, index) in dashboard?.certifications.types" :key="item.name">
                                    <td>{{ index + 1 }}</td><td>{{ item.name }}</td><td>{{ formatNumber(item.value) }}</td>
                                </tr>
                                <tr v-if="dashboard && !dashboard.certifications.types.length"><td colspan="3">暂无数据</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </SubjectPanel>

            <SubjectPanel title="主体地区排行" class="ranking-panel">
                <div class="ranking-body panel-body">
                    <h3>按地区统计主体数量</h3>
                    <div ref="rankingChart" class="subject-chart" role="img" aria-label="按地区统计主体数量排行柱状图"></div>
                </div>
            </SubjectPanel>
        </main>
    </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import * as echarts from 'echarts';
import RegionDrilldownMap from '@/components/Business/RegionDrilldownMap.vue';
import { getSubjectInfoDashboard } from '@/y_api/subjectInfo';
import FullscreenButton from './FullscreenButton.vue';
import SubjectPanel from './SubjectPanel.vue';
import { industryOption, rankingOption, registrationColors, registrationTypeOption, trendOption } from './charts';

const country = { adcode: '100000', level: 'country', name: '全国' };
const mapColors = ['#d7f6ff', '#a9ddff', '#6bb7ff', '#4ca4ff', '#3589f0'];
const mapGradient = `linear-gradient(to top, ${mapColors.join(', ')})`;
const countryLabels = {
    新疆: '新疆维吾尔自治区',
    内蒙古: '内蒙古自治区',
    河北: '河\n北',
    山西: '山\n西',
    陕西: '陕\n西',
    甘肃: '甘\n肃',
    江苏: '江\n苏',
    安徽: '安\n徽',
    南海诸岛: ''
};
const mapAppearance = {
    countryZoom: 1,
    countryCenter: [104.3, 35.8],
    countryBoundingCoords: [[73.5, 53.56], [135.1, 18]],
    countryLayoutCenter: ['53%', '51%'],
    countryLayoutSize: (width, height) => Math.min(width * .71, height * 1.213),
    countryAspectScale: .75,
    countryFontSize: (width, height) => Math.max(8, Math.min(14, width / 76, height / 39)),
    countryLabelFormatter: ({ name }) => countryLabels[name] ?? name,
    borderColor: '#1674d9',
    borderWidth: .75,
    labelStyle: { color: '#061320', fontWeight: 'bold', textBorderColor: '#bce2fa', textBorderWidth: 1, textShadowBlur: 0 },
    southChinaSeaInsetStyle: { areaColor: '#e4efff', borderColor: '#afd7ff', borderWidth: .35 }
};

const screen = ref(null);
const industryChart = ref(null);
const registrationChart = ref(null);
const trendChart = ref(null);
const rankingChart = ref(null);
const nationalDashboard = shallowRef(null);
const dashboard = shallowRef(null);
const loading = ref(true);
const loadError = ref('');
const regionRequests = new Map();
const numberFormat = new Intl.NumberFormat('zh-CN');
const formatNumber = value => value == null ? '—' : numberFormat.format(value);
const growthDescription = computed(() => {
    const rate = dashboard.value?.registrationTrend.growthRate;
    if (rate > 0) return '稳步上涨';
    return rate < 0 ? '下降' : '保持稳定';
});
const growthPercent = computed(() => {
    const rate = dashboard.value?.registrationTrend.growthRate;
    return rate ? `${formatNumber(Math.abs(rate))}%` : '';
});
const mapLegend = computed(() => {
    const values = dashboard.value?.map.values ?? [];
    const max = Math.max(0, ...values.map(item => item.value));
    if (!max) return [];
    return [0, 20, 40, 100].map(position => ({
        position,
        value: Math.round(max * (1 - position / 100))
    })).filter((tick, index, ticks) => index === 0 || tick.value !== ticks[index - 1].value);
});

let disposed = false;
const loadNationalDashboard = async () => {
    loadError.value = '';
    loading.value = true;
    try {
        const data = await getSubjectInfoDashboard(country);
        if (disposed) return;
        nationalDashboard.value = data;
        dashboard.value = data;
    } catch (error) {
        loadError.value = error.message || '主体信息加载失败';
    } finally {
        loading.value = false;
    }
};

const regionKey = ({ level, adcode }) => `${level}:${adcode}`;
const loadMapRegion = async region => {
    const key = regionKey(region);
    if (!regionRequests.has(key)) {
        const request = getSubjectInfoDashboard(region).catch(error => {
            regionRequests.delete(key);
            throw error;
        });
        regionRequests.set(key, request);
    }
    const data = await regionRequests.get(key);
    return data.map.values;
};

const handleMapRouteChange = async ({ current }) => {
    dashboard.value = current.level === 'country'
        ? nationalDashboard.value
        : await regionRequests.get(regionKey(current));
};

const chartConfigs = [
    [industryChart, (data, scale) => industryOption(data.overview.industries, scale)],
    [registrationChart, data => registrationTypeOption(data.overview.registrationTypes)],
    [trendChart, (data, scale) => trendOption(data.registrationTrend.points, scale)],
    [rankingChart, (data, scale, width) => rankingOption(data.regionalRanking, width, scale)]
];
const charts = new Map();
let resizeObserver;
let resizeFrame;

const renderCharts = () => {
    if (!dashboard.value || !screen.value) return;
    const scale = parseFloat(getComputedStyle(screen.value).fontSize) / 16;
    for (const [element, option] of chartConfigs) {
        const container = element.value;
        if (!container?.clientWidth || !container.clientHeight) continue;

        let chart = charts.get(container);
        if (chart) chart.resize();
        else {
            chart = echarts.init(container);
            charts.set(container, chart);
        }
        chart.setOption(option(dashboard.value, scale, container.clientWidth), true);
    }
};

const scheduleRender = () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(renderCharts);
};

watch(dashboard, scheduleRender, { flush: 'post' });

onMounted(() => {
    if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(scheduleRender);
        chartConfigs.forEach(([element]) => resizeObserver.observe(element.value));
    } else {
        window.addEventListener('resize', scheduleRender);
    }
    loadNationalDashboard();
});

onBeforeUnmount(() => {
    disposed = true;
    resizeObserver?.disconnect();
    window.removeEventListener('resize', scheduleRender);
    cancelAnimationFrame(resizeFrame);
    charts.forEach(chart => chart.dispose());
});
</script>

<style scoped src="./screen.css"></style>
