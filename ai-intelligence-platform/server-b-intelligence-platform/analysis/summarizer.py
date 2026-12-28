from typing import Dict, Any
import logging

logger = logging.getLogger(__name__)

class ArticleSummarizer:
    def __init__(self):
        self.max_summary_length = 300
    
    def summarize(self, article: Dict[str, Any]) -> str:
        title = article.get("title", "")
        content = article.get("content", "")
        
        if content:
            sentences = content.split('. ')
            summary = '. '.join(sentences[:3])
            if len(summary) > self.max_summary_length:
                summary = summary[:self.max_summary_length] + "..."
        else:
            summary = title
        
        return summary