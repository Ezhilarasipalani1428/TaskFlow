import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import * as taskService from '../services/taskService';
import { useSocket } from '../context/SocketContext';
import { onRefreshRequested } from '../utils/refreshBus';

/**
 * Loads tasks from the API with the given filters, and exposes create /
 * update / delete helpers with optimistic updates and rollback on failure.
 */
export function useTasks(initialFilters = {}) {
  const [filters, setFilters] = useState(initialFilters);
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1, limit: 100 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const requestId = useRef(0);
  const { socket } = useSocket();

  const load = useCallback(
    async ({ quiet = false } = {}) => {
      const current = requestId.current + 1;
      requestId.current = current;
      if (!quiet) setLoading(true);
      setError(null);
      try {
        const data = await taskService.fetchTasks(filters);
        if (requestId.current !== current) return;
        setTasks(data.tasks);
        setPagination(data.pagination);
      } catch (err) {
        if (requestId.current !== current) return;
        setError(err.message);
      } finally {
        if (requestId.current === current) setLoading(false);
      }
    },
    [filters]
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => onRefreshRequested(() => load({ quiet: true })), [load]);

  // Refresh quietly when another tab changes something.
  useEffect(() => {
    if (!socket) return undefined;
    const handler = () => load({ quiet: true });
    socket.on('task:changed', handler);
    return () => socket.off('task:changed', handler);
  }, [socket, load]);

  const updateFilter = useCallback((key, value) => {
    setFilters((current) => ({ ...current, [key]: value, ...(key !== 'page' ? { page: 1 } : {}) }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters((current) => ({
      search: '',
      status: current.status,
      priority: 'all',
      category: 'all',
      due: 'all',
      sort: 'newest',
      page: 1,
    }));
  }, []);

  const create = useCallback(
    async (payload) => {
      const task = await taskService.createTask(payload);
      await load({ quiet: true });
      toast.success('Task created.');
      return task;
    },
    [load]
  );

  const update = useCallback(
    async (id, payload, { silent = false } = {}) => {
      const snapshot = tasks;
      // Optimistic UI: show the change immediately.
      setTasks((current) =>
        current.map((task) => (task.id === id ? { ...task, ...payload, pending: true } : task))
      );
      try {
        const updated = await taskService.updateTask(id, payload);
        setTasks((current) =>
          current.map((task) => (task.id === id ? updated : task))
        );
        if (!silent) toast.success('Task updated.');
        // Status changes can move a task out of the current filter.
        if (payload.status) load({ quiet: true });
        return updated;
      } catch (error) {
        setTasks(snapshot);
        toast.error(error.message);
        throw error;
      }
    },
    [tasks, load]
  );

  const remove = useCallback(
    async (id) => {
      const snapshot = tasks;
      setTasks((current) => current.filter((task) => task.id !== id));
      try {
        await taskService.deleteTask(id);
        toast.success('Task deleted.');
      } catch (error) {
        setTasks(snapshot);
        toast.error(error.message);
        throw error;
      }
    },
    [tasks]
  );

  const grouped = useMemo(() => {
    const buckets = { todo: [], in_progress: [], completed: [] };
    tasks.forEach((task) => {
      (buckets[task.status] ?? buckets.todo).push(task);
    });
    return buckets;
  }, [tasks]);

  return {
    tasks,
    grouped,
    pagination,
    loading,
    error,
    filters,
    setFilters,
    updateFilter,
    resetFilters,
    refresh: load,
    create,
    update,
    remove,
    setTasks,
  };
}
