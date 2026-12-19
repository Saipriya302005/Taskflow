# TaskFlow

A full-stack task management app (a mini Trello). Create projects, invite teammates, and manage tasks on a drag-and-drop board.

**Live demo:** https://taskflow-rose-omega.vercel.app

> The backend runs on a free Render instance, so the first request after a period of inactivity can take about a minute to respond.

## Features

- Register, login and logout with JWT authentication
- Create, edit and delete projects (owner only)
- Invite teammates to a project by email
- Task board with To Do, In Progress and Done columns
- Create, edit and delete tasks with priority and due date
- Drag and drop tasks between columns (status is saved)
- Search tasks and filter by priority
- Overdue tasks highlighted in red
- Toast notifications and a responsive layout

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React (Vite), Tailwind CSS, React Router, Axios, @hello-pangea/dnd, react-hot-toast |
| Backend | Node.js, Express |
| Database | MongoDB Atlas (Mongoose) |
| Auth | JWT, bcrypt |
| Hosting | Vercel (frontend), Render (backend) |

## Project structure

```
taskflow/
├── client/                 React app
│   └── src/
│       ├── api/            Axios instance
│       ├── components/     TaskBoard, TaskModal, ProjectModal
│       ├── context/        AuthContext
│       └── pages/          Login, Register, Dashboard, ProjectBoard
└── server/                 Express API
    ├── controllers/
    ├── middleware/         JWT auth
    ├── models/             User, Project, Task
    └── routes/
```

## API endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | /api/auth/register | Create an account |
| POST | /api/auth/login | Log in and get a token |
| GET | /api/auth/me | Current user |
| GET | /api/projects | List my projects |
| POST | /api/projects | Create a project |
| GET | /api/projects/:id | Get one project (members only) |
| PUT | /api/projects/:id | Update a project (owner only) |
| DELETE | /api/projects/:id | Delete a project and its tasks (owner only) |
| POST | /api/projects/:id/members | Add a member by email (owner only) |
| GET | /api/projects/:projectId/tasks | List tasks of a project |
| POST | /api/projects/:projectId/tasks | Create a task |
| PUT | /api/tasks/:id | Update a task |
| DELETE | /api/tasks/:id | Delete a task |

All routes except register and login need an `Authorization: Bearer <token>` header.

## Run locally

Requirements: Node.js and a MongoDB Atlas connection string.

```bash
git clone https://github.com/Saipriya302005/Taskflow.git
cd Taskflow
```

**Backend**

```bash
cd server
npm install
```

Create `server/.env`:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

```bash
npm run dev
```

**Frontend** (in a second terminal)

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173

## Environment variables

| Variable | Where | Purpose |
| --- | --- | --- |
| MONGO_URI | server | MongoDB connection string |
| JWT_SECRET | server | Secret used to sign tokens |
| PORT | server | Server port (set automatically on Render) |
| CLIENT_URL | server | Allowed frontend origin for CORS (optional locally) |
| VITE_API_URL | client | Backend API base URL, ending in /api |

## Author

Built by [Saipriya302005](https://github.com/Saipriya302005).