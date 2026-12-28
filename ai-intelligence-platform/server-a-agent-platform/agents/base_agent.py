from abc import ABC, abstractmethod
from typing import Dict, Any
import logging

logger = logging.getLogger(__name__)

class BaseAgent(ABC):
    def __init__(self, name: str, role: str):
        self.name = name
        self.role = role
        self.is_active = True
        self.current_task = None
    
    @abstractmethod
    async def execute(self, task: Dict[str, Any]) -> Dict[str, Any]:
        pass
    
    async def think(self, context: Dict[str, Any]) -> Dict[str, Any]:
        return {"thought": "Processing..."}
    
    def __repr__(self):
        return f"<Agent(name='{self.name}', role='{self.role}')>"