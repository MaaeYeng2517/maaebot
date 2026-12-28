from typing import List, Dict, Any, Optional
from loguru import logger
from datetime import datetime
import json

from config import config
from search_engine import SearchEngine
from analyzer import DataAnalyzer
from notifier import Notifier
from scheduler import TaskScheduler

class MaaeBot:
    def __init__(self):
        self.name = config.bot_name
        self.version = config.bot_version
        self.search = SearchEngine()
        self.analyzer = DataAnalyzer()
        self.notifier = Notifier()
        self.scheduler = TaskScheduler()
        
        logger.info(f"{self.name} v{self.version} เริ่มทำงานแล้ว!")
    
    def search_and_analyze(self, query: str, max_results: int = None) -> Dict[str, Any]:
        logger.info(f"กำลังค้นหา: {query}")
        
        search_results = self.search.web_search(query, max_results)
        analysis = self.analyzer.analyze_search_results(search_results)
        
        return {
            'query': query,
            'results': search_results,
            'analysis': analysis,
            'timestamp': datetime.now().isoformat()
        }
    
    def search_and_notify(self, query: str, channels: List[str] = None) -> str:
        channels = channels or ['console']
        
        result = self.search_and_analyze(query)
        report = self.analyzer.format_report(
            query, 
            result['results'], 
            result['analysis']
        )
        
        self.notifier.send_report(report, channels)
        return report
    
    def scheduled_search_task(self, query: str, channels: List[str] = None, **kwargs):
        logger.info(f"เริ่มงานค้นหาตามกำหนดเวลา: {query}")
        try:
            self.search_and_notify(query, channels)
            logger.info(f"งานค้นหา {query} เสร็จสมบูรณ์")
        except Exception as e:
            logger.error(f"งานค้นหา {query} มีข้อผิดพลาด: {str(e)}")
    
    def add_scheduled_search(self, task_id: str, query: str, schedule_type: str, schedule_config: Dict, channels: List[str] = None):
        channels = channels or ['console']
        
        def task_wrapper():
            return self.scheduled_search_task(query, channels)
        
        return self.scheduler.add_task(
            task_id,
            task_wrapper,
            schedule_type,
            schedule_config
        )
    
    def monitor_rss_feed(self, feed_url: str, keywords: List[str] = None, channels: List[str] = None):
        channels = channels or ['console']
        keywords = keywords or []
        
        logger.info(f"กำลังตรวจสอบ RSS: {feed_url}")
        entries = self.search.rss_search(feed_url)
        
        if keywords:
            entries = self.analyzer.filter_by_keywords(entries, keywords)
        
        if entries:
            report = f"📰 พบข่าวใหม่จาก RSS:\n"
            for i, entry in enumerate(entries[:5], 1):
                report += f"\n{i}. {entry.get('title')}\n   {entry.get('url')}\n"
            
            self.notifier.send_report(report, channels)
        
        return entries
    
    def start(self):
        self.scheduler.start()
        logger.info(f"{self.name} กำลังทำงานอยู่...")
    
    def stop(self):
        self.scheduler.stop()
        logger.info(f"{self.name} หยุดทำงานแล้ว")
    
    def get_status(self) -> Dict[str, Any]:
        return {
            'name': self.name,
            'version': self.version,
            'running': self.scheduler.running,
            'active_tasks': len(self.scheduler.tasks),
            'tasks': self.scheduler.list_tasks()
        }
    
    def save_config(self, filepath: str = 'bot_state.json'):
        state = {
            'status': self.get_status(),
            'saved_at': datetime.now().isoformat()
        }
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(state, f, ensure_ascii=False, indent=2)
        logger.info(f"บันทึกสถานะของ {self.name} แล้ว")