"""
College service.
Handles college CRUD, search/filter, and branch listing for a college.
"""

from typing import Optional, Tuple, List

from sqlalchemy.orm import Session
from sqlalchemy import or_
from fastapi import HTTPException, status

from app.models.college import College
from app.models.branch import Branch
from app.models.cutoff import Cutoff
from app.schemas.college import CollegeCreate, CollegeUpdate
from app.services.scraper import fetch_and_update_college_google


def search_colleges(
    db: Session,
    name: str = None,
    city: str = None,
    district: str = None,
    college_type: str = None,
    page: int = 1,
    per_page: int = 20,
) -> Tuple[int, List[College]]:
    """
    Search and filter colleges with pagination.

    Returns:
        Tuple of (total_count, list_of_colleges).
    """
    query = db.query(College)

    if name:
        query = query.filter(College.name.ilike(f"%{name}%"))
    if city:
        query = query.filter(College.city.ilike(f"%{city}%"))
    if district:
        query = query.filter(College.district.ilike(f"%{district}%"))
    if college_type:
        query = query.filter(College.type.ilike(f"%{college_type}%"))

    total = query.count()
    colleges = (
        query.offset((page - 1) * per_page)
        .limit(per_page)
        .all()
    )
    return total, colleges


def get_college_by_id(db: Session, college_id: int):
    """
    Get a single college by ID.

    Raises:
        HTTPException: If college not found.
    """
    college = db.query(College).filter(College.id == college_id).first()
    if not college:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"College with id {college_id} not found",
        )
    
    # Just-in-Time Scraping if contact/website details are missing
    if not college.website or college.website == 'N/A' or college.website == '':
        college = fetch_and_update_college_google(db, college)
        
    return college


def get_branches_for_college(db: Session, college_id: int) -> List[Branch]:
    """
    Get all branches offered by a specific college (based on cutoff records).
    """
    # Ensure college exists
    get_college_by_id(db, college_id)

    branch_ids = (
        db.query(Cutoff.branch_id)
        .filter(Cutoff.college_id == college_id)
        .distinct()
        .all()
    )
    branch_id_list = [bid[0] for bid in branch_ids]

    if not branch_id_list:
        return []

    return db.query(Branch).filter(Branch.id.in_(branch_id_list)).order_by(Branch.name).all()


def create_college(db: Session, data: CollegeCreate) -> College:
    """Create a new college entry."""
    college = College(**data.model_dump())
    db.add(college)
    db.commit()
    db.refresh(college)
    return college


def update_college(db: Session, college_id: int, data: CollegeUpdate) -> College:
    """Update an existing college."""
    college = get_college_by_id(db, college_id)
    update_dict = data.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        setattr(college, key, value)
    db.commit()
    db.refresh(college)
    return college


def delete_college(db: Session, college_id: int) -> None:
    """Delete a college by ID."""
    college = get_college_by_id(db, college_id)
    db.delete(college)
    db.commit()
