from typing import List, Dict, Any, Set
import hashlib
import logging

logger = logging.getLogger(__name__)

class Deduplicator:
    def __init__(self):
        self.seen_urls: Set[str] = set()
        self.seen_titles: Set[str] = set()
    
    def _get_title_hash(self, title: str) -> str:
        cleaned = ''.join(title.lower().split())
        return hashlib.md5(cleaned.encode()).hexdigest()
    
    def filter_duplicates(self, articles: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        unique_articles = []
        duplicate_count = 0
        
        for article in articles:
            url = article.get("url", "")
            title_hash = self._get_title_hash(article.get("title", ""))
            
            if url and url in self.seen_urls:
                duplicate_count += 1
                continue
            
            if title_hash in self.seen_titles:
                duplicate_count += 1
                continue
            
            if url:
                self.seen_urls.add(url)
            self.seen_titles.add(title_hash)
            unique_articles.append(article)
        
        if duplicate_count > 0:
            logger.info(f"  🚫 Filtered {duplicate_count} duplicate articles")
        
        return unique_articles
    
    def add_seen(self, articles: List[Dict[str, Any]]):
        for article in articles:
            url = article.get("url", "")
            title_hash = self._get_title_hash(article.get("title", ""))
            if url:
                self.seen_urls.add(url)
            self.seen_titles.add(title_hash)