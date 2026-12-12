/**
 * End-to-end API smoke test against a running server.
 *
 *   cd backend && npm run smoke
 *
 * It registers two users, checks authentication, runs the full CRUD cycle,
 * verifies search/filter/sort, dashboard statistics, profile updates and that
 * one user cannot read or change another user's tasks.
 * The test cleans up the users it creates.
 */
import { pool } from '../config/db.js';

const BASE = process.env.API_URL || `http://localhost:${process.env.PORT || 5000}/api`;
const unique = Date.now().toString(36);
const userA = { name: 'Smoke Tester', email: `smoke.a.${unique}@example.com`, password: 'Passw0rd!23' };
const userB = { name: 'Other Tester', email: `smoke.b.${unique}@example.com`, password: 'Passw0rd!23' };

let passed = 0;
const failures = [];

function check(name, condition, extra = '') {
  if (condition) {
    passed += 1;
    console.log(`  PASS  ${name}`);
  } else {
    failures.push(name);
    console.log(`  FAIL  ${name} ${extra}`);
  }
}

async function api(path, { method = 'GET', token, body } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }
  return { status: res.status, body: json };
}

async function main() {
  console.log(`Smoke test against ${BASE}\n`);

  console.log('Health and authentication');
  const health = await api('/health');
  check('GET /health returns 200', health.status === 200);

  const regA = await api('/auth/register', { method: 'POST', body: userA });
  check('register user A returns 201', regA.status === 201, JSON.stringify(regA.body));
  const tokenA = regA.body?.data?.token;
  check('register returns a JWT', typeof tokenA === 'string' && tokenA.split('.').length === 3);

  const regB = await api('/auth/register', { method: 'POST', body: userB });
  check('register user B returns 201', regB.status === 201);
  const tokenB = regB.body?.data?.token;

  const dupe = await api('/auth/register', { method: 'POST', body: userA });
  check('duplicate email rejected with 409', dupe.status === 409, `got ${dupe.status}`);

  const badReg = await api('/auth/register', {
    method: 'POST',
    body: { name: 'X', email: 'nope', password: '123', confirmPassword: '456' },
  });
  check('invalid registration returns 422 with field errors', badReg.status === 422 && !!badReg.body?.errors);

  const badLogin = await api('/auth/login', {
    method: 'POST',
    body: { email: userA.email, password: 'wrongpassword' },
  });
  check('wrong password rejected with 401', badLogin.status === 401, `got ${badLogin.status}`);

  const login = await api('/auth/login', {
    method: 'POST',
    body: { email: userA.email, password: userA.password, remember: true },
  });
  check('login returns 200 and a token', login.status === 200 && !!login.body?.data?.token);

  const me = await api('/auth/me', { token: tokenA });
  check('GET /auth/me returns the current user', me.status === 200 && me.body?.data?.user?.email === userA.email);
  check('GET /auth/me hides the password hash', !JSON.stringify(me.body).includes('password'));

  const noToken = await api('/tasks');
  check('protected route without token returns 401', noToken.status === 401);

  const junkToken = await api('/tasks', { token: 'not.a.token' });
  check('protected route with bad token returns 401', junkToken.status === 401);

  console.log('\nTask CRUD');
  const dueSoon = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const create = await api('/tasks', {
    method: 'POST',
    token: tokenA,
    body: {
      title: 'Write smoke test',
      description: 'Cover the whole API',
      priority: 'high',
      status: 'todo',
      category: 'work',
      dueDate: dueSoon,
    },
  });
  check('POST /tasks returns 201', create.status === 201, JSON.stringify(create.body));
  const taskId = create.body?.data?.task?.id;
  check('created task has an id and high priority', !!taskId && create.body?.data?.task?.priority === 'high');

  const badCreate = await api('/tasks', { method: 'POST', token: tokenA, body: { title: '' } });
  check('task without a title returns 422', badCreate.status === 422);

  const list = await api('/tasks', { token: tokenA });
  check('GET /tasks returns only my tasks', list.status === 200 && list.body?.data?.tasks?.length === 1);

  const searchHit = await api('/tasks?search=smoke', { token: tokenA });
  check('search matches the title', searchHit.body?.data?.tasks?.length === 1);
  const searchMiss = await api('/tasks?search=zzzzz', { token: tokenA });
  check('search with no match returns an empty list', searchMiss.body?.data?.tasks?.length === 0);
  const filterPriority = await api('/tasks?priority=low', { token: tokenA });
  check('priority filter excludes the high task', filterPriority.body?.data?.tasks?.length === 0);
  const filterCategory = await api('/tasks?category=work', { token: tokenA });
  check('category filter includes the task', filterCategory.body?.data?.tasks?.length === 1);
  const filterStatus = await api('/tasks?status=completed', { token: tokenA });
  check('status filter excludes todo tasks', filterStatus.body?.data?.tasks?.length === 0);

  const one = await api(`/tasks/${taskId}`, { token: tokenA });
  check('GET /tasks/:id returns the task', one.status === 200 && one.body?.data?.task?.id === taskId);

  const update = await api(`/tasks/${taskId}`, {
    method: 'PUT',
    token: tokenA,
    body: { title: 'Write smoke test (updated)', priority: 'low', status: 'in_progress' },
  });
  check(
    'PUT /tasks/:id updates fields',
    update.status === 200 &&
      update.body?.data?.task?.priority === 'low' &&
      update.body?.data?.task?.status === 'in_progress'
  );

  const complete = await api(`/tasks/${taskId}`, { method: 'PUT', token: tokenA, body: { status: 'completed' } });
  check('completing a task sets completed_at', complete.body?.data?.task?.status === 'completed' && !!complete.body?.data?.task?.completedAt);

  console.log('\nAuthorization between users');
  const crossRead = await api(`/tasks/${taskId}`, { token: tokenB });
  check("user B cannot read user A's task", crossRead.status === 404, `got ${crossRead.status}`);

  const crossUpdate = await api(`/tasks/${taskId}`, { method: 'PUT', token: tokenB, body: { title: 'hijacked' } });
  check("user B cannot update user A's task", crossUpdate.status === 404, `got ${crossUpdate.status}`);

  const crossDelete = await api(`/tasks/${taskId}`, { method: 'DELETE', token: tokenB });
  check("user B cannot delete user A's task", crossDelete.status === 404, `got ${crossDelete.status}`);

  const listB = await api('/tasks', { token: tokenB });
  check('user B sees an empty task list', listB.body?.data?.tasks?.length === 0);

  console.log('\nDashboard');
  const stats = await api('/dashboard/stats', { token: tokenA });
  const counts = stats.body?.data?.counts;
  check('dashboard stats return database counts', stats.status === 200 && counts?.total === 1 && counts?.completed === 1);
  check('completion rate is 100%', stats.body?.data?.completionRate === 100);
  check('weekly series has 7 days', stats.body?.data?.weekly?.length === 7);

  const activity = await api('/dashboard/activity', { token: tokenA });
  check('activity feed returns entries', activity.status === 200 && activity.body?.data?.activity?.length >= 3);
  check('activity feed is logged for created tasks', activity.body?.data?.activity?.some((item) => item.action === 'created'));

  console.log('\nProfile');
  const profile = await api('/users/profile', { token: tokenA });
  check('GET /users/profile returns the profile', profile.status === 200 && profile.body?.data?.user?.name === userA.name);

  const profileUpdate = await api('/users/profile', {
    method: 'PUT',
    token: tokenA,
    body: { name: 'Smoke Tester Renamed', theme: 'dark', notifications: { email: false, dueReminders: true, weeklySummary: true } },
  });
  check(
    'PUT /users/profile saves name, theme and notifications',
    profileUpdate.status === 200 &&
      profileUpdate.body?.data?.user?.name === 'Smoke Tester Renamed' &&
      profileUpdate.body?.data?.user?.theme === 'dark' &&
      profileUpdate.body?.data?.user?.notifications?.email === false
  );

  const badPassword = await api('/users/change-password', {
    method: 'PUT',
    token: tokenA,
    body: { currentPassword: 'wrong', newPassword: 'NewPassw0rd!', confirmPassword: 'NewPassw0rd!' },
  });
  check('wrong current password returns 422', badPassword.status === 422, `got ${badPassword.status}`);

  const newPassword = 'NewPassw0rd!23';
  const passwordChange = await api('/users/change-password', {
    method: 'PUT',
    token: tokenA,
    body: { currentPassword: userA.password, newPassword, confirmPassword: newPassword },
  });
  check('change password succeeds', passwordChange.status === 200, JSON.stringify(passwordChange.body));

  const oldLogin = await api('/auth/login', { method: 'POST', body: { email: userA.email, password: userA.password } });
  check('old password no longer works', oldLogin.status === 401);
  const newLogin = await api('/auth/login', { method: 'POST', body: { email: userA.email, password: newPassword } });
  check('new password works', newLogin.status === 200);

  console.log('\nCleanup');
  const del = await api(`/tasks/${taskId}`, { method: 'DELETE', token: tokenA });
  check('DELETE /tasks/:id returns success', del.status === 200);
  const gone = await api(`/tasks/${taskId}`, { token: tokenA });
  check('deleted task is gone', gone.status === 404);

  const deletedLog = await api('/dashboard/activity', { token: tokenA });
  check('delete is recorded in the activity log', deletedLog.body?.data?.activity?.some((item) => item.action === 'deleted'));

  await pool.query('DELETE FROM users WHERE email IN (?, ?)', [userA.email, userB.email]);

  console.log(`\n${passed} checks passed, ${failures.length} failed.`);
  if (failures.length > 0) {
    console.log(`Failed: ${failures.join(' | ')}`);
    process.exitCode = 1;
  }
  await pool.end();
}

main().catch(async (error) => {
  console.error('Smoke test crashed:', error);
  try {
    await pool.query('DELETE FROM users WHERE email IN (?, ?)', [userA.email, userB.email]);
  } catch {
    /* ignore cleanup errors */
  }
  await pool.end();
  process.exit(1);
});
