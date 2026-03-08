"""
Admin service.
Handles CRUD operations for colleges, branches, and cutoffs (admin-only).
"""

from typing import List, Optional, Tuple

from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.college import College
from app.models.branch import Branch
from app.models.cutoff import Cutoff
from app.schemas.branch import BranchCreate, BranchUpdate
from app.schemas.cutoff import CutoffCreate, CutoffUpdate


# ---------- Branch CRUD ----------

def get_all_branches(
    db: Session, page: int = 1, per_page: int = 50
) -> Tuple[int, List[Branch]]:
    """Get all branches with pagination."""
    total = db.query(Branch).count()
    branches = (
        db.query(Branch)
        .order_by(Branch.name)
        .offset((page - 1) * per_page)
        .limit(per_page)
        .all()
    )
    return total, branches


def get_branch_by_id(db: Session, branch_id: int) -> Branch:
    """Get a branch by ID, or raise 404."""
    branch = db.query(Branch).filter(Branch.id == branch_id).first()
    if not branch:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Branch with id {branch_id} not found.",
        )
    return branch


def create_branch(db: Session, data: BranchCreate) -> Branch:
    """Create a new branch."""
    branch = Branch(**data.model_dump())
    db.add(branch)
    db.commit()
    db.refresh(branch)
    return branch


def update_branch(db: Session, branch_id: int, data: BranchUpdate) -> Branch:
    """Update an existing branch."""
    branch = get_branch_by_id(db, branch_id)
    update_dict = data.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        setattr(branch, key, value)
    db.commit()
    db.refresh(branch)
    return branch


def delete_branch(db: Session, branch_id: int) -> None:
    """Delete a branch by ID."""
    branch = get_branch_by_id(db, branch_id)
    db.delete(branch)
    db.commit()


# ---------- Cutoff CRUD ----------

def query_cutoffs(
    db: Session,
    college_id: Optional[int] = None,
    branch_id: Optional[int] = None,
    year: Optional[int] = None,
    community: Optional[str] = None,
    min_score: Optional[float] = None,
    max_score: Optional[float] = None,
    page: int = 1,
    per_page: int = 50,
) -> Tuple[int, list]:
    """
    Query cutoffs with filters and pagination.
    Returns (total, list of (Cutoff, College, Branch) tuples).
    """
    query = (
        db.query(Cutoff, College, Branch)
        .join(College, Cutoff.college_id == College.id)
        .join(Branch, Cutoff.branch_id == Branch.id)
    )

    if college_id:
        query = query.filter(Cutoff.college_id == college_id)
    if branch_id:
        query = query.filter(Cutoff.branch_id == branch_id)
    if year:
        query = query.filter(Cutoff.year == year)
    if community:
        query = query.filter(Cutoff.community.ilike(community))
    if min_score is not None:
        query = query.filter(Cutoff.cutoff_score >= min_score)
    if max_score is not None:
        query = query.filter(Cutoff.cutoff_score <= max_score)

    total = query.count()
    results = (
        query.order_by(Cutoff.cutoff_score.desc())
        .offset((page - 1) * per_page)
        .limit(per_page)
        .all()
    )
    return total, results


def get_cutoff_by_id(db: Session, cutoff_id: int) -> Cutoff:
    """Get a cutoff entry by ID, or raise 404."""
    cutoff = db.query(Cutoff).filter(Cutoff.id == cutoff_id).first()
    if not cutoff:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Cutoff with id {cutoff_id} not found.",
        )
    return cutoff


def create_cutoff(db: Session, data: CutoffCreate) -> Cutoff:
    """Create a new cutoff entry."""
    # Validate foreign keys
    college = db.query(College).filter(College.id == data.college_id).first()
    if not college:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"College with id {data.college_id} not found.",
        )
    branch = db.query(Branch).filter(Branch.id == data.branch_id).first()
    if not branch:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Branch with id {data.branch_id} not found.",
        )

    cutoff = Cutoff(**data.model_dump())
    db.add(cutoff)
    db.commit()
    db.refresh(cutoff)
    return cutoff


def update_cutoff(db: Session, cutoff_id: int, data: CutoffUpdate) -> Cutoff:
    """Update an existing cutoff entry."""
    cutoff = get_cutoff_by_id(db, cutoff_id)
    update_dict = data.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        setattr(cutoff, key, value)
    db.commit()
    db.refresh(cutoff)
    return cutoff


def delete_cutoff(db: Session, cutoff_id: int) -> None:
    """Delete a cutoff entry by ID."""
    cutoff = get_cutoff_by_id(db, cutoff_id)
    db.delete(cutoff)
    db.commit()
