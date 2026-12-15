export const PLATFORM_CATALOG = [
    ['北京', '农产品质量安全综合管理系统—食用农产品质量安全追溯管理与服务平台'],
    ['天津', '天津市放心农产品质量安全监管平台'],
    ['天津(渔业)', '天津市放心水产品信息管理系统'],
    ['河北', '河北省农产品质量安全监管追溯平台'],
    ['山西', '山西省农产品质量安全监管追溯信息平台'],
    ['内蒙古', '内蒙古自治区农畜产品质量安全大数据智慧监管与服务平台'],
    ['辽宁', '辽宁农产品质量安全监管平台'],
    ['吉林', '吉林省农产品质量安全监测信息平台'],
    ['吉林(畜牧业)', '吉林省畜产品质量安全追溯系统'],
    ['黑龙江', '黑龙江省农产品质量安全追溯公共服务平台'],
    ['上海', '基于区块链的农产品追溯系统'],
    ['江苏', '江苏省农产品质量追溯管理平台'],
    ['浙江', '浙农优品应用'],
    ['安徽', '安徽省农产品质量安全智慧监管平台'],
    ['福建', '福建省农产品质量安全监管信息平台'],
    ['福建(渔业)', '福建省水产品质量安全“一品一码”全程追溯系统'],
    ['江西', '云上赣农 农产品质量安全智慧监管子系统'],
    ['山东', '山东省农产品生产过程追溯监控系统'],
    ['山东(畜牧业)', '山东省智慧畜牧业务支撑服务系统'],
    ['河南', '河南省农产品质量安全智慧监管平台'],
    ['湖北', '暂无平台'],
    ['湖南', '国家农产品质量安全追溯管理信息平台湖南省应用系统'],
    ['广东', '广东省农产品质量安全智慧监管平台'],
    ['广西', '广西农产品质量安全监管平台'],
    ['海南', '海南省农产品追溯平台'],
    ['重庆', '重庆市农产品质量安全追溯管理平台'],
    ['四川', '四川省农产品质量安全追溯平台'],
    ['贵州', '贵州省农产品质量安全追溯平台'],
    ['云南', '暂无平台'],
    ['西藏', '西藏自治区农产品质量安全追溯管理信息平台'],
    ['陕西', '陕西省农产品质量安全监管平台'],
    ['甘肃', '甘肃省农产品质量安监管追溯平台'],
    ['青海', '暂无平台'],
    ['宁夏', '宁夏农产品质量安全监管平台'],
    ['新疆', '新疆农产品质量安全追溯管理平台'],
    ['新疆兵团', '暂无平台']
];

export const linkLabels = { online: '链路畅通', offline: '链路异常', unavailable: '暂无平台' };
export const shareLabels = {
    normal: '30天内正常更新', warning: '90天内未更新', danger: '超过90天未更新', unavailable: '暂无平台'
};

const normalizeName = name => (name || '').replace(/[()（）\s]/g, '')
    .replace(/^(天津|吉林|福建|山东)种植业?$/, '$1')
    .replace(/畜牧$/, '畜牧业')
    .replace(/^(新疆生产建设兵团|兵团)$/, '新疆兵团')
    .replace(/(省|市|壮族自治区|回族自治区|维吾尔自治区|自治区)$/, '');

const platformOrder = new Map(PLATFORM_CATALOG.flatMap(([name, platformName], index) => [
    [normalizeName(name), index],
    ...(platformName === '暂无平台' ? [] : [[normalizeName(platformName), index]])
]));

function getShareStatus({ shareStatus, lastUpdateTime }) {
    if (shareStatus) return shareStatus;
    const timestamp = typeof lastUpdateTime === 'string' ? lastUpdateTime.replace(' ', 'T') : lastUpdateTime;
    const days = (Date.now() - new Date(timestamp).getTime()) / 86400000;
    return days <= 30 ? 'normal' : days <= 90 ? 'warning' : 'danger';
}

export function preparePlatforms(rows) {
    const seen = new Set();
    const platforms = rows.map(item => {
        const order = platformOrder.get(normalizeName(item.name)) ?? platformOrder.get(normalizeName(item.platformName));
        const [name, platformName] = PLATFORM_CATALOG[order] ?? [item.name, item.platformName];
        seen.add(order);
        const platform = { ...item, name, platformName, order: order ?? PLATFORM_CATALOG.length };
        if (platformName === '暂无平台' || item.linkStatus === 'unavailable') {
            return {
                ...platform, platformName: '暂无平台', diagnostic: '', lastUpdateTime: '',
                linkStatus: 'unavailable', shareStatus: 'unavailable'
            };
        }
        return {
            ...platform, linkStatus: item.linkStatus === 'online' ? 'online' : 'offline', shareStatus: getShareStatus(item)
        };
    });
    PLATFORM_CATALOG.forEach(([name, platformName], order) => {
        if (platformName === '暂无平台' && !seen.has(order)) {
            platforms.push({ code: 'unavailable-' + name, name, platformName, order, linkStatus: 'unavailable', shareStatus: 'unavailable' });
        }
    });
    return platforms.sort((a, b) => a.order - b.order);
}
