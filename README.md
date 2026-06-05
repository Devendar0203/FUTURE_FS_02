# 🎯 LeadPilot CRM — Client Lead Management System

A full-stack **Mini CRM** built with React.js, Node.js/Express, MongoDB Atlas, and JWT authentication. Track leads through your sales pipeline, manage notes, view conversion analytics, and more.

---

## 📸 Features

- 🔐 **JWT Authentication** — Secure login, token stored in localStorage, auto-logout on expiry
- 📊 **Dashboard** — 5 KPI stat cards + Monthly Bar Chart (Recharts) + Conversion Rate
- 🗂️ **Lead Management** — Create, view, delete leads with search & status filtering
- 📝 **Notes System** — Per-lead notes sorted latest first
- 🔄 **Inline Status Updates** — Update lead status directly from dashboard or detail page
- 🎨 **Premium Dark UI** — Glassmorphism, gradients, animations, mobile responsive
- 🔍 **SEO Optimized** — Meta tags, Open Graph, Twitter Cards, JSON-LD structured data
- 🌱 **Seed Script** — Pre-loaded with 15 sample leads + admin user

---

## 🛠️ Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, React Router v6, Axios, Recharts, Tailwind CSS v4 |
| Backend | Node.js, Express.js, express-validator |
| Database | MongoDB Atlas (Mongoose ODM) |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Build Tool | Vite |

---

## 📂 Project Structure

```
crm/
├── backend/
│   ├── middleware/auth.js       # JWT verification
│   ├── models/
│   │   ├── User.js              # User schema with bcrypt
│   │   ├── Lead.js              # Lead schema with indexes
│   │   └── Note.js              # Note schema
│   ├── routes/
│   │   ├── auth.js              # POST /api/auth/login, GET /api/auth/me
│   │   └── leads.js             # All lead + note routes
│   ├── seed.js                  # Database seeder
│   ├── server.js                # Express app entry
│   ├── .env                     # Environment variables
│   └── package.json
└── frontend/
    ├── public/favicon.svg
    ├── index.html               # SEO-optimized HTML
    └── src/
        ├── api/axios.js         # Axios instance + interceptors
        ├── components/
        │   ├── Navbar.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── StatCard.jsx
        │   └── StatusBadge.jsx
        ├── pages/
        │   ├── Login.jsx
        │   ├── Dashboard.jsx
        │   └── LeadDetail.jsx
        ├── App.jsx
        ├── main.jsx
        └── index.css
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier works)

### 1. Clone & Configure

```bash
# Navigate to project
cd crm
```

### 2. Backend Setup

```bash
cd backend

# Edit .env — add your MongoDB URI
# Replace <username> and <password> with your Atlas credentials
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/crm?retryWrites=true&w=majority
JWT_SECRET=crm_super_secret_jwt_key_2024_change_in_production
JWT_EXPIRES_IN=7d
PORT=5000

# Install dependencies
npm install

# Seed the database
npm run seed

# Start development server
npm run dev
```

The backend will run at `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies (already done)
npm install

# Start development server
npm run dev
```

The frontend will run at `http://localhost:5173`

---

## 🔑 Default Credentials

```
Email:    admin@gmail.com
Password: Admin@123
```

---

## 🌐 API Reference

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login, returns JWT token |
| GET | `/api/auth/me` | Get current user (protected) |

### Leads (all protected with JWT)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/leads` | List leads (`?search=&status=`) |
| GET | `/api/leads/stats` | Dashboard stats + monthly chart data |
| GET | `/api/leads/:id` | Single lead detail |
| POST | `/api/leads` | Create lead |
| PUT | `/api/leads/:id/status` | Update status only |
| DELETE | `/api/leads/:id` | Delete lead + notes |

### Notes (all protected with JWT)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/leads/:id/notes` | Add note to lead |
| GET | `/api/leads/:id/notes` | Get all notes (latest first) |

---

## 🔍 SEO Optimizations

- ✅ Descriptive `<title>` tags updated per page
- ✅ `<meta name="description">` updated per page
- ✅ Open Graph meta tags (`og:title`, `og:description`, `og:image`, etc.)
- ✅ Twitter Card meta tags
- ✅ `<link rel="canonical">` 
- ✅ JSON-LD structured data (SoftwareApplication schema)
- ✅ Semantic HTML5 elements (`<main>`, `<nav>`, `<header>`, `<section>`, `<article>`)
- ✅ ARIA labels and roles on all interactive elements
- ✅ `aria-label`, `aria-current`, `aria-live`, `aria-busy` attributes

---

## 🚀 Production Build

```bash
cd frontend
npm run build
```

---

## 📄 License

MIT — Built for educational purposes.
