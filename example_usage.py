#!/usr/bin/env python3
from maaebot import MaaeBot
import time

def example_basic_search():
    print("=== ตัวอย่างที่ 1: ค้นหาข้อมูลพื้นฐาน ===")
    bot = MaaeBot()
    
    result = bot.search_and_analyze("ราคาทองคำวันนี้")
    print(f"พบผลลัพธ์ทั้งหมด: {result['analysis']['total_results']} รายการ")
    print(f"คำสำคัญ: {result['analysis']['keywords']}")
    
    for r in result['results'][:3]:
        print(f"- {r['title']}")

def example_scheduled_tasks():
    print("\n=== ตัวอย่างที่ 2: ตั้งค่างานอัตโนมัติ ===")
    bot = MaaeBot()
    
    bot.add_scheduled_search(
        "gold_price_daily",
        "ราคาทองคำวันนี้",
        "every_day",
        {"time": "09:00"},
        channels=["console"]
    )
    
    bot.add_scheduled_search(
        "news_hourly",
        "ข่าวสารสำคัญรอบชั่วโมง",
        "interval",
        {"minutes": 60},
        channels=["console"]
    )
    
    print("รายการงานที่ตั้งไว้:")
    for task in bot.scheduler.list_tasks():
        print(f"  - {task['id']}: ทำงานแบบ {task['type']}")

def example_notification_channels():
    print("\n=== ตัวอย่างที่ 3: ส่งการแจ้งเตือนไปยังช่องทางต่างๆ ===")
    bot = MaaeBot()
    
    report = bot.search_and_notify(
        "สภาพอากาศกรุงเทพวันนี้",
        channels=["console"]
    )
    print(report)

def example_rss_monitor():
    print("\n=== ตัวอย่างที่ 4: ตรวจสอบข่าวจาก RSS ===")
    bot = MaaeBot()
    
    rss_entries = bot.monitor_rss_feed(
        "https://www.thaipbs.or.th/rss/news",
        keywords=["เศรษฐกิจ", "เทคโนโลยี"],
        channels=["console"]
    )
    print(f"พบข่าวที่ตรงเงื่อนไข: {len(rss_entries)} รายการ")

if __name__ == "__main__":
    example_basic_search()
    example_scheduled_tasks()
    example_notification_channels()
    example_rss_monitor()
    
    print("\n✅ ตัวอย่างการใช้งานทั้งหมดเสร็จสมบูรณ์!")
    print("\nคุณสามารถรัน 'python main.py' เพื่อเริ่มใช้งาน MaaeBot แบบอินเทอร์แอคทีฟ")