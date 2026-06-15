# API Documentation

Base URL:

```text
http://localhost:8000
```

## Health

`GET /api/health`

Returns:

```json
{
  "status": "ok"
}
```

## Dashboard Stats

`GET /api/dashboard/stats`

Returns:

```json
{
  "total_bookings": 0,
  "upcoming_flights": 0,
  "boarding_pending": 0,
  "missed_flights": 0
}
```

## Upcoming Flights

`GET /api/flights/upcoming`

Returns bookings whose flight datetime is between now and the next 48 hours.

## Boarding Pass Pending

`GET /api/flights/pending`

Returns bookings where `Boarding_Pass_Sent` is not Yes.

## Missed Flights

`GET /api/flights/missed`

Returns bookings where the flight datetime is in the past and `Boarding_Pass_Sent` is not Yes.

## Search

`GET /api/search?q=indigo`

Searches passenger name, mobile, email, PNR, and airline.

Returns:

```json
{
  "query": "indigo",
  "count": 1,
  "results": []
}
```

## Mark Boarding Pass Sent

`PUT /api/boarding/{booking_id}`

Updates the matching Google Sheet row:

- `Boarding_Pass_Sent = Yes`
- `Boarding_Pass_Sent_Date = current timestamp`

Returns the updated booking.

## Refresh Cache

`POST /api/refresh`

Manually reloads all rows from Google Sheets into the backend in-memory cache.
