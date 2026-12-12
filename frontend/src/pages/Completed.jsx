import { CheckCircle2 } from 'lucide-react';
import TaskWorkspace from '../components/tasks/TaskWorkspace';

export default function Completed() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-ink-900 dark:text-white">
          Completed
        </h1>
        <p className="mt-1 text-[13px] text-ink-500 dark:text-ink-400">
          Everything you have finished. Reopen a task if it needs another pass.
        </p>
      </div>
      <TaskWorkspace
        initialFilters={{ status: 'completed', sort: 'newest' }}
        showFilters
        defaultView="list"
        availableViews={['list', 'grid']}
        allowCreate={false}
        emptyIcon={CheckCircle2}
        emptyTitle="No completed tasks yet"
        emptyMessage="Finish a task and it will show up here."
      />
    </div>
  );
}
