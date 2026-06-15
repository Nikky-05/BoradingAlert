import logging

from apscheduler.schedulers.background import BackgroundScheduler

from app.config import get_settings
from app.services.booking_service import BookingService

logger = logging.getLogger(__name__)


def scheduler_lifespan(service: BookingService, *, enabled: bool = True) -> BackgroundScheduler:
    settings = get_settings()
    scheduler = BackgroundScheduler(timezone=settings.timezone)

    if not enabled:
        logger.warning("Scheduler jobs are disabled because the Google Sheets data source is not configured.")
        return scheduler

    scheduler.add_job(
        service.refresh_cache,
        "interval",
        minutes=settings.sheet_refresh_minutes,
        id="refresh_google_sheet_cache",
        replace_existing=True,
        max_instances=1,
    )
    scheduler.add_job(
        service.process_alert_queue,
        "interval",
        minutes=settings.alert_interval_minutes,
        id="upcoming_flights_alert",
        replace_existing=True,
        max_instances=1,
    )

    logger.info(
        "Registered scheduler jobs: refresh every %s minutes, alerts every %s minutes.",
        settings.sheet_refresh_minutes,
        settings.alert_interval_minutes,
    )
    return scheduler
