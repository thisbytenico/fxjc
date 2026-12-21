import { BUSINESS_INDUSTRIES, BUSINESS_INFO_API } from '@/config/businessInfo';
import { countRows, getAreaCounts, getCounts, getMapValues, getRegionParams } from './regionalAnalysis';
import { isMockEnabled } from '@/router';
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
    '01': counts(['番茄', '黄瓜', '辣椒', '菠菜', '茄子'], [295, 460, 571, 340, 310]),
    '02': counts(['猪肉', '牛肉', '羊肉', '鸡肉', '鸡蛋'], [172, 320, 445, 290, 240]),
    '03': counts(['草鱼', '鲫鱼', '鲈鱼', '鲤鱼', '对虾'], [130, 230, 367, 225, 185])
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
            '01': counts(['番茄', '黄瓜', '辣椒', '菠菜', '茄子'], [332, 442, 540, 392, 265]),
            '02': counts(['猪肉', '牛肉', '羊肉', '鸡肉', '鸡蛋'], [245, 386, 394, 324, 275]),
            '03': counts(['草鱼', '鲫鱼', '鲈鱼', '鲤鱼', '对虾'], [140, 214, 297, 252, 201])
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

const printStats = data => ({
    total: Number(data.all ?? 0),
    ranking: countRows(data).sort((left, right) => right.value - left.value).slice(0, 3)
});

const getBusinessArea = async (region, type = '1') => {
    const params = { ...getRegionParams(region), type };
    const { ranking, total } = await getAreaCounts(region, params, BUSINESS_INFO_API.area, '业务数据地区排行');
    return {
        regionalRanking: ranking,
        map: { values: getMapValues(region, ranking, total) }
    };
};

const getBusinessProducts = async (region, key, industryType = 'all') => {
    const params = { ...getRegionParams(region), industryType };
    const label = key === 'traceProducts' ? '追溯产品情况' : '扫码查询情况';
    const data = await getCounts(BUSINESS_INFO_API[key], params, label);
    return { total: Number(data.all ?? 0), products: countRows(data) };
};

export const getBusinessInfoRequests = region => {
    if (isMockEnabled()) {
        const data = mockDashboard(region);
        const products = (key, industry) => ({
            total: data[key].total,
            products: data[key].productsByIndustry[industry]
        });
        return {
            overview: () => data.overview,
            printed: () => data.labels.printed,
            certificates: () => data.labels.certificates,
            area: type => ({
                map: data.map,
                regionalRanking: type === '2' ? data.stockMovementRanking : data.regionalRanking
            }),
            traceProducts: industry => products('traceProducts', industry),
            scanQueries: industry => products('scanQueries', industry)
        };
    }

    const params = getRegionParams(region);
    return {
        overview: async () => {
            const data = await getCounts(BUSINESS_INFO_API.overview, params, '主体基本情况');
            return {
                total: Number(data.all ?? 0),
                industries: BUSINESS_INDUSTRIES.filter(({ key }) => key !== 'all').map(({ key, label }) => ({
                    name: label + '行业相关',
                    value: Number(data[key] ?? 0)
                }))
            };
        },
        printed: () => getCounts(BUSINESS_INFO_API.printed, params, '打印追溯标识').then(printStats),
        certificates: () => getCounts(BUSINESS_INFO_API.certificates, params, '打印承诺达标合格证').then(printStats),
        area: type => getBusinessArea(region, type),
        traceProducts: industry => getBusinessProducts(region, 'traceProducts', industry),
        scanQueries: industry => getBusinessProducts(region, 'scanQueries', industry)
    };
};
