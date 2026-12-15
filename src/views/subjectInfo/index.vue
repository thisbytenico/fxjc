<template>
    <div ref="screen" class="dashboard-screen subject-screen" lang="zh-CN">
        <DashboardHeader :target="screen" label="主体信息大屏" />

        <main class="subject-grid" :aria-busy="loading">
            <DashboardPanel title="主体基本情况" class="overview-panel">
                <div class="overview-body panel-body">
                    <div class="dashboard-total">
                        <span>主体总数(家)</span>
                        <strong>{{ formatNumber(dashboard?.overview.total) }}</strong>
                    </div>
                    <div class="industry-block">
                        <h3>按行业统计主体数量</h3>
                        <div ref="industryChart" class="dashboard-chart" role="img" aria-label="按行业统计主体数量柱状图"></div>
                    </div>
                    <div class="registration-block">
                        <h3>按注册类型统计主体数量</h3>
                        <div class="registration-content">
                            <div ref="registrationChart" class="dashboard-chart" role="img" aria-label="按注册类型统计主体数量饼图"></div>
                            <ul class="registration-legend">
                                <li v-for="(item, index) in dashboard?.overview.registrationTypes" :key="item.name">
                                    <i :style="{ backgroundColor: registrationColors[index % registrationColors.length] }" aria-hidden="true"></i>
                                    <span>{{ item.name }}：{{ item.value }}</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </DashboardPanel>

            <DashboardPanel title="主体分布地图" class="distribution-panel">
                <DashboardMap
                    :national="nationalDashboard"
                    :dashboard="dashboard"
                    :load-region-data="loadMapRegion"
                    :resolve-region-code="resolveRegionCode"
                    :error-message="loadError"
                    loading-message="主体信息加载中…"
                    @route-change="handleMapRouteChange"
                    @retry="loadNationalDashboard"
                />
            </DashboardPanel>

            <DashboardPanel title="主体注册趋势" class="trend-panel">
                <div class="trend-body panel-body">
                    <p class="trend-summary" v-if="hasTrend && dashboard.registrationTrend.growthRate != null">
                        累计主体规模较去年全年{{ growthDescription }}<strong>{{ growthPercent }}</strong>
                    </p>
                    <p v-if="dashboard && !hasTrend" class="trend-empty" role="status">
                        {{ dashboard.registrationTrend ? '暂无注册趋势数据' : '主体注册趋势加载失败' }}
                    </p>
                    <div v-show="hasTrend" ref="trendChart" class="dashboard-chart" role="img" aria-label="主体注册趋势折线图"></div>
                </div>
            </DashboardPanel>

            <DashboardPanel title="认证主体情况" class="certification-panel">
                <div class="certification-body panel-body">
                    <div class="dashboard-total">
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
            </DashboardPanel>

            <DashboardPanel title="主体地区排行" class="ranking-panel">
                <div class="ranking-body panel-body">
                    <h3>按地区统计主体数量</h3>
                    <div ref="rankingChart" class="dashboard-chart" role="img" aria-label="按地区统计主体数量排行柱状图"></div>
                </div>
            </DashboardPanel>
        </main>
    </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import DashboardMap from '@/components/Business/DashboardMap.vue';
import { formatNumber, useDashboardCharts, useRegionalDashboard } from '@/components/Business/dashboard';
import { USE_SUBJECT_INFO_MOCK } from '@/config/subjectInfo';
import { getSubjectInfoDashboard, resolveSubjectRegionCode } from '@/y_api/subjectInfo';
import DashboardHeader from '@/components/Business/DashboardHeader.vue';
import DashboardPanel from '@/components/Business/DashboardPanel.vue';
import { rankingOption } from '@/components/Business/chartOptions';
import { industryOption, registrationColors, registrationTypeOption, trendOption } from './charts';

const screen = ref(null);
const industryChart = ref(null);
const registrationChart = ref(null);
const trendChart = ref(null);
const rankingChart = ref(null);
const resolveRegionCode = USE_SUBJECT_INFO_MOCK ? null : resolveSubjectRegionCode;
const growthDescription = computed(() => {
    const rate = dashboard.value?.registrationTrend?.growthRate;
    if (rate > 0) return '增长';
    return rate < 0 ? '下降' : '保持稳定';
});
const growthPercent = computed(() => {
    const rate = dashboard.value?.registrationTrend?.growthRate;
    return rate ? `${formatNumber(Math.abs(rate))}%` : '';
});
const { nationalDashboard, dashboard, loading, loadError, loadNationalDashboard, loadMapRegion, handleMapRouteChange } =
    useRegionalDashboard(getSubjectInfoDashboard, '主体信息加载失败');
const hasTrend = computed(() => dashboard.value?.registrationTrend?.points.length > 0);

const chartConfigs = [
    [industryChart, (data, scale) => industryOption(data.overview.industries, scale)],
    [registrationChart, data => registrationTypeOption(data.overview.registrationTypes)],
    [trendChart, (data, scale) => data.registrationTrend && trendOption(data.registrationTrend.points, scale)],
    [rankingChart, (data, scale, width) => rankingOption(data.regionalRanking, width, scale, { showValue: true })]
];
useDashboardCharts(screen, dashboard, chartConfigs);
</script>

<style scoped src="./screen.css"></style>
