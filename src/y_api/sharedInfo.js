import axios from 'axios';
import { localGet } from '@/utils';
import { SHARED_INFO_API_BASE, USE_SHARED_INFO_MOCK } from '@/config/sharedInfo';
import { getMockDashboard, getMockStatistics } from '@/views/sharedInfo/mock';

async function requestList(path, params) {
    const token = localGet('token');
    const { data: response } = await axios.get(`${SHARED_INFO_API_BASE}/${path}`, {
        params, timeout: 15000, headers: token ? { token } : undefined
    });
    const payload = response?.data ?? response?.result ?? response;
    const list = payload?.list ?? payload;
    if ((response?.code != null && ![0, 200].includes(Number(response.code))) ||
        !Array.isArray(list) || list.some(item => item == null || typeof item !== 'object')) {
        throw new Error(response?.msg || response?.message || '共享信息接口返回的数据格式不正确');
    }
    return list;
}

// 日期范围为闭区间，参数格式为 YYYY-MM-DD。
export async function getSharedStatistics(range) {
    if (USE_SHARED_INFO_MOCK) return getMockStatistics(range);
    return requestList('sharing-statistics', range);
}

export async function getSharedDashboard() {
    if (USE_SHARED_INFO_MOCK) return getMockDashboard();
    const [links, shares, activities, statistics] = await Promise.all([
        requestList('platform-status'),
        requestList('sharing-status'),
        requestList('latest-activities'),
        getSharedStatistics()
    ]);
    const sharesByCode = new Map(shares.map(item => [String(item.code), item]));
    const platforms = links.map(item => ({ ...item, ...sharesByCode.get(String(item.code)) }));
    return { platforms, activities, statistics };
}
