import api from './axiosInstance';

export const getProfile       = ()         => api.get('/profile');
export const updateProfile    = (data)     => api.put('/profile', data);
export const uploadAvatar     = (formData) => api.post('/profile/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const changePassword   = (data)     => api.put('/profile/password', data);
export const logStudySession  = (data)     => api.post('/profile/study-session', data);
export const getProfileStats  = ()         => api.get('/profile/stats');
export const getNotifications = ()         => api.get('/profile/notifications');
export const markNotifsRead   = ()         => api.put('/profile/notifications/read');
