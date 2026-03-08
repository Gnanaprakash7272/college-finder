"""
Recommendation endpoints.
Returns personalized college/branch recommendations for the current user.
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.db.session import get_db
from app.models.user import User
from app.schemas.recommendation import RecommendationResponse
from app.services.auth import get_current_user
from app.services.recommendation import get_recommendations

router = APIRouter()


@router.get(
    "",
    response_model=RecommendationResponse,
    summary="Get recommendations",
    description="Get personalized college/branch recommendations based on user preferences and cutoff eligibility.",
)
def recommendations(
    cutoff_score: Optional[float] = Query(
        None, description="User's cutoff score for eligibility filtering"
    ),
    year: Optional[int] = Query(
        None, description="Target admission year (defaults to latest available)"
    ),
    limit: int = Query(20, ge=1, le=50, description="Maximum number of recommendations"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get personalized recommendations for the current user."""
    items = get_recommendations(
        db, user=current_user, cutoff_score=cutoff_score, year=year, limit=limit,
    )
    return RecommendationResponse(total=len(items), recommendations=items)

import re
from pydantic import BaseModel
from app.models.college import College
from app.models.branch import Branch
from app.models.cutoff import Cutoff

class ChatMessage(BaseModel):
    message: str

class ChatResponse(BaseModel):
    reply: str

import os
from langchain_community.utilities.sql_database import SQLDatabase
from langchain_community.agent_toolkits import create_sql_agent

from app.core.config import settings

def get_llm():
    if settings.GEMINI_API_KEY:
        from langchain_google_genai import ChatGoogleGenerativeAI
        return ChatGoogleGenerativeAI(model="gemini-2.5-flash", google_api_key=settings.GEMINI_API_KEY, temperature=0)
    elif settings.OPENAI_API_KEY:
        from langchain_openai import ChatOpenAI
        return ChatOpenAI(model="gpt-4o-mini", api_key=settings.OPENAI_API_KEY, temperature=0)
    elif settings.ANTHROPIC_API_KEY:
        from langchain_anthropic import ChatAnthropic
        return ChatAnthropic(model="claude-3-5-haiku-20241022", api_key=settings.ANTHROPIC_API_KEY, temperature=0)
    return None

@router.post(
    "/chat",
    response_model=ChatResponse,
    summary="Agentic AI DB Query",
    description="Processes natural language queries to fetch real live college data.",
)
def ai_agentic_chat(
    data: ChatMessage,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    llm = get_llm()
    if not llm:
        return ChatResponse(reply="⚠️ Agentic AI requires an API key. Please add GEMINI_API_KEY, OPENAI_API_KEY, or ANTHROPIC_API_KEY to your backend .env file and restart the server.")
    
    try:
        from app.db.session import engine
        db_lc = SQLDatabase(engine)
        agent_executor = create_sql_agent(llm, db=db_lc, verbose=True)
        
        community = current_user.community or "Not specified"
        prompt = f"You are a helpful TNEA Admission Counselor AI. You are connected to an SQL database containing `colleges`, `branches`, and `cutoffs`. You must query the database to answer the student's question accurately. DO NOT hallucinate data! If there's no matching record in the database, tell them.\nUser Community Category: {community}.\nThe student says: {data.message}"
        
        response = agent_executor.invoke({"input": prompt})
        return ChatResponse(reply=response["output"])
    except Exception as e:
        return ChatResponse(reply=f"AI Encountered an Error during DB check: {str(e)}")
