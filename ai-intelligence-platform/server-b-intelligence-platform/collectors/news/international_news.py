from ..rss_collector import RSSCollector

INTERNATIONAL_NEWS_FEEDS = [
    "https://news.google.com/rss/search?q=artificial+intelligence&hl=en-US&gl=US&ceid=US:en",
    "https://techcrunch.com/feed/",
    "https://www.wired.com/feed/rss",
    "https://www.technologyreview.com/feed/",
]

class InternationalNewsCollector(RSSCollector):
    def __init__(self):
        super().__init__(feed_urls=INTERNATIONAL_NEWS_FEEDS)