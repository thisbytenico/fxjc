import ajax from '@/utils/ajax';
import { SUBJECT_INFO_API, USE_SUBJECT_INFO_MOCK } from '@/config/subjectInfo';
import { createRegionalMock, mockRegionMapValues } from './regionalMock';

const provinceCounts = {
    北京: 18000, 天津: 3200, 河北: 2500, 山西: 8600, 内蒙古: 302000, 吉林: 148000,
    黑龙江: 224000, 辽宁: 155000, 上海: 105482, 江苏: 29000, 浙江: 46000, 安徽: 321230,
    福建: 9500, 江西: 306000, 山东: 2000, 河南: 46000, 湖北: 69000, 湖南: 42000,
    广东: 7500, 广西: 59000, 海南: 12000, 重庆: 160000, 四川: 11000, 贵州: 107000,
    云南: 172000, 西藏: 0, 陕西: 122000, 甘肃: 245000, 青海: 8000, 宁夏: 190000,
    新疆: 193000, 台湾: 164000, 香港: 11200, 澳门: 22000
};

const rankingNames = [
    '北京', '天津', '河北', '山西', '内蒙古', '吉林', '黑龙江', '辽宁',
    '上海', '江苏', '浙江', '安徽', '福建', '江西', '山东', '河南',
    '湖北', '湖南', '广东', '广西', '海南', '重庆', '四川', '贵州',
    '云南', '西藏', '陕西', '甘肃', '青海', '宁夏', '新疆', '新疆兵团'
];
const rankingCounts = [
    288, 405, 143, 236, 289, 488, 143, 324, 290, 407, 145, 237, 290, 490, 145, 326,
    236, 288, 488, 143, 324, 145, 237, 290, 490, 145, 326, 236, 288, 488, 143, 324
];

const nationalDashboard = {
    overview: {
        total: 642127,
        industries: [
            { name: '种植业相关', value: 494008 },
            { name: '畜牧业相关', value: 166337 },
            { name: '渔业相关', value: 37826 }
        ],
        registrationTypes: [
            { name: '企业', value: 288942 },
            { name: '农民专业合作社', value: 108508 },
            { name: '自然人', value: 244677 }
        ]
    },
    certifications: {
        total: 29570,
        types: [
            { name: '绿色食品', value: 28855 },
            { name: '有机食品', value: 788 },
            { name: '名特优新食品', value: 97 },
            { name: '良好农业规范(GAP)认证', value: 27 }
        ]
    },
    registrationTrend: {
        growthRate: .5,
        points: [46, 40, 66, 44, 48, 72, 124, 141, 149, 132].map((value, index) => ({
            name: String(2017 + index),
            value
        }))
    },
    regionalRanking: rankingNames.map((name, index) => ({ name, value: rankingCounts[index] })),
    map: { values: Object.entries(provinceCounts).map(([name, value]) => ({ name, value })) }
};

const mockDashboard = ({ adcode, level, name, regionNames }) => {
    if (level === 'country') return nationalDashboard;

    const { count, rate, values } = createRegionalMock({ current: { adcode, level, name }, regionNames });
    const { overview, certifications, registrationTrend } = nationalDashboard;
    const mapValues = mockRegionMapValues({ adcode, name, regionNames });
    return {
        overview: {
            total: count(overview.total),
            industries: values(overview.industries),
            registrationTypes: values(overview.registrationTypes)
        },
        certifications: { total: count(certifications.total), types: values(certifications.types) },
        registrationTrend: {
            growthRate: rate(registrationTrend.growthRate, 0, -100),
            points: values(registrationTrend.points)
        },
        regionalRanking: [...mapValues].sort((left, right) => right.value - left.value),
        map: { values: mapValues }
    };
};

const regionParams = { province: 'provinceCode', city: 'cityCode', district: 'countyCode', town: 'townCode' };
const municipalityCities = {
    '110000': ['110100', '110200'],
    '120000': ['120100', '120200'],
    '310000': ['310100', '310200'],
    '500000': ['500100', '500200']
};
const provinceAliases = {
    新疆维吾尔自治区: '新疆',
    广西壮族自治区: '广西',
    宁夏回族自治区: '宁夏',
    新疆生产建设兵团: '新疆兵团'
};
const provinceName = name => provinceAliases[name] ??
    name.replace(/(?:特别行政区|自治区|省|市)$/, '');
const localityName = name => name.replace(/(?:地区|[市区县])$/, '');

const getRegionParams = region => {
    const params = {};
    for (const { level, adcode } of region.routes ?? [region]) {
        if (!adcode || !regionParams[level]) continue;
        const code = String(adcode);
        // 直辖市地图和部分省直辖区域直接包含区县边界。
        if (level === 'city' && !code.endsWith('00')) {
            params.cityCode = code.slice(0, 4) + '00';
            params.countyCode = code;
        } else {
            params[regionParams[level]] = code;
        }
    }
    return params;
};

const get = (url, data) => ajax.get({ url, data: { ...data }, loading: false, showMsg: false });
const getCounts = async (url, params, label) => {
    const { code, data, msg } = await get(url, params) ?? {};
    if (Number(code) !== 200 || !data || typeof data !== 'object' || Array.isArray(data)) {
        throw new Error(msg || `${label}加载失败`);
    }
    return data;
};
const collectCounts = (data, fields) => Object.entries(fields).map(([key, name]) => ({
    name,
    value: Number(data[key] ?? 0)
}));

const getAreaCounts = async (region, params) => {
    const cityCodes = region.level === 'province' ? municipalityCities[params.provinceCode] : null;
    const areaParams = cityCodes ? cityCodes.map(cityCode => ({ ...params, cityCode })) : [params];
    const areas = await Promise.all(areaParams.map(query => getCounts(SUBJECT_INFO_API.area, query, '主体地区排行')));
    const nameForRanking = region.level === 'country' ? provinceName : name => name;
    return areas.flatMap(area => Object.entries(area).map(([name, value]) => ({
        name: nameForRanking(name),
        value: Number(value ?? 0)
    }))).sort((left, right) => right.value - left.value);
};

const getMapValues = (region, regionalRanking, total) => {
    if (region.regionNames?.length === 1 && region.regionNames[0] === region.name) {
        return [{ name: region.name, value: total }];
    }
    if (!region.regionNames) return regionalRanking;

    const mapNames = new Set(region.regionNames);
    const namesByLocality = new Map(region.regionNames.map(name => [localityName(name), name]));
    return regionalRanking.map(item => ({
        ...item,
        name: mapNames.has(item.name) ? item.name : namesByLocality.get(localityName(item.name)) ?? item.name
    })).filter(item => mapNames.has(item.name));
};

const regionMenus = new Map();
const loadRegionMenu = code => {
    if (!regionMenus.has(code)) {
        const request = get(SUBJECT_INFO_API.regionMenu, { regionId: code, delFlag: 'N' }).then(entries => {
            if (!Array.isArray(entries)) throw new Error('行政区划代码加载失败');
            return entries;
        }).catch(error => {
            regionMenus.delete(code);
            throw error;
        });
        regionMenus.set(code, request);
    }
    return regionMenus.get(code);
};

export const resolveSubjectRegionCode = async ({ current, name, adcode }) => {
    if (current.level === 'country') return adcode;

    const cityCodes = municipalityCities[current.adcode];
    const parentCodes = cityCodes ?? [current.adcode];
    const entries = (await Promise.all(parentCodes.map(loadRegionMenu))).flat();
    const match = entries.find(entry => entry.text === name) ??
        entries.find(entry => localityName(entry.text) === localityName(name));
    return match?.regionCode || match?.id || adcode;
};

export const getSubjectInfoDashboard = async region => {
    if (USE_SUBJECT_INFO_MOCK) return mockDashboard(region);

    const params = getRegionParams(region);
    const [overview, certifications, regionalRanking] = await Promise.all([
        getCounts(SUBJECT_INFO_API.overview, params, '主体基本情况'),
        getCounts(SUBJECT_INFO_API.certifications, params, '认证主体情况'),
        getAreaCounts(region, params)
    ]);
    const total = Number(overview.all ?? 0);
    const types = collectCounts(certifications, {
        nssp: '绿色食品',
        yjcp: '有机产品',
        mtyxncp: '名特优新食品',
        lhnygf: '良好农业规范(GAP)认证'
    });
    return {
        overview: {
            total,
            industries: collectCounts(overview, { planting: '种植业相关', husbandry: '畜牧业相关', fishery: '渔业相关' }),
            registrationTypes: collectCounts(overview, { enterprise: '企业', cooperative: '农民专业合作社', naturalPerson: '自然人' })
        },
        certifications: { total: types.reduce((sum, item) => sum + item.value, 0), types },
        registrationTrend: null,
        regionalRanking,
        map: { values: getMapValues(region, regionalRanking, total) }
    };
};
