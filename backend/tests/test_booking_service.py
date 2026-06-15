from datetime import datetime, timedelta
import unittest
from zoneinfo import ZoneInfo

from app.models.booking import Booking
from app.services.booking_service import BookingService


TZ = ZoneInfo("Asia/Kolkata")


def make_booking(
    booking_id: str,
    *,
    passenger_name: str = "Passenger One",
    airline: str = "Indigo",
    pnr: str = "PNR123",
    flight_datetime: datetime,
    boarding_pass_sent: str = "No",
) -> Booking:
    return Booking.model_validate(
        {
            "Booking_ID": booking_id,
            "Passenger_Name": passenger_name,
            "Email": f"{booking_id.lower()}@example.com",
            "Mobile": "9999999999",
            "Flight_Date": flight_datetime.date(),
            "Flight_Time": flight_datetime.time(),
            "Airline": airline,
            "PNR": pnr,
            "Source": "DEL",
            "Destination": "BOM",
            "Ticket_Status": "Confirmed",
            "Boarding_Pass_Sent": boarding_pass_sent,
            "Boarding_Pass_Sent_Date": None,
            "Remarks": "",
            "flight_datetime": flight_datetime.replace(tzinfo=None),
            "row_number": 2,
        }
    )


class FakeSheetsClient:
    def __init__(self, bookings: list[Booking]) -> None:
        self.bookings = bookings
        self.marked_booking_id: str | None = None

    def read_bookings(self) -> list[Booking]:
        return list(self.bookings)

    def mark_boarding_pass_sent(self, booking_id: str) -> Booking | None:
        self.marked_booking_id = booking_id
        for index, booking in enumerate(self.bookings):
            if booking.booking_id == booking_id:
                updated = booking.model_copy(update={"boarding_pass_sent": "Yes"})
                self.bookings[index] = updated
                return updated
        return None

    def configuration_errors(self) -> list[str]:
        return []

    def is_configured(self) -> bool:
        return True


class FakeNotificationService:
    def __init__(self) -> None:
        self.sent: list[list[Booking]] = []

    def send_upcoming_flights_alert(self, bookings: list[Booking]) -> None:
        self.sent.append(list(bookings))


class FixedClockBookingService(BookingService):
    def __init__(self, sheets_client: FakeSheetsClient, notifications: FakeNotificationService, now: datetime) -> None:
        super().__init__(sheets_client, notifications)
        self.fixed_now = now

    def _now(self) -> datetime:
        return self.fixed_now


class BookingServiceTest(unittest.TestCase):
    def setUp(self) -> None:
        self.now = datetime(2026, 6, 15, 9, 0, tzinfo=TZ)
        self.within_48h = make_booking("B1", flight_datetime=self.now + timedelta(hours=24))
        self.after_48h = make_booking("B2", flight_datetime=self.now + timedelta(hours=49))
        self.past_pending = make_booking("B3", flight_datetime=self.now - timedelta(hours=2), passenger_name="Past Pax")
        self.past_sent = make_booking(
            "B4",
            flight_datetime=self.now - timedelta(days=1),
            passenger_name="Sent Pax",
            boarding_pass_sent="Yes",
        )
        self.sheets = FakeSheetsClient([self.within_48h, self.after_48h, self.past_pending, self.past_sent])
        self.notifications = FakeNotificationService()
        self.service = FixedClockBookingService(self.sheets, self.notifications, self.now)
        self.service.refresh_cache()

    def test_dashboard_stats_use_business_rules(self) -> None:
        stats = self.service.get_dashboard_stats()

        self.assertEqual(stats.total_bookings, 4)
        self.assertEqual(stats.upcoming_flights, 1)
        self.assertEqual(stats.boarding_pending, 3)
        self.assertEqual(stats.missed_flights, 1)

    def test_upcoming_flights_are_limited_to_next_48_hours(self) -> None:
        upcoming = self.service.get_upcoming_flights()

        self.assertEqual([booking.booking_id for booking in upcoming], ["B1"])

    def test_search_matches_supported_fields(self) -> None:
        results = self.service.search("past")

        self.assertEqual([booking.booking_id for booking in results], ["B3"])

    def test_mark_boarding_pass_sent_updates_sheet_and_cache(self) -> None:
        updated = self.service.mark_boarding_pass_sent("B1")

        self.assertIsNotNone(updated)
        self.assertEqual(self.sheets.marked_booking_id, "B1")
        self.assertTrue(updated.is_boarding_sent)
        self.assertTrue(next(booking for booking in self.service.list_bookings() if booking.booking_id == "B1").is_boarding_sent)

    def test_process_alert_queue_sends_upcoming_payload(self) -> None:
        payload = self.service.process_alert_queue()

        self.assertEqual([booking.booking_id for booking in payload.upcoming_flights], ["B1"])
        self.assertEqual([[booking.booking_id for booking in batch] for batch in self.notifications.sent], [["B1"]])


if __name__ == "__main__":
    unittest.main()
