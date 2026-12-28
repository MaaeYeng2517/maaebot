from sqlalchemy import Column, Integer, String, Text, DateTime, JSON, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from database.connection import Base

class Analysis(Base):
    __tablename__ = "analyses"
    
    id = Column(Integer, primary_key=True, index=True)
    article_id = Column(Integer, ForeignKey("articles.id"))
    
    summary = Column(Text)
    key_points = Column(JSON)
    entities = Column(JSON)
    sentiment = Column(String(50))
    impact_assessment = Column(Text)
    trend_indicators = Column(JSON)
    risk_level = Column(String(50))
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    article = relationship("Article", back_populates="analyses")
    
    def __repr__(self):
        return f"<Analysis(id={self.id}, article_id={self.article_id})>"