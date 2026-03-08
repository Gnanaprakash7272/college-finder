"""
College ORM model.
Stores comprehensive college information with geolocation support.
"""

from datetime import datetime, timezone
from sqlalchemy import (
    Column, Integer, String, DateTime, Float, Text
)
from sqlalchemy.orm import relationship

from app.db.base import Base


class College(Base):
    """College model with full institutional details."""

    __tablename__ = "colleges"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(500), nullable=False, index=True)
    code = Column(String(50), unique=True, nullable=True, index=True)
    address = Column(Text, nullable=True)
    city = Column(String(100), nullable=True, index=True)
    district = Column(String(100), nullable=True, index=True)
    state = Column(String(100), nullable=True, default="Tamil Nadu")
    pincode = Column(String(10), nullable=True)
    phone = Column(String(50), nullable=True)
    email = Column(String(255), nullable=True)
    website = Column(String(500), nullable=True)
    type = Column(String(100), nullable=True)  # Government, Private, etc.
    affiliation = Column(String(255), nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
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
    cutoffs = relationship("Cutoff", back_populates="college", cascade="all, delete-orphan")
    shortlists = relationship("Shortlist", back_populates="college", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<College(id={self.id}, name='{self.name}', code='{self.code}')>"
