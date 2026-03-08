"""
Pydantic schemas for User-related requests and responses.
"""

from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional, List, Any
from datetime import datetime
import json

# ---------- Request Schemas ----------

class UserRegister(BaseModel):
    """Schema for user registration request."""
    name: str = Field(..., min_length=1, max_length=255, examples=["John Doe"])
    email: EmailStr = Field(..., examples=["john@example.com"])
    password: str = Field(..., min_length=6, max_length=128, examples=["securepass123"])
    phone: Optional[str] = Field(None, max_length=20, examples=["+919876543210"])
    community: Optional[str] = Field(None, max_length=50, examples=["OC"])
    preferred_branches: Optional[List[str]] = Field(None, examples=[["CS", "IT"]])
    preferred_colleges: Optional[List[str]] = Field(None, examples=[["1", "2"]])


class UserLogin(BaseModel):
    """Schema for user login request."""
    email: EmailStr = Field(..., examples=["john@example.com"])
    password: str = Field(..., examples=["securepass123"])


class UserUpdate(BaseModel):
    """Schema for updating user profile."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    phone: Optional[str] = Field(None, max_length=20)
    community: Optional[str] = Field(None, max_length=50)
    preferred_branches: Optional[List[str]] = None
    preferred_colleges: Optional[List[str]] = None


# ---------- Response Schemas ----------

class UserResponse(BaseModel):
    """Schema for user data in API responses."""
    id: int
    name: str
    email: str
    phone: Optional[str] = None
    role: str
    community: Optional[str] = None
    preferred_branches: Optional[List[str]] = None
    preferred_colleges: Optional[List[str]] = None
    created_at: datetime
    updated_at: datetime

    @field_validator('preferred_branches', 'preferred_colleges', mode='before')
    @classmethod
    def parse_json_lists(cls, v: Any) -> Optional[List[str]]:
        if isinstance(v, str):
            try:
                return json.loads(v)
            except Exception:
                return []
        return v

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    """Schema for JWT token response."""
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
