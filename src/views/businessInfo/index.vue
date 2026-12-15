<template>
    <div ref="screen" class="dashboard-screen business-screen" lang="zh-CN">
        <DashboardHeader :target="screen" label="业务信息大屏" />

        <main class="business-grid" :aria-busy="loading">
            <DashboardPanel title="主体基本情况" class="overview-panel">
                <div class="panel-body business-panel-body overview-body">
                    <div class="dashboard-total">
                        <span>主体总数(家)</span>
                        <strong>{{ formatNumber(dashboard?.overview.total) }}</strong>
                    </div>
                    <h3>按行业统计业务数量</h3>
                    <div class="industry-content">
                        <div ref="industryChart" class="dashboard-chart" role="img" aria-label="按行业统计业务数量饼图"></div>
                        <ul class="industry-legend">
                            <li v-for="(item, index) in dashboard?.overview.industries" :key="item.name">
                                <i :style="{ backgroundColor: industryLegendColors[index % industryLegendColors.length] }" aria-hidden="true"></i>
                                <span>{{ item.name }}：{{ item.value }}</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </DashboardPanel>

            <DashboardPanel v-for="panel in productPanels" :key="panel.key" :title="panel.title" :class="panel.className">
                <div class="panel-body business-panel-body product-body">
                    <div class="dashboard-total">
                        <span>{{ panel.totalLabel }}</span>
                        <strong>{{ formatNumber(dashboard?.[panel.key].total) }}</strong>
                    </div>
                    <div class="product-heading">
                        <h3>{{ panel.chartTitle }}</h3>
                        <div class="industry-filters" role="group" :aria-label="`${panel.title}行业筛选`">
                            <button
                                v-for="industry in BUSINESS_INDUSTRIES"
                                :key="industry.key"
                                type="button"
                                :aria-pressed="panel.filter.value === industry.key"
                                @click="panel.filter.value = industry.key"
                            >{{ industry.label }}</button>
                        </div>
                    </div>
                    <div :ref="element => panel.chart.value = element" class="dashboard-chart" role="img" :aria-label="panel.chartTitle"></div>
                </div>
            </DashboardPanel>

            <DashboardPanel title="业务数据分布地图" class="distribution-panel">
                <DashboardMap
                    :national="nationalDashboard"
                    :dashboard="dashboard"
                    :appearance="mapAppearance"
                    :load-region-data="loadMapRegion"
                    :error-message="loadError"
                    aria-label="全国业务数据分布地图，点击行政区可下钻"
                    value-label="业务数量"
                    value-unit=""
                    loading-message="业务信息加载中…"
                    @route-change="handleMapRouteChange"
                    @retry="loadNationalDashboard"
                />
            </DashboardPanel>

            <DashboardPanel title="标识信息" class="labels-panel">
                <div class="panel-body business-panel-body labels-body">
                    <div v-for="panel in labelPanels" :key="panel.key" class="label-block" :class="panel.className">
                        <div class="dashboard-total">
                            <span>{{ panel.totalLabel }}</span>
                            <strong :title="formatNumber(dashboard?.labels[panel.key].total)">{{ formatNumber(dashboard?.labels[panel.key].total) }}</strong>
                        </div>
                        <h3>{{ panel.chartTitle }}</h3>
                        <div :ref="element => panel.chart.value = element" class="dashboard-chart" role="img" :aria-label="panel.chartTitle"></div>
                    </div>
                </div>
            </DashboardPanel>

            <DashboardPanel title="业务数据地区排行" class="ranking-panel">
                <div class="panel-body ranking-body">
                    <div class="ranking-heading">
                        <h3>{{ rankingMetric.title }}</h3>
                        <div class="ranking-filters" role="group" aria-label="地区排行指标筛选">
                            <button
                                v-for="metric in rankingMetrics"
                                :key="metric.key"
                                type="button"
                                :aria-pressed="rankingMetric.key === metric.key"
                                @click="rankingMetric = metric"
                            >{{ metric.label }}</button>
                        </div>
                    </div>
                    <div v-show="rankingRows.length" ref="rankingChart" class="dashboard-chart" role="img" :aria-label="`${rankingMetric.title}柱状图`"></div>
                    <p v-if="dashboard && !rankingRows.length" class="ranking-empty" role="status">暂无{{ rankingMetric.label }}数据</p>
                </div>
            </DashboardPanel>
        </main>
    </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import DashboardHeader from '@/components/Business/DashboardHeader.vue';
import DashboardMap from '@/components/Business/DashboardMap.vue';
import DashboardPanel from '@/components/Business/DashboardPanel.vue';
import { rankingOption } from '@/components/Business/chartOptions';
import { formatNumber, useDashboardCharts, useRegionalDashboard } from '@/components/Business/dashboard';
import { BUSINESS_INDUSTRIES } from '@/config/businessInfo';
import { getBusinessInfoDashboard } from '@/y_api/businessInfo';
import { industryLegendColors, industryPieOption, printRankingOption, productOption } from './charts';

const screen = ref(null);
const industryChart = ref(null);
const rankingChart = ref(null);
const rankingMetrics = [
    { key: 'regionalRanking', label: '业务总数', title: '按地区统计业务数量' },
    { key: 'stockMovementRanking', label: '出库入库总数', title: '按地区统计出库入库总数' }
];
const rankingMetric = ref(rankingMetrics[0]);
const productPanels = [
    {
        key: 'traceProducts', className: 'trace-panel', title: '追溯产品情况', totalLabel: '追溯产品种类总数(种)',
        chartTitle: '按产品统计出库批次', palette: 'yellow', chart: ref(null), filter: ref('all')
    },
    {
        key: 'scanQueries', className: 'scan-panel', title: '扫码查询情况', totalLabel: '扫码查询总次数(次)',
        chartTitle: '按产品统计扫码次数', palette: 'blue', chart: ref(null), filter: ref('all')
    }
];
const labelPanels = [
    {
        key: 'printed', className: 'print-labels', totalLabel: '打印追溯标识(次)',
        chartTitle: '按地区统计打印标识次数', colors: ['#27592c', '#78fc9a'], chart: ref(null)
    },
    {
        key: 'certificates', className: 'print-certificates', totalLabel: '打印承诺达标合格证(次)',
        chartTitle: '按地区统计打印承诺达标合格证次数', colors: ['#11626d', '#10e5ff'], chart: ref(null)
    }
];
const mapAppearance = {
    countryLayoutCenter: ['47%', '54%'],
    countryLayoutSize: (width, height) => Math.min(width * .685, height * 1.04)
};

const { nationalDashboard, dashboard, loading, loadError, loadNationalDashboard, loadMapRegion, handleMapRouteChange } =
    useRegionalDashboard(getBusinessInfoDashboard, '业务信息加载失败');
const rankingRows = computed(() => dashboard.value?.[rankingMetric.value.key] ?? []);

const chartConfigs = [
    [industryChart, (data, scale, width, height) => industryPieOption(data.overview.industries, scale, Math.min(width, height))],
    ...productPanels.map(({ key, chart, filter, palette }) => [
        chart, (data, scale) => productOption(data[key].productsByIndustry[filter.value], scale, palette)
    ]),
    ...labelPanels.map(({ key, chart, colors }) => [
        chart, (data, scale) => printRankingOption(data.labels[key].ranking, scale, ...colors)
    ]),
    [rankingChart, (_data, scale, width) => rankingOption(rankingRows.value, width, scale, { showValue: true })]
];
useDashboardCharts(screen, dashboard, chartConfigs, [...productPanels.map(panel => panel.filter), rankingMetric]);
</script>

<style scoped src="./screen.css"></style>
