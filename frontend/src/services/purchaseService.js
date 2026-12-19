import api from './api.js';

export const getPurchases = () => api.get('/purchases').then((r) => r.data);
export const getPurchase = (id) => api.get(`/purchases/${id}`).then((r) => r.data);
export const createPurchase = (payload) => api.post('/purchases', payload).then((r) => r.data);
export const updatePurchase = (id, payload) => api.put(`/purchases/${id}`, payload).then((r) => r.data);
