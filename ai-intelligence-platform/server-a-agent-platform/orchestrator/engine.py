import asyncio
import logging
from typing import Dict, List, Any
from agents.master_agent import MasterAgent

logger = logging.getLogger(__name__)

class OrchestrationEngine:
    def __init__(self):
        self.master_agent = MasterAgent()
        self.is_running = False
        self.tasks = []
    
    async def process_intelligence_task(self, task: Dict[str, Any]):
        logger.info(f"🤖 Processing intelligence task: {task.get('type')}")
        
        result = await self.master_agent.execute_task(task)
        return result
    
    async def run_loop(self):
        self.is_running = True
        logger.info("🚀 Orchestration Engine started")
        
        while self.is_running:
            try:
                await asyncio.sleep(10)
            except Exception as e:
                logger.error(f"Orchestration error: {str(e)}", exc_info=True)
                await asyncio.sleep(5)
    
    def stop(self):
        self.is_running = False
        logger.info("🛑 Orchestration Engine stopped")