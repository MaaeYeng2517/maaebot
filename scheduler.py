import schedule
import time
from datetime import datetime
from typing import Callable, Dict, List, Any
from loguru import logger
from threading import Thread
import json

class TaskScheduler:
    def __init__(self):
        self.tasks: Dict[str, Dict] = {}
        self.running = False
        self.thread = None
    
    def add_task(self, task_id: str, func: Callable, schedule_type: str, schedule_config: Dict, **kwargs) -> bool:
        try:
            job = None
            
            if schedule_type == 'every_minute':
                job = schedule.every().minute.do(func, **kwargs)
            elif schedule_type == 'every_hour':
                job = schedule.every().hour.do(func, **kwargs)
            elif schedule_type == 'every_day':
                time_str = schedule_config.get('time', '09:00')
                job = schedule.every().day.at(time_str).do(func, **kwargs)
            elif schedule_type == 'every_week':
                day = schedule_config.get('day', 'monday')
                time_str = schedule_config.get('time', '09:00')
                job = schedule.every().week.days.at(day).at(time_str).do(func, **kwargs)
            elif schedule_type == 'interval':
                minutes = schedule_config.get('minutes', 60)
                job = schedule.every(minutes).minutes.do(func, **kwargs)
            elif schedule_type == 'cron':
                pass
            
            if job:
                self.tasks[task_id] = {
                    'job': job,
                    'func': func.__name__,
                    'type': schedule_type,
                    'config': schedule_config,
                    'created_at': datetime.now().isoformat(),
                    'last_run': None,
                    'run_count': 0
                }
                logger.info(f"เพิ่มงาน {task_id} สำเร็จ")
                return True
                
        except Exception as e:
            logger.error(f"ไม่สามารถเพิ่มงาน {task_id}: {str(e)}")
            return False
    
    def remove_task(self, task_id: str) -> bool:
        if task_id in self.tasks:
            schedule.cancel_job(self.tasks[task_id]['job'])
            del self.tasks[task_id]
            logger.info(f"ลบงาน {task_id} สำเร็จ")
            return True
        return False
    
    def list_tasks(self) -> List[Dict]:
        return [
            {
                'id': task_id,
                'function': info['func'],
                'type': info['type'],
                'last_run': info['last_run'],
                'run_count': info['run_count']
            }
            for task_id, info in self.tasks.items()
        ]
    
    def run_pending(self):
        while self.running:
            schedule.run_pending()
            time.sleep(1)
    
    def start(self):
        if not self.running:
            self.running = True
            self.thread = Thread(target=self.run_pending, daemon=True)
            self.thread.start()
            logger.info("เริ่มระบบกำหนดเวลางานแล้ว")
    
    def stop(self):
        self.running = False
        if self.thread:
            self.thread.join()
        logger.info("หยุดระบบกำหนดเวลางานแล้ว")
    
    def save_tasks(self, filepath: str = 'tasks.json'):
        task_data = {}
        for task_id, info in self.tasks.items():
            task_data[task_id] = {
                'func': info['func'],
                'type': info['type'],
                'config': info['config']
            }
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(task_data, f, ensure_ascii=False, indent=2)