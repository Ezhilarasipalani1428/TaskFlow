import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Pencil, Plus, Trash2, MoveRight, Activity } from 'lucide-react';
import { relativeTime } from '../../utils/date';
import { cn } from '../../utils/cn';

const ICONS = {
  created: { icon: Plus, tone: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300' },
  updated: { icon: Pencil, tone: 'bg-ink-100 text-ink-600 dark:bg-white/10 dark:text-ink-300' },
  status_changed: { icon: MoveRight, tone: 'bg-warning/10 text-warning' },
  completed: { icon: CheckCircle2, tone: 'bg-success/10 text-success' },
  reopened: { icon: MoveRight, tone: 'bg-ink-100 text-ink-600 dark:bg-white/10 dark:text-ink-300' },
  deleted: { icon: Trash2, tone: 'bg-danger/10 text-danger' },
};

export default function RecentActivity({ items = [] }) {
  return (
    <div className="card flex h-full flex-col p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-[14px] font-semibold text-ink-900 dark:text-white">Recent activity</h2>
          <p className="mt-0.5 text-[12px] text-ink-400">Your latest changes</p>
        </div>
        <Activity className="h-4 w-4 text-ink-300" />
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
          <Activity className="mb-2 h-5 w-5 text-ink-300" />
          <p className="text-[13px] font-medium text-ink-600 dark:text-ink-300">No activity yet</p>
          <p className="mt-0.5 text-[12px] text-ink-400">Create a task to get started.</p>
        </div>
      ) : (
        <ul className="flex-1 space-y-3">
          <AnimatePresence initial={false}>
            {items.map((item) => {
              const config = ICONS[item.action] ?? ICONS.updated;
              const Icon = config.icon;
              return (
                <motion.li
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-start gap-2.5"
                >
                  <span className={cn('mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full', config.tone)}>
                    <Icon className="h-3 w-3" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] text-ink-700 dark:text-ink-200">
                      <span className="text-ink-400">{item.label}</span>{' '}
                      <span className="font-medium">{item.taskTitle}</span>
                    </p>
                    <p className="text-[11px] text-ink-400">{relativeTime(item.createdAt)}</p>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
