# StudyHub – Student Productivity Platform

A full-stack, production-ready student platform built with **React + Vite**, **Node.js + Express**, and **MySQL**.

---

## Features

| Module | Features |
|--------|----------|
| **Auth** | Register, Login, JWT, Remember-me (30d), bcrypt, Protected Routes |
| **Dashboard** | Stats, Tasks widget, Quote, Today's schedule, Recent notes |
| **Notes** | CRUD, Pin, Categories, Tags, Colour labels, Search & filter |
| **Tasks** | CRUD, Priority, Status, Due dates, Progress tracker, Filter |
| **Schedule** | Weekly timetable, CRUD, Day view, Colour-coded |
| **Resources** | File upload (PDF/DOC/…), Link resources, Download, Search |
| **Pomodoro** | 25/5/15 timer, SVG progress ring, Auto session logging |
| **Profile** | Avatar upload, Name edit, Password change, Study stats |
| **Admin** | User list, Activate/Deactivate, Delete, Analytics, Signups chart |
| **UI** | Dark/Light mode, Responsive, Framer Motion animations, Lucide icons |

---

## Tech Stack

**Frontend** – React 18, Vite, Tailwind CSS v3, Framer Motion, Lucide React, React Hot Toast, Axios, React Router v6, date-fns

**Backend** – Node.js, Express, MySQL2, JWT, bcryptjs, Multer, Helmet, express-rate-limit, express-validator, Morgan

**Database** – MySQL 8.0+ with fully normalised schema

---

## Prerequisites

- Node.js ≥ 18
- MySQL 8.0+ running locally
- A code editor (VS Code recommended)

---

## Quick Start

### 1 · Clone / open in VS Code

Open the `student-platform/` folder in VS Code.

### 2 · Set up the database

Open MySQL Workbench (or any MySQL client) and run:

```sql
source C:/Users/samik/student-platform/database/schema.sql
```

Or from the MySQL CLI:
```bash
mysql -u root -p < database/schema.sql
```

This creates the `student_platform` database and all tables, plus a default admin account.

**Admin credentials (for first login):**
- Email: `admin@studentplatform.com`
- Password: `Admin@123`

> ⚠️ Change the admin password immediately after first login.

### 3 · Backend setup

```bash
cd backend
npm install
```

Edit `backend/.env` – update `DB_PASSWORD` with your MySQL password and set a strong `JWT_SECRET`.

```bash
npm run dev      # starts on http://localhost:5000
```

### 4 · Frontend setup

Open a **second terminal** in VS Code:

```bash
cd frontend
npm install
npm run dev      # starts on http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Project Structure

```
student-platform/
├── backend/
│   ├── config/          # DB connection pool
│   ├── controllers/     # Business logic
│   ├── middleware/       # Auth, admin guard, Multer upload
│   ├── models/          # MySQL queries per entity
│   ├── routes/          # Express routers
│   ├── uploads/         # Uploaded files (git-ignored)
│   ├── utils/           # JWT helpers
│   ├── server.js        # Entry point
│   └── .env             # Environment variables
│
├── frontend/
│   └── src/
│       ├── api/         # Axios API service functions
│       ├── components/  # Reusable UI components
│       │   ├── common/  # Modal, Spinner, ConfirmDialog
│       │   ├── layout/  # Sidebar, Navbar, Layout
│       │   ├── dashboard/
│       │   ├── notes/
│       │   ├── tasks/
│       │   └── timer/
│       ├── context/     # AuthContext, ThemeContext
│       ├── pages/       # Route-level page components
│       ├── routes/      # ProtectedRoute, AdminRoute
│       └── utils/       # helpers, constants
│
└── database/
    └── schema.sql       # Full normalised schema
```

---

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | Public | Register student |
| POST | `/api/auth/login` | Public | Login + JWT |
| GET | `/api/auth/me` | Bearer | Get current user |
| GET/POST | `/api/notes` | Bearer | List / create notes |
| GET/PUT/DELETE | `/api/notes/:id` | Bearer | Note CRUD |
| GET/POST | `/api/tasks` | Bearer | List / create tasks |
| GET/PUT/DELETE | `/api/tasks/:id` | Bearer | Task CRUD |
| GET/POST | `/api/schedules` | Bearer | Timetable CRUD |
| GET/POST | `/api/resources` | Bearer | Resource CRUD |
| GET | `/api/resources/:id/download` | Bearer | Download file |
| GET/PUT | `/api/profile` | Bearer | Profile get/update |
| POST | `/api/profile/avatar` | Bearer | Avatar upload |
| PUT | `/api/profile/password` | Bearer | Change password |
| POST | `/api/profile/study-session` | Bearer | Log Pomodoro session |
| GET | `/api/profile/stats` | Bearer | Study statistics |
| GET | `/api/admin/stats` | Admin | Platform analytics |
| GET | `/api/admin/users` | Admin | All users |
| PUT | `/api/admin/users/:id/toggle` | Admin | Toggle active status |
| DELETE | `/api/admin/users/:id` | Admin | Delete user |

---

## VS Code Tips

- Install the **ESLint**, **Tailwind CSS IntelliSense**, and **Prettier** extensions.
- Use the built-in terminal (`Ctrl+\``) to run both servers side by side.
- Open `frontend/` and `backend/` as separate root folders in a multi-root workspace for best IntelliSense.

---

## Environment Variables

### backend/.env

| Key | Description |
|-----|-------------|
| `PORT` | API server port (default 5000) |
| `DB_HOST/PORT/USER/PASSWORD/NAME` | MySQL connection |
| `JWT_SECRET` | Long random string (keep secret!) |
| `JWT_EXPIRES_IN` | Token lifetime e.g. `7d` |
| `JWT_REMEMBER_EXPIRES_IN` | Remember-me lifetime e.g. `30d` |
| `CLIENT_URL` | Frontend origin for CORS |
| `MAX_FILE_SIZE_MB` | Max upload size in MB |

### frontend/.env

| Key | Description |
|-----|-------------|
| `VITE_API_URL` | Backend API base URL |

---

## Production Deployment

1. Set `NODE_ENV=production` in backend `.env`
2. Build frontend: `cd frontend && npm run build`
3. Serve `frontend/dist` with Nginx or a static host (Vercel, Netlify)
4. Deploy backend to a Node.js host (Railway, Render, VPS)
5. Update `CLIENT_URL` to your production frontend URL
6. Use a managed MySQL service (PlanetScale, AWS RDS, Supabase)

---

## License

MIT – free to use, modify, and distribute.
