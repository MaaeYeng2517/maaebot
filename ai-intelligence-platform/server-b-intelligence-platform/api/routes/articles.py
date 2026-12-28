from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from database.connection import get_db
from database.models.article import Article
from pydantic import BaseModel
from datetime import datetime

router = APIRouter(prefix="/articles", tags=["articles"])

class ArticleResponse(BaseModel):
    id: int
    title: str
    url: str
    category: Optional[str]
    importance_score: Optional[float]
    published_at: Optional[datetime]
    
    class Config:
        from_attributes = True

@router.get("/", response_model=List[ArticleResponse])
async def get_articles(
    limit: int = 50,
    offset: int = 0,
    category: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Article).order_by(Article.published_at.desc())
    
    if category:
        query = query.filter(Article.category == category)
    
    articles = query.offset(offset).limit(limit).all()
    return articles

@router.get("/{article_id}")
async def get_article(article_id: int, db: Session = Depends(get_db)):
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    return article