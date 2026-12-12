import { AnimatePresence, motion } from 'framer-motion';
import { CalendarClock, CheckCircle2, Circle, Inbox } from 'lucide-react';
import { PRIORITY_MAP } from '../../utils/constants';
import { formatDue, isOverdue } from '../../utils/date';
import { cn } from '../../utils/cn';

export default function TodayTasks({ tasks = [], onToggle, onOpen, busyId }) {
  return (
    <div className="card flex h-full flex-col p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-[14px] font-semibold text-ink-900 dark:text-white">Due today</h2>
          <p className="mt-0.5 text-[12px] text-ink-400">Today and overdue</p>
        </div>
        <CalendarClock className="h-4 w-4 text-ink-300" />
      </div>

      {tasks.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
          <Inbox className="mb-2 h-5 w-5 text-ink-300" />
          <p className="text-[13px] font-medium text-ink-600 dark:text-ink-300">Nothing due today</p>
          <p className="mt-0.5 text-[12px] text-ink-400">You are all caught up.</p>
        </div>
      ) : (
        <ul className="flex-1 space-y-1">
          <AnimatePresence initial={false}>
            {tasks.map((task) => {
              const overdue = isOverdue(task);
              return (
                <motion.li
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.2 }}
                  className="group flex items-center gap-2.5 rounded-lg px-1.5 py-2 transition-colors hover:bg-ink-50 dark:hover:bg-white/5"
                >
                  <button
                    type="button"
                    onClick={() => onToggle?.(task)}
                    disabled={busyId === task.id}
                    aria-label={`Complete ${task.title}`}
                    className="text-ink-300 transition-colors hover:text-success disabled:opacity-50"
                  >
                    {task.status === 'completed' ? (
                      <CheckCircle2 className="h-[17px] w-[17px] text-success" />
                    ) : (
                      <Circle className="h-[17px] w-[17px]" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpen?.(task)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="truncate text-[13px] font-medium text-ink-800 dark:text-ink-100">
                      {task.title}
                    </p>
                    <p className={cn('text-[11.5px]', overdue ? 'text-danger' : 'text-ink-400')}>
                      {formatDue(task.dueDate)}
                    </p>
                  </button>
                  <span
                    className={cn(
                      'h-1.5 w-1.5 flex-none rounded-full',
                      PRIORITY_MAP[task.priority]?.dot
                    )}
                    title={`${PRIORITY_MAP[task.priority]?.label} priority`}
                  />
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
