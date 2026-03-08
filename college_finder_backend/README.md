# College Finder Backend

A high-performance backend API for the College Finder web application, built with **FastAPI**, **SQLAlchemy**, **PostgreSQL**, and **JWT authentication**.

## Features

- 🔐 **JWT Authentication** — Secure token-based auth with role-based access (student / admin)
- 🔍 **College Search & Filter** — Search by name, city, district, type with pagination
- 📊 **Cutoff Data** — Query cutoffs by college, branch, year, community, and score range
- ⭐ **Shortlisting** — Save and manage favorite college-branch pairs
- 🔄 **Comparison** — Side-by-side comparison of college-branch pairs with cutoff data
- 🎯 **Recommendations** — Personalized recommendations based on user preferences and cutoff eligibility
- 🛠️ **Admin Management** — Full CRUD for colleges, branches, and cutoffs (admin only)
- 📝 **OpenAPI Docs** — Auto-generated interactive API documentation

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Framework | FastAPI (Python 3.10+) |
| ORM | SQLAlchemy 2.x |
| Database | SQLite |
| Auth | JWT (python-jose) + bcrypt |
| Validation | Pydantic v2 |
| Server | Uvicorn (ASGI) |

## Quick Start

### Prerequisites

- Python 3.10+

### 1. Setup Virtual Environment

```bash
cd college_finder_backend
python -m venv venv
# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Run the Server
**(The SQLite database is auto-generated inside your folder. No separate Postgres installation is required.)**
```bash
uvicorn app.main:app --reload --port 8000
```

### 6. Access API Docs

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register a new user |
| POST | `/api/v1/auth/login` | Login and get JWT token |
| GET | `/api/v1/auth/me` | Get current user profile |
| PUT | `/api/v1/auth/me` | Update user profile |

### Colleges
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/colleges` | List/search colleges |
| GET | `/api/v1/colleges/{id}` | Get college details |
| GET | `/api/v1/colleges/{id}/branches` | Get branches in a college |

### Branches
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/branches` | List all branches |

### Cutoffs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/cutoffs` | Query cutoffs with filters |

### Shortlists
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/shortlists` | Get user's shortlist |
| POST | `/api/v1/shortlists` | Add to shortlist |
| DELETE | `/api/v1/shortlists` | Remove from shortlist |

### Comparison
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/compare` | Compare college-branch pairs |

### Recommendations
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/recommendations` | Get personalized recommendations |

### Admin (requires admin role)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST/PUT/DELETE | `/api/v1/admin/colleges` | Manage colleges |
| POST/PUT/DELETE | `/api/v1/admin/branches` | Manage branches |
| POST/PUT/DELETE | `/api/v1/admin/cutoffs` | Manage cutoffs |

## Project Structure

```
college_finder_backend/
├── app/
│   ├── api/v1/endpoints/     # API route handlers
│   ├── core/                  # Config & security
│   ├── db/                    # Database setup
│   ├── models/                # SQLAlchemy ORM models
│   ├── schemas/               # Pydantic validation schemas
│   ├── services/              # Business logic layer
│   └── main.py                # FastAPI app entry point
├── alembic/                   # DB migrations
├── tests/                     # Test suite
├── .env                       # Environment config
├── Dockerfile                 # Container config
├── requirements.txt           # Python dependencies
└── README.md
```

## Default Admin Account

On first run, a default admin user is created:
- **Email**: admin@collegefinder.com
- **Password**: admin123

⚠️ **Change this immediately in production!**

## Docker

```bash
docker build -t college-finder-api .
docker run -p 8000:8000 --env-file .env college-finder-api
```

## License

This project is for educational purposes.
