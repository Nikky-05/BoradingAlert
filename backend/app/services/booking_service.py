from datetime import datetime, timedelta
import logging
from threading import RLock

from zoneinfo import ZoneInfo

from app.config import get_settings
from app.models.booking import Booking, DashboardStats, NotificationPayload
from app.notifications.providers import EmailProvider, NotificationService, WhatsAppProvider
from app.sheets.client import GoogleSheetsClient

logger = logging.getLogger(__name__)


class BookingService:
    def __init__(self, sheets_client: GoogleSheetsClient, notification_service: NotificationService) -> None:
        self.sheets_client = sheets_client
        self.notification_service = notification_service
        self._bookings: list[Booking] = []
        self._lock = RLock()
        self._timezone = ZoneInfo(get_settings().timezone)

    def refresh_cache(self) -> list[Booking]:
        bookings = self.sheets_client.read_bookings()
        with self._lock:
            self._bookings = bookings
        logger.info("Google Sheet cache refreshed with %s bookings.", len(bookings))
        return bookings

    def data_source_errors(self) -> list[str]:
        return self.sheets_client.configuration_errors()

    def is_data_source_configured(self) -> bool:
        return self.sheets_client.is_configured()

    def list_bookings(self) -> list[Booking]:
        with self._lock:
            return list(self._bookings)

    def get_dashboard_stats(self) -> DashboardStats:
        bookings = self.list_bookings()
        return DashboardStats(
            total_bookings=len(bookings),
            upcoming_flights=len(self._upcoming(bookings)),
            boarding_pending=len(self._pending(bookings)),
            missed_flights=len(self._missed(bookings)),
        )

    def get_upcoming_flights(self) -> list[Booking]:
        return self._upcoming(self.list_bookings())

    def get_boarding_pending(self) -> list[Booking]:
        return self._pending(self.list_bookings())

    def get_missed_flights(self) -> list[Booking]:
        return self._missed(self.list_bookings())

    def search(self, query: str) -> list[Booking]:
        needle = query.strip().lower()
        if not needle:
            return []
        return [booking for booking in self.list_bookings() if needle in booking.searchable_text()]

    def mark_boarding_pass_sent(self, booking_id: str) -> Booking | None:
        updated = self.sheets_client.mark_boarding_pass_sent(booking_id)
        if not updated:
            return None
        self.refresh_cache()
        return next((booking for booking in self.list_bookings() if booking.booking_id == booking_id), updated)

    def process_alert_queue(self) -> NotificationPayload:
        upcoming = self.get_upcoming_flights()
        payload = NotificationPayload(generated_at=self._now(), upcoming_flights=upcoming)
        self.notification_service.send_upcoming_flights_alert(upcoming)
        logger.info("Processed alert queue with %s upcoming flights.", len(upcoming))
        return payload

    def _upcoming(self, bookings: list[Booking]) -> list[Booking]:
        now = self._now()
        deadline = now + timedelta(hours=48)
        return sorted(
            [
                booking
                for booking in bookings
                if booking.flight_datetime and now <= self._aware(booking.flight_datetime) <= deadline
            ],
            key=lambda item: item.flight_datetime or datetime.max,
        )

    @staticmethod
    def _pending(bookings: list[Booking]) -> list[Booking]:
        return [booking for booking in bookings if not booking.is_boarding_sent]

    def _missed(self, bookings: list[Booking]) -> list[Booking]:
        now = self._now()
        return [
            booking
            for booking in bookings
            if booking.flight_datetime and self._aware(booking.flight_datetime) < now and not booking.is_boarding_sent
        ]

    def _now(self) -> datetime:
        return datetime.now(self._timezone)

    def _aware(self, value: datetime) -> datetime:
        if value.tzinfo:
            return value.astimezone(self._timezone)
        return value.replace(tzinfo=self._timezone)


_service: BookingService | None = None


def get_booking_service() -> BookingService:
    global _service
    if _service is None:
        settings = get_settings()
        sheets_client = GoogleSheetsClient(settings)
        notification_service = NotificationService(
            providers=[
                EmailProvider(settings),
                WhatsAppProvider(settings),
            ]
        )
        _service = BookingService(sheets_client=sheets_client, notification_service=notification_service)
    return _service
