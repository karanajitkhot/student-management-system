# Student Management System

A production-quality, full-stack **Student Management System** built with React, Vite, Express.js, and MongoDB. Features secure HTTP-only JWT authentication, owner-scoped student CRUD operations, server-side search/filtering/sorting/pagination, real-time MongoDB analytics, and smooth accessible animations.

---

## Features

- **Secure Authentication**
  - User registration with full validation, duplicate email protection, and password strength indicator.
  - Login with credential verification via `bcrypt`.
  - JWT access tokens stored exclusively in **HTTP-only cookies** (never in `localStorage`).
  - Automatic session restoration via `GET /api/auth/me` and graceful expired-token handling.
  - Protected frontend routes and Express authentication middleware.
  - Helmet security headers, credentialed CORS for exact origin, and rate limiting.
- **Complete Student CRUD**
  - Create, read, update, and delete student records persisted in MongoDB (`studentDB`).
  - Unique roll number enforcement per authenticated owner.
  - Strict owner isolation — users can never view, modify, or delete another user's records.
  - Server-side debounced search by name, email, or roll number.
  - Filter by course, department, and status (`Active` / `Inactive`).
  - Sortable columns and server-side pagination.
  - Detailed student profile page and prepopulated edit modal.
  - Delete confirmation dialog with toast notifications.
- **Live Analytics Dashboard**
  - Personalized welcome message.
  - Real-time KPI cards: Total, Active, Inactive students, and Course/Department counts.
  - Animated course and department distribution charts powered by MongoDB aggregations.
  - Recently added students table with Quick Add Student action.
- **Modern UI/UX & Accessibility**
  - Clean SaaS layout responsive across desktop, tablet, and mobile.
  - Smooth transitions, staggered cards, modal animations, loading skeletons, and toast notifications via `motion` (Framer Motion successor).
  - Global `prefers-reduced-motion` support (`<MotionConfig reducedMotion="user">`).

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite 6, JavaScript, HTML5, CSS3, Axios, React Router 7, Motion, Lucide React |
| Backend | Node.js, Express.js 4, Mongoose 8, Zod, Helmet, CORS, Express Rate Limit, Cookie Parser |
| Database | MongoDB (`studentDB`) — supports MongoDB Atlas and Local MongoDB |
| Auth & Security | JWT (`jsonwebtoken`), `bcrypt`, HTTP-only cookies, owner-scoped authorization |
| Testing | Node built-in test runner (`node:test`), Supertest, MongoDB Memory Server |

---

## Folder Structure

```text
student-management-system/
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/       # Modal, ConfirmDialog, StudentFormModal, StudentTable, Pagination,
│   │   │                     # StatCard, DistributionChart, EmptyState, LoadingSkeleton, ProtectedRoute
│   │   ├── context/          # AuthContext, ToastContext
│   │   ├── hooks/            # useDebounce
│   │   ├── layouts/          # AuthLayout, DashboardLayout
│   │   ├── pages/            # LoginPage, RegisterPage, DashboardPage, StudentsPage,
│   │   │                     # StudentDetailPage, NotFoundPage
│   │   ├── services/         # api.js, authService.js, studentService.js, dashboardService.js
│   │   ├── styles/           # variables.css, global.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/               # db.js, env.js
│   ├── controllers/          # authController.js, studentController.js, dashboardController.js
│   ├── middleware/           # authMiddleware.js, errorMiddleware.js, rateLimitMiddleware.js, validateMiddleware.js
│   ├── models/               # User.js, Student.js
│   ├── routes/               # authRoutes.js, studentRoutes.js, dashboardRoutes.js
│   ├── scripts/              # seed.js (optional sample data loader)
│   ├── tests/                # api.test.js
│   ├── utils/                # apiResponse.js, asyncHandler.js, token.js, validators.js
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** `>= 18.0.0` (tested on `v24.19.0`)
- **npm** `>= 9.0.0`
- **MongoDB** — either a free **MongoDB Atlas** cluster URI or a **local MongoDB** installation

---

## Installation & Environment Setup

### 1. Install dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Backend environment (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and update the values:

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

Generate a strong `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

#### MongoDB URI Examples

- **Local MongoDB:**
  ```env
  MONGO_URI=mongodb://127.0.0.1:27017/studentDB
  ```
- **MongoDB Atlas:**
  ```env
  MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/studentDB?retryWrites=true&w=majority
  ```

### 3. Configure Frontend environment (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Running the Application

Start both servers in separate terminals:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 — Frontend App (http://localhost:5173)
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser, register an account, and start managing student records.

### Optional: Load Sample Student Records

After registering your account in the app, you can optionally populate 8 sample student records directly into MongoDB under your account:

```bash
cd backend
npm run seed -- your-email@example.com
```

---

## API Documentation

Base URL: `http://localhost:5000/api`

### Health Check
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Server and MongoDB connection status |

### Authentication
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a new user and set HTTP-only JWT cookie |
| `POST` | `/auth/login` | Public | Authenticate user and set HTTP-only JWT cookie |
| `POST` | `/auth/logout` | Public | Clear authentication cookie |
| `GET` | `/auth/me` | Required | Retrieve current authenticated user |

### Students (Owner-Scoped)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/students` | Required | Create a new student record |
| `GET` | `/students` | Required | List students (`search`, `course`, `department`, `status`, `sortBy`, `sortOrder`, `page`, `limit`) |
| `GET` | `/students/:id` | Required | Retrieve a single student record |
| `PUT` | `/students/:id` | Required | Update a student record |
| `DELETE` | `/students/:id` | Required | Delete a student record |

### Dashboard
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/dashboard/stats` | Required | Aggregated totals, course/department distributions, and latest 5 students |

---

## Database Schema (`studentDB`)

### `users` collection
- `name` (String, required)
- `email` (String, required, unique, lowercase)
- `password` (String, required, bcrypt-hashed, hidden from queries/JSON)
- `createdAt`, `updatedAt` (timestamps)

### `students` collection
- `fullName` (String, required)
- `email` (String, required, lowercase)
- `rollNumber` (String, required, uppercase, unique per `owner`)
- `phone` (String, required)
- `course` (String, required)
- `department` (String, required)
- `academicYear` (String, required)
- `semester` (String, required)
- `status` (`Active` | `Inactive`, default `Active`)
- `owner` (ObjectId ref `User`, required, indexed)
- `createdAt`, `updatedAt` (timestamps)

**Indexes:**
- `users`: `{ email: 1 }` (unique)
- `students`: `{ owner: 1, rollNumber: 1 }` (unique), `{ owner: 1, status: 1, createdAt: -1 }`, `{ owner: 1, course: 1, department: 1 }`, `{ owner: 1, fullName: 1 }`

---

## Testing & Production Build

```bash
# Run automated backend integration tests (uses isolated in-memory MongoDB)
cd backend
npm test

# Build frontend for production
cd ../frontend
npm run build
```

---

## License

Developed for demonstration and academic/enterprise project evaluation.

