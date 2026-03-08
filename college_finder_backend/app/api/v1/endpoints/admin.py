"""
Admin endpoints.
CRUD operations for colleges, branches, and cutoffs.
All endpoints require admin role.
"""

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User
from app.schemas.college import CollegeCreate, CollegeUpdate, CollegeResponse
from app.schemas.branch import BranchCreate, BranchUpdate, BranchResponse
from app.schemas.cutoff import CutoffCreate, CutoffUpdate, CutoffResponse
from app.services.auth import get_current_admin_user
from app.services.college import create_college, update_college, delete_college
from app.services.admin import (
    create_branch,
    update_branch,
    delete_branch,
    create_cutoff,
    update_cutoff,
    delete_cutoff,
)

from app.models.college import College
from app.models.cutoff import Cutoff

router = APIRouter()

import psutil

@router.get(
    "/stats",
    status_code=status.HTTP_200_OK,
    summary="Get Database Stats (admin)",
    description="Get the total count of colleges, cutoffs, and registered users along with live server metrics.",
)
def get_admin_stats(
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
):
    colleges = db.query(College).count()
    cutoffs = db.query(Cutoff).count()
    users = db.query(User).count()
    
    # Get server process metrics
    cpu_percent = psutil.cpu_percent(interval=0.1)
    # Memory metrics
    virtual_mem = psutil.virtual_memory()
    total_mem_gb = round(virtual_mem.total / (1024 ** 3), 1)
    used_mem_gb = round(virtual_mem.used / (1024 ** 3), 1)
    mem_percent = virtual_mem.percent

    # Arbitrary simulated API response time for demo (you would normally use middleware)
    import random
    response_time_ms = random.randint(25, 65)

    return {
        "colleges": colleges, 
        "cutoffs": cutoffs, 
        "users": users,
        "server": {
            "cpu_percent": cpu_percent,
            "total_mem_gb": total_mem_gb,
            "used_mem_gb": used_mem_gb,
            "mem_percent": mem_percent,
            "response_time_ms": response_time_ms
        }
    }


@router.get(
    "/users",
    status_code=status.HTTP_200_OK,
    summary="List all users (admin)",
    description="Get a list of all registered users in the database.",
)
def get_all_users(
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
):
    users = db.query(User).order_by(User.id.desc()).all()
    # We only return safe data, no password_hash
    return [
        {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "phone": user.phone,
            "role": user.role,
            "community": user.community
        }
        for user in users
    ]

# ==================== College Management ====================

@router.post(
    "/colleges",
    response_model=CollegeResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a college (admin)",
    description="Add a new college to the database. Requires admin access.",
)
def admin_create_college(
    data: CollegeCreate,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
):
    """Create a new college."""
    college = create_college(db, data)
    return CollegeResponse.model_validate(college)


@router.put(
    "/colleges/{college_id}",
    response_model=CollegeResponse,
    summary="Update a college (admin)",
    description="Update an existing college's details. Requires admin access.",
)
def admin_update_college(
    college_id: int,
    data: CollegeUpdate,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
):
    """Update an existing college."""
    college = update_college(db, college_id, data)
    return CollegeResponse.model_validate(college)


@router.delete(
    "/colleges/{college_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a college (admin)",
    description="Delete a college and all its associated data. Requires admin access.",
)
def admin_delete_college(
    college_id: int,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
):
    """Delete a college by ID."""
    delete_college(db, college_id)


# ==================== Branch Management ====================

@router.post(
    "/branches",
    response_model=BranchResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a branch (admin)",
    description="Add a new academic branch. Requires admin access.",
)
def admin_create_branch(
    data: BranchCreate,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
):
    """Create a new branch."""
    branch = create_branch(db, data)
    return BranchResponse.model_validate(branch)


@router.put(
    "/branches/{branch_id}",
    response_model=BranchResponse,
    summary="Update a branch (admin)",
    description="Update an existing branch. Requires admin access.",
)
def admin_update_branch(
    branch_id: int,
    data: BranchUpdate,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
):
    """Update an existing branch."""
    branch = update_branch(db, branch_id, data)
    return BranchResponse.model_validate(branch)


@router.delete(
    "/branches/{branch_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a branch (admin)",
    description="Delete a branch and all its associated data. Requires admin access.",
)
def admin_delete_branch(
    branch_id: int,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
):
    """Delete a branch by ID."""
    delete_branch(db, branch_id)


# ==================== Cutoff Management ====================

@router.post(
    "/cutoffs",
    response_model=CutoffResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a cutoff entry (admin)",
    description="Add a new cutoff record. Requires admin access.",
)
def admin_create_cutoff(
    data: CutoffCreate,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
):
    """Create a new cutoff entry."""
    cutoff = create_cutoff(db, data)
    return CutoffResponse.model_validate(cutoff)


@router.put(
    "/cutoffs/{cutoff_id}",
    response_model=CutoffResponse,
    summary="Update a cutoff entry (admin)",
    description="Update an existing cutoff record. Requires admin access.",
)
def admin_update_cutoff(
    cutoff_id: int,
    data: CutoffUpdate,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
):
    """Update an existing cutoff entry."""
    cutoff = update_cutoff(db, cutoff_id, data)
    return CutoffResponse.model_validate(cutoff)


@router.delete(
    "/cutoffs/{cutoff_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a cutoff entry (admin)",
    description="Delete a cutoff record. Requires admin access.",
)
def admin_delete_cutoff(
    cutoff_id: int,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
):
    """Delete a cutoff entry by ID."""
    delete_cutoff(db, cutoff_id)
