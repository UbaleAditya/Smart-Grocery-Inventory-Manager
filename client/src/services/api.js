import axios from 'axios';

// Establishes a modular network bridge instance connected to the backend REST API
const clientPipeline = axios.create({
    baseURL: 'http://localhost:5000/api'
});

// Interceptor automatically injects your active JWT session token into request headers
clientPipeline.interceptors.request.use((config) => {
    const extractedToken = localStorage.getItem('token');
    if (extractedToken) {
        config.headers.Authorization = `Bearer ${extractedToken}`;
    }
    return config;
}, (err) => {
    return Promise.reject(err);
});

export const apiGateway = {
    register: async (p) => { const r = await clientPipeline.post('/auth/register', p); return r.data; },
    login: async (p) => { const r = await clientPipeline.post('/auth/login', p); return r.data; },
    fetchInventory: async () => { const r = await clientPipeline.get('/groceries'); return r.data; },
    addInventoryItem: async (p) => { const r = await clientPipeline.post('/groceries', p); return r.data; },
    updateInventoryItem: async (id, p) => { const r = await clientPipeline.put(`/groceries/${id}`, p); return r.data; },
    deleteInventoryItem: async (id) => { const r = await clientPipeline.delete(`/groceries/${id}`); return r.data; },
    fetchMetricsHUD: async () => { const r = await clientPipeline.get('/dashboard/summary'); return r.data; }
};