import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import { CalendarClock, GripVertical } from 'lucide-react';
import { useState } from 'react';
import Badge from '../ui/Badge';
import { PRIORITY_MAP, STATUSES, STATUS_MAP } from '../../utils/constants';
import { formatDue, isOverdue } from '../../utils/date';
import { cn } from '../../utils/cn';

function KanbanCard({ task, onOpen, dragging = false }) {
  const priority = PRIORITY_MAP[task.priority] ?? PRIORITY_MAP.medium;
  return (
    <motion.div
      layout
      layoutId={dragging ? undefined : `kanban-${task.id}`}
      className={cn(
        'group rounded-xl border border-ink-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(16,18,27,0.04)] transition-shadow dark:border-white/10 dark:bg-ink-900',
        dragging ? 'shadow-panel ring-2 ring-brand-400/40' : 'hover:shadow-soft'
      )}
      onClick={() => onOpen?.(task)}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'Enter') onOpen?.(task);
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[13px] font-medium leading-snug text-ink-900 dark:text-ink-100">{task.title}</p>
        <GripVertical className="h-3.5 w-3.5 flex-none text-ink-300 opacity-0 transition-opacity group-hover:opacity-100" />
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <Badge className={priority.chip} dot={priority.dot}>
          {priority.label}
        </Badge>
        {task.dueDate && (
          <span
            className={cn(
              'inline-flex items-center gap-1 text-[11px]',
              isOverdue(task) ? 'text-danger' : 'text-ink-400'
            )}
          >
            <CalendarClock className="h-3 w-3" />
            {formatDue(task.dueDate, { withTime: false })}
          </span>
        )}
      </div>
    </motion.div>
  );
}

function DraggableCard({ task, onOpen }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `task-${task.id}`,
    data: { task },
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      className={cn('cursor-grab active:cursor-grabbing', isDragging && 'opacity-40')}
      {...listeners}
      {...attributes}
    >
      <KanbanCard task={task} onOpen={onOpen} />
    </div>
  );
}

function Column({ status, tasks, onOpen }) {
  const { setNodeRef, isOver } = useDroppable({ id: status.value, data: { status: status.value } });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex min-h-[280px] flex-col rounded-2xl border border-ink-200/70 bg-ink-100/40 p-2.5 transition-colors dark:border-white/10 dark:bg-white/[0.03]',
        isOver && 'border-brand-300 bg-brand-50/60 dark:border-brand-500/40 dark:bg-brand-500/10'
      )}
    >
      <div className="flex items-center justify-between px-1.5 pb-2 pt-1">
        <div className="flex items-center gap-2">
          <span className={cn('h-1.5 w-1.5 rounded-full', status.dot)} />
          <h3 className="text-[12.5px] font-semibold text-ink-700 dark:text-ink-200">{status.label}</h3>
        </div>
        <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-ink-500 dark:bg-white/10 dark:text-ink-300">
          {tasks.length}
        </span>
      </div>
      <div className="flex-1 space-y-2">
        {tasks.map((task) => (
          <DraggableCard key={task.id} task={task} onOpen={onOpen} />
        ))}
        {tasks.length === 0 && (
          <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-ink-200 text-[12px] text-ink-400 dark:border-white/10">
            Drop tasks here
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Three column board. Dropping a card calls onMove(task, status) which saves
 * the new status to the API.
 */
export default function KanbanBoard({ grouped, onMove, onOpen }) {
  const [activeTask, setActiveTask] = useState(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } })
  );

  const findTask = (id) => {
    const numeric = Number(String(id).replace('task-', ''));
    return Object.values(grouped).flat().find((task) => task.id === numeric);
  };

  const handleDragEnd = ({ active, over }) => {
    setActiveTask(null);
    if (!over) return;
    const task = findTask(active.id);
    const targetStatus = STATUS_MAP[over.id] ? over.id : over.data.current?.status;
    if (!task || !targetStatus || task.status === targetStatus) return;
    onMove?.(task, targetStatus);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={({ active }) => setActiveTask(findTask(active.id))}
      onDragCancel={() => setActiveTask(null)}
      onDragEnd={handleDragEnd}
    >
      <div className="grid gap-3 md:grid-cols-3">
        {STATUSES.map((status) => (
          <Column key={status.value} status={status} tasks={grouped[status.value] ?? []} onOpen={onOpen} />
        ))}
      </div>
      <DragOverlay dropAnimation={{ duration: 180, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}>
        {activeTask ? (
          <div className="w-[260px] rotate-[1.5deg]">
            <KanbanCard task={activeTask} dragging />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
