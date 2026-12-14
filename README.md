# Student Management System

A full-stack **Student Management System** built with **JavaScript only** using **React (Vite)**, **Node.js + Express (CommonJS)**, **MongoDB (Mongoose)**, and **Docker Compose**.

---

## 1. Project Overview & Features

Manage student admissions and academic records through a responsive admin dashboard connected to a REST API and MongoDB database.

### Features
- **Dashboard**: Real-time statistics from MongoDB (total, active, and inactive student counts) and a list of recently added students with quick navigation.
- **Full CRUD Operations**: Create, view, edit, and delete student records with an accessible confirmation dialog before deletion.
- **Search, Filter, Sort & Pagination**:
  - Search by Student ID, first name, last name, or email address.
  - Filter by course, department, academic year (`1`–`4`), and status (`Active` / `Inactive`).
  - Sort by recently added, name, student ID, or enrollment date (`asc` / `desc`).
  - Backend-driven pagination (`10`, `25`, `50` per page).
- **Validation & Error Handling**:
  - Field-level validation on both frontend and backend.
  - Email format checks and input trimming.
  - Duplicate `studentId` and `email` prevention with clear `409 Conflict` responses.
  - Clear loading, empty, success, and error states.
- **Docker & Production Ready**: Multi-stage Nginx frontend container, non-root Express backend container, MongoDB 8.0 service with healthchecks, and production compose setup ([DEPLOYMENT.md](DEPLOYMENT.md)).

---

## 2. Technology Stack

- **Frontend**: React 18, Vite 6, React Router, Axios, Plain CSS (`.js` + CSS only)
- **Backend**: Node.js, Express (CommonJS `require` / `module.exports`), Mongoose, `cors`, `dotenv`
- **Database**: MongoDB (local instance, Docker container, or MongoDB Atlas)
- **Containers**: Docker, Docker Compose, Nginx (`nginx:alpine`)

---

## 3. Folder Structure

```text
nest project/
├── client/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── ConfirmDialog.js
│   │   │   ├── Loading.js
│   │   │   ├── Navbar.js
│   │   │   ├── Pagination.js
│   │   │   ├── SearchBar.js
│   │   │   ├── Sidebar.js
│   │   │   ├── StatusBadge.js
│   │   │   ├── StudentForm.js
│   │   │   └── StudentTable.js
│   │   ├── pages/
│   │   │   ├── AddStudent.js
│   │   │   ├── Dashboard.js
│   │   │   ├── EditStudent.js
│   │   │   ├── StudentDetails.js
│   │   │   └── Students.js
│   │   ├── services/
│   │   │   └── studentService.js
│   │   ├── styles/
│   │   │   └── global.css
│   │   ├── utils/
│   │   │   └── formatters.js
│   │   ├── App.js
│   │   └── main.js
│   ├── .dockerignore
│   ├── .env.example
│   ├── Dockerfile
│   ├── index.html
│   ├── nginx.conf
│   ├── package.json
│   ├── README.Docker.md
│   └── vite.config.js
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── studentController.js
│   ├── middleware/
│   │   ├── errorMiddleware.js
│   │   └── notFoundMiddleware.js
│   ├── models/
│   │   └── Student.js
│   ├── routes/
│   │   └── studentRoutes.js
│   ├── .dockerignore
│   ├── .env.example
│   ├── app.js
│   ├── Dockerfile
│   ├── package.json
│   ├── README.Docker.md
│   └── server.js
├── .gitignore
├── DEPLOYMENT.md
├── docker-compose.prod.yml
├── docker-compose.yml
└── README.md
```

---

## 4. Running with Docker (Recommended)

Run the entire stack (Nginx + React frontend, Express API, and MongoDB 8.0) with one command from the project root:

```bash
docker compose up --build
```

- **Frontend**: `http://localhost:3000`
- **Backend API**: `http://localhost:3001/api` (health check: `http://localhost:3001/api/health`)
- **MongoDB**: `mongodb://localhost:27017/student_management` (bound to `127.0.0.1` for local tools such as MongoDB Compass)

To override ports:

```bash
FRONTEND_PORT=8080 BACKEND_PORT=8081 docker compose up --build
```

For production EC2/ECR deployment instructions, see [DEPLOYMENT.md](DEPLOYMENT.md).

---

## 5. Local Development (Without Docker)

### Prerequisites
- **Node.js** v18+ (`node -v`) and **npm** (`npm -v`)
- **MongoDB** (local MongoDB Community Server or [MongoDB Atlas](https://www.mongodb.com/atlas))

### Environment Variables

Create `server/.env` from `server/.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/student_management
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

*(Optional)* Create `client/.env` from `client/.env.example`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

> Never commit `.env` files to version control.

### Start Backend (`server/`)

```bash
cd server
npm install
npm run dev
```

### Start Frontend (`client/`)

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 6. API Endpoint Documentation

Base URL: `/api`

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Check API and MongoDB connection status (`200` when connected, `503` when disconnected) |
| `GET` | `/api/students/stats` | Dashboard totals (`totalStudents`, `activeStudents`, `inactiveStudents`) and recent students |
| `GET` | `/api/students` | List students with `search`, `course`, `department`, `year`, `status`, `sortBy`, `order`, `page`, `limit` |
| `POST` | `/api/students` | Create a new student (`201`) |
| `GET` | `/api/students/:id` | Get a single student by MongoDB `_id` |
| `PUT` | `/api/students/:id` | Update a student record by MongoDB `_id` |
| `DELETE` | `/api/students/:id` | Delete a student record by MongoDB `_id` |

### HTTP Status Codes

- `200` — Successful read, update, or delete
- `201` — Student created
- `400` — Invalid input, missing required fields, or invalid ObjectId
- `403` — CORS origin not allowed
- `404` — Student or route not found
- `409` — Duplicate `studentId` or `email`
- `500` — Unexpected server error
- `503` — Database disconnected on `/api/health`

---

## 7. Common Troubleshooting

- **MongoDB connection refused (`ECONNREFUSED 127.0.0.1:27017`)**: Start your local MongoDB service, run with `docker compose up --build`, or set `MONGODB_URI` in `server/.env` to a MongoDB Atlas URI.
- **CORS error in browser**: Ensure `CLIENT_URL` in `server/.env` matches your frontend URL (comma-separated origins like `http://localhost:5173,http://localhost:3000` are supported).
- **PowerShell `npm.ps1` execution policy error on Windows**: Run `npm.cmd` (e.g., `npm.cmd run dev`) instead of `npm`.
