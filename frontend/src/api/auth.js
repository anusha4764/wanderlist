import api from './axios';

export const register    = (data) => api.post('/auth/register', data);
export const login       = (data) => api.post('/auth/login', data);
export const verifyPin   = (data) => api.post('/auth/verify-pin', data);
export const forgotPw    = (data) => api.post('/auth/forgot-password', data);
export const resetPw     = (token, data) => api.post(`/auth/reset-password/${token}`, data);
export const getMe       = () => api.get('/auth/me');