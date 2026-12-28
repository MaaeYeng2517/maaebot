import feedparser
from typing import List, Dict, Any
from datetime import datetime
from .base_collector import BaseCollector
import logging

logger = logging.getLogger(__name__)

class RSSCollector(BaseCollector):
    def __init__(self, feed_urls: List[str] = None):
        super().__init__()
        self.feed_urls = feed_urls or []
    
    async def fetch(self) -> List[Dict[str, Any]]:
        articles = []
        for feed_url in self.feed_urls:
            try:
                feed = feedparser.parse(feed_url)
                source_name = feed.feed.get("title", "Unknown Source")
                
                for entry in feed.entries[:50]:
                    article = {
                        "title": entry.get("title", ""),
                        "content": entry.get("summary", ""),
                        "url": entry.get("link", ""),
                        "published_at": self._parse_date(entry.get("published")),
                        "source": source_name,
                        "feed_url": feed_url
                    }
                    articles.append(self.normalize_article(article))
                
                logger.info(f"  ✓ Fetched from {source_name}: {len([a for a in articles if a['source'] == source_name])} articles")
            except Exception as e:
                logger.error(f"  ✗ Error fetching {feed_url}: {str(e)}")
        
        return articles
    
    def _parse_date(self, date_str: str) -> datetime:
        try:
            return datetime(*feedparser._parse_date(date_str)[:6])
        except:
            return datetime.utcnow()