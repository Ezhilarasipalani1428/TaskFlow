import { AnimatePresence, motion } from 'framer-motion';
import { LayoutGrid, List, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import Button from '../ui/Button';
import Select from '../ui/Select';
import { CATEGORIES, DUE_OPTIONS, PRIORITIES, SORT_OPTIONS, STATUSES, VIEWS } from '../../utils/constants';
import { cn } from '../../utils/cn';

const VIEW_ICONS = { list: List, grid: LayoutGrid, kanban: LayoutGrid };

/** Search, filter and view controls for the task pages. */
export default function TaskFilters({
  filters,
  onChange,
  onReset,
  view,
  onViewChange,
  showViewSwitch = true,
  onNewTask,
  resultCount,
  activeCount = 0,
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={filters.search ?? ''}
            onChange={(event) => onChange('search', event.target.value)}
            placeholder="Search tasks by title…"
            aria-label="Search tasks"
            className="input pl-10 pr-9"
          />
          <AnimatePresence>
            {filters.search && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                onClick={() => onChange('search', '')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-400 hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-white/10"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-2">
          {showViewSwitch && (
            <div className="flex items-center gap-0.5 rounded-xl border border-ink-200 bg-white p-0.5 dark:border-white/10 dark:bg-ink-900">
              {VIEWS.map((option) => {
                const Icon = VIEW_ICONS[option.value] ?? List;
                const active = view === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => onViewChange(option.value)}
                    aria-pressed={active}
                    title={`${option.label} view`}
                    className={cn(
                      'relative rounded-[9px] px-2.5 py-1.5 text-[12.5px] font-medium transition-colors',
                      active
                        ? 'text-brand-700 dark:text-brand-200'
                        : 'text-ink-500 hover:text-ink-800 dark:text-ink-400 dark:hover:text-ink-100'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="view-switch"
                        className="absolute inset-0 rounded-[9px] bg-brand-50 dark:bg-brand-500/15"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="relative flex items-center gap-1.5">
                      <Icon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{option.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          {onNewTask && (
            <Button Icon={Plus} onClick={onNewTask} className="hidden sm:inline-flex">
              New task
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Select
          aria-label="Filter by status"
          value={filters.status ?? 'all'}
          onChange={(event) => onChange('status', event.target.value)}
        >
          <option value="all">All statuses</option>
          {STATUSES.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Filter by priority"
          value={filters.priority ?? 'all'}
          onChange={(event) => onChange('priority', event.target.value)}
        >
          <option value="all">All priorities</option>
          {PRIORITIES.map((priority) => (
            <option key={priority.value} value={priority.value}>
              {priority.label}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Filter by category"
          value={filters.category ?? 'all'}
          onChange={(event) => onChange('category', event.target.value)}
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((category) => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Filter by due date"
          value={filters.due ?? 'all'}
          onChange={(event) => onChange('due', event.target.value)}
          options={DUE_OPTIONS}
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <div className="flex items-center gap-1.5 text-[12px] text-ink-400">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          {typeof resultCount === 'number' && (
            <span>
              {resultCount} {resultCount === 1 ? 'task' : 'tasks'}
            </span>
          )}
        </div>
        <div className="w-[152px]">
          <Select
            aria-label="Sort tasks"
            value={filters.sort ?? 'newest'}
            onChange={(event) => onChange('sort', event.target.value)}
            options={SORT_OPTIONS}
            className="h-8 py-1 text-[12.5px]"
          />
        </div>
        {(activeCount > 0 || filters.search) && (
          <button
            type="button"
            onClick={onReset}
            className="text-[12.5px] font-medium text-brand-600 transition-colors hover:text-brand-700 dark:text-brand-300"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
