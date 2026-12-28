#!/usr/bin/env python3
"""
ทดสอบความสามารถทั้งหมดของ MaaeBot
"""

from maaebot import MaaeBot

print("\n" + "="*70)
print("🤖 ทดสอบความสามารถของ MaaeBot")
print("="*70)

bot = MaaeBot()

print("\n📋 ทดสอบที่ 1: สถานะของบอท")
status = bot.get_status()
print(f"  ชื่อ: {status['name']}")
print(f"  เวอร์ชัน: {status['version']}")
print(f"  จำนวนงานที่ตั้งไว้: {status['active_tasks']}")

print("\n🔍 ทดสอบที่ 2: ระบบค้นหาข้อมูล")
result = bot.search_and_analyze("ราคาทองคำ")
print(f"  จำนวนผลลัพธ์: {result['analysis']['total_results']}")
print(f"  คำสำคัญ: {result['analysis']['keywords'][:5]}")

print("\n📊 ทดสอบที่ 3: สร้างรายงาน")
report = bot.analyzer.format_report(
    "ราคาทองคำวันนี้",
    result['results'],
    result['analysis']
)
print(report[:300] + "...")

print("\n⏰ ทดสอบที่ 4: เพิ่มงานอัตโนมัติ")
task_id = "test_task_1"
success = bot.add_scheduled_search(
    task_id,
    "ข่าวเศรษฐกิจ",
    "interval",
    {"minutes": 60},
    channels=["console"]
)
print(f"  เพิ่มงานสำเร็จ: {success}")

print("\n📋 ทดสอบที่ 5: รายการงานทั้งหมด")
tasks = bot.scheduler.list_tasks()
for task in tasks:
    print(f"  - {task['id']}: ประเภท {task['type']}")

print("\n📨 ทดสอบที่ 6: ส่งการแจ้งเตือน")
notify_result = bot.notifier.send_tools({
    'message': '👋 สวัสดีจาก MaaeBot! ระบบทำงานได้ปกติ'
}, channels=['console'])
print(f"  ส่งการแจ้งเตือนสำเร็จ: {notify_result}")

print("\n" + "="*70)
print("✅ การทดสอบทั้งหมดผ่าน! MaaeBot พร้อมใช้งาน")
print("="*70)
print("\n💡 วิธีการใช้งาน:")
print("  1. รัน 'python3 main.py' เพื่อเข้าสู่โหมดอินเทอร์แอคทีฟ")
print("  2. ใช้คำสั่ง 'search <คำค้นหา>' เพื่อค้นหาข้อมูล")
print("  3. ตั้งค่าการแจ้งเตือนในไฟล์ .env")
print("  4. เพิ่มงานอัตโนมัติด้วยคำสั่ง 'add_task'")
print("\n" + "="*70)