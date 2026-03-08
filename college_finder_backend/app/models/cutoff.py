"""
Cutoff ORM model.
Stores yearly cutoff scores by college, branch, community, and round.
"""

from datetime import datetime, timezone
from sqlalchemy import (
    Column, Integer, String, Float, DateTime, ForeignKey, Index
)
from sqlalchemy.orm import relationship

from app.db.base import Base


class Cutoff(Base):
    """Cutoff model for storing admission cutoff scores."""

    __tablename__ = "cutoffs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    college_id = Column(
        Integer, ForeignKey("colleges.id", ondelete="CASCADE"), nullable=False
    )
    branch_id = Column(
        Integer, ForeignKey("branches.id", ondelete="CASCADE"), nullable=False
    )
    year = Column(Integer, nullable=False, index=True)
    community = Column(String(50), nullable=False, index=True)  # OC, BC, MBC, SC, ST, etc.
    round = Column(Integer, nullable=True, default=1)
    cutoff_score = Column(Float, nullable=False, index=True)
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
    college = relationship("College", back_populates="cutoffs")
    branch = relationship("Branch", back_populates="cutoffs")

    # Composite indexes for common query patterns
    __table_args__ = (
        Index("ix_cutoffs_college_branch", "college_id", "branch_id"),
        Index("ix_cutoffs_year_community", "year", "community"),
        Index("ix_cutoffs_college_year", "college_id", "year"),
    )

    def __repr__(self) -> str:
        return (
            f"<Cutoff(id={self.id}, college_id={self.college_id}, "
            f"branch_id={self.branch_id}, year={self.year}, "
            f"community='{self.community}', score={self.cutoff_score})>"
        )
