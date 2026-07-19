# 🏗️ BuildTrack – AI-Powered Construction Operations Platform

BuildTrack is a full-stack SaaS platform that helps construction companies manage projects, construction sites, workforce attendance, inventory, expenses, and daily progress from a centralized dashboard. It also integrates Google Gemini AI to generate intelligent reports and insights.

## 🌐 Live Demo

**Frontend:** https://build-track-zeta.vercel.app

**Backend API:** https://buildtrack-5g69.onrender.com

---

## ✨ Features

- 🔐 JWT Authentication & Authorization
- 👥 Role-Based Access Control (Admin, Manager, Engineer)
- 📋 Project Management
- 🏗️ Construction Site Management
- 👷 Attendance Tracking
- 📦 Material Inventory Management
- 💰 Expense Management
- 📝 Daily Progress Reports
- 🤖 Google Gemini AI Report Generation
- ☁️ Cloudinary File Uploads
- 📊 Interactive Dashboard
- 🔍 Search, Filters & Pagination
- 📱 Responsive UI

---

## 🛠️ Tech Stack

### Frontend

- React.js
- Vite
- Tailwind CSS
- Axios
- React Context API

### Backend

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT Authentication
- Multer
- Cloudinary
- Google Gemini AI

### Deployment

- Vercel (Frontend)
- Render (Backend)
- MongoDB Atlas

---

## 📂 Project Structure

```
BuildTrack
│
├── client
│   ├── src
│   ├── public
│   └── package.json
│
├── server
│   ├── config
│   ├── controllers
│   ├── middlewares
│   ├── models
│   ├── routes
│   ├── services
│   └── server.js
│
└── README.md
```

---

## ⚙️ Environment Variables

### Backend (.env)

```env
PORT=5000
MONGODB_URI=YOUR_MONGODB_URI
JWT_SECRET=YOUR_SECRET
GEMINI_API_KEY=YOUR_API_KEY
CLOUDINARY_CLOUD_NAME=YOUR_NAME
CLOUDINARY_API_KEY=YOUR_KEY
CLOUDINARY_API_SECRET=YOUR_SECRET
CLIENT_URL=http://localhost:5173
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🚀 Installation

### Clone Repository

```bash
git clone https://github.com/pranavkumarreddy69/BuildTrack.git
```

### Backend

```bash
cd server
npm install
npm run dev
```

### Frontend

```bash
cd client
npm install
npm run dev
```

---

## 👤 Demo Credentials

Administrator

```
Email:
admin@buildtrack.com

Password:
password123
```

Manager

```
Email:
manager@buildtrack.com

Password:
password123
```

Engineer

```
Email:
engineer@buildtrack.com

Password:
password123
```

---

## 📌 REST API

### Authentication

- POST `/api/auth/register`
- POST `/api/auth/login`
- GET `/api/auth/profile`

### Projects

- GET `/api/projects`
- POST `/api/projects`

### Sites

- GET `/api/sites`
- POST `/api/sites`

### Attendance

- POST `/api/attendance/mark`

### Materials

- GET `/api/materials`
- POST `/api/materials`

### Expenses

- GET `/api/expenses`
- POST `/api/expenses`

### AI

- GET `/api/ai/daily-report/:siteId`
- GET `/api/ai/expense-report/:projectId`
- GET `/api/ai/inventory-prediction/:siteId`

---

## 📸 Screenshots

> Add screenshots of:

- Login
- Dashboard
- Projects
- Attendance
- Expenses
- AI Reports

---

## 👨‍💻 Author

**Pranav Kumar Reddy**

GitHub:
https://github.com/pranavkumarreddy69

---

⭐ If you like this project, consider giving it a star.
- `PUT /api/expenses/:id/status` - Approve/Reject expense billing (Admins/Managers)

### AI Report Engine
- `GET /api/ai/daily-report/:siteId` - Generates AI daily log summary
- `GET /api/ai/expense-report/:projectId` - Compiles AI expense optimizations review
- `GET /api/ai/inventory-prediction/:siteId` - Returns AI material shortages prediction
