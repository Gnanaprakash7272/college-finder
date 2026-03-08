"""
Shortlist and Comparison endpoints.
Manages user shortlists and enables side-by-side comparison of college-branch pairs.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.session import get_db
from app.models.user import User
from app.models.college import College
from app.models.branch import Branch
from app.models.cutoff import Cutoff
from app.models.shortlist import Shortlist
from app.schemas.shortlist import (
    ShortlistCreate,
    ShortlistRemove,
    ShortlistResponse,
    ShortlistListResponse,
    CompareRequest,
    CompareItemResponse,
    CompareResponse,
)
from app.services.auth import get_current_user

router = APIRouter()
compare_router = APIRouter()


@router.get(
    "",
    response_model=ShortlistListResponse,
    summary="Get user's shortlist",
    description="Get all shortlisted college-branch pairs for the current user.",
)
def get_shortlist(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get current user's shortlist."""
    shortlists = (
        db.query(Shortlist, College, Branch)
        .join(College, Shortlist.college_id == College.id)
        .join(Branch, Shortlist.branch_id == Branch.id)
        .filter(Shortlist.user_id == current_user.id)
        .order_by(Shortlist.created_at.desc())
        .all()
    )

    items = [
        ShortlistResponse(
            id=s.id,
            user_id=s.user_id,
            college_id=s.college_id,
            branch_id=s.branch_id,
            college_name=college.name,
            branch_name=branch.name,
            created_at=s.created_at,
        )
        for s, college, branch in shortlists
    ]

    return ShortlistListResponse(total=len(items), shortlists=items)


@router.post(
    "",
    response_model=ShortlistResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Add to shortlist",
    description="Add a college-branch pair to the current user's shortlist.",
)
def add_to_shortlist(
    data: ShortlistCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Add a college-branch pair to user's shortlist."""
    # Validate college exists
    college = db.query(College).filter(College.id == data.college_id).first()
    if not college:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"College with id {data.college_id} not found.",
        )

    # Validate branch exists
    branch = db.query(Branch).filter(Branch.id == data.branch_id).first()
    if not branch:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Branch with id {data.branch_id} not found.",
        )

    # Check for duplicate
    existing = (
        db.query(Shortlist)
        .filter(
            Shortlist.user_id == current_user.id,
            Shortlist.college_id == data.college_id,
            Shortlist.branch_id == data.branch_id,
        )
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This college-branch pair is already in your shortlist.",
        )

    shortlist = Shortlist(
        user_id=current_user.id,
        college_id=data.college_id,
        branch_id=data.branch_id,
    )
    db.add(shortlist)
    db.commit()
    db.refresh(shortlist)

    return ShortlistResponse(
        id=shortlist.id,
        user_id=shortlist.user_id,
        college_id=shortlist.college_id,
        branch_id=shortlist.branch_id,
        college_name=college.name,
        branch_name=branch.name,
        created_at=shortlist.created_at,
    )


@router.delete(
    "",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Remove from shortlist",
    description="Remove a college-branch pair from the current user's shortlist.",
)
def remove_from_shortlist(
    data: ShortlistRemove,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Remove a college-branch pair from user's shortlist."""
    shortlist = (
        db.query(Shortlist)
        .filter(
            Shortlist.user_id == current_user.id,
            Shortlist.college_id == data.college_id,
            Shortlist.branch_id == data.branch_id,
        )
        .first()
    )
    if not shortlist:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="This college-branch pair is not in your shortlist.",
        )
    db.delete(shortlist)
    db.commit()


@compare_router.post(
    "",
    response_model=CompareResponse,
    summary="Compare college-branch pairs",
    description="Compare selected college-branch pairs side by side with their latest cutoff data.",
)
def compare_colleges(
    data: CompareRequest,
    db: Session = Depends(get_db),
):
    """Compare multiple college-branch pairs with latest cutoff data."""
    items = []

    for pair in data.pairs:
        college = db.query(College).filter(College.id == pair.college_id).first()
        branch = db.query(Branch).filter(Branch.id == pair.branch_id).first()

        if not college or not branch:
            continue

        # Get latest year's cutoffs for this college-branch pair
        latest_year = (
            db.query(func.max(Cutoff.year))
            .filter(
                Cutoff.college_id == pair.college_id,
                Cutoff.branch_id == pair.branch_id,
            )
            .scalar()
        )

        cutoffs_dict = {}
        if latest_year:
            cutoff_records = (
                db.query(Cutoff)
                .filter(
                    Cutoff.college_id == pair.college_id,
                    Cutoff.branch_id == pair.branch_id,
                    Cutoff.year == latest_year,
                )
                .all()
            )
            cutoffs_dict = {c.community: c.cutoff_score for c in cutoff_records}

        items.append(
            CompareItemResponse(
                college_id=college.id,
                college_name=college.name,
                college_code=college.code,
                branch_id=branch.id,
                branch_name=branch.name,
                branch_code=branch.code,
                latest_cutoffs=cutoffs_dict,
            )
        )

    return CompareResponse(items=items)
