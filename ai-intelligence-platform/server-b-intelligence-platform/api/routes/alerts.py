from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from database.connection import get_db
from database.models.alert import Alert
from pydantic import BaseModel
from datetime import datetime

router = APIRouter(prefix="/alerts", tags=["alerts"])

class AlertResponse(BaseModel):
    id: int
    title: str
    message: str
    severity: str
    is_sent: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

@router.get("/", response_model=List[AlertResponse])
async def get_alerts(
    limit: int = 20,
    offset: int = 0,
    db: Session = Depends(get_db)
):
    alerts = db.query(Alert).order_by(Alert.created_at.desc()).offset(offset).limit(limit).all()
    return alerts

@router.post("/")
async def create_alert(alert_data: dict, db: Session = Depends(get_db)):
    alert = Alert(**alert_data)
    db.add(alert)
    db.commit()
    db.refresh(alert)
    return alert