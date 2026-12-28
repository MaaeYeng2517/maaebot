#!/usr/bin/env python3
"""
MaaeBot - Quick Start Guide
สคริปต์นี้จะแสดงตัวอย่างการใช้งาน MaaeBot แบบรวดเร็ว
"""

from maaebot import MaaeBot
import sys

def main():
    print("\n" + "="*70)
    print("🤖  MAAEBOT - ระบบอัตโนมัติค้นหาและแจ้งเตือน")
    print("="*70)
    
    bot = MaaeBot()
    
    print("\n📋 ความสามารถหลักของ MaaeBot:")
    print("  🔍  1. ค้นหาข้อมูลจากเว็บและ RSS Feed")
    print("  📊  2. วิเคราะห์และสรุปผลการค้นหา")
    print("  📨  3. ส่งข้อมูลไปยัง Slack/Discord/Telegram")
    print("  ⏰  4. ทำงานอัตโนมัติตามกำหนดเวลา")
    
    print("\n" + "-"*70)
    print("🔍 ทดสอบการค้นหาข้อมูล...")
    
    try:
        result = bot.search_and_analyze("ข่าวเทคโนโลยีล่าสุด")
        
        print(f"\n✅ ค้นหาสำเร็จ! พบ {result['analysis']['total_results']} ผลลัพธ์")
        print(f"📝 คำสำคัญ: {', '.join(result['analysis']['keywords'][:5])}")
        
        print("\n📌 ตัวอย่างผลลัพธ์:")
        for i, r in enumerate(result['results'][:3], 1):
            print(f"  {i}. {r['title'][:60]}...")
        
        print("\n" + "-"*70)
        print("⏰ ตัวอย่างการตั้งค่างานอัตโนมัติ:")
        
        bot.add_scheduled_search(
            "tech_daily",
            "ข่าวเทคโนโลยีประจำวัน",
            "interval",
            {"minutes": 30},
            channels=["console"]
        )
        
        tasks = bot.scheduler.list_tasks()
        print(f"✅ ตั้งค่างานสำเร็จ! มีงานทั้งหมด {len(tasks)} รายการ")
        
        for task in tasks:
            print(f"  - {task['id']}: ทำงานทุกๆ 30 นาที")
        
        print("\n" + "="*70)
        print("🎉  MaaeBot พร้อมใช้งานแล้ว!")
        print("="*70)
        print("\n💡 คำสั่งที่ใช้ได้:")
        print("  python3 main.py          - เริ่มโหมดอินเทอร์แอคทีฟ")
        print("  python3 example_usage.py  - ดูตัวอย่างการใช้งานเพิ่มเติม")
        print("\n" + "="*70)
        
    except Exception as e:
        print(f"\n❌ เกิดข้อผิดพลาด: {str(e)}")
        sys.exit(1)

if __name__ == "__main__":
    main()