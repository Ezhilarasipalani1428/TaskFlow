import { motion } from 'framer-motion';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  ListTodo,
  Plus,
  RotateCcw,
  Timer,
  TrendingUp,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { StatsSkeleton, Skeleton } from '../components/ui/Skeleton';
import StatCard from '../components/dashboard/StatCard';
import ProductivityChart from '../components/dashboard/ProductivityChart';
import TodayTasks from '../components/dashboard/TodayTasks';
import RecentActivity from '../components/dashboard/RecentActivity';
import CompletionRing from '../components/dashboard/CompletionRing';
import TaskDetailsPanel from '../components/tasks/TaskDetailsPanel';
import TaskFormModal from '../components/tasks/TaskFormModal';
import { useAuth } from '../context/AuthContext';
import * as dashboardService from '../services/dashboardService';
import * as taskService from '../services/taskService';
import { onRefreshRequested } from '../utils/refreshBus';
import { greeting } from '../utils/date';
import { itemVariants, containerVariants } from '../animations/variants';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [feed, setFeed] = useState({ activity: [], todayTasks: [] });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) setLoading(true);
    else setRefreshing(true);
    setError(null);
    try {
      const [statsData, feedData] = await Promise.all([
        dashboardService.fetchStats(),
        dashboardService.fetchActivity(6),
      ]);
      setStats(statsData);
      setFeed(feedData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => onRefreshRequested(() => load({ quiet: true })), [load]);

  const handleToggle = async (task) => {
    setBusyId(task.id);
    try {
      await taskService.updateTask(task.id, {
        status: task.status === 'completed' ? 'todo' : 'completed',
      });
      toast.success(task.status === 'completed' ? 'Task reopened.' : 'Task completed.');
      load({ quiet: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusChange = async (task, status) => {
    if (task.status === status) return;
    setBusyId(task.id);
    try {
      const updated = await taskService.updateTask(task.id, { status });
      setSelected(updated);
      toast.success('Status updated.');
      load({ quiet: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await taskService.deleteTask(toDelete.id);
      toast.success('Task deleted.');
      setToDelete(null);
      setSelected(null);
      load({ quiet: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const counts = stats?.counts;
  const firstName = user?.name?.split(' ')[0] ?? 'there';

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12.5px] font-medium text-ink-400">
            {new Date().toLocaleDateString(undefined, {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </p>
          <h1 className="mt-1 text-[24px] font-semibold tracking-[-0.02em] text-ink-900 dark:text-white sm:text-[26px]">
            {greeting()}, {firstName}
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-500 dark:text-ink-400">
            {counts?.dueToday
              ? `You have ${counts.dueToday} ${counts.dueToday === 1 ? 'task' : 'tasks'} due today.`
              : 'Here is how your day looks.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" Icon={RotateCcw} onClick={() => load({ quiet: true })} disabled={refreshing}>
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </Button>
          <Button
            Icon={Plus}
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            New task
          </Button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-[13px] text-danger">
          <AlertCircle className="h-4 w-4" />
          <span className="flex-1">{error}</span>
          <Button variant="ghost" size="sm" onClick={() => load()}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <StatsSkeleton />
      ) : (
        <motion.div
          variants={containerVariants}
          initial="initial"
          animate="animate"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <motion.div variants={itemVariants}>
            <StatCard
              label="Total tasks"
              value={counts?.total ?? 0}
              icon={ClipboardList}
              tone="brand"
              hint="Everything in your workspace"
              onClick={() => navigate('/tasks')}
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatCard
              label="Completed"
              value={counts?.completed ?? 0}
              icon={CheckCircle2}
              tone="success"
              hint={`${stats?.completionRate ?? 0}% completion rate`}
              onClick={() => navigate('/completed')}
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatCard
              label="Pending"
              value={counts?.pending ?? 0}
              icon={ListTodo}
              tone="warning"
              hint={counts?.overdue ? `${counts.overdue} overdue` : 'Nothing overdue'}
              onClick={() => navigate('/tasks')}
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatCard
              label="In progress"
              value={counts?.inProgress ?? 0}
              icon={Timer}
              tone="ink"
              hint="Currently being worked on"
              onClick={() => navigate('/tasks')}
            />
          </motion.div>
        </motion.div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {loading ? <Skeleton className="h-[276px] w-full rounded-2xl" /> : <ProductivityChart data={stats?.weekly ?? []} />}
        </div>
        {loading ? <Skeleton className="h-[276px] w-full rounded-2xl" /> : <CompletionRing value={stats?.completionRate ?? 0} completed={counts?.completed ?? 0} total={counts?.total ?? 0} />}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {loading ? (
          <>
            <Skeleton className="h-[260px] w-full rounded-2xl" />
            <Skeleton className="h-[260px] w-full rounded-2xl" />
          </>
        ) : (
          <>
            <TodayTasks
              tasks={feed.todayTasks}
              onToggle={handleToggle}
              onOpen={setSelected}
              busyId={busyId}
            />
            <RecentActivity items={feed.activity} />
          </>
        )}
      </div>

      <button
        type="button"
        onClick={() => navigate('/upcoming')}
        className="card flex w-full items-center gap-3 p-4 text-left transition-shadow hover:shadow-lift"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
          <CalendarClock className="h-[18px] w-[18px]" />
        </div>
        <div className="flex-1">
          <p className="text-[13px] font-medium text-ink-800 dark:text-ink-100">Plan the week ahead</p>
          <p className="text-[12px] text-ink-400">See what is coming up in the next 7 days.</p>
        </div>
        <TrendingUp className="h-4 w-4 text-ink-300" />
      </button>

      <TaskFormModal
        open={formOpen}
        task={editing}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSaved={() => load({ quiet: true })}
      />

      <TaskDetailsPanel
        task={selected}
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        onEdit={(task) => {
          setEditing(task);
          setSelected(null);
          setFormOpen(true);
        }}
        onDelete={setToDelete}
        onStatusChange={handleStatusChange}
        busy={busyId === selected?.id}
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
