export const USE_SHARED_INFO_MOCK = import.meta.env.VITE_USE_SHARED_INFO_MOCK === 'true';
export const SHARED_INFO_API_BASE = (import.meta.env.VITE_SHARED_INFO_API_BASE || '/api/admin/dashboard').replace(/\/+$/, '');

function intervalMs(value, defaultMinutes) {
    const ms = Math.round(Number(value) * 60_000);
    return ms >= 1 && ms <= 2_147_483_647 ? ms : defaultMinutes * 60_000;
}

const statisticsPollTime = import.meta.env.VITE_SHARED_INFO_STATISTICS_POLL_TIME || '02:30';
const [statisticsHour, statisticsMinute] = (
    /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(statisticsPollTime) ? statisticsPollTime : '02:30'
).split(':').map(Number);

// 统计数据按北京时间的每日固定时刻刷新。
function statisticsPollDelay() {
    const now = Date.now() + 8 * 60 * 60_000;
    const scheduled = new Date(now).setUTCHours(statisticsHour, statisticsMinute, 0, 0);
    const delay = scheduled - now;
    return delay > 0 ? delay : delay + 24 * 60 * 60_000;
}

export const sharedInfoPolling = {
    overview: () => intervalMs(import.meta.env.VITE_SHARED_INFO_OVERVIEW_POLL_MINUTES, 60),
    statistics: statisticsPollDelay,
    activities: () => intervalMs(import.meta.env.VITE_SHARED_INFO_ACTIVITIES_POLL_MINUTES, 30)
};
