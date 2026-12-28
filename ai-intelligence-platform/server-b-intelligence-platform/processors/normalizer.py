from typing import Dict, Any
import re
from bs4 import BeautifulSoup
import logging

logger = logging.getLogger(__name__)

class ArticleNormalizer:
    def normalize(self, article: Dict[str, Any]) -> Dict[str, Any]:
        normalized = article.copy()
        
        if "content" in normalized:
            normalized["content"] = self._clean_html(normalized["content"])
        
        if "title" in normalized:
            normalized["title"] = self._clean_text(normalized["title"])
        
        if normalized.get("summary"):
            normalized["summary"] = self._clean_text(normalized["summary"])
        
        return normalized
    
    def _clean_html(self, text: str) -> str:
        if not text:
            return ""
        try:
            soup = BeautifulSoup(text, "html.parser")
            return soup.get_text(separator=" ", strip=True)
        except:
            return text
    
    def _clean_text(self, text: str) -> str:
        if not text:
            return ""
        text = re.sub(r'\s+', ' ', text)
        text = text.strip()
        return text