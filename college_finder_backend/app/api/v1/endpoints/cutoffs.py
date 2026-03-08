"""
Cutoff endpoints.
Query cutoffs by college, branch, year, community, and score range.
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.db.session import get_db
from app.schemas.cutoff import CutoffDetailResponse, CutoffListResponse
from app.services.admin import query_cutoffs

router = APIRouter()


@router.get(
    "",
    response_model=CutoffListResponse,
    summary="Query cutoffs",
    description="Query cutoff scores with flexible filtering by college, branch, year, community, and score range.",
)
def list_cutoffs(
    college_id: Optional[int] = Query(None, description="Filter by college ID"),
    branch_id: Optional[int] = Query(None, description="Filter by branch ID"),
    year: Optional[int] = Query(None, description="Filter by admission year"),
    community: Optional[str] = Query(None, description="Filter by community (OC, BC, MBC, SC, ST)"),
    min_score: Optional[float] = Query(None, description="Minimum cutoff score"),
    max_score: Optional[float] = Query(None, description="Maximum cutoff score"),
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(50, ge=1, le=200, description="Items per page"),
    db: Session = Depends(get_db),
):
    """Query cutoffs with filters and pagination."""
    total, results = query_cutoffs(
        db,
        college_id=college_id,
        branch_id=branch_id,
        year=year,
        community=community,
        min_score=min_score,
        max_score=max_score,
        page=page,
        per_page=per_page,
    )
    cutoffs = [
        CutoffDetailResponse(
            id=cutoff.id,
            college_id=college.id,
            college_name=college.name,
            college_code=college.code,
            website=college.website,
            branch_id=branch.id,
            branch_name=branch.name,
            branch_code=branch.code,
            year=cutoff.year,
            community=cutoff.community,
            round=cutoff.round,
            cutoff_score=cutoff.cutoff_score,
        )
        for cutoff, college, branch in results
    ]
    return CutoffListResponse(
        total=total,
        page=page,
        per_page=per_page,
        cutoffs=cutoffs,
    )
