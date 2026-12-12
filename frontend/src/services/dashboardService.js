import api from './api';

export const fetchStats = () => api.get('/dashboard/stats').then((res) => res.data.data);

export const fetchActivity = (limit = 8) =>
  api.get('/dashboard/activity', { params: { limit } }).then((res) => res.data.data);
