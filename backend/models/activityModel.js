import { query } from '../config/db.js';

export async function log({ userId, taskId = null, action, taskTitle = null }) {
  await query(
    'INSERT INTO activity_logs (user_id, task_id, action, task_title) VALUES (?, ?, ?, ?)',
    [userId, taskId, action, taskTitle]
  );
}

const LABELS = {
  created: 'Created task',
  updated: 'Updated task',
  status_changed: 'Moved task',
  completed: 'Completed task',
  reopened: 'Reopened task',
  deleted: 'Deleted task',
};

export async function recent(userId, limit = 8) {
  const rows = await query(
    `SELECT id, task_id, action, task_title, created_at
     FROM activity_logs WHERE user_id = ?
     ORDER BY created_at DESC, id DESC LIMIT ${Number(limit)}`,
    [userId]
  );
  return rows.map((row) => ({
    id: row.id,
    taskId: row.task_id,
    action: row.action,
    label: LABELS[row.action] ?? 'Changed task',
    taskTitle: row.task_title ?? 'Task',
    createdAt: String(row.created_at).replace(' ', 'T'),
  }));
}
