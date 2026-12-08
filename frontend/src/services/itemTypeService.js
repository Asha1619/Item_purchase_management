import api from './api.js';

export const getItemTypes = () => api.get('/item-types').then((r) => r.data);
export const getItemType = (id) => api.get(`/item-types/${id}`).then((r) => r.data);
export const createItemType = (payload) => api.post('/item-types', payload).then((r) => r.data);
export const updateItemType = (id, payload) => api.put(`/item-types/${id}`, payload).then((r) => r.data);
export const deleteItemType = (id) => api.delete(`/item-types/${id}`).then((r) => r.data);
