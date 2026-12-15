export const USE_SHARED_INFO_MOCK = import.meta.env.VITE_USE_SHARED_INFO_MOCK !== 'false';
export const SHARED_INFO_API_BASE = (import.meta.env.VITE_SHARED_INFO_API_BASE || '/sofn-qry-web/sharedBoard').replace(/\/+$/, '');
