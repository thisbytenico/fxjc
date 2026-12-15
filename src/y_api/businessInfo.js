import ajax from '@/utils/ajax';
import { BUSINESS_INDUSTRIES, BUSINESS_INFO_DASHBOARD_API, USE_BUSINESS_INFO_MOCK } from '@/config/businessInfo';
import { createRegionalMock, mockRegionMapValues } from './regionalMock';

const counts = (names, values) => names.map((name, index) => ({ name, value: values[index] }));
const provinceNames = [
    '北京', '天津', '河北', '山西', '内蒙古', '吉林', '黑龙江', '辽宁',
    '上海', '江苏', '浙江', '安徽', '福建', '江西', '山东', '河南',
    '湖北', '湖南', '广东', '广西', '海南', '重庆', '四川', '贵州',
    '云南', '西藏', '陕西', '甘肃', '青海', '宁夏', '新疆'
];

const productCounts = {
    all: counts(['豇豆', '芹菜', '香蕉', '芒果', '荔枝'], [310, 498, 653, 389, 349]),
    planting: counts(['番茄', '黄瓜', '辣椒', '菠菜', '茄子'], [295, 460, 571, 340, 310]),
    husbandry: counts(['猪肉', '牛肉', '羊肉', '鸡肉', '鸡蛋'], [172, 320, 445, 290, 240]),
    fishery: counts(['草鱼', '鲫鱼', '鲈鱼', '鲤鱼', '对虾'], [130, 230, 367, 225, 185])
};

const nationalDashboard = {
    overview: {
        total: 642127,
        industries: counts(['种植业行业相关', '畜牧业行业相关', '渔业行业相关'], [288942, 108508, 244677])
    },
    traceProducts: { total: 18369, productsByIndustry: productCounts },
    scanQueries: {
        total: 29507,
        productsByIndustry: {
            ...productCounts,
            planting: counts(['番茄', '黄瓜', '辣椒', '菠菜', '茄子'], [332, 442, 540, 392, 265]),
            husbandry: counts(['猪肉', '牛肉', '羊肉', '鸡肉', '鸡蛋'], [245, 386, 394, 324, 275]),
            fishery: counts(['草鱼', '鲫鱼', '鲈鱼', '鲤鱼', '对虾'], [140, 214, 297, 252, 201])
        }
    },
    labels: {
        printed: { total: 3854676, ranking: counts(['3省', '2省', '1省'], [76653, 58498, 33310]) },
        certificates: { total: 3854676, ranking: counts(['3省', '2省', '1省'], [76653, 58498, 33310]) }
    },
    regionalRanking: counts([...provinceNames, '新疆兵团'], [
        273, 358, 68, 200, 273, 477, 68, 324, 279, 363, 70, 205, 278, 484, 70, 328,
        199, 274, 480, 68, 325, 70, 204, 277, 483, 70, 328, 200, 272, 479, 67, 323
    ]),
    stockMovementRanking: counts([...provinceNames, '新疆兵团'], [
        158, 261, 126, 174, 207, 356, 104, 252, 193, 318, 138, 216, 187, 365, 108, 264,
        144, 235, 389, 121, 247, 116, 183, 221, 344, 57, 285, 167, 229, 337, 95, 253
    ]),
    map: {
        values: counts([...provinceNames, '台湾', '香港', '澳门'], [
            18000, 3200, 2500, 8600, 302000, 148000, 224000, 155000,
            105482, 29000, 46000, 321230, 9500, 306000, 2000, 46000,
            69000, 42000, 7500, 59000, 12000, 160000, 11000, 107000,
            172000, 0, 122000, 245000, 8000, 190000, 193000, 164000, 11200, 22000
        ])
    }
};

const mockDashboard = region => {
    if (region.level === 'country') return nationalDashboard;

    const { count, values, rank } = createRegionalMock({ current: region, regionNames: region.regionNames });
    const { overview, traceProducts, scanQueries, labels, stockMovementRanking } = nationalDashboard;
    const productStats = metric => ({
        total: count(metric.total),
        productsByIndustry: Object.fromEntries(Object.entries(metric.productsByIndustry).map(([key, items]) => [key, values(items)]))
    });
    const labelStats = metric => ({
        total: count(metric.total),
        ranking: rank(metric.ranking, (item, index) => ({ name: item.name, value: count(item.value, index) }))
    });
    const mapValues = mockRegionMapValues(region);
    return {
        overview: { total: count(overview.total), industries: values(overview.industries) },
        traceProducts: productStats(traceProducts),
        scanQueries: productStats(scanQueries),
        labels: { printed: labelStats(labels.printed), certificates: labelStats(labels.certificates) },
        regionalRanking: [...mapValues].sort((left, right) => right.value - left.value),
        stockMovementRanking: rank(stockMovementRanking, (item, index) => ({ name: item.name, value: count(item.value, index) })),
        map: { values: mapValues }
    };
};

const isCountList = list => Array.isArray(list) && list.every(item =>
    typeof item?.name === 'string' && Number.isFinite(item.value) && item.value >= 0
);

// GET ?adcode=100000&level=country，响应结构见 nationalDashboard，可使用 { code: 200, data } 包装。
// productsByIndustry 包含 all、planting、husbandry、fishery，地图地区名称与 GeoJSON 一致。
// stockMovementRanking 为可选的出库入库总数排行，格式与 regionalRanking 一致。
export const getBusinessInfoDashboard = async region => {
    if (USE_BUSINESS_INFO_MOCK) return mockDashboard(region);

    const { adcode, level } = region;
    const response = await ajax.get({ url: BUSINESS_INFO_DASHBOARD_API, data: { adcode, level }, loading: false, showMsg: false });
    const data = response?.data ?? response;
    const productMetrics = [data?.traceProducts, data?.scanQueries];
    const labelMetrics = [data?.labels?.printed, data?.labels?.certificates];
    if ((response?.code != null && Number(response.code) !== 200) ||
        ![data?.overview, ...productMetrics, ...labelMetrics].every(metric => Number.isFinite(metric?.total) && metric.total >= 0) ||
        ![data?.overview?.industries, data?.map?.values, data?.regionalRanking, ...labelMetrics.map(metric => metric?.ranking)].every(isCountList) ||
        (data?.stockMovementRanking != null && !isCountList(data.stockMovementRanking)) ||
        !productMetrics.every(metric => BUSINESS_INDUSTRIES.every(({ key }) => isCountList(metric?.productsByIndustry?.[key])))) {
        throw new Error(response?.msg || '业务信息接口返回的数据格式不正确');
    }
    return data;
};
