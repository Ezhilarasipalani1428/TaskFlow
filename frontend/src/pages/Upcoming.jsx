import { CalendarClock } from 'lucide-react';
import TaskWorkspace from '../components/tasks/TaskWorkspace';

export default function Upcoming() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-ink-900 dark:text-white">
          Upcoming
        </h1>
        <p className="mt-1 text-[13px] text-ink-500 dark:text-ink-400">
          Tasks with a deadline from today onward. Overdue work is highlighted in red.
        </p>
      </div>
      <TaskWorkspace
        initialFilters={{ due: 'upcoming' }}
        defaultView="list"
        availableViews={['list', 'grid']}
        emptyIcon={CalendarClock}
        emptyTitle="Nothing scheduled"
        emptyMessage="Tasks with a future due date will appear here."
      />
    </div>
  );
}
