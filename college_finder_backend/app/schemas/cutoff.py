"""
Pydantic schemas for Cutoff-related requests and responses.
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# ---------- Request Schemas ----------

class CutoffCreate(BaseModel):
    """Schema for creating a new cutoff entry (admin)."""
    college_id: int
    branch_id: int
    year: int = Field(..., ge=2000, le=2100)
    community: str = Field(..., max_length=50)
    round: Optional[int] = Field(1, ge=1)
    cutoff_score: float = Field(..., ge=0)


class CutoffUpdate(BaseModel):
    """Schema for updating a cutoff entry (admin)."""
    college_id: Optional[int] = None
    branch_id: Optional[int] = None
    year: Optional[int] = Field(None, ge=2000, le=2100)
    community: Optional[str] = Field(None, max_length=50)
    round: Optional[int] = Field(None, ge=1)
    cutoff_score: Optional[float] = Field(None, ge=0)


class CutoffQuery(BaseModel):
    """Schema for querying cutoffs with filters."""
    college_id: Optional[int] = None
    branch_id: Optional[int] = None
    year: Optional[int] = None
    community: Optional[str] = None
    min_score: Optional[float] = None
    max_score: Optional[float] = None
    page: int = Field(1, ge=1)
    per_page: int = Field(50, ge=1, le=200)


# ---------- Response Schemas ----------

class CutoffResponse(BaseModel):
    """Schema for cutoff data in API responses."""
    id: int
    college_id: int
    branch_id: int
    year: int
    community: str
    round: Optional[int] = None
    cutoff_score: float
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class CutoffDetailResponse(BaseModel):
    """Extended cutoff response with college and branch names."""
    id: int
    college_id: int
    college_name: str
    college_code: Optional[str] = None
    website: Optional[str] = None
    branch_id: int
    branch_name: str
    branch_code: Optional[str] = None
    year: int
    community: str
    round: Optional[int] = None
    cutoff_score: float


class CutoffListResponse(BaseModel):
    """Paginated list of cutoffs."""
    total: int
    page: int
    per_page: int
    cutoffs: List[CutoffDetailResponse]
