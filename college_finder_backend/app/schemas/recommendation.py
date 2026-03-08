"""
Pydantic schemas for Recommendation-related responses.
"""

from pydantic import BaseModel
from typing import Optional, List


class RecommendationItem(BaseModel):
    """A single recommendation item."""
    college_id: int
    college_name: str
    college_code: Optional[str] = None
    branch_id: int
    branch_name: str
    branch_code: Optional[str] = None
    cutoff_score: Optional[float] = None
    community: Optional[str] = None
    year: Optional[int] = None
    match_reason: str  # e.g., "Matches your preferred branch", "Within cutoff range"


class RecommendationResponse(BaseModel):
    """List of recommended college-branch pairs."""
    total: int
    recommendations: List[RecommendationItem]
