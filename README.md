# Job Hunt — MERN Job Portal

A full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** recruitment portal connecting job seekers (Students) and employers (Recruiters). It features role-based JWT authentication, email OTP verification and password recovery (via Nodemailer Gmail OAuth2), cloud/local media uploads for profile photos, resumes, and company logos, AI-powered job recommendations with deterministic fallback, and a complete Recruiter administration dashboard.

---

## Features

### Public & Job Seeker (Student) Features
- **Public Job Discovery:** Browse all job listings, run regex keyword searches, and inspect detailed job descriptions without logging in.
- **Multi-Criteria Filtering:** Filter openings client-side by **Location** (Bengaluru, Hyderabad, Noida, Delhi, Pune, Mumbai, Gurugram, Remote), **Job Type** (Full-Time, Part-Time, Internship), **Experience**, and **Salary (INR LPA)**.
- **AI-Powered Related Jobs:** Every `/description/:id` page queries `/api/job/recommendations/:id` using an OpenAI-compatible LLM (`utils/aiClient.js`) with an 8-second `AbortController` timeout and automatic `jobType`/`location` fallback.
- **Persistent Bookmarks:** Save and unsave jobs (`/saved-jobs`) via Redux Toolkit and `redux-persist`.
- **Job Applications & Tracking:** Apply once per job (duplicate applications blocked server-side) and track live statuses (`pending`, `accepted`, `rejected`) on `/Profile`.
- **Profile Management:** Update bio, skills, profile photo, and upload PDF/DOC/DOCX resumes (or link external portfolio URLs).

### Recruiter (Admin) Features
- **Protected Recruiter Workspace:** All `/admin/*` routes and admin API endpoints enforce `Recruiter` role authorization.
- **Dashboard Statistics:** View live counts of registered companies, posted jobs, open positions, and total applicants.
- **Company Management:** Register companies, update profiles, and upload company logos.
- **Job CRUD:** Post new jobs, edit existing jobs (`/admin/jobs/:id/edit`), and delete jobs (cascading cleanup of associated applications).
- **Applicant Management:** Review applicant contact details and resumes on `/admin/jobs/:id/applicants` and update statuses (`Accepted` / `Rejected`).

### Security & Authentication
- Passwords salted and hashed with **bcryptjs** (10 salt rounds).
- **JWT authentication** delivered via `httpOnly`, `SameSite=Strict` cookies (1-day expiry).
- Role-enforced login (`Student` vs `Recruiter`).
- Email OTP verification (`/verify-otp`, `/resend-otp`) and OTP password reset (`/forgot-password`, `/reset-password`) configured via Nodemailer Gmail OAuth2, with graceful `503` / fallback handling if the email service is unconfigured or unavailable.
- File upload validation (5 MB max; JPEG/PNG/WEBP/GIF for photos/logos; PDF/DOC/DOCX for resumes) via Multer memory storage + Cloudinary (with automatic `/uploads/` local fallback if Cloudinary credentials are unavailable).

---

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 18, Vite 6, Redux Toolkit, `redux-persist`, React Router DOM v7, Tailwind CSS, shadcn/ui (Radix UI), Axios, Framer Motion, Sonner, Lucide Icons |
| **Backend** | Node.js (v18+ ES Modules), Express.js 4.21, Mongoose 9.13, `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `cors`, Multer, DataURI |
| **Database** | MongoDB / MongoDB Atlas (`users`, `companies`, `jobs`, `applications`) |
| **Integrations** | Cloudinary CDN, OpenAI-compatible LLM API (`fetch`), Nodemailer (Gmail OAuth2) |

---

## Project Structure

```text
JOB-PORTAL-master/
├── Backend/
│   ├── controllers/        # application, company, job, user controllers
│   ├── middleware/         # isAuthenticated (JWT + authorizeRoles), multer (file validation)
│   ├── models/             # User, Company, Job, Application Mongoose schemas
│   ├── routes/             # Express routers (/api/user, /api/company, /api/job, /api/application)
│   ├── seed/               # Idempotent demo data seed script (seedData.js)
│   ├── utils/              # db.js, cloud.js, uploadMedia.js, datauri.js, mailer.js, aiClient.js
│   ├── .env.example        # Environment variable template (no real secrets)
│   ├── index.js            # Express server entry point
│   └── package.json
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── admincomponent/   # Companies, CompanyCreate/Setup, AdminJobs, PostJob, EditJob, Applicants, ProtectedRoute
│   │   │   ├── authentication/   # Register, Login, VerifyOtp, ResetPassword
│   │   │   ├── components_lite/  # Home, Navbar, Header, Categories, LatestJobs, Jobs, Filtercard, Browse, Description, RecommendedJobs, Profile, EditProfileModal, AppliedJob, SavedJobs, Footer
│   │   │   └── ui/               # shadcn/ui Radix primitives
│   │   ├── hooks/          # Custom data-fetching hooks
│   │   ├── redux/          # store.js + auth, job, company, application slices
│   │   ├── utils/data.js   # API base endpoint configuration
│   │   └── App.jsx         # BrowserRouter route definitions
│   └── package.json
├── PROJECT_REPORT/         # MCA academic report, SRS, presentation deck, diagrams, and screenshots
└── README.md
```

---

## Setup & Installation

### Prerequisites
- **Node.js** v18+ and **npm**
- **MongoDB** (local instance or MongoDB Atlas cluster)
- Optional external keys in `Backend/.env`:
  - **Cloudinary** (`CLOUD_NAME`, `CLOUD_API`, `API_SECRET`) — falls back to local `Backend/uploads/` if unavailable
  - **Gmail OAuth2** (`EMAIL_USER`, `CLIENT_ID`, `CLIENT_SECRET`, `REFRESH_TOKEN`) — handles unavailable SMTP gracefully
  - **AI API** (`AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`) — falls back to `jobType`/`location` matching if unavailable

### 1. Configure Backend Environment
Copy `Backend/.env.example` to `Backend/.env` and fill in your credentials (never commit `.env`):
```bash
cp Backend/.env.example Backend/.env
```

### 2. Install Dependencies
```bash
cd Backend
npm install

cd ../Frontend
npm install
```

### 3. Seed Sample Demo Data (Idempotent)
Populates **10 sample companies** (Google, Microsoft, Amazon, Infosys, TCS, Wipro, Accenture, IBM, Adobe, Flipkart — clearly labeled as sample demo profiles) and **11 realistic sample job listings** across Indian tech cities (Bengaluru, Hyderabad, Noida, Delhi, Pune, Mumbai, Gurugram, Remote) with INR LPA salaries, plus demo Student and Recruiter accounts:

```bash
cd Backend
npm run seed
```
Demo login credentials created by the seed script:
- **Student:** `student.demo@jobhunt.local` / `Demo@1234`
- **Recruiter:** `recruiter.demo@jobhunt.local` / `Demo@1234`

*(Note: Seeded listings are sample demonstration data and do not represent live vacancies.)*

### 4. Start the Application
Open two terminals:

**Terminal 1 — Backend (`http://localhost:5011`):**
```bash
cd Backend
npm run dev
```

**Terminal 2 — Frontend (`http://localhost:5173`):**
```bash
cd Frontend
npm run dev
```

---

## API Overview (`http://localhost:5011`)

- **Health:** `GET /api/health`
- **User (`/api/user`):** `POST /register`, `POST /verify-otp`, `POST /resend-otp`, `POST /forgot-password`, `POST /reset-password`, `POST /login`, `POST /logout`, `GET /me`, `POST /profile/update`
- **Company (`/api/company`, Recruiter):** `POST /register`, `GET /get`, `GET /get/:id`, `PUT /update/:id`
- **Job (`/api/job`):** `GET /get`, `GET /get/:id`, `GET /recommendations/:id`, `POST /post` (Recruiter), `GET /getadminjobs` (Recruiter), `PUT /update/:id` (Recruiter), `DELETE /delete/:id` (Recruiter)
- **Application (`/api/application`):** `GET /apply/:id` (Student), `GET /get` (Student), `GET /:id/applicants` (Recruiter), `POST /status/:id/update` (Recruiter)

---

## Testing & Build Verification
```bash
# Backend syntax verification
cd Backend
npm test

# Frontend production bundle check
cd Frontend
npm run build
```
