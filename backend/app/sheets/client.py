from datetime import datetime
import json
import logging
from pathlib import Path
from typing import Any

import pandas as pd
from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

from app.config import Settings
from app.models.booking import Booking
from app.utils.date_parser import combine_flight_datetime, parse_date, parse_datetime, parse_time

logger = logging.getLogger(__name__)

EXPECTED_COLUMNS = [
    "Booking_ID",
    "Passenger_Name",
    "Email",
    "Mobile",
    "Flight_Date",
    "Flight_Time",
    "Airline",
    "PNR",
    "Source",
    "Destination",
    "Ticket_Status",
    "Boarding_Pass_Sent",
    "Boarding_Pass_Sent_Date",
    "Remarks",
]

SCOPES = ["https://www.googleapis.com/auth/spreadsheets"]


class GoogleSheetsClient:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self._service = None

    def configuration_errors(self) -> list[str]:
        errors: list[str] = []
        if not self.settings.google_sheet_id:
            errors.append("GOOGLE_SHEET_ID is missing")
        if not (self.settings.google_application_credentials or self.settings.google_service_account_json):
            errors.append("Google service account credentials are missing")
        return errors

    def is_configured(self) -> bool:
        return not self.configuration_errors()

    @property
    def service(self):
        if self._service is None:
            credentials = self._credentials()
            self._service = build("sheets", "v4", credentials=credentials, cache_discovery=False)
        return self._service

    def read_bookings(self) -> list[Booking]:
        try:
            result = (
                self.service.spreadsheets()
                .values()
                .get(spreadsheetId=self.settings.google_sheet_id, range=self.settings.google_sheet_range)
                .execute()
            )
        except HttpError:
            logger.exception("Unable to read Google Sheet.")
            raise

        values = result.get("values", [])
        if not values:
            return []

        headers = values[0]
        rows = values[1:]
        normalized_rows = [self._normalize_row(headers, row, index + 2) for index, row in enumerate(rows)]
        frame = pd.DataFrame(normalized_rows, columns=[*EXPECTED_COLUMNS, "row_number"])
        return [self._row_to_booking(row) for row in frame.to_dict(orient="records") if row.get("Booking_ID")]

    def mark_boarding_pass_sent(self, booking_id: str) -> Booking | None:
        bookings = self.read_bookings()
        booking = next((item for item in bookings if item.booking_id == booking_id), None)
        if not booking or not booking.row_number:
            return None

        now = datetime.now().isoformat(timespec="seconds")
        sent_col = self._column_letter(EXPECTED_COLUMNS.index("Boarding_Pass_Sent") + 1)
        date_col = self._column_letter(EXPECTED_COLUMNS.index("Boarding_Pass_Sent_Date") + 1)
        sheet_name = self.settings.google_sheet_range.split("!", 1)[0]
        update_range = f"{sheet_name}!{sent_col}{booking.row_number}:{date_col}{booking.row_number}"

        try:
            self.service.spreadsheets().values().update(
                spreadsheetId=self.settings.google_sheet_id,
                range=update_range,
                valueInputOption="USER_ENTERED",
                body={"values": [["Yes", now]]},
            ).execute()
        except HttpError:
            logger.exception("Unable to update boarding pass status for booking %s.", booking_id)
            raise

        booking.boarding_pass_sent = "Yes"
        booking.boarding_pass_sent_date = parse_datetime(now)
        return booking

    def _credentials(self):
        if not self.settings.google_sheet_id:
            raise RuntimeError("GOOGLE_SHEET_ID is missing.")

        if self.settings.google_service_account_json:
            info = json.loads(self.settings.google_service_account_json)
            return service_account.Credentials.from_service_account_info(info, scopes=SCOPES)

        if self.settings.google_application_credentials:
            path = Path(self.settings.google_application_credentials)
            return service_account.Credentials.from_service_account_file(path, scopes=SCOPES)

        raise RuntimeError(
            "Google credentials are missing. Set GOOGLE_APPLICATION_CREDENTIALS or GOOGLE_SERVICE_ACCOUNT_JSON."
        )

    @staticmethod
    def _normalize_row(headers: list[str], row: list[str], row_number: int) -> dict[str, Any]:
        source = {header.strip(): row[index] if index < len(row) else "" for index, header in enumerate(headers)}
        normalized = {column: source.get(column, "") for column in EXPECTED_COLUMNS}
        normalized["row_number"] = row_number
        return normalized

    @staticmethod
    def _row_to_booking(row: dict[str, Any]) -> Booking:
        flight_date = parse_date(row.get("Flight_Date"))
        flight_time = parse_time(row.get("Flight_Time"))
        sent_date = parse_datetime(row.get("Boarding_Pass_Sent_Date"))
        payload = {
            **row,
            "Flight_Date": flight_date,
            "Flight_Time": flight_time,
            "Boarding_Pass_Sent_Date": sent_date,
            "flight_datetime": combine_flight_datetime(flight_date, flight_time),
        }
        return Booking.model_validate(payload)

    @staticmethod
    def _column_letter(index: int) -> str:
        letters = ""
        while index:
            index, remainder = divmod(index - 1, 26)
            letters = chr(65 + remainder) + letters
        return letters
