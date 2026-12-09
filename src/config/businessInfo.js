export const USE_BUSINESS_INFO_MOCK = import.meta.env.VITE_USE_BUSINESS_INFO_MOCK !== 'false';
export const BUSINESS_INFO_DASHBOARD_API = '/api/business-info/dashboard';

export const BUSINESS_INDUSTRIES = [
    { key: 'all', label: '全部' },
    { key: 'planting', label: '种植业' },
    { key: 'husbandry', label: '畜牧业' },
    { key: 'fishery', label: '渔业' }
];
