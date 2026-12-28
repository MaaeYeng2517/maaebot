import sys
from database import init_db, get_db, Article, ImportanceLevel, ArticleStatus
from collector import fetch_all_feeds
from loguru import logger

def test_database():
    logger.info("🔍 Testing database...")
    init_db()
    db = next(get_db())
    count = db.query(Article).count()
    logger.info(f"✅ Database OK - {count} articles in database")
    return count

def test_collector():
    logger.info("🔍 Testing collector...")
    db = next(get_db())
    articles = fetch_all_feeds(db)
    logger.info(f"✅ Collector OK - fetched {len(articles)} new articles")
    return len(articles)

def show_latest_articles(limit=5):
    db = next(get_db())
    articles = db.query(Article).order_by(Article.fetched_at.desc()).limit(limit).all()
    logger.info(f"\n📰 Latest {limit} articles:")
    for i, a in enumerate(articles, 1):
        logger.info(f"  {i}. [{a.importance.value}] {a.title[:80]}")

if __name__ == "__main__":
    logger.info("🚀 Starting MaaeBot System Test")
    logger.info("=" * 50)
    
    try:
        count = test_database()
        new_count = test_collector()
        show_latest_articles()
        
        logger.info("\n" + "=" * 50)
        logger.info("✅ All system tests passed!")
        logger.info(f"📊 Total articles in database: {count + new_count}")
        logger.info("🚀 System is ready to run")
    except Exception as e:
        logger.error(f"❌ System test failed: {e}")
        sys.exit(1)