"""
Branch endpoints.
Handles listing all branches.
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.branch import BranchResponse, BranchListResponse
from app.services.admin import get_all_branches

router = APIRouter()


@router.get(
    "",
    response_model=BranchListResponse,
    summary="List all branches",
    description="Get a list of all academic branches/programs.",
)
def list_branches(
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(50, ge=1, le=200, description="Items per page"),
    db: Session = Depends(get_db),
):
    """List all branches with pagination."""
    total, branches = get_all_branches(db, page=page, per_page=per_page)
    return BranchListResponse(
        total=total,
        branches=[BranchResponse.model_validate(b) for b in branches],
    )
