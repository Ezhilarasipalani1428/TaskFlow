import api from './api';

const clean = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== '' && value !== 'all'
    )
  );

export const fetchTasks = (params) =>
  api.get('/tasks', { params: clean(params) }).then((res) => res.data.data);

export const fetchTask = (id) =>
  api.get(`/tasks/${id}`).then((res) => res.data.data.task);

export const createTask = (payload) =>
  api.post('/tasks', payload).then((res) => res.data.data.task);

export const updateTask = (id, payload) =>
  api.put(`/tasks/${id}`, payload).then((res) => res.data.data.task);

export const deleteTask = (id) => api.delete(`/tasks/${id}`).then((res) => res.data.data.task);
