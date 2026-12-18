import axios from 'axios';
import { localGet } from '@/utils';
import { SHARED_INFO_API_BASE } from '@/config/sharedInfo';
import { isMockEnabled } from '@/router';
import { getMockDashboard, getMockStatistics } from '@/views/sharedInfo/mock';
import { preparePlatforms } from '@/views/sharedInfo/platforms';

const linkStatuses = { NORMAL: 'online', ABNORMAL: 'offline', NO_PLATFORM: 'unavailable' };
const shareStatuses = { NORMAL: 'normal', WARNING: 'warning', ERROR: 'danger', NO_PLATFORM: 'unavailable' };
const mock = getMockDashboard();

async function request(path, body = {}) {
    const token = localGet('token');
    const { data: response } = await axios.post(SHARED_INFO_API_BASE + '/' + path, body, {
        baseURL: '', timeout: 15000, headers: token ? { token } : undefined
    });
    if (response?.code == null || ![0, 200].includes(Number(response.code)) || response.data == null) {
        throw new Error(response?.message || response?.msg || '共享信息接口返回的数据格式不正确');
    }
    return response.data;
}

function mockOverview() {
    const network = preparePlatforms(mock.platforms);
    const sharing = network.filter(item => item.linkStatus !== 'unavailable');
    const count = (rows, field, status) => rows.filter(item => item[field] === status).length;
    return {
        network: {
            platforms: network.map(item => ({ ...item, lastSharedTime: item.lastUpdateTime })),
            totalCount: sharing.length,
            normalCount: count(network, 'linkStatus', 'online'),
            abnormalCount: count(network, 'linkStatus', 'offline'),
            noPlatformCount: network.length - sharing.length
        },
        sharing: {
            platforms: sharing.map(item => ({ ...item, lastSharedTime: item.lastUpdateTime })),
            normalCount: count(sharing, 'shareStatus', 'normal'),
            warningCount: count(sharing, 'shareStatus', 'warning'),
            errorCount: count(sharing, 'shareStatus', 'danger')
        }
    };
}

export async function getSharedOverview() {
    if (isMockEnabled()) return mockOverview();
    const { network, sharing } = await request('overview');
    const networkByCode = new Map(network.platforms.map(item => [item.provinceCode, item]));
    const sharingByCode = new Map(sharing.platforms.map(item => [item.provinceCode, item]));

    function mapPlatform(item, link, share) {
        return {
            code: item.provinceCode,
            name: item.provinceName,
            platformName: item.platformName || link?.platformName || share?.platformName,
            linkStatus: linkStatuses[link?.status],
            shareStatus: shareStatuses[share?.status],
            lastSharedTime: share?.lastSharedTime,
            diagnostic: link?.diagnosticDesc
        };
    }

    return {
        network: {
            ...network,
            platforms: network.platforms.map(item => mapPlatform(item, item, sharingByCode.get(item.provinceCode)))
        },
        sharing: {
            ...sharing,
            platforms: sharing.platforms.map(item => mapPlatform(item, networkByCode.get(item.provinceCode), item))
        }
    };
}

function mapStatisticsRow(item, parentCode) {
    return {
        code: parentCode ? parentCode + '/' + item.provinceCode : item.provinceCode,
        parentCode,
        name: item.provinceName,
        totalSubject: item.cumulativeSubjectCount,
        totalBusiness: item.cumulativeBusinessCount,
        rangeSubject: item.subjectCount,
        rangeBusiness: item.businessCount,
        subject30: item.days30SubjectCount,
        business30: item.days30BusinessCount,
        subject90: item.days90SubjectCount,
        business90: item.days90BusinessCount,
        subjectYear: item.yearSubjectCount,
        businessYear: item.yearBusinessCount
    };
}

// 日期范围接收 YYYY-MM-DD。接口按起止日期全天查询。
export async function getSharedStatistics(range) {
    if (isMockEnabled()) {
        const rows = getMockStatistics(range).map(item => ({
            ...item, rangeSubject: item.totalSubject, rangeBusiness: item.totalBusiness
        }));
        return { rows, chartRows: mock.chartRows, expandedChartRows: mock.expandedChartRows };
    }
    const body = range ? {
        // 统计接口在 CUSTOM 模式下才按起止日期筛选。
        timeRange: 'CUSTOM',
        startTime: range.startDate + ' 00:00:00',
        endTime: range.endDate + ' 23:59:59'
    } : { timeRange: 'ALL' };
    const statistics = await request('statistics', body);
    const rows = statistics.flatMap(item => [
        mapStatisticsRow(item),
        ...(item.children ?? []).map(child => mapStatisticsRow(child, item.provinceCode))
    ]);
    return { rows };
}

export async function getSharedActivities() {
    if (isMockEnabled()) return mock.activities;
    const activities = await request('activities');
    return activities.map(item => ({
        platformName: item.provinceName,
        content: item.operationDesc,
        time: item.time
    }));
}
