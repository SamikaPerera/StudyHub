import api from './axiosInstance';

export const getResources   = (params)     => api.get('/resources', { params });
export const getResource    = (id)         => api.get(`/resources/${id}`);
export const createResource = (formData)   => api.post('/resources', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const updateResource = (id, data)   => api.put(`/resources/${id}`, data);
export const deleteResource = (id)         => api.delete(`/resources/${id}`);
export const downloadResource = (id)       => api.get(`/resources/${id}/download`, { responseType: 'blob' });
