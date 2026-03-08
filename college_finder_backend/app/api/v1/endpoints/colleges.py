"""
College endpoints.
Handles college listing, search, filtering, and detail views.
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.db.session import get_db
from app.schemas.college import CollegeResponse, CollegeListResponse
from app.schemas.branch import BranchResponse
from app.services.college import (
    search_colleges,
    get_college_by_id,
    get_branches_for_college,
)

router = APIRouter()


@router.get(
    "",
    response_model=CollegeListResponse,
    summary="List / Search colleges",
    description="List all colleges with optional search and filtering. Supports pagination.",
)
def list_colleges(
    name: Optional[str] = Query(None, description="Search by college name"),
    city: Optional[str] = Query(None, description="Filter by city"),
    district: Optional[str] = Query(None, description="Filter by district"),
    type: Optional[str] = Query(None, description="Filter by college type"),
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(20, ge=1, le=100, description="Items per page"),
    db: Session = Depends(get_db),
):
    """Search and filter colleges with pagination."""
    total, colleges = search_colleges(
        db, name=name, city=city, district=district, college_type=type,
        page=page, per_page=per_page,
    )
    return CollegeListResponse(
        total=total,
        page=page,
        per_page=per_page,
        colleges=[CollegeResponse.model_validate(c) for c in colleges],
    )


@router.get(
    "/{college_id}",
    response_model=CollegeResponse,
    summary="Get college details",
    description="Get detailed information about a specific college.",
)
def get_college(college_id: int, db: Session = Depends(get_db)):
    """Get a single college by ID."""
    college = get_college_by_id(db, college_id)
    return CollegeResponse.model_validate(college)


@router.get(
    "/{college_id}/branches",
    response_model=list[BranchResponse],
    summary="Get branches in a college",
    description="Get all branches offered by a specific college (derived from cutoff data).",
)
def get_college_branches(college_id: int, db: Session = Depends(get_db)):
    """Get all branches in a specific college."""
    branches = get_branches_for_college(db, college_id)
    return [BranchResponse.model_validate(b) for b in branches]
