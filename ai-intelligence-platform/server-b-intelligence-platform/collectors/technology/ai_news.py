from ..rss_collector import RSSCollector

AI_NEWS_FEEDS = [
    "https://news.ycombinator.com/rss",
    "https://www.artificialintelligence-news.com/feed/",
    "https://www.therundown.ai/feed",
]

class AINewsCollector(RSSCollector):
    def __init__(self):
        super().__init__(feed_urls=AI_NEWS_FEEDS)