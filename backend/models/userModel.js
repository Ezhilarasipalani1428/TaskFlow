import { query, queryOne } from '../config/db.js';

const PUBLIC_FIELDS = `
  id, name, email, theme, notify_email, notify_due, notify_weekly, created_at, updated_at
`;

/** Convert a database row into the API shape (camelCase, safe fields). */
export function toPublicUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    theme: row.theme,
    notifications: {
      email: Boolean(row.notify_email),
      dueReminders: Boolean(row.notify_due),
      weeklySummary: Boolean(row.notify_weekly),
    },
    createdAt: row.created_at,
  };
}

export const findById = (id) => queryOne(`SELECT ${PUBLIC_FIELDS} FROM users WHERE id = ?`, [id]);

export const findByEmail = (email) =>
  queryOne(`SELECT ${PUBLIC_FIELDS}, password_hash FROM users WHERE email = ?`, [email]);

export async function create({ name, email, passwordHash, theme = 'light' }) {
  const result = await query(
    'INSERT INTO users (name, email, password_hash, theme) VALUES (?, ?, ?, ?)',
    [name, email, passwordHash, theme]
  );
  return findById(result.insertId);
}

export async function update(id, fields) {
  const allowed = {
    name: 'name',
    email: 'email',
    theme: 'theme',
    notify_email: 'notify_email',
    notify_due: 'notify_due',
    notify_weekly: 'notify_weekly',
  };
  const columns = [];
  const values = [];
  for (const [key, column] of Object.entries(allowed)) {
    if (fields[key] !== undefined) {
      columns.push(`${column} = ?`);
      values.push(fields[key]);
    }
  }
  if (columns.length === 0) return findById(id);
  values.push(id);
  await query(`UPDATE users SET ${columns.join(', ')} WHERE id = ?`, values);
  return findById(id);
}

export const updatePassword = (id, passwordHash) =>
  query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, id]);

export const getPasswordHash = async (id) => {
  const row = await queryOne('SELECT password_hash FROM users WHERE id = ?', [id]);
  return row?.password_hash ?? null;
};

export const emailTakenByOther = async (email, userId) => {
  const row = await queryOne('SELECT id FROM users WHERE email = ? AND id <> ?', [email, userId]);
  return Boolean(row);
};
