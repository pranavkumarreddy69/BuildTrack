# BuildTrack - Modern Construction Operations Platform

BuildTrack is a premium, enterprise-ready Construction Operations Platform (SaaS) designed to help construction companies oversee projects, sites, workforce attendance, materials inventory, operational expenses, daily logs, and automated reports from a single minimal dashboard.

## Technical Architecture

BuildTrack follows the MVC (Model-View-Controller) design pattern with strict separations between business logic (backend services) and presentation (React client).

### Server Architecture (NodeJS + ExpressJS)
- **`/models`**: Mongoose schemas enforcing structural validity for users, projects, sites, attendance, materials, and expenses.
- **`/controllers`**: Lightweight route coordinators mapping HTTP actions.
- **`/routes`**: API paths guarded by JWT signature verification.
- **`/services`**: Central business logic including the Google Gemini AI connector.
- **`/middlewares`**: Role-based access control (RBAC), error handling, and image uploading (Multer).

### Client Architecture (React + Vite + Tailwind CSS)
- **`/context`**: Authentication and persistent Theme controls.
- **`/components`**: Reusable elements like *Liquid Glass* buttons.
- **`/layouts`**: Dashboards and Auth frames.
- **`/pages`**: View controllers (Inventory, Attendance sheets, Expenses ledger).
- **`/services`**: Axios api instances with JWT interceptors.

---

## Directory Structure Overview
```text
BuildTrack/
├── server/
│   ├── config/            # DB Connection, Cloudinary Init
│   ├── controllers/       # Route request executors
│   ├── models/            # Mongoose Schemas
│   ├── routes/            # REST API endpoints mapping
│   ├── middlewares/       # Authorization & file upload hooks
│   ├── services/          # AI Service integration
│   ├── server.js          # App entry script
│   └── seed.js            # Initial dummy values seed script
└── client/
    ├── src/
    │   ├── components/    # Reusable UI widgets
    │   ├── layouts/       # Main container sheets
    │   ├── pages/         # Screen panels
    │   ├── context/       # Auth/Theme providers
    │   ├── hooks/         # Custom state hooks
    │   ├── services/      # Axios network layer
    │   ├── index.css      # Core styles & Liquid Glass definitions
    │   └── App.jsx        # Routing system
```

---

## Setup & Environment Variable Guide

### Backend Configuration (`server/.env`)
Create a `.env` file under the `/server` directory and paste the following parameters:

```env
PORT=5000
MONGODB_URI=PASTE_YOUR_MONGODB_URI
JWT_SECRET=supersecretjwtkeyforbuildtrackapp
GEMINI_API_KEY=PASTE_YOUR_GEMINI_KEY
CLOUDINARY_CLOUD_NAME=PASTE_NAME
CLOUDINARY_API_KEY=PASTE_KEY
CLOUDINARY_API_SECRET=PASTE_SECRET
CLIENT_URL=http://localhost:5173
```

### Frontend Configuration (`client/.env`)
Create a `.env` file under the `/client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Installation & Running Locally

### 1. Database Seeding & Setup
Install packages and seed database with seed values:

```bash
# In server directory
npm install
npm run seed     # Triggers node seed.js to populate initial test roles
```

**Seed Credentials Created:**
- **Administrator**: `admin@buildtrack.com` / `password123`
- **Site Manager**: `manager@buildtrack.com` / `password123`
- **Site Engineer**: `engineer@buildtrack.com` / `password123`

### 2. Run Backend Server
```bash
# In server directory
npm run dev
```
The server will boot on `http://localhost:5000`.

### 3. Run React client
```bash
# In client directory
npm install
npm run dev
```
The dev server starts on `http://localhost:5173`.

---

## REST API Endpoint Mappings

### Authentication
- `POST /api/auth/register` - Create user account
- `POST /api/auth/login` - Sign-in & return JWT
- `GET /api/auth/profile` - Fetch authed profile details
- `GET /api/auth/users` - Fetch dropdown users listings

### Projects & Sites
- `POST /api/projects` - Spawn a project (Admins/Managers)
- `GET /api/projects` - Retrieve projects
- `POST /api/sites` - Add active construction site
- `GET /api/sites` - Retrieve sites (filtered by assignments)

### Attendance
- `POST /api/attendance/mark` - Batch attendance update
- `GET /api/attendance/site/:siteId` - View logs by site & date

### Inventory & Expenses
- `POST /api/materials` - Register inventory item
- `GET /api/materials/site/:siteId` - Retrieve site materials stock levels
- `POST /api/expenses` - Report expense (multipart form-data receipt upload)
- `PUT /api/expenses/:id/status` - Approve/Reject expense billing (Admins/Managers)

### AI Report Engine
- `GET /api/ai/daily-report/:siteId` - Generates AI daily log summary
- `GET /api/ai/expense-report/:projectId` - Compiles AI expense optimizations review
- `GET /api/ai/inventory-prediction/:siteId` - Returns AI material shortages prediction
