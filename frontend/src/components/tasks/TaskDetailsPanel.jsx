import { AnimatePresence, motion } from 'framer-motion';
import { CalendarClock, CheckCircle2, Pencil, Tag, Trash2, X } from 'lucide-react';
import { panelVariants } from '../../animations/variants';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Select from '../ui/Select';
import { CATEGORY_MAP, PRIORITY_MAP, STATUSES, STATUS_MAP } from '../../utils/constants';
import { formatDate, formatDue, isOverdue, relativeTime } from '../../utils/date';
import { cn } from '../../utils/cn';

/** Slide-over panel with the full task and quick status changes. */
export default function TaskDetailsPanel({ task, open, onClose, onEdit, onDelete, onStatusChange, busy }) {
  return (
    <AnimatePresence>
      {open && task && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 bg-ink-950/30 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <motion.aside
            variants={panelVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="relative z-10 flex h-full w-full max-w-[420px] flex-col border-l border-ink-200 bg-white shadow-panel dark:border-white/10 dark:bg-ink-900"
            aria-label="Task details"
          >
            <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4 dark:border-white/10">
              <span className="text-[12px] font-medium uppercase tracking-wider text-ink-400">
                Task details
              </span>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-white/10"
                aria-label="Close panel"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              <h2
                className={cn(
                  'text-[19px] font-semibold leading-snug tracking-[-0.01em] text-ink-900 dark:text-white',
                  task.status === 'completed' && 'text-ink-400 line-through dark:text-ink-500'
                )}
              >
                {task.title}
              </h2>

              <div className="mt-3 flex flex-wrap gap-2">
                <Badge className={STATUS_MAP[task.status].chip} dot={STATUS_MAP[task.status].dot}>
                  {STATUS_MAP[task.status].label}
                </Badge>
                <Badge className={PRIORITY_MAP[task.priority].chip} dot={PRIORITY_MAP[task.priority].dot}>
                  {PRIORITY_MAP[task.priority].label} priority
                </Badge>
                <Badge className="bg-ink-100 text-ink-600 dark:bg-white/10 dark:text-ink-300">
                  {CATEGORY_MAP[task.category]?.label}
                </Badge>
              </div>

              <div className="mt-6 space-y-3 rounded-xl border border-ink-100 p-4 dark:border-white/10">
                <div className="flex items-center gap-2.5 text-[13px]">
                  <CalendarClock className="h-4 w-4 text-ink-400" />
                  <span className="text-ink-400">Due</span>
                  <span
                    className={cn(
                      'ml-auto font-medium text-ink-800 dark:text-ink-100',
                      isOverdue(task) && 'text-danger dark:text-danger'
                    )}
                  >
                    {formatDue(task.dueDate)}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-[13px]">
                  <Tag className="h-4 w-4 text-ink-400" />
                  <span className="text-ink-400">Created</span>
                  <span className="ml-auto font-medium text-ink-800 dark:text-ink-100">
                    {formatDate(task.createdAt)}
                  </span>
                </div>
                {task.completedAt && (
                  <div className="flex items-center gap-2.5 text-[13px]">
                    <CheckCircle2 className="h-4 w-4 text-success" />
                    <span className="text-ink-400">Completed</span>
                    <span className="ml-auto font-medium text-ink-800 dark:text-ink-100">
                      {relativeTime(task.completedAt)}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-6">
                <h3 className="text-[12px] font-medium uppercase tracking-wider text-ink-400">
                  Description
                </h3>
                <p className="mt-2 whitespace-pre-wrap text-[13.5px] leading-relaxed text-ink-600 dark:text-ink-300">
                  {task.description?.trim() || 'No description added yet.'}
                </p>
              </div>

              <div className="mt-6">
                <Select
                  label="Status"
                  value={task.status}
                  onChange={(event) => onStatusChange?.(task, event.target.value)}
                  options={STATUSES.map((s) => ({ value: s.value, label: s.label }))}
                  disabled={busy}
                />
              </div>
            </div>

            <div className="flex items-center gap-2 border-t border-ink-100 px-5 py-4 dark:border-white/10">
              <Button variant="outline" Icon={Pencil} className="flex-1" onClick={() => onEdit?.(task)}>
                Edit
              </Button>
              <Button variant="ghost" Icon={Trash2} onClick={() => onDelete?.(task)} className="text-danger">
                Delete
              </Button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
