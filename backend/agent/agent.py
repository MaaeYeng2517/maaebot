#!/usr/bin/env python3
from loguru import logger
from ai_coworkers import coworker_manager, CoworkerRole

class Agent:
    def __init__(self, role: CoworkerRole):
        self.role = role
        self.coworker = None
        self._init_coworker()

    def _init_coworker(self):
        coworkers = coworker_manager.get_all_coworkers()
        for cw in coworkers:
            if cw.role == self.role:
                self.coworker = cw
                logger.info(f"🤖 Agent initialized: {cw.name} ({cw.role})")
                return

    def assign_task(self, task: str, priority: str = "medium"):
        if self.coworker:
            coworker_manager.assign_task(self.coworker.id, task, priority)
            logger.info(f"📋 Agent {self.coworker.name} assigned task: {task[:50]}...")

    def complete_task(self):
        if self.coworker:
            coworker_manager.complete_task(self.coworker.id)
            logger.info(f"✅ Agent {self.coworker.name} completed task")

    def get_status(self):
        if self.coworker:
            return {
                "name": self.coworker.name,
                "role": self.coworker.role,
                "status": self.coworker.status,
                "current_task": self.coworker.current_task
            }
        return None

class AgentManager:
    def __init__(self):
        self.agents = {}
        self._init_agents()

    def _init_agents(self):
        for role in CoworkerRole:
            self.agents[role] = Agent(role)
        logger.info(f"🤖 Agent Manager initialized with {len(self.agents)} agents")

    def get_agent(self, role: CoworkerRole) -> Agent:
        return self.agents.get(role)

    def get_all_status(self):
        return [agent.get_status() for agent in self.agents.values()]

agent_manager = AgentManager()

if __name__ == "__main__":
    logger.info("🤖 Testing Agent System")
    statuses = agent_manager.get_all_status()
    for status in statuses:
        logger.info(f"  - {status['name']}: {status['status']}")