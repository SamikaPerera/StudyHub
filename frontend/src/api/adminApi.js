import api from './axiosInstance';

export const getAdminStats   = ()    => api.get('/admin/stats');
export const getAdminUsers   = ()    => api.get('/admin/users');
export const toggleUser      = (id)  => api.put(`/admin/users/${id}/toggle`);
export const deleteAdminUser = (id)  => api.delete(`/admin/users/${id}`);
export const getAdminResources = ()  => api.get('/admin/resources');
