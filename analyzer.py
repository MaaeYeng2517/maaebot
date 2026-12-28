import os
import json
from typing import Dict, Optional, List
from loguru import logger
from openai import OpenAI
from sqlalchemy.orm import Session
from database import Article, ImportanceLevel, ArticleStatus
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

ANALYSIS_PROMPT = """
คุณเป็นผู้เชี่ยวชาญวิเคราะห์ข้อมูลข่าวสารและเหตุการณ์ระดับโลก

วิเคราะห์บทความต่อไปนี้และตอบในรูปแบบ JSON เท่านั้น:

บทความ:
หัวข้อ: {title}
เนื้อหา: {content}

ตอบ JSON ด้วยฟิลด์ต่อไปนี้:
{{
  "summary": "สรุปเนื้อหาสั้นๆ ภาษาไทย",
  "key_points": ["ประเด็นสำคัญ 1", "ประเด็นสำคัญ 2"],
  "category": "news|economy|technology|other",
  "importance": "CRITICAL|HIGH|MEDIUM|LOW",
  "confidence": 0.0-1.0,
  "impact_analysis": "การวิเคราะห์ผลกระทบ",
  "entities": ["ชื่อคน องค์กร สถานที่ ที่เกี่ยวข้อง"],
  "is_factual": true/false,
  "risk_level": "low|medium|high|critical"
}}
"""

def analyze_article(article: Article) -> Optional[Dict]:
    logger.info(f"Analyzing article: {article.title}")
    try:
        prompt = ANALYSIS_PROMPT.format(title=article.title, content=article.content or "")
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
            response_format={"type": "object"}
        )
        result = json.loads(response.choices[0].message.content)
        logger.info(f"Analysis complete for: {article.title} - Importance: {result.get('importance')}")
        return result
    except Exception as e:
        logger.error(f"Error analyzing article: {e}")
        return None

def process_pending_articles(db: Session) -> List[Article]:
    pending = db.query(Article).filter(Article.status == ArticleStatus.PENDING).limit(10).all()
    processed = []
    for article in pending:
        try:
            article.status = ArticleStatus.ANALYZING
            db.commit()
            analysis = analyze_article(article)
            if analysis:
                article.summary = analysis.get("summary")
                article.category = analysis.get("category")
                article.importance = ImportanceLevel(analysis.get("importance", "MEDIUM"))
                article.confidence = analysis.get("confidence")
                article.analysis_data = analysis
                article.entities = analysis.get("entities")
                article.status = ArticleStatus.ANALYZED
                processed.append(article)
            else:
                article.status = ArticleStatus.ERROR
            db.commit()
        except Exception as e:
            logger.error(f"Error processing article {article.id}: {e}")
            article.status = ArticleStatus.ERROR
            db.commit()
    return processed

def generate_report(db: Session, report_type: str = "daily") -> Dict:
    from datetime import datetime, timedelta
    time_threshold = datetime.utcnow() - timedelta(hours=24)
    articles = db.query(Article).filter(
        Article.status == ArticleStatus.ANALYZED,
        Article.fetched_at >= time_threshold
    ).order_by(Article.importance.desc()).all()
    critical = [a for a in articles if a.importance == ImportanceLevel.CRITICAL]
    high = [a for a in articles if a.importance == ImportanceLevel.HIGH]
    medium = [a for a in articles if a.importance == ImportanceLevel.MEDIUM]
    summary = f"รายงานประจำวัน - {datetime.now().strftime('%d/%m/%Y %H:%M')}\n\n"
    summary += f"📊 สรุปข้อมูลทั้งหมด {len(articles)} รายการ\n"
    summary += f"🔴 Critical: {len(critical)} รายการ\n"
    summary += f"🟠 High: {len(high)} รายการ\n"
    summary += f"🟡 Medium: {len(medium)} รายการ\n\n"
    if critical:
        summary += "⚠️ เหตุการณ์สำคัญระดับ Critical:\n"
        for a in critical[:5]:
            summary += f"- {a.title}\n"
    if high:
        summary += "\n📌 ประเด็นสำคัญระดับ High:\n"
        for a in high[:10]:
            summary += f"- {a.title}\n"
    return {
        "title": f"รายงาน {report_type} {datetime.now().strftime('%d/%m/%Y')}",
        "content": summary,
        "total_articles": len(articles),
        "critical_count": len(critical),
        "high_count": len(high)
    }