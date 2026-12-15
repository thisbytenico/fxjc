export const USE_SUBJECT_INFO_MOCK = import.meta.env.VITE_USE_SUBJECT_INFO_MOCK !== 'false';
export const SUBJECT_INFO_API = {
    area: '/sys/analyze/mainInfoArea',
    certifications: '/sys/analyze/mainInfoCert',
    registrationTrend: '/sys/analyze/mainInfoYear',
    overview: '/sys/analyze/mainInfoCount'
};
