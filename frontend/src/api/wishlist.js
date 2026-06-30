import api from './axios';

export const getWishlist   = () => api.get('/wishlist');
export const getWishlistOne= (id) => api.get(`/wishlist/${id}`);
export const createWishlist= (data) => api.post('/wishlist', data);
export const updateWishlist= (id, data) => api.put(`/wishlist/${id}`, data);
export const deleteWishlist= (id) => api.delete(`/wishlist/${id}`);