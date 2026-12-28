import requests
from typing import Dict, Any, Optional
from loguru import logger
from config import config

class Notifier:
    def __init__(self):
        self.slack_webhook = config.slack_webhook_url
        self.discord_webhook = config.discord_webhook_url
        self.telegram_token = config.telegram_bot_token
        self.telegram_chat_id = config.telegram_chat_id
    
    def send_tools(self, data: Dict[str, Any], channels: list = None) -> Dict[str, bool]:
        channels = channels or ['console']
        results = {}
        
        for channel in channels:
            try:
                if channel == 'console':
                    results['console'] = self._send_console(data)
                elif channel == 'slack' and self.slack_webhook:
                    results['slack'] = self._send_slack(data)
                elif channel == 'discord' and self.discord_webhook:
                    results['discord'] = self._send_discord(data)
                elif channel == 'telegram' and self.telegram_token:
                    results['telegram'] = self._send_telegram(data)
            except Exception as e:
                logger.error(f"ไม่สามารถส่งไปยัง {channel}: {str(e)}")
                results[channel] = False
        
        return results
    
    def _send_console(self, data: Dict[str, Any]) -> bool:
        print("\n" + "="*60)
        print("📨 ข้อความจาก MaaeBot")
        print("="*60)
        if isinstance(data, dict):
            for key, value in data.items():
                print(f"{key}: {value}")
        else:
            print(data)
        print("="*60 + "\n")
        return True
    
    def _send_slack(self, data: Dict[str, Any]) -> bool:
        if not self.slack_webhook:
            return False
        
        payload = {
            "username": "MaaeBot",
            "icon_emoji": ":robot_face:",
            "text": str(data.get('message', str(data))),
            "attachments": data.get('attachments', [])
        }
        
        response = requests.post(self.slack_webhook, json=payload, timeout=10)
        return response.status_code == 200
    
    def _send_discord(self, data: Dict[str, Any]) -> bool:
        if not self.discord_webhook:
            return False
        
        payload = {
            "username": "MaaeBot",
            "avatar_url": "https://i.imgur.com/8M7Zt3Y.png",
            "content": str(data.get('message', str(data)))
        }
        
        response = requests.post(self.discord_webhook, json=payload, timeout=10)
        return response.status_code == 204
    
    def _send_telegram(self, data: Dict[str, Any]) -> bool:
        if not self.telegram_token or not self.telegram_chat_id:
            return False
        
        url = f"https://api.telegram.org/bot{self.telegram_token}/sendMessage"
        payload = {
            "chat_id": self.telegram_chat_id,
            "text": str(data.get('message', str(data))),
            "parse_mode": "Markdown"
        }
        
        response = requests.post(url, json=payload, timeout=10)
        return response.status_code == 200
    
    def send_report(self, report_text: str, channels: list = None) -> Dict[str, bool]:
        return self.send_tools({'message': report_text}, channels)