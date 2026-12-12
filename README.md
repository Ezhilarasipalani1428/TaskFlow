# TaskFlow

A full-stack task management application: a calm, premium workspace for your tasks with real authentication, a MySQL database, analytics and a polished interface.

- **Frontend:** React 18 + Vite, Tailwind CSS, Framer Motion, Recharts, Lucide icons, React Router, Axios, React Hot Toast, dnd-kit
- **Backend:** Node.js + Express REST API, JWT authentication, bcrypt password hashing, Socket.IO
- **Database:** MySQL 8 / MariaDB 10.6+, relational schema with foreign keys

---

## Features

- **Authentication** - register, login, remember me, logout, protected routes, password hashing with bcrypt, JWT with expiry handling. Every user can only read and change their own tasks.
- **Overview dashboard** - greeting, live statistics from the database (total, completed, pending, in progress), animated count-up numbers, 7-day productivity chart, completion ring, today/overdue tasks and a recent activity feed.
- **Tasks** - create, read, update and delete with title, description, priority, status, category and due date. List, grid and Kanban views.
- **Kanban board** - drag and drop between To Do, In Progress and Completed; the status is saved to the API.
- **Calendar** - month grid with tasks on their due dates, month navigation, today highlight, overdue markers, per-day task list and "add task on this date".
- **Search and filtering** - search by title, filter by status, priority, category and due date, sort by newest, oldest or deadline. All filters run in SQL.
- **Settings** - update profile, change password, light/dark theme, notification preferences, sign out.
- **Details panel** - slide-over with the full task and a quick status selector.
- **UX** - skeleton loaders, empty states, error states with retry, confirmation dialogs, form validation, disabled states during requests, optimistic updates and toast notifications.
- **Animations** - page transitions, sidebar expand/collapse, modal and drawer entrances, staggered task cards, hover lift, animated progress, smooth theme switch. Respects `prefers-reduced-motion`.
- **Optional real-time updates** - Socket.IO notifies other open tabs when tasks change. The app still works if the socket cannot connect.

---

## Project structure

```
TaskFlow/
  frontend/
    src/
      animations/     Framer Motion variants
      components/     ui/, layout/, tasks/, dashboard/
      context/        Auth, Theme, Socket providers
      hooks/          useTasks, useDebounce, useCountUp, ...
      layouts/        AppLayout, AuthLayout
      pages/          Login, Register, Dashboard, Tasks, Upcoming, Calendar, Completed, Settings
      services/       Axios API clients
      utils/          constants, date helpers, token storage
      App.jsx
      main.jsx
  backend/
    config/           env + MySQL pool
    controllers/      HTTP layer
    middleware/       auth, error handler
    models/           parameterized SQL
    realtime/         Socket.IO
    routes/           REST routes
    scripts/          initDb.js, smokeTest.js
    services/         business logic and validation
    utils/            JWT, validation, errors
    app.js
    server.js
  database/
    schema.sql
  README.md
  .gitignore
```

---

## Requirements

- Node.js 18 or newer
- MySQL 8 (or MariaDB 10.6+) running locally or remotely

---

## Setup

### 1. Database

Create the schema. This also creates the `taskflow` database.

```bash
mysql -u root -p < database/schema.sql
```

Or let the backend do it after you fill in `.env`:

```bash
cd backend
npm install
npm run db:init
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env`:

```
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=taskflow
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
JWT_REMEMBER_EXPIRES_IN=30d
```

Generate a strong secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Start the API:

```bash
npm run dev     # node --watch
# or
npm start
```

The API runs on `http://localhost:5000`. Check it with `curl http://localhost:5000/api/health`.

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`.

The Vite dev server proxies `/api` to `http://localhost:5000`, so an empty `VITE_API_URL` is enough for local development. For a deployed API set:

```
VITE_API_URL=https://your-api.example.com
VITE_SOCKET_URL=https://your-api.example.com
```

---

## API reference

All task, dashboard and profile routes require `Authorization: Bearer <token>`.

### Authentication

| Method | Route | Body | Notes |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | `name, email, password, confirmPassword` | Returns user + JWT |
| POST | `/api/auth/login` | `email, password, remember` | Returns user + JWT (remember = 30 days) |
| GET | `/api/auth/me` | - | Current user |

### Tasks

| Method | Route | Notes |
| --- | --- | --- |
| GET | `/api/tasks` | Query: `search, status, priority, category, due, from, to, sort, page, limit` |
| GET | `/api/tasks/:id` | 404 if the task belongs to another user |
| POST | `/api/tasks` | `title, description, priority, status, category, dueDate` |
| PUT | `/api/tasks/:id` | Any subset of the task fields |
| DELETE | `/api/tasks/:id` | Deletes and logs activity |

`due` accepts `today`, `overdue`, `week`, `upcoming`, `none`. `sort` accepts `newest`, `oldest`, `deadline`.

### Dashboard and profile

| Method | Route | Notes |
| --- | --- | --- |
| GET | `/api/dashboard/stats` | Counts, completion rate, 7-day series |
| GET | `/api/dashboard/activity` | Activity feed + today/overdue tasks |
| GET | `/api/users/profile` | Current profile |
| PUT | `/api/users/profile` | `name, email, theme, notifications` |
| PUT | `/api/users/change-password` | `currentPassword, newPassword, confirmPassword` |

Responses use `{ success, data }` on success and `{ success: false, message, errors? }` on failure.

---

## Tests

The backend includes an end-to-end smoke test that exercises authentication, CRUD, filters, dashboard statistics, profile updates and cross-user authorization. It needs a running API and database, and cleans up the records it creates.

```bash
# terminal 1
cd backend && npm start

# terminal 2
cd backend && npm run smoke
```

Expected result: `42 checks passed, 0 failed.`

Frontend production build:

```bash
cd frontend && npm run build
```

---

## Security notes

- Passwords are hashed with bcrypt (12 salt rounds) and never returned by the API.
- JWT is signed with `JWT_SECRET`; the secret is not committed. The server refuses to start without it.
- All SQL uses parameterized queries.
- Task queries are scoped by `user_id`. Another user's task returns `404`, so ids are not confirmed.
- `.env` files are ignored by git; only `.env.example` files are committed.
- CORS only allows the origins in `CLIENT_URL`.

---

## Deploying

1. Create a MySQL database and import `database/schema.sql`.
2. Deploy `backend/` to your Node host (Render, Railway, Fly.io, a VPS...). Set the environment variables from `.env.example`, with `CLIENT_URL` pointing to the deployed frontend.
3. Deploy `frontend/` to a static host (Vercel, Netlify, Cloudflare Pages):
   - build command `npm run build`
   - output directory `dist`
   - set `VITE_API_URL` to the deployed API origin
   - add a rewrite so client-side routes serve `index.html`
4. Serve the API over HTTPS and use a long random `JWT_SECRET`.

---

## License

MIT
