import { SUBJECT_INFO_API } from '@/config/subjectInfo';
import { getRegionParams, getCounts, getAreaCounts } from './regionalAnalysis';
import { isMockEnabled } from '@/router';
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

const collectCounts = (data, fields) => Object.entries(fields).map(([key, name]) => ({
    name,
    value: Number(data[key] ?? 0)
}));

const getRegistrationTrend = async params => {
    const data = await getCounts(SUBJECT_INFO_API.registrationTrend, params, '主体注册趋势');
    const points = Object.entries(data)
        .filter(([year]) => /^\d{4}$/.test(year))
        .map(([name, value]) => ({ name, value: Number(value) }))
        .filter(point => Number.isFinite(point.value) && point.value >= 0)
        .sort((left, right) => Number(left.name) - Number(right.name));
    const rate = Number.parseFloat(data.risingRate);
    return { points, growthRate: Number.isFinite(rate) ? rate : null };
};

export const getSubjectInfoRequests = region => {
    if (isMockEnabled()) {
        const { overview, certifications, registrationTrend, regionalRanking, map } = mockDashboard(region);
        return {
            overview: () => overview,
            certifications: () => certifications,
            registrationTrend: () => registrationTrend,
            area: () => ({ ranking: regionalRanking, map })
        };
    }

    const params = getRegionParams(region);
    return {
        overview: async () => {
            const data = await getCounts(SUBJECT_INFO_API.overview, params, '主体基本情况');
            return {
                total: Number(data.all ?? 0),
                industries: collectCounts(data, { planting: '种植业相关', husbandry: '畜牧业相关', fishery: '渔业相关' }),
                registrationTypes: collectCounts(data, { enterprise: '企业', cooperative: '农民专业合作社', naturalPerson: '自然人' })
            };
        },
        certifications: async () => {
            const data = await getCounts(SUBJECT_INFO_API.certifications, params, '认证主体情况');
            const types = collectCounts(data, {
                nssp: '绿色食品',
                yjcp: '有机产品',
                mtyxncp: '名特优新食品',
                lhnygf: '良好农业规范(GAP)认证'
            });
            return { total: types.reduce((sum, item) => sum + item.value, 0), types };
        },
        registrationTrend: () => getRegistrationTrend(params),
        area: () => getAreaCounts(region, params, SUBJECT_INFO_API.area, '主体地区排行')
    };
};
