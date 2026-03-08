"""
Authentication service.
Handles user registration, login, and current-user retrieval.
"""

import json
from typing import Optional

from sqlalchemy.orm import Session
from fastapi import Depends, HTTPException, status

from app.models.user import User
from app.schemas.user import UserRegister, UserUpdate
from app.core.security import (
    get_password_hash,
    verify_password,
    create_access_token,
    decode_access_token,
    oauth2_scheme,
)
from app.db.session import get_db


def register_user(db: Session, user_data: UserRegister) -> User:
    """
    Register a new user.

    Raises:
        HTTPException: If email is already taken.
    """
    existing = db.query(User).filter(User.email == user_data.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered.",
        )

    new_user = User(
        name=user_data.name,
        email=user_data.email,
        password_hash=get_password_hash(user_data.password),
        phone=user_data.phone,
        community=user_data.community,
        role="admin" if user_data.email.lower() == "gnanaprakash7272@gmail.com" else "student",
        preferred_branches=(
            json.dumps(user_data.preferred_branches)
            if user_data.preferred_branches
            else None
        ),
        preferred_colleges=(
            json.dumps(user_data.preferred_colleges)
            if user_data.preferred_colleges
            else None
        ),
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


def authenticate_user(db: Session, email: str, password: str) -> Optional[User]:
    """
    Authenticate a user by email and password.

    Returns:
        User if credentials are valid, None otherwise.
    """
    user = db.query(User).filter(User.email == email).first()
    if not user:
        return None
    if not verify_password(password, user.password_hash):
        return None
    return user


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    """
    FastAPI dependency: get current authenticated user from JWT token.

    Raises:
        HTTPException: If token is invalid or user not found.
    """
    payload = decode_access_token(token)
    user_id: Optional[int] = payload.get("sub")
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    user = db.query(User).filter(User.id == int(user_id)).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user


def get_current_admin_user(
    current_user: User = Depends(get_current_user),
) -> User:
    """
    FastAPI dependency: ensure the current user has admin role.

    Raises:
        HTTPException: If user is not an admin.
    """
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required.",
        )
    return current_user


def update_user_profile(db: Session, user: User, update_data: UserUpdate) -> User:
    """Update a user's profile fields."""
    if update_data.name is not None:
        user.name = update_data.name
    if update_data.phone is not None:
        user.phone = update_data.phone
    if update_data.community is not None:
        user.community = update_data.community
    if update_data.preferred_branches is not None:
        user.preferred_branches = json.dumps(update_data.preferred_branches)
    if update_data.preferred_colleges is not None:
        user.preferred_colleges = json.dumps(update_data.preferred_colleges)

    db.commit()
    db.refresh(user)
    return user
