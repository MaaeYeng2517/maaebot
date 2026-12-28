from typing import Dict, Any
import re
import logging

logger = logging.getLogger(__name__)

class ArticleClassifier:
    def __init__(self):
        self.category_keywords = {
            "ai": ["artificial intelligence", "ai", "machine learning", "llm", "gpt", "deep learning", "neural network"],
            "technology": ["tech", "technology", "software", "hardware", "computer", "programming", "coding"],
            "economy": ["economy", "economic", "market", "stock", "finance", "investment", "gdp"],
            "business": ["business", "company", "startup", "acquisition", "merger", "ceo"],
            "policy": ["policy", "regulation", "government", "law", "legislation"],
        }
    
    def classify(self, article: Dict[str, Any]) -> Dict[str, Any]:
        text = f"{article.get('title', '')} {article.get('content', '')}".lower()
        categories = []
        
        for category, keywords in self.category_keywords.items():
            for keyword in keywords:
                if re.search(r'\b' + re.escape(keyword) + r'\b', text):
                    if category not in categories:
                        categories.append(category)
        
        if not categories:
            categories = ["general"]
        
        article["category"] = categories[0] if categories else "general"
        article["categories"] = categories
        article["importance_score"] = self._calculate_importance(text, categories)
        
        return article
    
    def _calculate_importance(self, text: str, categories: list) -> float:
        score = 0.0
        
        high_impact_keywords = ["breaking", "urgent", "major", "critical", "important", "revolutionary"]
        for keyword in high_impact_keywords:
            if keyword in text:
                score += 0.2
        
        if "ai" in categories:
            score += 0.3
        if "technology" in categories:
            score += 0.2
        if "economy" in categories:
            score += 0.25
        
        return min(score, 1.0)