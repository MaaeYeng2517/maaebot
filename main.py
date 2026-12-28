#!/usr/bin/env python3
import time
import sys
from loguru import logger
from maaebot import MaaeBot

def demo_mode():
    bot = MaaeBot()
    
    print("\n" + "="*60)
    print("🤖 MaaeBot - ระบบอัตโนมัติค้นหาและแจ้งเตือน")
    print("="*60)
    
    print("\n📡 ทดสอบการค้นหาข้อมูล...")
    result = bot.search_and_analyze("ข่าวสารเทคโนโลยีล่าสุด 2026")
    
    print("\n" + "-"*60)
    print("ผลการค้นหา:")
    for i, r in enumerate(result['results'][:3], 1):
        print(f"\n{i}. {r['title']}")
        print(f"   {r['url']}")
    
    print("\n" + "-"*60)
    print("การวิเคราะห์ข้อมูล:")
    print(f"จำนวนผลลัพธ์: {result['analysis']['total_results']}")
    print(f"คำสำคัญ: {', '.join(result['analysis']['keywords'])}")
    
    print("\n⏰ ทดสอบการตั้งค่างานอัตโนมัติ...")
    bot.add_scheduled_search(
        "tech_news_daily",
        "ข่าวเทคโนโลยีประจำวัน",
        "interval",
        {"minutes": 5},
        channels=["console"]
    )
    
    print("\n📋 รายการงานที่ตั้งไว้:")
    status = bot.get_status()
    for task in status['tasks']:
        print(f"  - {task['id']}: {task['type']}")
    
    print("\n✅ MaaeBot พร้อมทำงานแล้ว!")
    print("พิมพ์ 'start' เพื่อเริ่มการทำงานอัตโนมัติ")
    print("พิมพ์ 'search <คำค้นหา>' เพื่อค้นหาข้อมูล")
    print("พิมพ์ 'status' เพื่อดูสถานะ")
    print("พิมพ์ 'exit' เพื่อออกจากโปรแกรม")
    
    return bot

def interactive_mode(bot):
    bot.start()
    
    while True:
        try:
            user_input = input("\nMaaeBot> ").strip()
            
            if user_input.lower() == 'exit':
                bot.stop()
                print("👋 ปิดโปรแกรมแล้ว")
                break
            
            elif user_input.lower() == 'status':
                status = bot.get_status()
                print(f"\nสถานะของ {status['name']} v{status['version']}")
                print(f"กำลังทำงาน: {'ใช่' if status['running'] else 'ไม่ใช่'}")
                print(f"จำนวนงานที่ตั้งไว้: {status['active_tasks']}")
                for task in status['tasks']:
                    print(f"  - {task['id']}: {task['type']}")
            
            elif user_input.lower().startswith('search '):
                query = user_input[7:]
                bot.search_and_notify(query, channels=['console'])
            
            elif user_input.lower() == 'list':
                tasks = bot.scheduler.list_tasks()
                print("\nรายการงานทั้งหมด:")
                for task in tasks:
                    print(f"  {task['id']} - {task['type']}")
            
            elif user_input.lower() == 'help':
                print("\nคำสั่งที่ใช้ได้:")
                print("  search <คำค้นหา> - ค้นหาข้อมูล")
                print("  status - ดูสถานะของบอท")
                print("  list - แสดงรายการงานที่ตั้งไว้")
                print("  add_task - เพิ่มงานใหม่")
                print("  exit - ออกจากโปรแกรม")
            
            elif user_input.lower() == 'add_task':
                query = input("ใส่คำค้นหา: ")
                interval = input("ตั้งค่าทุกกี่นาที: ")
                try:
                    bot.add_scheduled_search(
                        f"custom_{int(time.time())}",
                        query,
                        "interval",
                        {"minutes": int(interval)},
                        channels=["console"]
                    )
                    print("เพิ่มงานสำเร็จ!")
                except Exception as e:
                    print(f"เกิดข้อผิดพลาด: {e}")
            
            time.sleep(0.1)
            
        except KeyboardInterrupt:
            bot.stop()
            print("\n👋 ปิดโปรแกรมแล้ว")
            break
        except Exception as e:
            logger.error(f"ข้อผิดพลาด: {str(e)}")

if __name__ == "__main__":
    logger.remove()
    logger.add(sys.stderr, format="<green>{time:HH:mm:ss}</green> | <level>{message}</level>")
    
    bot = demo_mode()
    
    try:
        choice = input("\nเริ่มการทำงานแบบอินเทอร์แอคทีฟ? (y/n): ")
        if choice.lower() == 'y':
            interactive_mode(bot)
    except Exception as e:
        logger.error(f"เกิดข้อผิดพลาด: {str(e)}")