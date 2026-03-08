"""
API v1 router aggregation.
Includes all endpoint routers under the /api/v1 prefix.
"""

from fastapi import APIRouter

from app.api.v1.endpoints import (
    auth,
    colleges,
    branches,
    cutoffs,
    shortlists,
    recommendations,
    admin,
)

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(colleges.router, prefix="/colleges", tags=["Colleges"])
api_router.include_router(branches.router, prefix="/branches", tags=["Branches"])
api_router.include_router(cutoffs.router, prefix="/cutoffs", tags=["Cutoffs"])
api_router.include_router(shortlists.router, prefix="/shortlists", tags=["Shortlists"])
api_router.include_router(shortlists.compare_router, prefix="/compare", tags=["Comparison"])
api_router.include_router(recommendations.router, prefix="/recommendations", tags=["Recommendations"])
api_router.include_router(admin.router, prefix="/admin", tags=["Admin"])
