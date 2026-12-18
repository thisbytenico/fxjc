import ajax from '@/utils/ajax';
import { REGIONAL_API_BASE } from '@/config/regionalApi';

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

export const getRegionParams = region => {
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
export const getCounts = async (url, params, label) => {
    const { code, data, msg } = await get(url, params) ?? {};
    if (Number(code) !== 200 || !data || typeof data !== 'object' || Array.isArray(data)) {
        throw new Error(msg || `${label}加载失败`);
    }
    return data;
};

export const countRows = ({ all, ...items }) => Object.entries(items).map(([name, value]) => ({
    name,
    value: Number(value ?? 0)
}));

export const getAreaCounts = async (region, params, url, label) => {
    const cityCodes = region.level === 'province' ? municipalityCities[params.provinceCode] : null;
    const areaParams = cityCodes ? cityCodes.map(cityCode => ({ ...params, cityCode })) : [params];
    const areas = await Promise.all(areaParams.map(query => getCounts(url, query, label)));
    const ranking = areas.flatMap(countRows).sort((left, right) => right.value - left.value);
    if (region.level === 'country') {
        for (const item of ranking) item.name = provinceName(item.name);
    }
    const total = areas.length === 1 ? areas[0].all : null;
    return { ranking, total: Number(total ?? ranking.reduce((sum, item) => sum + item.value, 0)) };
};

export const getMapValues = (region, regionalRanking, total) => {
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
        const request = get(`${REGIONAL_API_BASE}/sysRegion/queryMenu`, { regionId: code, delFlag: 'N' }).then(entries => {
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

export const resolveRegionCode = async ({ current, name, adcode }) => {
    if (current.level === 'country') return adcode;

    const cityCodes = municipalityCities[current.adcode];
    const parentCodes = cityCodes ?? [current.adcode];
    const entries = (await Promise.all(parentCodes.map(loadRegionMenu))).flat();
    const match = entries.find(entry => entry.text === name) ??
        entries.find(entry => localityName(entry.text) === localityName(name));
    return match?.regionCode || match?.id || adcode;
};
