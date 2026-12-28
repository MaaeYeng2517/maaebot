from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, Float, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from database.connection import Base

class Article(Base):
    __tablename__ = "articles"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(500), nullable=False)
    content = Column(Text)
    summary = Column(Text)
    url = Column(String(500), unique=True, index=True)
    source_id = Column(Integer, ForeignKey("sources.id"))
    published_at = Column(DateTime)
    fetched_at = Column(DateTime, default=datetime.utcnow)
    
    category = Column(String(100))
    sentiment = Column(Float)
    importance_score = Column(Float, default=0.0)
    impact_level = Column(String(50))
    
    is_processed = Column(Boolean, default=False)
    is_analyzed = Column(Boolean, default=False)
    is_alerted = Column(Boolean, default=False)
    
    source = relationship("Source", back_populates="articles")
    analyses = relationship("Analysis", back_populates="article")
    
    def __repr__(self):
        return f"<Article(id={self.id}, title='{self.title[:50]}...')>"