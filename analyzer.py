from typing import List, Dict, Any
from loguru import logger
import re
from collections import Counter
from datetime import datetime
import json

class DataAnalyzer:
    def __init__(self):
        self.stop_words = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by']
    
    def analyze_search_results(self, results: List[Dict]) -> Dict[str, Any]:
        if not results:
            return {
                'total_results': 0,
                'summary': 'ไม่พบข้อมูล',
                'keywords': [],
                'top_sources': [],
                'timestamp': datetime.now().isoformat()
            }
        
        all_text = ' '.join([r.get('title', '') + ' ' + r.get('snippet', '') for r in results])
        
        analysis = {
            'total_results': len(results),
            'summary': self._generate_summary(results),
            'keywords': self._extract_keywords(all_text),
            'top_sources': self._get_top_sources(results),
            'timestamp': datetime.now().isoformat()
        }
        
        logger.info(f"วิเคราะห์ข้อมูลสำเร็จ จาก {len(results)} ผลลัพธ์")
        return analysis
    
    def _generate_summary(self, results: List[Dict]) -> str:
        if not results:
            return ''
        
        summaries = [r.get('snippet', '') for r in results if r.get('snippet')]
        return ' '.join(summaries[:3])[:500]
    
    def _extract_keywords(self, text: str, top_n: int = 10) -> List[str]:
        words = re.findall(r'\b[a-zA-Zก-๙]{3,}\b', text.lower())
        words = [w for w in words if w not in self.stop_words]
        word_counts = Counter(words)
        return [word for word, count in word_counts.most_common(top_n)]
    
    def _get_top_sources(self, results: List[Dict]) -> List[str]:
        sources = []
        for r in results:
            url = r.get('url', '')
            if url:
                domain = re.search(r'https?://([^/]+)', url)
                if domain:
                    sources.append(domain.group(1))
        return list(set(sources))[:5]
    
    def filter_by_keywords(self, results: List[Dict], include_keywords: List[str], exclude_keywords: List[str] = None) -> List[Dict]:
        filtered = []
        exclude_keywords = exclude_keywords or []
        
        for result in results:
            text = (result.get('title', '') + ' ' + result.get('snippet', '')).lower()
            
            include_match = all(kw.lower() in text for kw in include_keywords)
            exclude_match = any(kw.lower() in text for kw in exclude_keywords)
            
            if include_match and not exclude_match:
                filtered.append(result)
        
        return filtered
    
    def format_report(self, search_query: str, results: List[Dict], analysis: Dict) -> str:
        report = f"""
📊 รายงานการค้นหา - {search_query}
{'='*50}

📅 เวลาทำงาน: {analysis.get('timestamp', datetime.now().isoformat())}
🔍 จำนวนผลลัพธ์ที่พบ: {analysis.get('total_results', 0)}

📝 คำสำคัญที่พบ: {', '.join(analysis.get('keywords', []))}

📜 สรุปข้อมูล:
{analysis.get('summary', '')}

🔗 ผลลัพธ์ที่น่าสนใจ:
"""
        for i, result in enumerate(results[:5], 1):
            report += f"\n{i}. {result.get('title', 'ไม่มีชื่อ')}\n   {result.get('url', '')}\n"
        
        return report