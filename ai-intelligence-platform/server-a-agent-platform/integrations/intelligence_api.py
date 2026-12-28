import httpx
from typing import List, Dict, Any, Optional
from app.config import settings
import logging

logger = logging.getLogger(__name__)

class IntelligencePlatformClient:
    def __init__(self):
        self.base_url = settings.SERVER_B_API_URL
        self.api_key = settings.SERVER_B_API_KEY
    
    async def get_articles(self, limit: int = 50, category: Optional[str] = None) -> List[Dict[str, Any]]:
        async with httpx.AsyncClient() as client:
            params = {"limit": limit}
            if category:
                params["category"] = category
            
            response = await client.get(
                f"{self.base_url}/articles/",
                params=params,
                headers={"X-API-Key": self.api_key}
            )
            response.raise_for_status()
            return response.json()
    
    async def send_analysis_result(self, analysis_data: Dict[str, Any]) -> Dict[str, Any]:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/analysis/",
                json=analysis_data,
                headers={"X-API-Key": self.api_key}
            )
            response.raise_for_status()
            return response.json()