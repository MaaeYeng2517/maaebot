from abc import ABC, abstractmethod
from typing import List, Dict, Any
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

class BaseCollector(ABC):
    def __init__(self):
        self.name = self.__class__.__name__
        self.last_fetch = None
    
    @abstractmethod
    async def fetch(self) -> List[Dict[str, Any]]:
        pass
    
    def normalize_article(self, article: Dict[str, Any]) -> Dict[str, Any]:
        normalized = {
            "title": article.get("title", ""),
            "content": article.get("content", ""),
            "url": article.get("url", ""),
            "published_at": article.get("published_at", datetime.utcnow()),
            "source": article.get("source", self.name),
            "fetched_at": datetime.utcnow()
        }
        return normalized
    
    async def run(self) -> List[Dict[str, Any]]:
        logger.info(f"📡 Starting collector: {self.name}")
        try:
            articles = await self.fetch()
            self.last_fetch = datetime.utcnow()
            logger.info(f"✅ {self.name} fetched {len(articles)} articles")
            return articles
        except Exception as e:
            logger.error(f"❌ Error in {self.name}: {str(e)}", exc_info=True)
            return []