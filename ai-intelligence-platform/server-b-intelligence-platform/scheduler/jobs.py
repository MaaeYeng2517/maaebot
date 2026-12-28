import asyncio
import logging
from datetime import datetime
from collectors.news.international_news import InternationalNewsCollector
from collectors.technology.ai_news import AINewsCollector
from collectors.economy.economic_data import EconomyDataCollector
from processors.deduplicator import Deduplicator
from processors.classifier import ArticleClassifier
from processors.normalizer import ArticleNormalizer
from analysis.summarizer import ArticleSummarizer

logger = logging.getLogger(__name__)

class JobManager:
    def __init__(self):
        self.deduplicator = Deduplicator()
        self.classifier = ArticleClassifier()
        self.normalizer = ArticleNormalizer()
        self.summarizer = ArticleSummarizer()
        self.is_running = False
    
    async def fetch_news_job(self):
        logger.info("📡 Running news fetch job...")
        
        collectors = [
            InternationalNewsCollector(),
            AINewsCollector(),
            EconomyDataCollector(),
        ]
        
        all_articles = []
        
        for collector in collectors:
            articles = await collector.run()
            all_articles.extend(articles)
        
        logger.info(f"  Total articles fetched: {len(all_articles)}")
        
        normalized = [self.normalizer.normalize(a) for a in all_articles]
        unique = self.deduplicator.filter_duplicates(normalized)
        classified = [self.classifier.classify(a) for a in unique]
        
        for article in classified:
            article["summary"] = self.summarizer.summarizer(article)
        
        logger.info(f"  Processed {len(classified)} unique articles")
        return classified
    
    async def analysis_job(self):
        logger.info("🔍 Running analysis job...")
        return []
    
    async def start(self):
        self.is_running = True
        logger.info("🚀 Job Manager started")
        
        while self.is_running:
            try:
                await self.fetch_news_job()
                await asyncio.sleep(300)
            except Exception as e:
                logger.error(f"Job error: {str(e)}", exc_info=True)
                await asyncio.sleep(60)
    
    def stop(self):
        self.is_running = False
        logger.info("🛑 Job Manager stopped")