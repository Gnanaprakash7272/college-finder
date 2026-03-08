"""
College Finder Backend — FastAPI Application.
Main entry point for the API server.
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.api.v1 import api_router
from app.db.init_db import create_tables
from app.db.session import SessionLocal


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan: startup and shutdown events."""
    # Startup: create tables if they don't exist
    print(f"🚀 Starting {settings.APP_NAME} v{settings.APP_VERSION}")
    create_tables()
    print("✅ Database tables verified/created.")

    # Optionally seed admin user
    try:
        from app.db.init_db import seed_admin_user
        db = SessionLocal()
        try:
            seed_admin_user(db)
        finally:
            db.close()
    except Exception as e:
        print(f"⚠️  Admin seeding skipped: {e}")

    yield

    # Shutdown
    print("👋 Shutting down application.")


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "College Finder API — Search, compare, and get recommendations for "
        "engineering colleges in Tamil Nadu based on TNEA cutoff data."
    ),
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Global exception handler for unhandled errors
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Catch-all exception handler for a consistent error response."""
    return JSONResponse(
        status_code=500,
        content={
            "detail": "An internal server error occurred.",
            "type": type(exc).__name__,
        },
    )


# Include API routes
app.include_router(api_router)


# Health check endpoint
@app.get("/health", tags=["Health"])
def health_check():
    """Health check endpoint for monitoring."""
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
    }


@app.get("/", tags=["Root"])
def root():
    """Root endpoint with API information."""
    return {
        "message": f"Welcome to {settings.APP_NAME}",
        "version": settings.APP_VERSION,
        "docs": "/docs",
        "redoc": "/redoc",
        "health": "/health",
    }
