#!/usr/bin/env python3
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from loguru import logger
from server.server import run_server

if __name__ == "__main__":
    logger.info("🚀 Starting MaaeBot Server")
    run_server()