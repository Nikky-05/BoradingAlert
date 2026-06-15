# BoardingAlert

Production-ready Phase 1 Travel Ticket & Boarding Pass Management System.

The backend uses Google Sheets as the source of truth, refreshes the sheet cache every 5 minutes, checks the next 48 hours every hour, and sends admin alerts through an extensible notification layer. The frontend is a React admin dashboard for operations teams to monitor upcoming, pending, and missed boarding pass work.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Axios, React Router
- Backend: FastAPI, Google Sheets API, APScheduler, Pandas
- Notifications: SMTP email and WhatsApp provider abstraction
- Deployment: Vercel frontend, Docker/VPS backend

## Google Sheet

Configured sheet:

`https://docs.google.com/spreadsheets/d/1dni92iE1rySzdKiYh6YQLyEnbIgs7F56CiF6VR_i91o/edit?gid=0#gid=0`

Required columns:

```text
Booking_ID
Passenger_Name
Email
Mobile
Flight_Date
Flight_Time
Airline
PNR
Source
Destination
Ticket_Status
Boarding_Pass_Sent
Boarding_Pass_Sent_Date
Remarks
```

Share the sheet with the Google service account email using Editor access. The backend updates `Boarding_Pass_Sent` and `Boarding_Pass_Sent_Date` directly in the sheet.

## Backend Setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Set either:

- `GOOGLE_APPLICATION_CREDENTIALS=./service-account.json`
- `GOOGLE_SERVICE_ACCOUNT_JSON={...full service account json...}`

Start the API:

```bash
uvicorn app.main:app --reload
```

Open API docs:

```text
http://localhost:8000/docs
```

Run backend smoke tests:

```bash
python -m unittest discover -s tests
```

## Frontend Setup

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open:

```text
http://localhost:5173
```

## Docker Backend

```bash
copy backend\.env.example backend\.env
docker compose up --build -d
```

The backend is exposed on:

```text
http://localhost:8000
```

## Production Checklist

Before setting `ENVIRONMENT=production`, confirm:

- `GOOGLE_SHEET_ID` points to the live operations sheet.
- The Google Sheet has the exact required columns in row 1.
- The sheet is shared with the service account using Editor access.
- One Google credential option is set: `GOOGLE_APPLICATION_CREDENTIALS` or `GOOGLE_SERVICE_ACCOUNT_JSON`.
- `ADMIN_EMAIL`, `SMTP_HOST`, `SMTP_USERNAME`, `SMTP_PASSWORD`, and `SMTP_FROM_EMAIL` are configured.
- `CORS_ORIGINS` includes the deployed Vercel frontend URL.
- `VITE_API_BASE_URL` is set in Vercel to the deployed backend URL.

In production, the backend intentionally fails startup if the Google Sheet data source is not configured. In development, it can start without credentials so the UI and API shell can still be reviewed.

## Scheduler Behavior

- Sheet cache refresh: every 5 minutes
- Alert job: every 60 minutes
- Upcoming alert window: flights from now through the next 48 hours
- Missed flights: flight datetime is in the past and `Boarding_Pass_Sent` is not marked as Yes

## Deployment Notes

- Vercel: set `VITE_API_BASE_URL` to your backend URL.
- VPS: deploy the backend container and mount or inject Google service account credentials securely.
- SMTP: use app passwords or provider-specific credentials.
- WhatsApp: the provider abstraction is ready for a Business API implementation once credentials, templates, and provider endpoints are finalized.

## Future-Ready Extension Points

- Replace `GoogleSheetsClient` with a repository implementation for PostgreSQL.
- Add FastAPI authentication dependencies for multi-user and role-based access.
- Add file storage and background jobs for boarding pass upload and passenger delivery.
- Implement `WhatsAppProvider` with Meta Cloud API, Twilio, Gupshup, or another provider.
- Add AI reminder assistant as a notification provider or scheduler job.
