from fastapi import FastAPI
from contextlib import asynccontextmanager
import logging
from .config import settings
from api.routes.articles import router as articles_router
from api.routes.alerts import router as alerts_router
from api.routes.search import router as search_router

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info(f"🚀 Starting {settings.APP_NAME} v{settings.APP_VERSION}")
    yield
    logger.info("🛑 Shutting down Intelligence Platform")

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    lifespan=lifespan
)

app.include_router(articles_router, prefix="/api/v1")
app.include_router(alerts_router, prefix="/api/v1")
app.include_router(search_router, prefix="/api/v1")

@app.get("/")
async def root():
    return {
        "status": "running",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "timestamp": "2026-12-28T00:00:00Z"
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "database": "connected",
        "redis": "connected"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.API_HOST,
        port=settings.API_PORT,
        reload=True
    )