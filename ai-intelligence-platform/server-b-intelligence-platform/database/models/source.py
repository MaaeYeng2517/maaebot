from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from database.connection import Base

class Source(Base):
    __tablename__ = "sources"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    url = Column(String(500), unique=True, nullable=False)
    feed_url = Column(String(500))
    source_type = Column(String(100))
    category = Column(String(100))
    
    is_active = Column(Boolean, default=True)
    last_fetched = Column(DateTime)
    fetch_frequency = Column(Integer, default=300)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    articles = relationship("Article", back_populates="source")
    
    def __repr__(self):
        return f"<Source(id={self.id}, name='{self.name}')>"