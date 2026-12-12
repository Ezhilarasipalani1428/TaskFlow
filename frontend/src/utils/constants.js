import {
  CalendarDays,
  CheckCircle2,
  LayoutDashboard,
  ListTodo,
  Settings,
  Timer,
} from 'lucide-react';

export const STATUSES = [
  {
    value: 'todo',
    label: 'To Do',
    short: 'To do',
    dot: 'bg-ink-400',
    chip: 'bg-ink-100 text-ink-600 dark:bg-white/10 dark:text-ink-200',
  },
  {
    value: 'in_progress',
    label: 'In Progress',
    short: 'In progress',
    dot: 'bg-brand-500',
    chip: 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200',
  },
  {
    value: 'completed',
    label: 'Completed',
    short: 'Done',
    dot: 'bg-success',
    chip: 'bg-success/10 text-[#2f7a52] dark:bg-success/15 dark:text-[#8fd3ac]',
  },
];

export const STATUS_MAP = Object.fromEntries(STATUSES.map((s) => [s.value, s]));

export const PRIORITIES = [
  {
    value: 'low',
    label: 'Low',
    chip: 'bg-ink-100 text-ink-600 dark:bg-white/10 dark:text-ink-300',
    dot: 'bg-ink-400',
    bar: 'bg-ink-300 dark:bg-ink-500',
  },
  {
    value: 'medium',
    label: 'Medium',
    chip: 'bg-warning/10 text-[#96660f] dark:bg-warning/15 dark:text-[#e6b865]',
    dot: 'bg-warning',
    bar: 'bg-warning',
  },
  {
    value: 'high',
    label: 'High',
    chip: 'bg-danger/10 text-[#a13f3c] dark:bg-danger/15 dark:text-[#e39a97]',
    dot: 'bg-danger',
    bar: 'bg-danger',
  },
];

export const PRIORITY_MAP = Object.fromEntries(PRIORITIES.map((p) => [p.value, p]));

export const CATEGORIES = [
  { value: 'personal', label: 'Personal' },
  { value: 'work', label: 'Work' },
  { value: 'study', label: 'Study' },
  { value: 'other', label: 'Other' },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.value, c]));

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'deadline', label: 'Deadline' },
];

export const DUE_OPTIONS = [
  { value: 'all', label: 'Any due date' },
  { value: 'today', label: 'Due today' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'week', label: 'Next 7 days' },
  { value: 'none', label: 'No due date' },
];

export const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/tasks', label: 'My Tasks', icon: ListTodo },
  { to: '/upcoming', label: 'Upcoming', icon: Timer },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/completed', label: 'Completed', icon: CheckCircle2 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const VIEWS = [
  { value: 'list', label: 'List' },
  { value: 'grid', label: 'Grid' },
  { value: 'kanban', label: 'Board' },
];
