import { motion } from 'framer-motion';
import { CalendarClock, Check, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import Badge from '../ui/Badge';
import Dropdown, { MenuItem } from '../ui/Dropdown';
import { CATEGORY_MAP, PRIORITY_MAP, STATUS_MAP } from '../../utils/constants';
import { formatDue, isOverdue } from '../../utils/date';
import { cn } from '../../utils/cn';

/** One task, used by the list and grid views. */
export default function TaskCard({
  task,
  variant = 'list',
  onToggle,
  onEdit,
  onDelete,
  onOpen,
  busy = false,
}) {
  const priority = PRIORITY_MAP[task.priority] ?? PRIORITY_MAP.medium;
  const status = STATUS_MAP[task.status] ?? STATUS_MAP.todo;
  const overdue = isOverdue(task);
  const done = task.status === 'completed';

  const checkbox = (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onToggle?.(task);
      }}
      disabled={busy}
      aria-label={done ? `Reopen ${task.title}` : `Complete ${task.title}`}
      className={cn(
        'group/check flex h-[19px] w-[19px] flex-none items-center justify-center rounded-full border transition-all duration-200',
        done
          ? 'border-success bg-success text-white'
          : 'border-ink-300 text-transparent hover:border-brand-500 hover:text-brand-500 dark:border-ink-600',
        busy && 'opacity-50'
      )}
    >
      <Check className="h-3 w-3" strokeWidth={3} />
    </button>
  );

  const menu = (
    <Dropdown
      trigger={
        <button
          type="button"
          className="rounded-lg p-1.5 text-ink-400 opacity-0 transition-all hover:bg-ink-100 hover:text-ink-700 focus:opacity-100 group-hover:opacity-100 dark:hover:bg-white/10 dark:hover:text-ink-100"
          aria-label="Task actions"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      }
    >
      {(close) => (
        <>
          <MenuItem
            icon={Pencil}
            onClick={() => {
              close();
              onEdit?.(task);
            }}
          >
            Edit task
          </MenuItem>
          <MenuItem
            icon={Trash2}
            danger
            onClick={() => {
              close();
              onDelete?.(task);
            }}
          >
            Delete
          </MenuItem>
        </>
      )}
    </Dropdown>
  );

  if (variant === 'grid') {
    return (
      <motion.article
        layout
        whileHover={{ y: -2 }}
        transition={{ duration: 0.2 }}
        onClick={() => onOpen?.(task)}
        className="card group flex cursor-pointer flex-col gap-3 p-4 transition-shadow hover:shadow-lift"
      >
        <div className="flex items-start justify-between gap-2">
          <Badge className={priority.chip} dot={priority.dot}>
            {priority.label}
          </Badge>
          {menu}
        </div>
        <div className="flex items-start gap-2.5">
          {checkbox}
          <h3
            className={cn(
              'text-[14px] font-medium leading-snug text-ink-900 dark:text-ink-100',
              done && 'text-ink-400 line-through dark:text-ink-500'
            )}
          >
            {task.title}
          </h3>
        </div>
        {task.description && (
          <p className="line-clamp-2 text-[12.5px] leading-relaxed text-ink-500 dark:text-ink-400">
            {task.description}
          </p>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-ink-100 pt-3 text-[11.5px] dark:border-white/10">
          <span className={cn('inline-flex items-center gap-1.5', overdue ? 'text-danger' : 'text-ink-400')}>
            <CalendarClock className="h-3.5 w-3.5" />
            {formatDue(task.dueDate, { withTime: false })}
          </span>
          <span className="text-ink-400">·</span>
          <span className="text-ink-400">{CATEGORY_MAP[task.category]?.label}</span>
          <Badge className={cn('ml-auto', status.chip)}>{status.short}</Badge>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      layout
      onClick={() => onOpen?.(task)}
      className="card group flex cursor-pointer items-center gap-3 px-3.5 py-3 transition-all duration-200 hover:border-ink-300 hover:shadow-lift dark:hover:border-white/20"
    >
      {checkbox}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3
            className={cn(
              'truncate text-[13.5px] font-medium text-ink-900 dark:text-ink-100',
              done && 'text-ink-400 line-through dark:text-ink-500'
            )}
          >
            {task.title}
          </h3>
          <Badge className={cn('hidden flex-none sm:inline-flex', status.chip)}>{status.short}</Badge>
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] text-ink-400">
          <span className={cn(overdue && 'font-medium text-danger')}>
            {formatDue(task.dueDate)}
          </span>
          <span aria-hidden="true">·</span>
          <span>{CATEGORY_MAP[task.category]?.label}</span>
        </div>
      </div>
      <Badge className={cn('hidden flex-none md:inline-flex', priority.chip)} dot={priority.dot}>
        {priority.label}
      </Badge>
      {menu}
    </motion.article>
  );
}
