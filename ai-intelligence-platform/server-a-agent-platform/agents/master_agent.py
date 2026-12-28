from typing import Dict, Any
from .base_agent import BaseAgent
from .research.news_agent import NewsAgent
from .research.economy_agent import EconomyAgent
from .research.technology_agent import TechnologyAgent
from .analysis.analyst_agent import AnalystAgent
import logging

logger = logging.getLogger(__name__)

class MasterAgent(BaseAgent):
    def __init__(self):
        super().__init__(name="Master Agent", role="Coordinator")
        self.sub_agents = {
            "news": NewsAgent(),
            "economy": EconomyAgent(),
            "technology": TechnologyAgent(),
            "analyst": AnalystAgent(),
        }
    
    async def execute_task(self, task: Dict[str, Any]) -> Dict[str, Any]:
        task_type = task.get("type", "general")
        logger.info(f"🎯 Master Agent routing task: {task_type}")
        
        results = {}
        
        if task_type == "research":
            for agent_name, agent in self.sub_agents.items():
                if hasattr(agent, 'execute'):
                    results[agent_name] = await agent.execute(task)
        
        elif task_type == "analysis":
            analyst = self.sub_agents.get("analyst")
            if analyst:
                results["analysis"] = await analyst.execute(task)
        
        return {
            "status": "completed",
            "task_type": task_type,
            "results": results
        }
    
    async def execute(self, task: Dict[str, Any]) -> Dict[str, Any]:
        return await self.execute_task(task)