# AI Medical Diagnosis — Frontend (React + Vite)

This is the frontend for the **AI-Based Medical Diagnosis System**, built with React 19, Vite, and Framer Motion. It connects to the FastAPI backend to provide symptom input, AI-powered disease prediction, Explainable AI results, and role-based dashboards for Patients, Doctors, and Admins.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| Vite | Dev server & bundler |
| React Router DOM v7 | Client-side routing |
| Framer Motion | Animations & transitions |
| Lucide React | Icon library |
| Vanilla CSS | Custom design system (no Tailwind) |

---

## Pages & Routes

| Route | Page | Access |
|---|---|---|
| `/` | Home — symptom input form | Public |
| `/about` | About the system | Public |
| `/login` | User login | Public |
| `/register` | New patient registration | Public |
| `/results` | AI diagnosis results + XAI | Authenticated |
| `/patient/dashboard` | Symptom history & new diagnosis | Authenticated |
| `/doctor/dashboard` | Validate diagnoses, add feedback, manage expert rules | Doctor / Admin |
| `/admin/dashboard` | User management, synonyms, dataset upload, audit logs | Admin only |
| `/profile` | User profile & stats | Authenticated |

---

## Prerequisites

- **Node.js** 18+ and **npm** 9+
- The **FastAPI backend** must be running at `http://localhost:8000`
  *(see the backend README at `d:/project/Python/ai_medical_diagnosis_api/README.md`)*

---

## Running the UI

### 1. Install dependencies
```bash
npm install
```

### 2. Start the development server
```bash
npm run dev
```

The app will be available at:
```
http://localhost:5173
```

> The dev server proxies API calls to `http://localhost:8000`. Make sure the FastAPI server is running first.

---

## Running Both Backend + Frontend Together

Open **two separate terminals**:

**Terminal 1 — Backend (FastAPI):**
```bash
cd d:\project\Python\ai_medical_diagnosis_api
venv\Scripts\activate
uvicorn main:app --reload --port 8000
```

**Terminal 2 — Frontend (React):**
```bash
cd d:\project\React\ai_medical_diagnosis_ui
npm run dev
```

Then open **http://localhost:5173** in your browser.

---

## Default User Roles

| Role | Value | Created By |
|---|---|---|
| Patient | `1` | Self-registration via `/register` |
| Doctor | `2` | Admin only (via Admin Dashboard) |
| Admin | `3` | Admin only (via Admin Dashboard) |

> The first Admin account must be created directly in the database or via the FastAPI `/api/admin/users` endpoint using an existing Admin token.

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start local dev server with HMR |
| `npm run build` | Build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint checks |

---

## Project Structure

```
src/
├── components/
│   ├── Navbar.jsx          # Top navigation bar with role-aware links
│   └── ProtectedRoute.jsx  # Route guard for authenticated & role-based access
├── context/
│   └── ToastContext.jsx     # Global toast notification context
├── pages/
│   ├── Home.jsx            # Symptom input form (main landing page)
│   ├── Login.jsx           # Login form
│   ├── Register.jsx        # Patient self-registration
│   ├── Results.jsx         # Diagnosis results + XAI breakdown
│   ├── PatientDashboard.jsx# History & new diagnosis tabs
│   ├── DoctorDashboard.jsx # Validation queue, feedback, expert rules
│   ├── AdminDashboard.jsx  # User mgmt, synonyms, dataset, audit logs
│   ├── Profile.jsx         # User profile & usage stats
│   ├── About.jsx           # About page
│   └── NotFound.jsx        # 404 page
├── utils/
│   ├── api.js              # Centralized API client with JWT auth headers
│   ├── auth.js             # Token helpers (getValidPayload, clearSession)
│   └── navigation.js       # Shared navigator for redirects outside components
├── App.jsx                 # Root component with route definitions
├── main.jsx                # React DOM entry point
└── index.css               # Global design system (CSS variables, components)
```
