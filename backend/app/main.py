from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router
from app.config import get_settings
from app.logging_config import configure_logging
from app.scheduler.jobs import scheduler_lifespan
from app.services.booking_service import get_booking_service

settings = get_settings()
configure_logging(settings)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    service = get_booking_service()
    data_source_errors = service.data_source_errors()
    data_source_ready = not data_source_errors

    if data_source_ready:
        try:
            service.refresh_cache()
        except Exception:
            logger.exception("Initial Google Sheet cache refresh failed.")
            if settings.is_production:
                raise
    else:
        message = "; ".join(data_source_errors)
        if settings.is_production:
            raise RuntimeError(f"Production startup blocked: {message}.")
        logger.warning("Google Sheets data source is not configured: %s.", message)

    scheduler = scheduler_lifespan(service, enabled=data_source_ready)
    scheduler.start()
    logger.info("Scheduler started.")
    try:
        yield
    finally:
        scheduler.shutdown(wait=False)
        logger.info("Scheduler stopped.")


app = FastAPI(
    title="Travel Ticket & Boarding Pass Management API",
    description="FastAPI backend for Google Sheets driven travel operations and boarding pass alerts.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)
