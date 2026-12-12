import api from './api';

export const fetchProfile = () => api.get('/users/profile').then((res) => res.data.data.user);

export const updateProfile = (payload) =>
  api.put('/users/profile', payload).then((res) => res.data.data.user);

export const changePassword = (payload) =>
  api.put('/users/change-password', payload).then((res) => res.data);
