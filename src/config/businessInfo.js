import { REGIONAL_API_BASE } from './regionalApi';

export const BUSINESS_INFO_API = {
    area: `${REGIONAL_API_BASE}/analyze/getBusinessInfoArea`,
    overview: `${REGIONAL_API_BASE}/analyze/getBusinessInfo`,
    printed: `${REGIONAL_API_BASE}/analyze/getLogoPrintInfo`,
    certificates: `${REGIONAL_API_BASE}/analyze/getSaleCertificateCodePrintInfo`,
    traceProducts: `${REGIONAL_API_BASE}/analyze/getSaleProductInfo`,
    scanQueries: `${REGIONAL_API_BASE}/analyze/getScanCodeInfo`
};

export const BUSINESS_INDUSTRIES = [
    { key: 'all', label: '全部' },
    { key: '01', label: '种植业' },
    { key: '02', label: '畜牧业' },
    { key: '03', label: '渔业' }
];
