<template>
    <div id="sharedBoard" ref="screen" class="shared-board" lang="zh-CN"
        :class="expandedPanel && `shared-board--${expandedPanel}-expanded`" :style="boardStyle">
        <DashboardHeader class="shared-info-header" :target="screen" label="共享信息大屏" />

        <main class="shared-board__content" :aria-busy="loading">
            <section class="shared-board__top">
                <SharedBoardPanel title="各省级平台网络链路状态监测" class="board-panel--network"
                    :expanded="expandedPanel === 'network'" @toggle="togglePanel('network')">
                    <div class="metric-list metric-list--network">
                        <div v-for="item in networkMetrics" :key="item.key" class="metric-item">
                            <div class="metric-visual" :class="`metric-visual--${item.key}`">
                                <strong>{{ item.value ?? '—' }}</strong>
                            </div>
                            <span>{{ item.label }}</span>
                        </div>
                    </div>
                    <div class="province-grid province-grid--network">
                        <button v-for="item in networkPlatforms" :key="item.code" type="button" class="province-card"
                            :class="{ 'is-error': item.linkStatus === 'offline', 'is-unavailable': item.linkStatus === 'unavailable' }"
                            :aria-label="item.name + '，' + (linkLabels[item.linkStatus] ?? '状态未知')" @click="openDetail(item)">
                            <span :class="{ 'province-name--long': item.name?.length > 6 }">{{ item.name }}</span>
                            <i aria-hidden="true"></i>
                        </button>
                    </div>
                </SharedBoardPanel>

                <SharedBoardPanel title="各省级平台数据共享状态监测" class="board-panel--sharing"
                    :expanded="expandedPanel === 'sharing'" @toggle="togglePanel('sharing')">
                    <div class="metric-list metric-list--sharing">
                        <div v-for="(item, index) in sharingMetrics" :key="item.status" class="metric-item">
                            <div class="metric-visual" :class="`metric-visual--share-${index + 1}`">
                                <strong>{{ item.value ?? '—' }}</strong>
                            </div>
                            <span class="sharing-legend">
                                <span>{{ item.label }}</span>
                                <span>{{ shareLabels[item.status] }}</span>
                            </span>
                        </div>
                    </div>
                    <div class="province-grid province-grid--sharing">
                        <button v-for="item in sharingPlatforms" :key="item.code" type="button"
                            class="share-card" :class="`share-card--${item.shareStatus}`"
                            :aria-label="item.name + '，' + (shareLabels[item.shareStatus] ?? '状态未知')" @click="openDetail(item)">
                            <i aria-hidden="true"></i><span :class="{ 'province-name--long': item.name?.length > 6 }">{{ item.name }}</span>
                        </button>
                    </div>
                </SharedBoardPanel>

                <SharedBoardPanel title="各省级平台共享信息实时动态" class="board-panel--activity"
                    :expanded="expandedPanel === 'activity'" @toggle="togglePanel('activity')">
                    <div class="activity-table">
                        <div class="activity-row activity-row--head">
                            <span class="activity-sequence">序号</span><span>省级平台</span>
                            <span class="activity-content-heading">操作内容</span><span>时间</span>
                        </div>
                        <div class="activity-viewport" :class="{ 'is-scrollable': activities.length > 8 }"
                            tabindex="0" aria-label="共享信息实时动态">
                            <div class="activity-track">
                                <div v-for="(item, index) in scrollingActivities" :key="index" class="activity-row"
                                    :class="{ 'activity-row--clone': index >= activities.length }"
                                    :aria-hidden="index >= activities.length ? 'true' : undefined">
                                    <span class="activity-sequence">{{ String(index % activities.length + 1).padStart(2, '0') }}</span>
                                    <span>{{ item.platformName }}</span>
                                    <span class="activity-content" :title="item.content"><span>{{ item.content }}</span></span>
                                    <time :title="item.time">{{ expandedPanel === 'activity' ? String(item.time ?? '').slice(0, 16) : item.time }}</time>
                                </div>
                            </div>
                        </div>
                    </div>
                </SharedBoardPanel>
            </section>

            <SharedBoardPanel title="各省份数据共享信息监测" class="board-panel--data"
                :expanded="expandedPanel === 'data'" @toggle="togglePanel('data')">
                <div class="data-toolbar">
                    <div class="view-tabs" role="group" aria-label="展示方式">
                        <button v-for="mode in modes" :key="mode.key" type="button"
                            :aria-pressed="viewMode === mode.key" :class="{ 'is-active': viewMode === mode.key }"
                            @click="viewMode = mode.key">{{ mode.label }}</button>
                    </div>
                    <div v-show="viewMode === 'query'" class="query-dates" role="group" aria-label="选择共享日期">
                        <span aria-hidden="true">选择共享日期</span>
                        <label class="query-date">
                            <span aria-hidden="true">{{ startDate || '开始日期' }}</span>
                            <input v-model="startDate" type="date" aria-label="共享开始日期"
                                @click="openDatePicker" @keydown="openDatePicker" @change="runQuery">
                        </label>
                        <label class="query-date">
                            <span aria-hidden="true">{{ endDate || '结束日期' }}</span>
                            <input v-model="endDate" type="date" aria-label="共享结束日期"
                                @click="openDatePicker" @keydown="openDatePicker" @change="runQuery">
                        </label>
                    </div>
                </div>

                <div v-show="viewMode === 'chart'" class="charts-wrap">
                    <div v-for="chart in charts" :key="chart.field" :ref="element => chart.element.value = element"
                        class="shared-chart" role="img" :aria-label="`${chart.title}柱状图`"></div>
                </div>

                <StatisticsTable v-show="viewMode === 'table'" :rows="statisticsRows" />
                <StatisticsTable v-show="viewMode === 'query'" query :rows="hasQueryDates ? queryRows : statisticsRows"
                    :range-label="hasQueryDates ? queryRangeLabel : '全部共享日期'"
                    :loading="hasQueryDates ? queryLoading : pendingSources.has('statistics')"
                    :message="hasQueryDates ? queryMessage : (failedSources.has('statistics') ? '共享数据加载失败' : '暂无共享数据')"
                    :failed="hasQueryDates && queryFailed" @retry="runQuery" />
            </SharedBoardPanel>
        </main>

        <div v-if="loadError" class="board-error" role="status">
            {{ hasData ? '部分共享信息加载或刷新失败' : '共享信息加载失败' }}
            <button class="query-retry" type="button" @click="retryFailed">重试</button>
        </div>

        <dialog ref="detailDialog" class="detail-modal" aria-labelledby="platform-detail-title"
            @click.self="detailDialog.close()" @close="detailPlatform = null">
            <section v-if="detailPlatform" class="detail-modal__dialog">
                <header class="detail-modal__header">
                    <h3 id="platform-detail-title">省级平台监测详情</h3>
                    <button class="detail-modal__close" type="button" title="关闭" aria-label="关闭" autofocus
                        @click="detailDialog.close()">×</button>
                </header>
                <dl>
                    <div><dt>省级追溯平台名称：</dt><dd>{{ detailPlatform.platformName || '—' }}</dd></div>
                    <div><dt>监测简称：</dt><dd>{{ detailPlatform.name }}</dd></div>
                    <div><dt>网络链路状态：</dt><dd :class="`status-${detailPlatform.linkStatus}`">{{ linkLabels[detailPlatform.linkStatus] ?? '—' }}</dd></div>
                    <div><dt>数据共享状态：</dt><dd :class="`status-${detailPlatform.shareStatus}`">{{ shareLabels[detailPlatform.shareStatus] ?? '—' }}</dd></div>
                    <div><dt>最后共享时间：</dt><dd>{{ detailPlatform.lastSharedTime || '—' }}</dd></div>
                    <div><dt>诊断说明：</dt><dd>{{ detailPlatform.diagnostic || '—' }}</dd></div>
                </dl>
            </section>
        </dialog>
    </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowRef } from 'vue';
import DashboardHeader from '@/components/Business/DashboardHeader.vue';
import { useDashboardCharts } from '@/components/Business/dashboard';
import { sharedInfoPolling } from '@/config/sharedInfo';
import { getSharedActivities, getSharedOverview, getSharedStatistics } from '@/y_api/sharedInfo';
import SharedBoardPanel from './SharedBoardPanel.vue';
import StatisticsTable from './StatisticsTable.vue';
import { chartOption } from './charts';
import { linkLabels, shareLabels } from './platforms';

const screen = ref(null);
const overview = shallowRef(null);
const statistics = shallowRef(null);
const activityItems = shallowRef(null);
const statisticsRows = computed(() => statistics.value?.rows ?? []);
const provinceStatistics = computed(() => statisticsRows.value.filter(row => !row.parentCode));
const sources = {
    overview: { data: overview, request: getSharedOverview },
    statistics: { data: statistics, request: getSharedStatistics },
    activities: { data: activityItems, request: getSharedActivities }
};
const pendingSources = reactive(new Set());
const failedSources = reactive(new Set());
const loading = computed(() => pendingSources.size > 0);
const loadError = computed(() => failedSources.size > 0);
const hasData = computed(() => Object.values(sources).some(source => source.data.value !== null));
const expandedPanel = ref(null);
const viewMode = ref('chart');
const modes = [
    { key: 'chart', label: '图表' }, { key: 'table', label: '数据表' }, { key: 'query', label: '数据查询' }
];
const charts = [
    { element: ref(null), field: 'totalSubject', title: '主体共享条数', colors: ['#f8cf35', '#d5a719', 'rgba(77, 68, 37, 0.72)'] },
    { element: ref(null), field: 'totalBusiness', title: '业务共享条数', colors: ['#75ddfb', '#3ca8d4', 'rgba(37, 82, 111, 0.82)'] }
];

const designPixels = [
    1, 1.5, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 16, 17, 18, 20, 21, 22, 24, 25, 26, 28, 30, 31, 32, 34,
    35, 36, 37, 39, 40, 41, 42, 44, 47, 48, 50, 52, 54, 58, 65, 66, 72, 80, 100, 106, 112, 120, 130, 620
];
const getScale = () => Math.max(.72, Math.min(window.innerWidth / 1920, window.innerHeight / 1080));
const scale = ref(getScale());
const updateScale = () => { scale.value = getScale(); };
const boardStyle = computed(() => Object.fromEntries(designPixels.map(value => [
    `--sb-${String(value).replace('.', '-')}`, `${value * scale.value}px`
])));

const networkPlatforms = computed(() => overview.value?.network.platforms ?? []);
const sharingPlatforms = computed(() => overview.value?.sharing.platforms ?? []);
const activities = computed(() => activityItems.value?.slice(0, 50) ?? []);
const scrollingActivities = computed(() => activities.value.length > 8 ? activities.value.concat(activities.value) : activities.value);
const networkMetrics = computed(() => [
    { key: 'total', label: '对接平台', value: overview.value?.network.totalCount },
    { key: 'online', label: linkLabels.online, value: overview.value?.network.normalCount },
    { key: 'offline', label: linkLabels.offline, value: overview.value?.network.abnormalCount },
    { key: 'unavailable', label: linkLabels.unavailable, value: overview.value?.network.noPlatformCount }
]);
const sharingMetrics = computed(() => [
    { status: 'normal', label: '绿色表示', value: overview.value?.sharing.normalCount },
    { status: 'warning', label: '黄色表示', value: overview.value?.sharing.warningCount },
    { status: 'danger', label: '红色表示', value: overview.value?.sharing.errorCount }
]);

const startDate = ref('');
const endDate = ref('');
const hasQueryDates = computed(() => Boolean(startDate.value || endDate.value));
const queryRows = shallowRef([]);
const queryRangeLabel = ref('');
const queryMessage = ref('');
const queryLoading = ref(false);
const queryFailed = ref(false);
let queryId = 0;

async function runQuery() {
    const id = ++queryId;
    const start = startDate.value;
    const end = endDate.value;
    queryRows.value = [];
    queryLoading.value = false;
    queryFailed.value = false;
    queryRangeLabel.value = '';
    if (!start || !end || start > end) {
        queryMessage.value = start && end ? '结束日期不能早于开始日期' : '请选择开始日期和结束日期';
        return;
    }

    queryRangeLabel.value = `${start} — ${end}`;
    queryLoading.value = true;
    try {
        const { rows } = await getSharedStatistics({ startDate: start, endDate: end });
        if (id !== queryId) return;
        queryRows.value = rows;
        queryMessage.value = rows.length ? '' : '所选日期范围暂无共享数据';
    } catch {
        if (id === queryId) {
            queryFailed.value = true;
            queryMessage.value = '共享数据加载失败';
        }
    } finally {
        if (id === queryId) queryLoading.value = false;
    }
}

function openDatePicker(event) {
    if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return;
    const input = event.currentTarget;
    if (!input.showPicker) return;
    try {
        input.showPicker();
        event.preventDefault();
    } catch {
        // 保留浏览器原生日期控件的点击行为。
    }
}

function togglePanel(panel) {
    expandedPanel.value = expandedPanel.value === panel ? null : panel;
}

const detailPlatform = shallowRef(null);
const detailDialog = ref(null);
async function openDetail(platform) {
    detailPlatform.value = platform;
    await nextTick();
    if (detailDialog.value && !detailDialog.value.open) detailDialog.value.showModal();
}

let disposed = false;
const pollTimers = {};

async function refreshSource(key) {
    if (pendingSources.has(key)) return;
    const source = sources[key];
    pendingSources.add(key);
    try {
        const data = await source.request();
        if (disposed) return;
        source.data.value = data;
        failedSources.delete(key);
    } catch {
        if (!disposed) failedSources.add(key);
    } finally {
        pendingSources.delete(key);
    }
}

function retryFailed() {
    failedSources.forEach(refreshSource);
}

function schedulePoll(key) {
    pollTimers[key] = window.setTimeout(() => {
        schedulePoll(key);
        refreshSource(key);
    }, sharedInfoPolling[key]());
}

useDashboardCharts(screen, statistics, charts.map(chart => [
    chart.element, data => {
        if (viewMode.value !== 'chart' || (expandedPanel.value && expandedPanel.value !== 'data')) return;
        const expanded = expandedPanel.value === 'data';
        const mockRows = expanded ? data.expandedChartRows : data.chartRows;
        return chartOption(chart.title, chart.field, chart.colors, provinceStatistics.value, mockRows, expanded, scale.value);
    }
]), [viewMode, expandedPanel, scale]);

onMounted(() => {
    window.addEventListener('resize', updateScale);
    document.addEventListener('fullscreenchange', updateScale);
    Object.keys(sources).forEach(key => {
        refreshSource(key);
        schedulePoll(key);
    });
});
onBeforeUnmount(() => {
    disposed = true;
    queryId++;
    window.removeEventListener('resize', updateScale);
    document.removeEventListener('fullscreenchange', updateScale);
    Object.values(pollTimers).forEach(timer => window.clearTimeout(timer));
});
</script>

<style src="./screen.css"></style>
