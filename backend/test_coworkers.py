from ai_coworkers import coworker_manager, AICoworker, CoworkerRole
from loguru import logger

def test_coworker_system():
    logger.info("🚀 Testing AI Coworkers System")
    logger.info("=" * 60)

    status = coworker_manager.get_status_report()
    logger.info(f"📊 System Status:")
    logger.info(f"  - Total Coworkers: {status['total_coworkers']}")
    logger.info(f"  - Active Coworkers: {status['active_coworkers']}")
    logger.info(f"  - Total Skills: {status['total_skills']}")
    logger.info(f"  - Total Routines: {status['total_routines']}")

    coworkers = coworker_manager.list_coworkers()
    logger.info(f"\n👥 AI Coworkers Team:")
    for c in coworkers:
        logger.info(f"  • {c.name} ({c.role.value}) - {c.description}")
        logger.info(f"    Skills: {', '.join(c.skills)}")
        logger.info(f"    Tools: {', '.join(c.tools)}")

    logger.info(f"\n📋 Scheduled Routines:")
    for r in coworker_manager.routines:
        logger.info(f"  • {r.name}: {r.task} (cron: {r.cron_expression})")

    researcher_id = "researcher_001"
    logger.info(f"\n📝 Assigning task to {researcher_id}...")
    success = coworker_manager.assign_task(
        researcher_id,
        "รวบรวมข่าวจาก BBC Thai และ TechCrunch",
        {"sources": ["BBC Thai", "TechCrunch"], "limit": 20}
    )
    if success:
        logger.info(f"✅ Task assigned successfully")

    coworker_manager.complete_task(researcher_id, {"articles_collected": 34, "new_articles": 12})

    analyst_id = "analyst_001"
    coworker_manager.assign_task(
        analyst_id,
        "วิเคราะห์บทความใหม่ 12 รายการ",
        {"priority": "high", "min_confidence": 0.7}
    )
    coworker_manager.complete_task(analyst_id, {"analyzed": 12, "critical": 2, "high": 3})

    alert_id = "alert_001"
    coworker_manager.assign_task(
        alert_id,
        "ตรวจสอบและส่งแจ้งเตือนเหตุการณ์สำคัญ",
        {"critical_count": 2, "urgent": True}
    )

    final_status = coworker_manager.get_status_report()
    logger.info(f"\n" + "=" * 60)
    logger.info(f"📊 Final System Status:")
    logger.info(f"  - Active Coworkers: {final_status['active_coworkers']}")
    logger.info(f"  - Pending Approvals: {final_status['pending_approvals']}")
    logger.info(f"  - Recent Activity: {len(final_status['recent_activity'])} entries")

    logger.info(f"\n✅ AI Coworkers System Test Completed Successfully!")

if __name__ == "__main__":
    test_coworker_system()