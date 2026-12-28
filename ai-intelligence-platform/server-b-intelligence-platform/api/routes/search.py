from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List, Optional
from database.connection import get_db
from database.models.article import Article

router = APIRouter(prefix="/search", tags=["search"])

@router.get("/")
async def search_articles(
    q: str,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    search_pattern = f"%{q}%"
    articles = db.query(Article).filter(
        Article.title.like(search_pattern)
    ).order_by(Article.published_at.desc()).limit(limit).all()
    return {
        "query": q,
        "count": len(articles),
        "results": articles
    }