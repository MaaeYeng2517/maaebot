#!/usr/bin/env python3
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import asyncio
from loguru import logger
from worker.worker import Worker
from team.team import team_coordinator

async def client_loop():
    worker = Worker()
    logger.info("📱 MaaeBot Client started")
    
    while True:
        status = team_coordinator.get_team_status()
        logger.info(f"📊 Team Status: {status['coworkers']} coworkers, {status['pending_approvals']} pending")
        
        team_coordinator.coordinate_research("ข่าวล่าสุด")
        team_coordinator.coordinate_analysis(5)
        team_coordinator.coordinate_report("daily")
        
        await asyncio.sleep(30)

if __name__ == "__main__":
    logger.info("📱 Starting MaaeBot Client")
    asyncio.run(client_loop())