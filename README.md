# 🎓 College Finder — TNEA Engineering Admission Portal

<div align="center">

![College Finder Banner](https://img.shields.io/badge/TNEA-College%20Finder-blue?style=for-the-badge&logo=graduation-cap)
![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.135+-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-19+-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-7+-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=for-the-badge&logo=sqlite&logoColor=white)

**A full-stack web application to help Tamil Nadu students find and compare engineering colleges based on TNEA cutoff data, with AI-powered counseling.**

[Features](#-features) · [Tech Stack](#-tech-stack) · [Getting Started](#-getting-started) · [API Docs](#-api-documentation) · [Folder Structure](#-folder-structure)

</div>

---

## 📌 Overview

**College Finder** is a comprehensive college discovery platform built specifically for **Tamil Nadu Engineering Admissions (TNEA)**. Students can:

- Search and filter engineering colleges using real 2024 & 2025 TNEA cutoff data
- Check eligibility based on their cutoff score and community category (OC/BC/BCM/MBC/SC/ST)
- Get AI-powered personalized recommendations via an integrated **AI Counselor** (Gemini + local fallback)
- Shortlist colleges, compare them, and export a **Choice Filling** PDF
- View detailed college information with web-scraped contacts, branch-wise cutoffs, and stats

---

## ✨ Features

### 🔍 Search & Discovery
- **College Search** — Filter by name, city, district, and college type
- **Cutoff Browser** — View branch-wise cutoffs with year filter (2024 & 2025)
- **College Details** — Website, phone, branches offered, cutoff history, and more
- **Dynamic Scraping** — Auto-fetches missing college contact info via Google search (Just-in-Time)

### 🤖 AI Counselor
- **Gemini-powered chat** with real TNEA database context injected into every prompt
- **Smart local fallback** when Gemini is rate-limited — no broken experience
- Understands natural language queries like *"I have 178 OC cutoff, show me CSE colleges in Coimbatore"*
- Extracts score, community, branch, and district from free-form text

### 📊 Dashboard & Analytics
- Personalized dashboard showing eligibility stats
- Visual charts (Recharts) for cutoff distributions
- College comparison tool

### 📋 Choice Filling
- Shortlist colleges and reorder by priority
- Export shortlist as a **PDF** (jsPDF + AutoTable)

### 🔐 Authentication & Admin
- JWT-based authentication (register / login)
- Admin panel: manage colleges, branches, cutoffs, users
- Auto-seeded admin user on first startup

### 📈 ML Predictions
- `ml_predict.py` — Scikit-learn linear regression to predict cutoff trends
- Per-branch prediction output

---

## 🛠 Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| **FastAPI** (0.135+) | REST API framework |
| **SQLAlchemy** (2.0) | ORM & database abstraction |
| **SQLite** | Default database (dev) / PostgreSQL-ready |
| **Alembic** | Database migrations |
| **Pydantic v2** | Data validation & schemas |
| **python-jose** | JWT token authentication |
| **passlib + bcrypt** | Password hashing |
| **Scikit-learn** | ML cutoff predictions |
| **BeautifulSoup4** | College contact scraping |
| **Google GenAI SDK** | Gemini AI integration |
| **Uvicorn** | ASGI server |
| **Pandas / openpyxl** | Excel data import |

### Frontend
| Technology | Purpose |
|---|---|
| **React 19** | UI framework |
| **Vite 7** | Build tool & dev server |
| **React Router v7** | Client-side routing |
| **Tailwind CSS v4** | Utility-first styling |
| **Recharts** | Data visualization |
| **Axios** | HTTP client |
| **Lucide React** | Icon library |
| **jsPDF + AutoTable** | PDF export |
| **react-markdown** | Markdown rendering for AI responses |

---

## 📁 Folder Structure

```
cutoff_data/
├── college_finder_backend/        # FastAPI backend
│   ├── app/
│   │   ├── api/v1/
│   │   │   └── endpoints/
│   │   │       ├── auth.py            # Register / Login / Token
│   │   │       ├── colleges.py        # College CRUD & search
│   │   │       ├── branches.py        # Branch listing
│   │   │       ├── cutoffs.py         # Cutoff data queries
│   │   │       ├── shortlists.py      # Shortlist & comparison
│   │   │       ├── recommendations.py # AI chat + recommendations
│   │   │       └── admin.py           # Admin endpoints
│   │   ├── core/
│   │   │   └── config.py             # Settings (pydantic-settings)
│   │   ├── db/
│   │   │   ├── session.py            # DB session factory
│   │   │   └── init_db.py            # Table creation & admin seed
│   │   ├── models/                   # SQLAlchemy ORM models
│   │   │   ├── user.py
│   │   │   ├── college.py
│   │   │   ├── branch.py
│   │   │   ├── cutoff.py
│   │   │   └── shortlist.py
│   │   ├── schemas/                  # Pydantic schemas
│   │   ├── services/                 # Business logic
│   │   │   ├── auth.py               # JWT & user service
│   │   │   ├── college.py            # College CRUD & JIT scraping
│   │   │   ├── recommendation.py     # Cutoff-based recommendations
│   │   │   └── scraper.py            # Google-based contact scraper
│   │   └── main.py                  # FastAPI app + CORS + lifespan
│   ├── import_data.py               # Excel → SQLite data importer
│   ├── ml_predict.py                # ML cutoff prediction script
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env                         # Environment variables
│
├── college_finder_frontend/         # React + Vite frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.jsx             # Landing page
│   │   │   ├── Login.jsx            # Auth page
│   │   │   ├── Colleges.jsx         # College listing & search
│   │   │   ├── CollegeDetails.jsx   # College detail view
│   │   │   ├── Cutoffs.jsx          # Cutoff browser
│   │   │   ├── Dashboard.jsx        # Personalized dashboard
│   │   │   ├── Profile.jsx          # User profile
│   │   │   ├── AICounselor.jsx      # AI chat interface
│   │   │   ├── ChoiceFilling.jsx    # Shortlist & PDF export
│   │   │   └── Admin.jsx            # Admin panel
│   │   ├── components/
│   │   │   ├── Layout.jsx           # App shell / navbar
│   │   │   └── ProtectedRoute.jsx   # Auth guard
│   │   └── App.jsx                  # Router setup
│   ├── package.json
│   └── vite.config.js
│
├── 2024cutoff.xlsx                  # Raw TNEA 2024 data
├── 2025cutoff.xlsx                  # Raw TNEA 2025 data
├── bulk_fetch_contacts.py           # Bulk college contact fetcher
├── health_check.py                  # Backend health check script
└── start_backend.ps1                # Windows PowerShell startup script
```

---

## 🚀 Getting Started

### Prerequisites

- **Python 3.11+**
- **Node.js 18+** & npm
- Git

---

### 1. Clone the Repository

```bash
git clone https://github.com/Gnanaprakash7272/college-finder.git
cd college-finder
```

---

### 2. Backend Setup

#### Create & activate virtual environment

```bash
# Windows
python -m venv .venv
.venv\Scripts\activate

# Linux / macOS
python -m venv .venv
source .venv/bin/activate
```

#### Install dependencies

```bash
cd college_finder_backend
pip install -r requirements.txt
```

#### Configure environment variables

Copy and edit the `.env` file:

```bash
cp .env.example .env   # if you have an example, otherwise edit .env directly
```

`.env` reference:

```env
# App
APP_NAME=College Finder API
APP_VERSION=1.0.0
DEBUG=True

# Database (SQLite for local dev)
DATABASE_URL=sqlite:///./college_finder.db

# JWT
SECRET_KEY=your-strong-random-secret-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# CORS
CORS_ORIGINS=["http://localhost:5173","http://localhost:3000"]

# AI Keys (at least one required for AI Counselor)
GEMINI_API_KEY=your-gemini-api-key
OPENAI_API_KEY=your-openai-api-key       # optional
ANTHROPIC_API_KEY=your-anthropic-api-key # optional
```

> ⚠️ **Never commit your `.env` file or real API keys to the repository.**

#### Import TNEA data

```bash
# Make sure you are in college_finder_backend/
python import_data.py
```

This reads `2024cutoff.xlsx` and `2025cutoff.xlsx` from the root and populates the SQLite database.

#### Run the backend server

```bash
# Option A — From within college_finder_backend/
uvicorn app.main:app --reload --port 8000

# Option B — Windows PowerShell convenience script (from project root)
.\start_backend.ps1
```

The backend will be available at:
- **API Base:** `http://localhost:8000`
- **Swagger Docs:** `http://localhost:8000/docs`
- **ReDoc:** `http://localhost:8000/redoc`
- **Health Check:** `http://localhost:8000/health`

---

### 3. Frontend Setup

```bash
cd college_finder_frontend
npm install
npm run dev
```

The frontend will be available at **`http://localhost:5173`**

---

### 4. Default Admin Credentials

An admin user is automatically seeded on the **first backend startup**.

| Field | Value |
|---|---|
| Email | `admin@collegefinder.com` |
| Password | `admin123` |

> 🔒 Change these immediately in production via the Admin panel or by editing `app/db/init_db.py`.

---

## 🐳 Docker (Backend)

```bash
cd college_finder_backend
docker build -t college-finder-backend .
docker run -p 8000:8000 --env-file .env college-finder-backend
```

---

## 📡 API Documentation

All endpoints are prefixed with `/api/v1`. Interactive docs available at `/docs`.

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/auth/register` | Register a new user |
| `POST` | `/api/v1/auth/login` | Login and get JWT token |
| `GET` | `/api/v1/auth/me` | Get current user profile |

### Colleges
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/colleges` | List / search colleges (paginated) |
| `GET` | `/api/v1/colleges/{id}` | Get college by ID (with JIT scraping) |
| `GET` | `/api/v1/colleges/{id}/branches` | Branches offered by a college |
| `POST` | `/api/v1/colleges` | Create college (admin) |
| `PUT` | `/api/v1/colleges/{id}` | Update college (admin) |
| `DELETE` | `/api/v1/colleges/{id}` | Delete college (admin) |

### Branches
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/branches` | List all branches |

### Cutoffs
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/cutoffs` | Query cutoffs with filters |

### Shortlists & Comparison
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/shortlists` | Get user's shortlist |
| `POST` | `/api/v1/shortlists` | Add college to shortlist |
| `DELETE` | `/api/v1/shortlists/{id}` | Remove from shortlist |
| `GET` | `/api/v1/compare` | Compare shortlisted colleges |

### Recommendations & AI Chat
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/recommendations` | Get personalized recommendations |
| `POST` | `/api/v1/recommendations/chat` | AI counselor chat endpoint |

### Admin
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/admin/stats` | Platform statistics |
| `GET` | `/api/v1/admin/users` | List all users |
| `PUT` | `/api/v1/admin/users/{id}` | Update user |
| `DELETE` | `/api/v1/admin/users/{id}` | Delete user |

---

## 🤖 AI Counselor

The AI Counselor (accessible at `/ai-counselor`) provides a conversational interface:

1. **Primary:** Calls **Google Gemini** (`gemini-2.0-flash`) with real TNEA database context injected into the system prompt
2. **Fallback:** Smart local chatbot that parses the query using NLP heuristics and queries the database directly

**Example queries the AI understands:**
- *"I have 178 cutoff in OC category, show me CSE colleges"*
- *"Best ECE colleges in Coimbatore with 170 marks"*
- *"What are the top engineering colleges in Tamil Nadu?"*
- *"How is the TNEA cutoff calculated?"*
- *"Show me colleges in Madurai for MBC category"*

---

## 📊 Data Source

- **TNEA 2024 & 2025** official cutoff data loaded from Excel files (`2024cutoff.xlsx`, `2025cutoff.xlsx`)
- College contact information auto-scraped from Google using `googlesearch-python` + `BeautifulSoup4`
- ML predictions computed using **Scikit-learn linear regression** on historical cutoff trends

---

## 🧪 Running Tests

```bash
cd college_finder_backend

# Run all tests
pytest tests/

# Run a specific test file
pytest tests/test_auth.py -v

# Test chat API manually
python test_chat_api.py
```

---

## 🔧 Available Scripts

| Script | Location | Description |
|---|---|---|
| `start_backend.ps1` | Root | Start backend with .venv Python (Windows) |
| `import_data.py` | Backend | Import Excel cutoff data to SQLite |
| `create_admin.py` | Backend | Manually create an admin user |
| `ml_predict.py` | Backend | Run ML cutoff predictions |
| `bulk_fetch_contacts.py` | Root | Bulk-scrape college contacts |
| `health_check.py` | Root | Verify backend is running |
| `inspect_db.py` | Backend | Inspect DB tables and schema |

---

## 🗺️ Application Routes (Frontend)

| Path | Page | Auth Required |
|---|---|---|
| `/login` | Login / Register | ❌ |
| `/` | Home | ✅ |
| `/colleges` | College Listing | ✅ |
| `/colleges/:id` | College Details | ✅ |
| `/cutoffs` | Cutoff Browser | ✅ |
| `/dashboard` | Personal Dashboard | ✅ |
| `/profile` | User Profile | ✅ |
| `/ai-counselor` | AI Chat | ✅ |
| `/choice-filling` | Shortlist & PDF Export | ✅ |
| `/admin` | Admin Panel | ✅ (admin only) |

---

## 🌍 Environment Variables Reference

| Variable | Default | Description |
|---|---|---|
| `APP_NAME` | `College Finder API` | Application name |
| `APP_VERSION` | `1.0.0` | Version string |
| `DEBUG` | `False` | Enable debug mode |
| `DATABASE_URL` | SQLite path | Database connection string |
| `SECRET_KEY` | — | JWT signing secret (change in prod!) |
| `ALGORITHM` | `HS256` | JWT algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `1440` | Token expiry (24h) |
| `CORS_ORIGINS` | JSON array | Allowed frontend origins |
| `GEMINI_API_KEY` | — | Google Gemini API key |
| `OPENAI_API_KEY` | — | OpenAI API key (optional) |
| `ANTHROPIC_API_KEY` | — | Anthropic API key (optional) |

---

## 🔐 Security Notes

- JWT tokens expire after **24 hours** (configurable)
- Passwords are hashed with **bcrypt**
- CORS is restricted to configured origins
- **Never commit `.env` files** — add them to `.gitignore`
- Change `SECRET_KEY` and admin credentials before deploying to production

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'feat: add your feature'`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

This project is for educational purposes. TNEA cutoff data is sourced from publicly available information.

---

## 👤 Author

**Gnanaprakash** — [GitHub](https://github.com/Gnanaprakash7272)

---

<div align="center">
  <p>⭐ If this project helped you, please give it a star!</p>
  <p>Built with ❤️ for Tamil Nadu engineering aspirants</p>
</div>
