export const USE_BUSINESS_INFO_MOCK = import.meta.env.VITE_USE_BUSINESS_INFO_MOCK !== 'false';
export const BUSINESS_INFO_API = {
    area: '/sys/analyze/getBusinessInfoArea',
    overview: '/sys/analyze/getBusinessInfo',
    printed: '/sys/analyze/getLogoPrintInfo',
    certificates: '/sys/analyze/getSaleCertificateCodePrintInfo',
    traceProducts: '/sys/analyze/getSaleProductInfo',
    scanQueries: '/sys/analyze/getScanCodeInfo'
};

export const BUSINESS_INDUSTRIES = [
    { key: 'all', label: '全部' },
    { key: '01', label: '种植业' },
    { key: '02', label: '畜牧业' },
    { key: '03', label: '渔业' }
];
