import { REGIONAL_API_BASE } from './regionalApi';

export const USE_SUBJECT_INFO_MOCK = import.meta.env.VITE_USE_SUBJECT_INFO_MOCK !== 'false';
export const SUBJECT_INFO_API = {
    area: `${REGIONAL_API_BASE}/analyze/mainInfoArea`,
    certifications: `${REGIONAL_API_BASE}/analyze/mainInfoCert`,
    registrationTrend: `${REGIONAL_API_BASE}/analyze/mainInfoYear`,
    overview: `${REGIONAL_API_BASE}/analyze/mainInfoCount`
};
