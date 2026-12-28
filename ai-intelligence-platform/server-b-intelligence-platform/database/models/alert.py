from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, JSON
from datetime import datetime
from database.connection import Base

class Alert(Base):
    __tablename__ = "alerts"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(500), nullable=False)
    message = Column(Text)
    alert_type = Column(String(100))
    priority = Column(String(50), default="medium")
    
    related_articles = Column(JSON)
    analysis_data = Column(JSON)
    
    is_sent = Column(Boolean, default=False)
    sent_at = Column(DateTime)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f"<Alert(id={self.id}, type='{self.alert_type}', priority='{self.priority}')>"