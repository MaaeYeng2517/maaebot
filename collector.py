import feedparser
import requests
from bs4 import BeautifulSoup
from datetime import datetime
from typing import List, Dict, Optional
from loguru import logger
from tenacity import retry, stop_after_attempt, wait_exponential
from sqlalchemy.orm import Session
from database import Article, Source, get_db
import hashlib

RSS_FEEDS = [
    {
        "name": "BBC News Thai",
        "url": "https://www.bbc.com/thai/index.xml",
        "category": "news",
        "source_type": "rss"
    },
    {
        "name": "Reuters",
        "url": "https://www.reuters.com/rssFeed/worldNews",
        "category": "news",
        "source_type": "rss"
    },
    {
        "name": "TechCrunch",
        "url": "https://techcrunch.com/feed/",
        "category": "technology",
        "source_type": "rss"
    },
    {
        "name": "Bangkok Post",
        "url": "https://www.bangkokpost.com/rss/data/topstories.xml",
        "category": "news",
        "source_type": "rss"
    },
    {
        "name": "The Nation Thailand",
        "url": "https://www.nationthailand.com/rss",
        "category": "news",
        "source_type": "rss"
    },
    {
        "name": "Bangkok Biz News",
        "url": "https://www.bangkokbiznews.com/feed",
        "category": "economy",
        "source_type": "rss"
    }
]

@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
def fetch_rss_feed(feed_url: str) -> List[Dict]:
    logger.info(f"Fetching RSS feed: {feed_url}")
    try:
        response = requests.get(feed_url, timeout=30, headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        })
        response.raise_for_status()
        feed = feedparser.parse(response.content)
        articles = []
        for entry in feed.entries:
            article = {
                "title": entry.get("title", ""),
                "url": entry.get("link", ""),
                "summary": entry.get("summary", ""),
                "published": entry.get("published", ""),
                "published_parsed": entry.get("published_parsed")
            }
            articles.append(article)
        logger.info(f"Fetched {len(articles)} articles from {feed_url}")
        return articles
    except Exception as e:
        logger.error(f"Error fetching RSS feed {feed_url}: {e}")
        raise

def is_duplicate_article(db: Session, url: str, title: str) -> bool:
    url_hash = hashlib.md5(url.encode()).hexdigest()
    existing = db.query(Article).filter(Article.url == url).first()
    return existing is not None

def fetch_all_feeds(db: Session):
    logger.info("Starting feed collection...")
    new_articles = []
    for feed_config in RSS_FEEDS:
        try:
            articles = fetch_rss_feed(feed_config["url"])
            for article_data in articles:
                if not is_duplicate_article(db, article_data["url"], article_data["title"]):
                    published_at = None
                    if article_data.get("published_parsed"):
                        published_at = datetime(*article_data["published_parsed"][:6])
                    article = Article(
                        title=article_data["title"],
                        url=article_data["url"],
                        content=article_data.get("summary", ""),
                        category=feed_config["category"],
                        published_at=published_at,
                        status="pending"
                    )
                    db.add(article)
                    new_articles.append(article)
            db.commit()
        except Exception as e:
            logger.error(f"Error processing feed {feed_config['name']}: {e}")
            db.rollback()
    logger.info(f"Collection complete. New articles: {len(new_articles)}")
    return new_articles

def fetch_webpage_content(url: str) -> Optional[str]:
    try:
        response = requests.get(url, timeout=30, headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        })
        response.raise_for_status()
        soup = BeautifulSoup(response.content, "html.parser")
        for script in soup(["script", "style", "nav", "footer", "header"]):
            script.decompose()
        text = soup.get_text(separator="\n", strip=True)
        return text[:10000]
    except Exception as e:
        logger.error(f"Error fetching webpage {url}: {e}")
        return None