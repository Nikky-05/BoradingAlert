from datetime import date, datetime, time
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class Booking(BaseModel):
    booking_id: str = Field(alias="Booking_ID")
    passenger_name: str = Field(alias="Passenger_Name")
    email: str | None = Field(default=None, alias="Email")
    mobile: str | None = Field(default=None, alias="Mobile")
    flight_date: date | None = Field(default=None, alias="Flight_Date")
    flight_time: time | None = Field(default=None, alias="Flight_Time")
    airline: str | None = Field(default=None, alias="Airline")
    pnr: str | None = Field(default=None, alias="PNR")
    source: str | None = Field(default=None, alias="Source")
    destination: str | None = Field(default=None, alias="Destination")
    ticket_status: str | None = Field(default=None, alias="Ticket_Status")
    boarding_pass_sent: str = Field(default="No", alias="Boarding_Pass_Sent")
    boarding_pass_sent_date: datetime | None = Field(default=None, alias="Boarding_Pass_Sent_Date")
    remarks: str | None = Field(default=None, alias="Remarks")
    flight_datetime: datetime | None = None
    row_number: int | None = None

    model_config = ConfigDict(populate_by_name=True)

    @property
    def is_boarding_sent(self) -> bool:
        return str(self.boarding_pass_sent).strip().lower() in {"yes", "y", "true", "1", "sent"}

    def searchable_text(self) -> str:
        values: list[Any] = [
            self.passenger_name,
            self.mobile,
            self.email,
            self.pnr,
            self.airline,
        ]
        return " ".join(str(value).lower() for value in values if value)


class DashboardStats(BaseModel):
    total_bookings: int
    upcoming_flights: int
    boarding_pending: int
    missed_flights: int


class SearchResponse(BaseModel):
    query: str
    count: int
    results: list[Booking]


class NotificationPayload(BaseModel):
    generated_at: datetime
    upcoming_flights: list[Booking]
