"""
Pydantic schemas for Shortlist-related requests and responses.
"""

from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


# ---------- Request Schemas ----------

class ShortlistCreate(BaseModel):
    """Schema for adding a college-branch pair to shortlist."""
    college_id: int
    branch_id: int


class ShortlistRemove(BaseModel):
    """Schema for removing a college-branch pair from shortlist."""
    college_id: int
    branch_id: int


# ---------- Response Schemas ----------

class ShortlistResponse(BaseModel):
    """Schema for shortlist item in API responses."""
    id: int
    user_id: int
    college_id: int
    branch_id: int
    college_name: Optional[str] = None
    branch_name: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class ShortlistListResponse(BaseModel):
    """List of shortlisted items."""
    total: int
    shortlists: List[ShortlistResponse]


class CompareRequest(BaseModel):
    """Schema for comparing college-branch pairs."""
    pairs: List[ShortlistCreate]


class CompareItemResponse(BaseModel):
    """Single comparison item with cutoff info."""
    college_id: int
    college_name: str
    college_code: Optional[str] = None
    branch_id: int
    branch_name: str
    branch_code: Optional[str] = None
    latest_cutoffs: dict  # community -> cutoff_score mapping


class CompareResponse(BaseModel):
    """Comparison result for multiple college-branch pairs."""
    items: List[CompareItemResponse]
