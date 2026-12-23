# Student Management System

Full-stack web app for managing student records, built with React, Vite, Express, and MongoDB. Supports authentication with HTTP-only JWT cookies, owner-scoped CRUD, search/filters/pagination, bulk actions, CSV export, and a Light/Dark/System theme toggle.

## What's Inside

- **Auth:** Register, login, logout, session restore (`/api/auth/me`), bcrypt password hashing, JWT stored in HTTP-only cookies (nothing in `localStorage`).
- **Students:** Full CRUD, unique roll numbers per user, live search (name / email / roll number), course & department filters, sorting, pagination, and a dedicated profile page.
- **Bulk & Export:** Select multiple rows to update status, delete, or export to CSV (with formula-injection escaping).
- **Dashboard:** Totals for all/active/inactive students, active-rate donut chart, and course / department / semester breakdowns computed with MongoDB aggregations.
- **UI:** Responsive layout across desktop/tablet/mobile, `Ctrl+K` quick command palette, table/card view toggle, Light / Dark / System theme support, and reduced-motion friendly transitions.

## Stack

- **Frontend:** React 19, Vite 6, React Router 7, Axios, Motion, Lucide React
- **Backend:** Node.js, Express 4, Mongoose 8, Zod, Helmet, CORS, Express Rate Limit, Cookie Parser
- **Database:** MongoDB (`studentDB`) — Atlas or local
- **Testing:** `node:test`, Supertest, `mongodb-memory-server`

## Project Layout

```text
student-management-system/
├── frontend/
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── components/   # Reusable UI pieces (table, cards, modals, charts, command palette, theme switcher)
│   │   ├── context/      # AuthContext, ThemeContext, ToastContext
│   │   ├── hooks/        # useDebounce
│   │   ├── layouts/      # AuthLayout, DashboardLayout
│   │   ├── pages/        # Login, Register, Dashboard, Students, StudentDetail, NotFound
│   │   ├── services/     # Axios client + auth, student, dashboard API wrappers
│   │   └── styles/       # variables.css, global.css
│   └── .env.example
├── backend/
│   ├── config/           # env loader, Mongoose connection
│   ├── controllers/      # auth, student, dashboard handlers
│   ├── middleware/       # protect, validation, rate limit, error handler
│   ├── models/           # User, Student schemas & indexes
│   ├── routes/           # Express routers
│   ├── scripts/seed.js   # Optional sample data script
│   ├── tests/api.test.js # Integration tests
│   ├── utils/            # token helpers, Zod schemas, response helpers
│   ├── app.js
│   ├── server.js
│   └── .env.example
└── .gitignore
```

## Setup

### 1. Install packages

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Environment variables

Copy `backend/.env.example` to `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
MONGO_DB_NAME=studentDB
JWT_SECRET=replace_with_a_secure_random_secret
JWT_EXPIRES_IN=7d
COOKIE_NAME=sms_token
COOKIE_SAME_SITE=lax
CLIENT_URL=http://localhost:5173
```

Generate a random secret if needed:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Run locally

```bash
# Terminal 1
cd backend
npm run dev

# Terminal 2
cd frontend
npm run dev
```

App runs on `http://localhost:5173` and the API on `http://localhost:5000`.

### Optional: seed sample students

Register a user in the app first, then run:

```bash
cd backend
npm run seed -- your-email@example.com
```

## API Endpoints

Base URL: `http://localhost:5000/api`

| Group | Method & Path | Auth | Notes |
| --- | --- | --- | --- |
| Health | `GET /health` | No | Server and DB connection state |
| Auth | `POST /auth/register` | No | Creates user, sets HTTP-only cookie |
| Auth | `POST /auth/login` | No | Verifies password, sets HTTP-only cookie |
| Auth | `POST /auth/logout` | No | Clears auth cookie |
| Auth | `GET /auth/me` | Yes | Returns current user |
| Students | `GET /students` | Yes | Supports `search`, `course`, `department`, `status`, `sortBy`, `sortOrder`, `page`, `limit` |
| Students | `GET /students/export` | Yes | Downloads filtered/selected CSV |
| Students | `PATCH /students/bulk-status` | Yes | Batch updates status for owned IDs |
| Students | `POST /students/bulk-delete` | Yes | Batch deletes owned IDs |
| Students | `POST /students` | Yes | Creates a student |
| Students | `GET /students/:id` | Yes | Fetch one student |
| Students | `PUT /students/:id` | Yes | Update one student |
| Students | `DELETE /students/:id` | Yes | Delete one student |
| Dashboard | `GET /dashboard/stats` | Yes | Totals, distributions, and latest 5 students |

## Database (`studentDB`)

- **`users`**: `name`, `email` (unique, lowercase), `password` (bcrypt hash, hidden in JSON/queries), timestamps.
- **`students`**: `fullName`, `email`, `rollNumber` (uppercase, unique per `owner`), `phone`, `course`, `department`, `academicYear`, `semester`, `status` (`Active` | `Inactive`), `owner` (`ObjectId` ref `User`), timestamps.

## Tests & Build

```bash
# Backend integration tests (runs against an isolated in-memory MongoDB)
cd backend
npm test

# Frontend production build
cd ../frontend
npm run build
```
