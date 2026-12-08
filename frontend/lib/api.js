import axios from 'axios';
export const api = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || '/api', withCredentials: true, timeout: 15000 });
export function errorMessage(e) { const body = e.response?.data; return body?.details?.map(x => `${x.field}: ${x.message}`).join(' · ') || body?.message || (e.code === 'ECONNABORTED' ? 'Request timed out. Try again.' : 'Could not reach the server. Please try again.'); }
export async function list(kind, params = {}, signal) { return (await api.get(`/${kind}`, { params, signal })).data; }
export async function allOptions(kind, signal) { let page = 1, all = []; while (true) {
    const { data, meta } = await list(kind, { page, limit: 100, sortBy: 'name', sortOrder: 'asc' }, signal);
    all.push(...data);
    if (page >= meta.totalPages)
        return all;
    page++;
} }
