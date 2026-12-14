# Student Management System

A full-stack **Student Management System** built with **JavaScript only** using **React (Vite)** for the frontend, **Node.js + Express (CommonJS)** for the backend API, and **MongoDB with Mongoose** for persistence.

---

## Features

- **Dashboard**: Real-time statistics from MongoDB (total, active, and inactive student counts) and a list of recently added students with quick navigation.
- **Full CRUD Management**: Create, view, edit, and delete student records (deletion requires explicit confirmation).
- **Search, Filter, Sort & Pagination**:
  - Search by Student ID, first name, last name, or email address.
  - Filter by course, department, academic year (`1`–`4`), and status (`Active` / `Inactive`).
  - Sort by recently added, name, student ID, or enrollment date (`asc` / `desc`).
  - Backend-driven pagination with configurable page size (`10`, `25`, `50`).
- **Validation & Error Handling**:
  - Field-level validation on both client and server.
  - Email format checks and text trimming.
  - Duplicate `studentId` and `email` prevention with clear `409 Conflict` feedback.
  - Clear loading, empty, success, and error states.
- **Responsive & Accessible UI**: Desktop sidebar navigation, mobile drawer menu, responsive table-to-card view, semantic HTML, visible focus outlines, and non-color-only status badges.

---

## Technology Stack

- **Frontend**: React 18, Vite, React Router (`react-router-dom`), Axios, plain CSS (`.js` + CSS only)
- **Backend**: Node.js, Express (CommonJS `require` / `module.exports`), CORS, dotenv
- **Database**: MongoDB, Mongoose

---

## Folder Structure

```text
nest project/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── .env.example
│   └── src/
│       ├── components/
│       │   ├── ConfirmDialog.js
│       │   ├── Loading.js
│       │   ├── Navbar.js
│       │   ├── Pagination.js
│       │   ├── SearchBar.js
│       │   ├── Sidebar.js
│       │   ├── StatusBadge.js
│       │   ├── StudentForm.js
│       │   └── StudentTable.js
│       ├── pages/
│       │   ├── AddStudent.js
│       │   ├── Dashboard.js
│       │   ├── EditStudent.js
│       │   ├── StudentDetails.js
│       │   └── Students.js
│       ├── services/
│       │   └── studentService.js
│       ├── styles/
│       │   └── global.css
│       ├── utils/
│       │   └── formatters.js
│       ├── App.js
│       └── main.js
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
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **MongoDB**: Either a local MongoDB Community Server installation or a **MongoDB Atlas** cluster

---

## MongoDB Setup

### Option A: Local MongoDB
1. Install and start MongoDB Community Server locally on the default port `27017`.
2. Use the connection string:
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/student_management
   ```

### Option B: MongoDB Atlas
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow your IP address in Network Access.
3. Copy the connection string into `server/.env`:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/student_management?retryWrites=true&w=majority
   ```

---

## Environment Variables

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` and update values as needed:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/student_management
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### Frontend (`client/.env` — optional)
By default the client calls `http://localhost:5000/api`. To override it, copy `client/.env.example` to `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

> **Note:** Never commit `.env` files to version control. Both `server/.env` and `client/.env` are excluded in `.gitignore`.

---

## Installation & Running Locally

### 1. Start the Backend Server

```bash
cd server
npm install
# Create .env from .env.example (or Copy-Item .env.example .env in PowerShell)
cp .env.example .env
npm run dev
```

For production mode:
```bash
npm start
```

The API server will run at `http://localhost:5000`.

### 2. Start the Frontend Client

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

The React app will run at `http://localhost:5173`.

To create a production frontend build:
```bash
npm run build
```

---

## API Endpoint Documentation

Base URL: `/api`

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Check server and database status |
| `GET` | `/api/students/stats` | Get dashboard counts (`totalStudents`, `activeStudents`, `inactiveStudents`) and recent students |
| `GET` | `/api/students` | List students with search, filters, sorting, and pagination |
| `POST` | `/api/students` | Create a new student record |
| `GET` | `/api/students/:id` | Get a single student by MongoDB `_id` |
| `PUT` | `/api/students/:id` | Update a student record by MongoDB `_id` |
| `DELETE` | `/api/students/:id` | Delete a student record by MongoDB `_id` |

### `GET /api/students` Query Parameters

- `search` — Matches `studentId`, `firstName`, `lastName`, or `email` (case-insensitive)
- `course` — Exact course filter (case-insensitive)
- `department` — Exact department filter (case-insensitive)
- `year` — Academic year (`1`, `2`, `3`, or `4`)
- `status` — `Active` or `Inactive`
- `sortBy` — `createdAt`, `name`, `firstName`, `lastName`, `studentId`, or `enrollmentDate`
- `order` — `asc` or `desc`
- `page` — Page number (default: `1`)
- `limit` — Items per page (default: `10`, max: `100`)

### HTTP Status Codes

- `200` — Successful read, update, or delete
- `201` — Student created
- `400` — Invalid input, missing required fields, or malformed ID
- `404` — Student or route not found
- `409` — Duplicate `studentId` or `email`
- `500` — Unexpected server error

---

## Troubleshooting

- **MongoDB connection refused (`ECONNREFUSED 127.0.0.1:27017`)**: Ensure your local MongoDB service is running, or switch `MONGODB_URI` in `server/.env` to a MongoDB Atlas connection string.
- **CORS errors in the browser**: Confirm `CLIENT_URL` in `server/.env` matches your frontend origin (`http://localhost:5173` by default).
- **PowerShell `npm` script execution error on Windows**: If `npm` fails with an execution policy error, run `npm.cmd` (e.g., `npm.cmd run dev`) instead of `npm`.
- **Port already in use**: Update `PORT` in `server/.env` and update `VITE_API_BASE_URL` in `client/.env` accordingly.
