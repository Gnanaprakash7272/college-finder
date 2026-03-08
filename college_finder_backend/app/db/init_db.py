"""
Database initialization utilities.
Creates tables and seeds initial data if needed.
"""

from sqlalchemy.orm import Session

from app.db.base import Base
from app.db.session import engine
from app.core.security import get_password_hash

# Import all models so Base.metadata knows about them
from app.models.user import User
from app.models.college import College
from app.models.branch import Branch
from app.models.cutoff import Cutoff
from app.models.shortlist import Shortlist


def create_tables() -> None:
    """Create all database tables from ORM models."""
    Base.metadata.create_all(bind=engine)


def seed_admin_user(db: Session) -> None:
    """
    Seed a default admin user if none exists.
    Should only be used in development/initial setup.
    """
    existing_admin = db.query(User).filter(User.role == "admin").first()
    if not existing_admin:
        admin_user = User(
            name="Admin",
            email="admin@collegefinder.com",
            password_hash=get_password_hash("admin123"),
            role="admin",
        )
        db.add(admin_user)
        db.commit()
        print("✅ Default admin user created: admin@collegefinder.com / admin123")
    else:
        print("ℹ️  Admin user already exists, skipping seed.")


def init_db(db: Session) -> None:
    """Initialize database: create tables and seed initial data."""
    create_tables()
    seed_admin_user(db)
