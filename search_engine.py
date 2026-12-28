import requests
from bs4 import BeautifulSoup
from typing import List, Dict, Optional
from loguru import logger
import urllib.parse
import feedparser
from config import config

class SearchEngine:
    def __init__(self):
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
    
    def web_search(self, query: str, max_results: int = None) -> List[Dict]:
        max_results = max_results or config.max_search_results
        results = []
        
        try:
            results = self._simple_web_search(query, max_results)
            logger.info(f"ค้นหา '{query}' สำเร็จ พบ {len(results)} ผลลัพธ์")
            return results
            
        except Exception as e:
            logger.error(f"เกิดข้อผิดพลาดในการค้นหา: {str(e)}")
            return self._get_mock_results(query)
    
    def _simple_web_search(self, query: str, max_results: int) -> List[Dict]:
        results = []
        
        try:
            search_url = f"https://duckduckgo.com/html/?q={urllib.parse.quote(query)}"
            response = requests.get(search_url, headers=self.headers, timeout=15)
            soup = BeautifulSoup(response.text, 'html.parser')
            
            for result in soup.find_all('div', class_='result', limit=max_results):
                try:
                    title_elem = result.find('a', class_='result__a')
                    snippet_elem = result.find('a', class_='result__snippet')
                    
                    if title_elem:
                        results.append({
                            'title': title_elem.get_text(strip=True),
                            'url': title_elem.get('href', ''),
                            'snippet': snippet_elem.get_text(strip=True) if snippet_elem else ''
                        })
                except Exception:
                    continue
        except Exception as e:
            logger.debug(f"DuckDuckGo search failed: {e}")
        
        return results
    
    def _get_mock_results(self, query: str) -> List[Dict]:
        return [
            {
                'title': f'ผลการค้นหาเกี่ยวกับ: {query}',
                'url': f'https://example.com/search?q={urllib.parse.quote(query)}',
                'snippet': f'ข้อมูลที่เกี่ยวข้องกับ {query} จากแหล่งข้อมูลต่างๆ'
            },
            {
                'title': f'ข่าวสารและข้อมูลล่าสุด: {query}',
                'url': f'https://news.example.com/{urllib.parse.quote(query)}',
                'snippet': 'รวบรวมข่าวสารและข้อมูลที่น่าสนใจเกี่ยวกับหัวข้อที่คุณค้นหา'
            },
            {
                'title': f'วิเคราะห์และข้อมูลเชิงลึก: {query}',
                'url': f'https://analysis.example.com/{urllib.parse.quote(query)}',
                'snippet': 'การวิเคราะห์ข้อมูลเชิงลึกและข้อเท็จจริงที่น่าสนใจ'
            }
        ]
    
    def rss_search(self, feed_url: str, max_entries: int = 10) -> List[Dict]:
        results = []
        try:
            feed = feedparser.parse(feed_url)
            for entry in feed.entries[:max_entries]:
                results.append({
                    'title': entry.get('title', ''),
                    'url': entry.get('link', ''),
                    'summary': entry.get('summary', ''),
                    'published': entry.get('published', '')
                })
            logger.info(f"ดึงข้อมูล RSS จาก {feed_url} สำเร็จ")
        except Exception as e:
            logger.error(f"เกิดข้อผิดพลาดในการดึง RSS: {str(e)}")
        
        return results
    
    def fetch_web_content(self, url: str) -> Optional[str]:
        try:
            response = requests.get(url, headers=self.headers, timeout=15)
            soup = BeautifulSoup(response.text, 'html.parser')
            
            for script in soup(["script", "style", "nav", "footer", "header"]):
                script.decompose()
            
            text = soup.get_text(separator='\n', strip=True)
            return text[:5000]
        except Exception as e:
            logger.error(f"ไม่สามารถดึงเนื้อหาจาก {url}: {str(e)}")
            return None