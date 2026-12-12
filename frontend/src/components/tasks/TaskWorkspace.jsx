import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Inbox, Plus, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../ui/Button';
import ConfirmDialog from '../ui/ConfirmDialog';
import EmptyState from '../ui/EmptyState';
import { TaskSkeletonList } from '../ui/Skeleton';
import TaskCard from './TaskCard';
import TaskDetailsPanel from './TaskDetailsPanel';
import TaskFilters from './TaskFilters';
import TaskFormModal from './TaskFormModal';
import KanbanBoard from './KanbanBoard';
import { useTasks } from '../../hooks/useTasks';
import { itemVariants, containerVariants } from '../../animations/variants';

/**
 * Shared task surface used by My Tasks, Upcoming and Completed.
 * Handles loading, filtering, views, editing, deleting and status changes.
 */
export default function TaskWorkspace({
  initialFilters = {},
  showFilters = true,
  availableViews = ['list', 'grid', 'kanban'],
  defaultView = 'list',
  allowCreate = true,
  emptyTitle = 'No tasks yet',
  emptyMessage = 'Create your first task to get started.',
  emptyIcon = Inbox,
  newTaskDefaults = {},
  header = null,
}) {
  const [view, setView] = useState(defaultView);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [selected, setSelected] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const {
    tasks,
    grouped,
    pagination,
    loading,
    error,
    filters,
    updateFilter,
    resetFilters,
    refresh,
    update,
    remove,
  } = useTasks({ sort: 'newest', ...initialFilters });

  const activeFilterCount = useMemo(
    () =>
      ['status', 'priority', 'category', 'due', 'sort'].filter(
        (key) =>
          filters[key] &&
          filters[key] !== 'all' &&
          filters[key] !== 'newest' &&
          filters[key] !== initialFilters[key]
      ).length,
    [filters, initialFilters]
  );

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (task) => {
    setSelected(null);
    setEditing(task);
    setFormOpen(true);
  };

  const handleToggle = async (task) => {
    setBusyId(task.id);
    try {
      const nextStatus = task.status === 'completed' ? 'todo' : 'completed';
      await update(task.id, { status: nextStatus }, { silent: true });
      toast.success(nextStatus === 'completed' ? 'Task completed.' : 'Task reopened.');
      setSelected((current) =>
        current && current.id === task.id ? { ...current, status: nextStatus } : current
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusChange = async (task, status) => {
    if (task.status === status) return;
    setBusyId(task.id);
    try {
      const updated = await update(task.id, { status }, { silent: true });
      toast.success('Status updated.');
      setSelected((current) => (current && current.id === task.id ? updated : current));
    } finally {
      setBusyId(null);
    }
  };

  const handleMove = (task, status) => handleStatusChange(task, status);

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await remove(toDelete.id);
      setToDelete(null);
      setSelected(null);
    } finally {
      setDeleting(false);
    }
  };

  const viewSwitch = availableViews.length > 1;

  return (
    <div className="space-y-5">
      {header}

      {showFilters && (
        <TaskFilters
          filters={filters}
          onChange={updateFilter}
          onReset={resetFilters}
          view={view}
          onViewChange={setView}
          showViewSwitch={viewSwitch}
          onNewTask={allowCreate ? openCreate : undefined}
          resultCount={pagination.total}
          activeCount={activeFilterCount}
        />
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-[13px] text-danger">
          <AlertCircle className="h-4 w-4 flex-none" />
          <span className="flex-1">{error}</span>
          <Button variant="ghost" size="sm" Icon={RotateCcw} onClick={() => refresh()}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <TaskSkeletonList count={5} />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={emptyIcon}
          title={emptyTitle}
          message={emptyMessage}
          action={
            allowCreate ? (
              <Button Icon={Plus} onClick={openCreate}>
                Create a task
              </Button>
            ) : (
              <Button variant="outline" Icon={RotateCcw} onClick={resetFilters}>
                Clear filters
              </Button>
            )
          }
        />
      ) : view === 'kanban' ? (
        <KanbanBoard grouped={grouped} onMove={handleMove} onOpen={setSelected} />
      ) : view === 'grid' ? (
        <motion.div
          variants={containerVariants}
          initial="initial"
          animate="animate"
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
        >
          <AnimatePresence initial={false}>
            {tasks.map((task) => (
              <motion.div key={task.id} variants={itemVariants} exit="exit" layout>
                <TaskCard
                  task={task}
                  variant="grid"
                  onToggle={handleToggle}
                  onEdit={openEdit}
                  onDelete={setToDelete}
                  onOpen={setSelected}
                  busy={busyId === task.id}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div variants={containerVariants} initial="initial" animate="animate" className="space-y-2">
          <AnimatePresence initial={false}>
            {tasks.map((task) => (
              <motion.div key={task.id} variants={itemVariants} exit="exit" layout>
                <TaskCard
                  task={task}
                  variant="list"
                  onToggle={handleToggle}
                  onEdit={openEdit}
                  onDelete={setToDelete}
                  onOpen={setSelected}
                  busy={busyId === task.id}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {!loading && tasks.length > 0 && pagination.total > tasks.length && (
        <p className="text-center text-[12px] text-ink-400">
          Showing {tasks.length} of {pagination.total} tasks. Use filters to narrow the list.
        </p>
      )}

      <TaskFormModal
        open={formOpen}
        task={editing}
        defaultStatus={newTaskDefaults.status}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSaved={refresh}
      />

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this task?"
        message={`"${toDelete?.title ?? ''}" will be removed permanently. This cannot be undone.`}
        confirmLabel="Delete task"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />

      <TaskDetailsPanel
        task={selected}
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        onEdit={openEdit}
        onDelete={setToDelete}
        onStatusChange={handleStatusChange}
        busy={busyId === selected?.id}
      />
    </div>
  );
}
