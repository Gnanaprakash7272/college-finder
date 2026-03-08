"""
Shortlist ORM model.
Tracks user-saved college-branch combinations for later review.
"""

from datetime import datetime, timezone
from sqlalchemy import (
    Column, Integer, DateTime, ForeignKey, UniqueConstraint
)
from sqlalchemy.orm import relationship

from app.db.base import Base


class Shortlist(Base):
    """Shortlist model — many-to-many between users and college-branch pairs."""

    __tablename__ = "shortlists"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    college_id = Column(
        Integer, ForeignKey("colleges.id", ondelete="CASCADE"), nullable=False
    )
    branch_id = Column(
        Integer, ForeignKey("branches.id", ondelete="CASCADE"), nullable=False
    )
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationships
    user = relationship("User", back_populates="shortlists")
    college = relationship("College", back_populates="shortlists")
    branch = relationship("Branch", back_populates="shortlists")

    # Ensure a user cannot shortlist the same college-branch pair twice
    __table_args__ = (
        UniqueConstraint("user_id", "college_id", "branch_id", name="uq_user_college_branch"),
    )

    def __repr__(self) -> str:
        return (
            f"<Shortlist(id={self.id}, user_id={self.user_id}, "
            f"college_id={self.college_id}, branch_id={self.branch_id})>"
        )
