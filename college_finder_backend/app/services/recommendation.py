"""
Recommendation service.
Provides rule-based college/branch recommendations based on user preferences and cutoff eligibility.
Extensible for future ML-based approaches.
"""

import json
from typing import List, Optional

from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.user import User
from app.models.college import College
from app.models.branch import Branch
from app.models.cutoff import Cutoff
from app.schemas.recommendation import RecommendationItem


def get_recommendations(
    db: Session,
    user: User,
    cutoff_score: Optional[float] = None,
    year: Optional[int] = None,
    limit: int = 20,
) -> List[RecommendationItem]:
    """
    Generate recommendations for a user based on their preferences and cutoff eligibility.

    Strategy:
    1. If user has preferred branches → recommend colleges offering those branches.
    2. If user has a community and cutoff_score → recommend colleges where they are eligible.
    3. If user has preferred colleges → recommend branches in those colleges.
    4. Fallback: popular colleges by lowest cutoff.

    Args:
        db: Database session.
        user: Current authenticated user.
        cutoff_score: User's cutoff score for eligibility filtering.
        year: Target admission year for cutoff data.
        limit: Maximum recommendations to return.

    Returns:
        List of RecommendationItem objects.
    """
    recommendations: List[RecommendationItem] = []

    # Determine latest year if not specified
    if not year:
        latest = db.query(func.max(Cutoff.year)).scalar()
        year = latest if latest else 2024

    community = user.community or "OC"

    # Parse user preferences
    preferred_branch_ids = _parse_json_list(user.preferred_branches)
    preferred_college_ids = _parse_json_list(user.preferred_colleges)

    # Strategy 1: Preferred branches — find colleges offering them
    if preferred_branch_ids:
        query = (
            db.query(Cutoff, College, Branch)
            .join(College, Cutoff.college_id == College.id)
            .join(Branch, Cutoff.branch_id == Branch.id)
            .filter(
                Cutoff.branch_id.in_(preferred_branch_ids),
                Cutoff.year == year,
                Cutoff.community == community,
            )
        )
        if cutoff_score is not None:
            query = query.filter(Cutoff.cutoff_score <= cutoff_score)

        query = query.order_by(Cutoff.cutoff_score.desc()).limit(limit)

        for cutoff, college, branch in query.all():
            recommendations.append(
                RecommendationItem(
                    college_id=college.id,
                    college_name=college.name,
                    college_code=college.code,
                    branch_id=branch.id,
                    branch_name=branch.name,
                    branch_code=branch.code,
                    cutoff_score=cutoff.cutoff_score,
                    community=cutoff.community,
                    year=cutoff.year,
                    match_reason="Matches your preferred branch",
                )
            )

    # Strategy 2: Preferred colleges — find branches in those colleges
    if preferred_college_ids and len(recommendations) < limit:
        remaining = limit - len(recommendations)
        existing_pairs = {(r.college_id, r.branch_id) for r in recommendations}

        query = (
            db.query(Cutoff, College, Branch)
            .join(College, Cutoff.college_id == College.id)
            .join(Branch, Cutoff.branch_id == Branch.id)
            .filter(
                Cutoff.college_id.in_(preferred_college_ids),
                Cutoff.year == year,
                Cutoff.community == community,
            )
        )
        if cutoff_score is not None:
            query = query.filter(Cutoff.cutoff_score <= cutoff_score)

        query = query.order_by(Cutoff.cutoff_score.desc()).limit(remaining + 10)

        for cutoff, college, branch in query.all():
            if (college.id, branch.id) not in existing_pairs:
                recommendations.append(
                    RecommendationItem(
                        college_id=college.id,
                        college_name=college.name,
                        college_code=college.code,
                        branch_id=branch.id,
                        branch_name=branch.name,
                        branch_code=branch.code,
                        cutoff_score=cutoff.cutoff_score,
                        community=cutoff.community,
                        year=cutoff.year,
                        match_reason="Matches your preferred college",
                    )
                )
                if len(recommendations) >= limit:
                    break

    # Strategy 3: Cutoff eligibility fallback
    if cutoff_score is not None and len(recommendations) < limit:
        remaining = limit - len(recommendations)
        existing_pairs = {(r.college_id, r.branch_id) for r in recommendations}

        query = (
            db.query(Cutoff, College, Branch)
            .join(College, Cutoff.college_id == College.id)
            .join(Branch, Cutoff.branch_id == Branch.id)
            .filter(
                Cutoff.year == year,
                Cutoff.community == community,
                Cutoff.cutoff_score <= cutoff_score,
            )
            .order_by(Cutoff.cutoff_score.desc())
            .limit(remaining + 20)
        )

        for cutoff, college, branch in query.all():
            if (college.id, branch.id) not in existing_pairs:
                recommendations.append(
                    RecommendationItem(
                        college_id=college.id,
                        college_name=college.name,
                        college_code=college.code,
                        branch_id=branch.id,
                        branch_name=branch.name,
                        branch_code=branch.code,
                        cutoff_score=cutoff.cutoff_score,
                        community=cutoff.community,
                        year=cutoff.year,
                        match_reason="Within your cutoff eligibility range",
                    )
                )
                if len(recommendations) >= limit:
                    break

    return recommendations[:limit]


def _parse_json_list(json_str: Optional[str]) -> List[int]:
    """Safely parse a JSON string of integers."""
    if not json_str:
        return []
    try:
        result = json.loads(json_str)
        if isinstance(result, list):
            return [int(x) for x in result]
    except (json.JSONDecodeError, TypeError, ValueError):
        pass
    return []
