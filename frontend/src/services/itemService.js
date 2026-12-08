import api from './api.js';

export const getItems = (params = {}) => api.get('/items', { params }).then((r) => r.data);
export const getItem = (id) => api.get(`/items/${id}`).then((r) => r.data);
export const createItem = (payload) => api.post('/items', payload).then((r) => r.data);
export const updateItem = (id, payload) => api.put(`/items/${id}`, payload).then((r) => r.data);
export const deleteItem = (id) => api.delete(`/items/${id}`).then((r) => r.data);
