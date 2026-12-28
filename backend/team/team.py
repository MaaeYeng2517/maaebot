#!/usr/bin/env python3
from loguru import logger
from ai_coworkers import coworker_manager, CoworkerRole
from agent.agent import agent_manager

class TeamCoordinator:
    def __init__(self):
        self.agents = agent_manager
        self.running = False

    def coordinate_research(self, query: str):
        logger.info(f"👥 Team: Coordinating research for: {query}")
        researcher = self.agents.get_agent(CoworkerRole.RESEARCHER)
        if researcher:
            researcher.assign_task(f"ค้นหาข้อมูลเกี่ยวกับ: {query}", "high")
            researcher.complete_task()
        return True

    def coordinate_analysis(self, article_count: int):
        logger.info(f"👥 Team: Coordinating analysis for {article_count} articles")
        analyst = self.agents.get_agent(CoworkerRole.ANALYST)
        if analyst:
            analyst.assign_task(f"วิเคราะห์บทความ {article_count} รายการ", "medium")
            analyst.complete_task()
        return True

    def coordinate_report(self, report_type: str):
        logger.info(f"👥 Team: Coordinating report generation: {report_type}")
        writer = self.agents.get_agent(CoworkerRole.WRITER)
        if writer:
            writer.assign_task(f"เขียนรายงานประเภท: {report_type}", "medium")
            writer.complete_task()
        return True

    def coordinate_alert(self, alert_level: str):
        logger.info(f"👥 Team: Coordinating alert level: {alert_level}")
        alert = self.agents.get_agent(CoworkerRole.ALERT)
        if alert:
            alert.assign_task(f"จัดการการแจ้งเตือนระดับ: {alert_level}", "high")
            alert.complete_task()
        return True

    def get_team_status(self):
        return {
            "coworkers": coworker_manager.get_coworker_status(),
            "agents": self.agents.get_all_status(),
            "pending_approvals": len(coworker_manager.approval_queue),
            "recent_activity": len(coworker_manager.activity_log)
        }

team_coordinator = TeamCoordinator()

if __name__ == "__main__":
    logger.info("👥 Testing Team Coordinator")
    status = team_coordinator.get_team_status()
    logger.info(f"Team Status: {status}")