from datetime import date

from fastapi import APIRouter, HTTPException

from ..db import get_json, list_json, require_business
from ..slots import free_slots

router = APIRouter(prefix="/businesses/{business_id}/slots", tags=["slots"])


def compute_free_slots(business_id: int, day: date, service_id: str) -> list[str]:
    service_data = get_json(f"biz:{business_id}:service:{service_id}")
    if service_data is None:
        raise HTTPException(status_code=404, detail="Service not found")

    weekday = day.strftime("%A").lower()
    hours = get_json(f"biz:{business_id}:hours")
    if hours is None:
        return []

    day_hours = hours[weekday]
    if day_hours is None:
        return []

    bookings = list_json(f"biz:{business_id}:booking:{day.isoformat()}:")
    booked = [(b["start"], b["end"]) for b in bookings]

    return free_slots(
        day_hours["open"], day_hours["close"], service_data["minutes"], booked
    )


@router.get("")
def list_free_slots(business_id: int, day: date, service: str) -> list[str]:
    require_business(business_id)
    return compute_free_slots(business_id, day, service)