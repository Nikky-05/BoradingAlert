from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.models.booking import Booking, DashboardStats, SearchResponse
from app.services.booking_service import BookingService, get_booking_service

router = APIRouter(prefix="/api", tags=["Travel Management"])


@router.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/dashboard/stats", response_model=DashboardStats)
def dashboard_stats(
    service: BookingService = Depends(get_booking_service),
) -> DashboardStats:
    return service.get_dashboard_stats()


@router.get("/flights/upcoming", response_model=list[Booking])
def upcoming_flights(
    service: BookingService = Depends(get_booking_service),
) -> list[Booking]:
    return service.get_upcoming_flights()


@router.get("/flights/pending", response_model=list[Booking])
def boarding_pending(
    service: BookingService = Depends(get_booking_service),
) -> list[Booking]:
    return service.get_boarding_pending()


@router.get("/flights/missed", response_model=list[Booking])
def missed_flights(
    service: BookingService = Depends(get_booking_service),
) -> list[Booking]:
    return service.get_missed_flights()


@router.get("/search", response_model=SearchResponse)
def search_bookings(
    q: str = Query(..., min_length=1, description="Search by passenger, mobile, email, PNR, or airline"),
    service: BookingService = Depends(get_booking_service),
) -> SearchResponse:
    results = service.search(q)
    return SearchResponse(query=q, count=len(results), results=results)


@router.put("/boarding/{booking_id}", response_model=Booking)
def mark_boarding_pass_sent(
    booking_id: str,
    service: BookingService = Depends(get_booking_service),
) -> Booking:
    booking = service.mark_boarding_pass_sent(booking_id)
    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Booking '{booking_id}' was not found.",
        )
    return booking


@router.post("/refresh", response_model=list[Booking])
def refresh_sheet_cache(
    service: BookingService = Depends(get_booking_service),
) -> list[Booking]:
    return service.refresh_cache()
