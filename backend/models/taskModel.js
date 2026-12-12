import { query, queryOne } from '../config/db.js';

export const TASK_FIELDS = `
  id, user_id, title, description, priority, status, category,
  due_date, completed_at, created_at, updated_at
`;

/** Database row -> API shape. */
export function toTask(row) {
  if (!row) return null;
  const iso = (value) => (value ? String(value).replace(' ', 'T') : null);
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description ?? '',
    priority: row.priority,
    status: row.status,
    category: row.category,
    dueDate: iso(row.due_date),
    completedAt: iso(row.completed_at),
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  };
}

const SORT_SQL = {
  newest: 'ORDER BY t.created_at DESC, t.id DESC',
  oldest: 'ORDER BY t.created_at ASC, t.id ASC',
  deadline: 'ORDER BY (t.due_date IS NULL) ASC, t.due_date ASC, t.id DESC',
};

/**
 * Build the WHERE clause for a user's tasks. Every filter uses a placeholder.
 * Filters: search, status, priority, category, due (today|overdue|week|none) or
 * dueFrom/dueTo range.
 */
function buildWhere(userId, filters) {
  const clauses = ['t.user_id = ?'];
  const params = [userId];

  if (filters.search) {
    clauses.push('t.title LIKE ?');
    params.push(`%${filters.search}%`);
  }
  if (filters.status) {
    clauses.push('t.status = ?');
    params.push(filters.status);
  }
  if (filters.priority) {
    clauses.push('t.priority = ?');
    params.push(filters.priority);
  }
  if (filters.category) {
    clauses.push('t.category = ?');
    params.push(filters.category);
  }

  if (filters.due === 'today') {
    clauses.push('DATE(t.due_date) = CURDATE()');
  } else if (filters.due === 'overdue') {
    clauses.push("t.due_date < NOW() AND t.status <> 'completed'");
  } else if (filters.due === 'week') {
    clauses.push('t.due_date BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 7 DAY)');
  } else if (filters.due === 'none') {
    clauses.push('t.due_date IS NULL');
  } else if (filters.due === 'upcoming') {
    clauses.push("t.due_date >= CURDATE() AND t.status <> 'completed'");
  }

  if (filters.from) {
    clauses.push('t.due_date >= ?');
    params.push(`${filters.from} 00:00:00`);
  }
  if (filters.to) {
    clauses.push('t.due_date <= ?');
    params.push(`${filters.to} 23:59:59`);
  }

  return { sql: `WHERE ${clauses.join(' AND ')}`, params };
}

export async function list(userId, filters = {}, pagination = {}) {
  const { sql: where, params } = buildWhere(userId, filters);
  const order = SORT_SQL[filters.sort] ?? SORT_SQL.newest;

  const limit = pagination.limit ?? 100;
  const offset = pagination.offset ?? 0;

  const totalRow = await queryOne(
    `SELECT COUNT(*) AS total FROM tasks t ${where}`,
    params
  );

  const rows = await query(
    `SELECT t.id, t.user_id, t.title, t.description, t.priority, t.status, t.category,
            t.due_date, t.completed_at, t.created_at, t.updated_at
     FROM tasks t ${where} ${order}
     LIMIT ${Number(limit)} OFFSET ${Number(offset)}`,
    params
  );

  return { tasks: rows.map(toTask), total: Number(totalRow?.total ?? 0) };
}

export const findByIdForUser = async (id, userId) => {
  const row = await queryOne(`SELECT ${TASK_FIELDS} FROM tasks WHERE id = ? AND user_id = ?`, [
    id,
    userId,
  ]);
  return toTask(row);
};

export async function create(userId, data) {
  const result = await query(
    `INSERT INTO tasks
      (user_id, title, description, priority, status, category, due_date, completed_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId,
      data.title,
      data.description ?? null,
      data.priority,
      data.status,
      data.category,
      data.dueDate ?? null,
      data.status === 'completed' ? new Date() : null,
    ]
  );
  return findByIdForUser(result.insertId, userId);
}

const UPDATABLE = {
  title: 'title',
  description: 'description',
  priority: 'priority',
  status: 'status',
  category: 'category',
};

export async function update(id, userId, data) {
  const columns = [];
  const values = [];
  for (const [key, column] of Object.entries(UPDATABLE)) {
    if (data[key] !== undefined) {
      columns.push(`${column} = ?`);
      values.push(data[key]);
    }
  }
  if (data.dueDate !== undefined) {
    columns.push('due_date = ?');
    values.push(data.dueDate);
  }
  if (data.completedAt !== undefined) {
    columns.push('completed_at = ?');
    values.push(data.completedAt);
  }
  if (columns.length === 0) return findByIdForUser(id, userId);

  values.push(id, userId);
  await query(`UPDATE tasks SET ${columns.join(', ')} WHERE id = ? AND user_id = ?`, values);
  return findByIdForUser(id, userId);
}

export async function remove(id, userId) {
  const result = await query('DELETE FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
  return result.affectedRows > 0;
}

/** Counts used by the dashboard and the sidebar badges. */
export async function countsForUser(userId) {
  const row = await queryOne(
    `SELECT
       COUNT(*) AS total,
       SUM(status = 'completed') AS completed,
       SUM(status = 'in_progress') AS inProgress,
       SUM(status = 'todo') AS todo,
       SUM(due_date IS NOT NULL AND due_date < NOW() AND status <> 'completed') AS overdue,
       SUM(due_date IS NOT NULL AND DATE(due_date) = CURDATE() AND status <> 'completed') AS dueToday
     FROM tasks WHERE user_id = ?`,
    [userId]
  );
  return {
    total: Number(row?.total ?? 0),
    completed: Number(row?.completed ?? 0),
    inProgress: Number(row?.inProgress ?? 0),
    todo: Number(row?.todo ?? 0),
    pending: Number(row?.todo ?? 0) + Number(row?.inProgress ?? 0),
    overdue: Number(row?.overdue ?? 0),
    dueToday: Number(row?.dueToday ?? 0),
  };
}

/** Completed tasks per day for the last 7 days (oldest first). */
export async function weeklyCompletions(userId) {
  const rows = await query(
    `SELECT DATE(completed_at) AS day, COUNT(*) AS total
     FROM tasks
     WHERE user_id = ?
       AND status = 'completed'
       AND completed_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
     GROUP BY DATE(completed_at)`,
    [userId]
  );
  const byDay = new Map(
    rows.map((row) => [String(row.day).slice(0, 10), Number(row.total)])
  );

  const days = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - offset);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
      date.getDate()
    ).padStart(2, '0')}`;
    days.push({ date: key, completed: byDay.get(key) ?? 0 });
  }
  return days;
}

export async function todayAndOverdue(userId, limit = 6) {
  const rows = await query(
    `SELECT ${TASK_FIELDS} FROM tasks
     WHERE user_id = ?
       AND status <> 'completed'
       AND due_date IS NOT NULL
       AND due_date <= DATE_ADD(NOW(), INTERVAL 1 DAY)
     ORDER BY due_date ASC
     LIMIT ${Number(limit)}`,
    [userId]
  );
  return rows.map(toTask);
}
