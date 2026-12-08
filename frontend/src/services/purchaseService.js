import api from './api.js';

export const getPurchases = (params = {}) => api.get('/purchases', { params }).then((r) => r.data);
export const getPurchase = (id) => api.get(`/purchases/${id}`).then((r) => r.data);
export const createPurchase = (payload) => api.post('/purchases', payload).then((r) => r.data);
export const getStockSummary = () => api.get('/purchases/stock/summary').then((r) => r.data);
