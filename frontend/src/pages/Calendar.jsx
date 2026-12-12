import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Input from '../components/ui/Input';
import { Skeleton } from '../components/ui/Skeleton';
import TaskDetailsPanel from '../components/tasks/TaskDetailsPanel';
import TaskFormModal from '../components/tasks/TaskFormModal';
import * as taskService from '../services/taskService';
import { onRefreshRequested } from '../utils/refreshBus';
import { WEEKDAYS, dateKey, formatDue, isOverdue, isSameDay, monthMatrix, parseDate } from '../utils/date';
import { PRIORITY_MAP } from '../utils/constants';
import { cn } from '../utils/cn';

export default function Calendar() {
  const today = new Date();
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(today);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [details, setDetails] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const days = useMemo(
    () => monthMatrix(cursor.getFullYear(), cursor.getMonth()),
    [cursor]
  );

  const range = useMemo(() => {
    const start = dateKey(days[0]);
    const end = dateKey(days[days.length - 1]);
    return { from: start, to: end };
  }, [days]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await taskService.fetchTasks({ from: range.from, to: range.to, limit: 200 });
      setTasks(data.tasks);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [range.from, range.to]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => onRefreshRequested(() => load()), [load]);

  const tasksByDay = useMemo(() => {
    const map = new Map();
    tasks.forEach((task) => {
      if (!task.dueDate) return;
      const key = dateKey(task.dueDate);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(task);
    });
    return map;
  }, [tasks]);

  const selectedTasks = tasksByDay.get(dateKey(selectedDate)) ?? [];
  const isCurrentMonth = cursor.getMonth() === today.getMonth() && cursor.getFullYear() === today.getFullYear();

  const moveMonth = (delta) => {
    setCursor((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));
  };

  const handleToggle = async (task) => {
    try {
      await taskService.updateTask(task.id, {
        status: task.status === 'completed' ? 'todo' : 'completed',
      });
      toast.success(task.status === 'completed' ? 'Task reopened.' : 'Task completed.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleStatusChange = async (task, status) => {
    if (task.status === status) return;
    try {
      const updated = await taskService.updateTask(task.id, { status });
      setDetails(updated);
      toast.success('Status updated.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await taskService.deleteTask(toDelete.id);
      toast.success('Task deleted.');
      setToDelete(null);
      setDetails(null);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const openCreate = (date) => {
    const base = new Date(date);
    base.setHours(9, 0, 0, 0);
    setEditing(null);
    setSelectedDate(date);
    setFormOpen(true);
    setCalendarDraft(base);
  };

  const [calendarDraft, setCalendarDraft] = useState(null);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-ink-900 dark:text-white">
            {cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
          </h1>
          <p className="mt-1 text-[13px] text-ink-500 dark:text-ink-400">
            Tasks appear on their due dates. Overdue tasks show in red.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setCursor(new Date(today.getFullYear(), today.getMonth(), 1));
              setSelectedDate(today);
            }}
            disabled={isCurrentMonth && isSameDay(selectedDate, today)}
          >
            Today
          </Button>
          <div className="flex items-center rounded-xl border border-ink-200 bg-white dark:border-white/10 dark:bg-ink-900">
            <button
              type="button"
              onClick={() => moveMonth(-1)}
              className="rounded-l-xl p-2 text-ink-500 transition-colors hover:bg-ink-50 dark:hover:bg-white/5"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="h-5 w-px bg-ink-200 dark:bg-white/10" />
            <button
              type="button"
              onClick={() => moveMonth(1)}
              className="rounded-r-xl p-2 text-ink-500 transition-colors hover:bg-ink-50 dark:hover:bg-white/5"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <Button Icon={Plus} size="sm" onClick={() => openCreate(selectedDate)}>
            New
          </Button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-[13px] text-danger">
          <AlertCircle className="h-4 w-4" />
          <span className="flex-1">{error}</span>
          <Button variant="ghost" size="sm" onClick={load}>
            Retry
          </Button>
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <div className="card overflow-hidden p-3 sm:p-4">
          <div className="mb-1 grid grid-cols-7 gap-1">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-1.5 text-center text-[11px] font-medium uppercase tracking-wide text-ink-400">
                {day}
              </div>
            ))}
          </div>
          {loading ? (
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: 42 }).map((_, index) => (
                <Skeleton key={index} className="h-[74px] rounded-lg" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-1">
              {days.map((day) => {
                const key = dateKey(day);
                const dayTasks = tasksByDay.get(key) ?? [];
                const inMonth = day.getMonth() === cursor.getMonth();
                const isToday = isSameDay(day, today);
                const isSelected = isSameDay(day, selectedDate);
                const hasOverdue = dayTasks.some((task) => isOverdue(task));
                const doneCount = dayTasks.filter((task) => task.status === 'completed').length;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedDate(day)}
                    onDoubleClick={() => openCreate(day)}
                    className={cn(
                      'group relative flex h-[74px] flex-col items-start justify-start rounded-lg border p-1.5 text-left transition-all duration-200',
                      inMonth
                        ? 'border-transparent hover:border-ink-200 hover:bg-ink-50 dark:hover:border-white/10 dark:hover:bg-white/5'
                        : 'border-transparent opacity-45',
                      isSelected && 'border-brand-300 bg-brand-50/60 dark:border-brand-500/40 dark:bg-brand-500/10',
                      isToday && !isSelected && 'bg-ink-50 dark:bg-white/5'
                    )}
                    aria-pressed={isSelected}
                    aria-label={`${day.toDateString()}, ${dayTasks.length} tasks`}
                  >
                    <span
                      className={cn(
                        'flex h-5 w-5 items-center justify-center rounded-full text-[11.5px] font-medium',
                        isToday ? 'bg-brand-600 text-white' : 'text-ink-600 dark:text-ink-300'
                      )}
                    >
                      {day.getDate()}
                    </span>
                    <span className="mt-1 flex w-full flex-col gap-0.5 overflow-hidden">
                      {dayTasks.slice(0, 2).map((task) => (
                        <span
                          key={task.id}
                          className={cn(
                            'flex items-center gap-1 truncate rounded px-1 py-[2px] text-[10px] leading-tight',
                            task.status === 'completed'
                              ? 'bg-ink-100 text-ink-400 line-through dark:bg-white/5 dark:text-ink-500'
                              : 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200'
                          )}
                        >
                          <span
                            className={cn(
                              'h-1 w-1 flex-none rounded-full',
                              PRIORITY_MAP[task.priority]?.dot
                            )}
                          />
                          <span className="truncate">{task.title}</span>
                        </span>
                      ))}
                      {dayTasks.length > 2 && (
                        <span className="px-1 text-[10px] text-ink-400">+{dayTasks.length - 2} more</span>
                      )}
                    </span>
                    {hasOverdue && (
                      <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-danger" title="Overdue task" />
                    )}
                    {dayTasks.length > 0 && doneCount === dayTasks.length && (
                      <Check className="absolute right-1 top-1 h-3 w-3 text-success" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="card flex flex-col p-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-[14px] font-semibold text-ink-900 dark:text-white">
                {selectedDate.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
              </h2>
              <p className="mt-0.5 text-[12px] text-ink-400">
                {selectedTasks.length} {selectedTasks.length === 1 ? 'task' : 'tasks'} due
              </p>
            </div>
            <Button variant="outline" size="sm" Icon={CalendarPlus} onClick={() => openCreate(selectedDate)}>
              Add
            </Button>
          </div>

          <div className="mt-4 flex-1 space-y-1.5">
            <AnimatePresence initial={false}>
              {selectedTasks.length === 0 ? (
                <p className="rounded-xl border border-dashed border-ink-200 px-4 py-8 text-center text-[12.5px] text-ink-400 dark:border-white/10">
                  No tasks on this day. Double-click a day to add one.
                </p>
              ) : (
                selectedTasks.map((task) => (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-center gap-2.5 rounded-lg px-1.5 py-2 transition-colors hover:bg-ink-50 dark:hover:bg-white/5"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggle(task)}
                      aria-label={`Complete ${task.title}`}
                      className={cn(
                        'flex h-[17px] w-[17px] flex-none items-center justify-center rounded-full border transition-colors',
                        task.status === 'completed'
                          ? 'border-success bg-success text-white'
                          : 'border-ink-300 text-transparent hover:border-brand-500 hover:text-brand-500 dark:border-ink-600'
                      )}
                    >
                      <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                    </button>
                    <button type="button" onClick={() => setDetails(task)} className="min-w-0 flex-1 text-left">
                      <p
                        className={cn(
                          'truncate text-[13px] font-medium text-ink-800 dark:text-ink-100',
                          task.status === 'completed' && 'text-ink-400 line-through dark:text-ink-500'
                        )}
                      >
                        {task.title}
                      </p>
                      <p className={cn('text-[11.5px]', isOverdue(task) ? 'text-danger' : 'text-ink-400')}>
                        {formatDue(task.dueDate)}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setToDelete(task)}
                      className="rounded-md p-1 text-ink-300 opacity-0 transition-opacity hover:text-danger focus:opacity-100 group-hover:opacity-100"
                      aria-label={`Delete ${task.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <TaskFormModal
        open={formOpen}
        task={editing}
        defaultDate={calendarDraft}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSaved={load}
      />

      <TaskDetailsPanel
        task={details}
        open={Boolean(details)}
        onClose={() => setDetails(null)}
        onEdit={(task) => {
          setEditing(task);
          setDetails(null);
          setFormOpen(true);
        }}
        onDelete={setToDelete}
        onStatusChange={handleStatusChange}
      />

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this task?"
        message={`"${toDelete?.title ?? ''}" will be removed permanently.`}
        confirmLabel="Delete task"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}
