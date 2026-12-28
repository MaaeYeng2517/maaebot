from ..rss_collector import RSSCollector

ECONOMY_FEEDS = [
    "https://www.reuters.com/rssFeed/businessNews",
    "https://www.bloomberg.com/feed/podcast/etf-report.xml",
]

class EconomyDataCollector(RSSCollector):
    def __init__(self):
        super().__init__(feed_urls=ECONOMY_FEEDS)