"""
Pydantic schemas for Branch-related requests and responses.
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# ---------- Request Schemas ----------

class BranchCreate(BaseModel):
    """Schema for creating a new branch (admin)."""
    name: str = Field(..., min_length=1, max_length=500)
    code: Optional[str] = Field(None, max_length=50)
    degree: Optional[str] = Field("B.E.", max_length=100)


class BranchUpdate(BaseModel):
    """Schema for updating branch details (admin)."""
    name: Optional[str] = Field(None, min_length=1, max_length=500)
    code: Optional[str] = Field(None, max_length=50)
    degree: Optional[str] = Field(None, max_length=100)


# ---------- Response Schemas ----------

class BranchResponse(BaseModel):
    """Schema for branch data in API responses."""
    id: int
    name: str
    code: Optional[str] = None
    degree: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class BranchListResponse(BaseModel):
    """List of branches response."""
    total: int
    branches: List[BranchResponse]
