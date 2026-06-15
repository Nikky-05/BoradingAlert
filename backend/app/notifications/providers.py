from abc import ABC, abstractmethod
from email.message import EmailMessage
import logging
import smtplib
from typing import Sequence

from app.config import Settings
from app.models.booking import Booking

logger = logging.getLogger(__name__)


class NotificationProvider(ABC):
    @abstractmethod
    def send_upcoming_flights_alert(self, bookings: Sequence[Booking]) -> None:
        """Send an alert for flights within the next 48 hours."""


class EmailProvider(NotificationProvider):
    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def send_upcoming_flights_alert(self, bookings: Sequence[Booking]) -> None:
        if not bookings:
            return

        required = [
            self.settings.admin_email,
            self.settings.smtp_host,
            self.settings.smtp_username,
            self.settings.smtp_password,
            self.settings.smtp_from_email,
        ]
        if not all(required):
            logger.warning("SMTP settings are incomplete; skipping email notification.")
            return

        body = self._build_body(bookings)
        message = EmailMessage()
        message["Subject"] = "Upcoming Flights Alert"
        message["From"] = self.settings.smtp_from_email
        message["To"] = self.settings.admin_email
        message.set_content(body)

        with smtplib.SMTP(self.settings.smtp_host, self.settings.smtp_port, timeout=30) as server:
            if self.settings.smtp_use_tls:
                server.starttls()
            server.login(self.settings.smtp_username, self.settings.smtp_password)
            server.send_message(message)

        logger.info("Sent email alert for %s upcoming flights.", len(bookings))

    @staticmethod
    def _build_body(bookings: Sequence[Booking]) -> str:
        lines = [
            "The following passengers have flights within the next 48 hours.",
            "",
            "Name | Flight Date | Airline | PNR",
            "---- | ----------- | ------- | ---",
        ]
        for booking in bookings:
            flight_date = booking.flight_datetime or booking.flight_date or ""
            lines.append(
                f"{booking.passenger_name} | {flight_date} | {booking.airline or '-'} | {booking.pnr or '-'}"
            )
        return "\n".join(lines)


class WhatsAppProvider(NotificationProvider):
    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def send_upcoming_flights_alert(self, bookings: Sequence[Booking]) -> None:
        if not bookings or not self.settings.whatsapp_enabled:
            return

        if not all(
            [
                self.settings.whatsapp_api_url,
                self.settings.whatsapp_access_token,
                self.settings.whatsapp_admin_mobile,
            ]
        ):
            logger.warning("WhatsApp settings are incomplete; skipping WhatsApp notification.")
            return

        logger.info(
            "WhatsApp provider is configured as an integration layer. Prepared alert for %s bookings.",
            len(bookings),
        )


class NotificationService:
    def __init__(self, providers: Sequence[NotificationProvider]) -> None:
        self.providers = providers

    def send_upcoming_flights_alert(self, bookings: Sequence[Booking]) -> None:
        for provider in self.providers:
            try:
                provider.send_upcoming_flights_alert(bookings)
            except Exception:
                logger.exception("Notification provider %s failed.", provider.__class__.__name__)
