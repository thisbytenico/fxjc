import { http } from '@/utils/ajax';
import { SUBJECT_INFO_DASHBOARD_API, USE_SUBJECT_INFO_MOCK } from '@/config/subjectInfo';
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

const isCountList = list => Array.isArray(list) && list.every(item =>
    typeof item?.name === 'string' && Number.isFinite(item.value)
);

// GET ?adcode=100000&level=country. 各级区域返回与 nationalDashboard 相同的结构，
// 数组项为 { name, value }，地图名称与 GeoJSON 一致，growthRate 的单位为百分比。
export const getSubjectInfoDashboard = async (region) => {
    if (USE_SUBJECT_INFO_MOCK) return mockDashboard(region);

    const { adcode, level } = region;
    const response = await http.get(SUBJECT_INFO_DASHBOARD_API, { params: { adcode, level } });
    const data = response?.data ?? response;
    if ((response?.code != null && Number(response.code) !== 200) ||
        !Number.isFinite(data?.overview?.total) ||
        !Number.isFinite(data?.certifications?.total) ||
        !Number.isFinite(data?.registrationTrend?.growthRate) ||
        ![
            data?.overview?.industries, data?.overview?.registrationTypes, data?.certifications?.types,
            data?.registrationTrend?.points, data?.regionalRanking, data?.map?.values
        ].every(isCountList)) {
        throw new Error(response?.msg || '主体信息接口返回的数据格式不正确');
    }
    return data;
};
