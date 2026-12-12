import * as taskModel from '../models/taskModel.js';
import * as activityModel from '../models/activityModel.js';

export async function getStats(userId) {
  const counts = await taskModel.countsForUser(userId);
  const weekly = await taskModel.weeklyCompletions(userId);
  const completionRate =
    counts.total === 0 ? 0 : Math.round((counts.completed / counts.total) * 100);

  return {
    counts: {
      total: counts.total,
      completed: counts.completed,
      pending: counts.pending,
      inProgress: counts.inProgress,
      todo: counts.todo,
      overdue: counts.overdue,
      dueToday: counts.dueToday,
    },
    completionRate,
    weekly,
  };
}

export async function getActivity(userId, limit = 8) {
  const [feed, today] = await Promise.all([
    activityModel.recent(userId, limit),
    taskModel.todayAndOverdue(userId, 6),
  ]);
  return { activity: feed, todayTasks: today };
}
