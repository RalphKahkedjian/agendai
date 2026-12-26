import threading

from fastapi import APIRouter, HTTPException

from ..db import get_json, set_json, require_business
from ..models import BookingCreate
from ..slots import to_minutes, to_time
from .slots import compute_free_slots

router = APIRouter(prefix="/businesses/{business_id}/bookings", tags=["bookings"])

_booking_lock = threading.Lock()


@router.post("", status_code=201)
def create_booking(business_id: int, data: BookingCreate) -> dict:
    require_business(business_id)
    with _booking_lock:
        slots = compute_free_slots(business_id, data.day, data.service)
        if data.start not in slots:
            raise HTTPException(status_code=409, detail="Slot not available")

        service_data = get_json(f"biz:{business_id}:service:{data.service}")
        minutes = service_data["minutes"]

        end = to_time(to_minutes(data.start) + minutes)

        booking = {
            "start": data.start,
            "end": end,
            "service": data.service,
            "minutes": minutes,
            "customer_name": data.customer_name,
            "customer_phone": data.customer_phone,
            "status": "confirmed",
        }

        set_json(f"biz:{business_id}:booking:{data.day.isoformat()}:{data.start}", booking)
        return booking
