<template>
    <div ref="screen" class="dashboard-screen subject-screen" lang="zh-CN">
        <DashboardHeader :target="screen" label="主体信息大屏" />

        <main class="subject-grid">
            <DashboardPanel title="主体基本情况" class="overview-panel">
                <div class="overview-body panel-body">
                    <div class="dashboard-total">
                        <span>主体总数(家)</span>
                        <strong>{{ formatNumber(sections.overview?.data?.total) }}</strong>
                    </div>
                    <p v-if="sections.overview?.error" class="dashboard-section-status" role="alert">{{ sections.overview.error }}</p>
                    <div class="industry-block">
                        <h3>按行业统计主体数量</h3>
                        <div ref="industryChart" class="dashboard-chart" role="img" aria-label="按行业统计主体数量柱状图"></div>
                    </div>
                    <div class="registration-block">
                        <h3>按注册类型统计主体数量</h3>
                        <div class="registration-content">
                            <div ref="registrationChart" class="dashboard-chart" role="img" aria-label="按注册类型统计主体数量饼图"></div>
                            <ul class="registration-legend">
                                <li v-for="(item, index) in sections.overview?.data?.registrationTypes" :key="item.name">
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
                    :values="mapValues"
                    :loading="!sections.area?.data && !sections.area?.error"
                    :resolve-region-code="resolveSubjectRegionCode"
                    :error-message="sections.area?.error"
                    loading-message="主体信息加载中…"
                    @route-change="handleMapRouteChange"
                    @retry="retrySection('area')"
                />
            </DashboardPanel>

            <DashboardPanel title="主体注册趋势" class="trend-panel">
                <div class="trend-body panel-body">
                    <p class="trend-summary" v-if="hasTrend && sections.registrationTrend.data.growthRate != null">
                        累计主体规模较去年全年{{ growthDescription }}<strong>{{ growthPercent }}</strong>
                    </p>
                    <p v-if="!hasTrend" class="trend-empty" :role="sections.registrationTrend?.error ? 'alert' : 'status'">
                        {{ sections.registrationTrend?.error || (sections.registrationTrend?.data ? '暂无注册趋势数据' : '加载中…') }}
                    </p>
                    <div v-show="hasTrend" ref="trendChart" class="dashboard-chart" role="img" aria-label="主体注册趋势折线图"></div>
                </div>
            </DashboardPanel>

            <DashboardPanel title="认证主体情况" class="certification-panel">
                <div class="certification-body panel-body">
                    <div class="dashboard-total">
                        <span>认证主体总数(家)</span>
                        <strong>{{ formatNumber(sections.certifications?.data?.total) }}</strong>
                    </div>
                    <p v-if="sections.certifications?.error" class="dashboard-section-status" role="alert">{{ sections.certifications.error }}</p>
                    <div class="certification-table">
                        <table aria-label="认证主体数量明细">
                            <thead><tr><th scope="col">序号</th><th scope="col">认证类型</th><th scope="col">主体数量</th></tr></thead>
                            <tbody>
                                <tr v-for="(item, index) in sections.certifications?.data?.types" :key="item.name">
                                    <td>{{ index + 1 }}</td><td>{{ item.name }}</td><td>{{ formatNumber(item.value) }}</td>
                                </tr>
                                <tr v-if="sections.certifications?.data && !sections.certifications.data.types.length"><td colspan="3">暂无数据</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </DashboardPanel>

            <DashboardPanel title="主体地区排行" class="ranking-panel">
                <div class="ranking-body panel-body">
                    <h3>按地区统计主体数量</h3>
                    <p v-if="!sections.area?.data" class="dashboard-section-status" :role="sections.area?.error ? 'alert' : 'status'">
                        {{ sections.area?.error || '加载中…' }}
                    </p>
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
import { isMockEnabled } from '@/router';
import { getMapValues, resolveRegionCode } from '@/y_api/regionalAnalysis';
import { getSubjectInfoRequests } from '@/y_api/subjectInfo';
import DashboardHeader from '@/components/Business/DashboardHeader.vue';
import DashboardPanel from '@/components/Business/DashboardPanel.vue';
import { rankingOption } from '@/components/Business/chartOptions';
import { industryOption, registrationColors, registrationTypeOption, trendOption } from './charts';

const screen = ref(null);
const industryChart = ref(null);
const registrationChart = ref(null);
const trendChart = ref(null);
const rankingChart = ref(null);
const { region, sections, handleMapRouteChange, retrySection } = useRegionalDashboard(getSubjectInfoRequests);
const resolveSubjectRegionCode = isMockEnabled() ? null : resolveRegionCode;
const growthDescription = computed(() => {
    const rate = sections.value.registrationTrend?.data?.growthRate;
    if (rate > 0) return '增长';
    return rate < 0 ? '下降' : '保持稳定';
});
const growthPercent = computed(() => {
    const rate = sections.value.registrationTrend?.data?.growthRate;
    return rate ? `${formatNumber(Math.abs(rate))}%` : '';
});
const hasTrend = computed(() => sections.value.registrationTrend?.data?.points.length > 0);
const mapValues = computed(() => {
    const { area, overview } = sections.value;
    if (!area?.data) return undefined;
    const { map, ranking, total } = area.data;
    return map?.values ?? getMapValues(region.value, ranking, overview?.data?.total ?? total);
});

const chartConfigs = [
    [industryChart, ({ overview }, scale) => overview?.data && industryOption(overview.data.industries, scale)],
    [registrationChart, ({ overview }) => overview?.data && registrationTypeOption(overview.data.registrationTypes)],
    [trendChart, ({ registrationTrend }, scale) => registrationTrend?.data && trendOption(registrationTrend.data.points, scale)],
    [rankingChart, ({ area }, scale, width) => area?.data && rankingOption(area.data.ranking, width, scale, { showValue: true })]
];
useDashboardCharts(screen, sections, chartConfigs);
</script>

<style scoped src="./screen.css"></style>
