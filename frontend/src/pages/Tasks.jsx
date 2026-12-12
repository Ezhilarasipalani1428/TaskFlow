import { Inbox } from 'lucide-react';
import TaskWorkspace from '../components/tasks/TaskWorkspace';

/** Full task workspace: search, filters, three views and CRUD. */
export default function Tasks() {
  return (
    <TaskWorkspace
      showFilters
      availableViews={['list', 'grid', 'kanban']}
      defaultView="list"
      emptyIcon={Inbox}
      emptyTitle="No tasks match"
      emptyMessage="Try a different search or filter, or create a new task."
    />
  );
}
