"""
Branch ORM model.
Represents academic branches/departments offered across colleges.
"""

from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import relationship

from app.db.base import Base


class Branch(Base):
    """Branch model representing academic programs (e.g., Computer Science, Mechanical)."""

    __tablename__ = "branches"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(500), nullable=False, index=True)
    code = Column(String(50), unique=True, nullable=True, index=True)
    degree = Column(String(100), nullable=True, default="B.E.")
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
    cutoffs = relationship("Cutoff", back_populates="branch", cascade="all, delete-orphan")
    shortlists = relationship("Shortlist", back_populates="branch", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Branch(id={self.id}, name='{self.name}', code='{self.code}')>"
