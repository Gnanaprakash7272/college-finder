"""
User ORM model.
Supports student and admin roles with preferences for recommendations.
"""

from datetime import datetime, timezone
from sqlalchemy import (
    Column, Integer, String, DateTime, Text, Enum as SAEnum
)
from sqlalchemy.orm import relationship
import enum

from app.db.base import Base


class UserRole(str, enum.Enum):
    """User role enumeration."""
    STUDENT = "student"
    ADMIN = "admin"


class User(Base):
    """User model for authentication and profile management."""

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(512), nullable=False)
    phone = Column(String(20), nullable=True)
    role = Column(
        SAEnum(UserRole, name="user_role_enum", create_constraint=True),
        default=UserRole.STUDENT,
        nullable=False,
    )
    community = Column(String(50), nullable=True)
    preferred_branches = Column(Text, nullable=True)  # JSON string of branch IDs
    preferred_colleges = Column(Text, nullable=True)  # JSON string of college IDs
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationships
    shortlists = relationship("Shortlist", back_populates="user", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<User(id={self.id}, email='{self.email}', role='{self.role}')>"
