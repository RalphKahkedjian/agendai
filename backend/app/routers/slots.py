from datetime import date

from fastapi import APIRouter, HTTPException

from ..db import get_json, list_json, require_business

router = APIRouter(prefix="/businesses/{business_id}/slots", tags=["slots"])


def to_minutes(time: str) -> int:
    time_split = time.split(":")
    hours = time_split[0]
    minutes = time_split[1]

    return int(hours) * 60 + int(minutes)


def to_time(total_minutes: int) -> str:
    hours = total_minutes // 60
    minutes = total_minutes % 60
    return f"{hours:02d}:{minutes:02d}"


def free_slots(
    open_time: str,
    close_time: str,
    duration: int,
    booked: list[tuple[str, str]],
    step: int = 15,
) -> list[str]:
    start = to_minutes(open_time)
    close = to_minutes(close_time)

    booked_minutes = [
        (to_minutes(b_start), to_minutes(b_end)) for b_start, b_end in booked
    ]

    result = []
    t = start

    while t + duration <= close:
        if not any(
            t < b_end and b_start < t + duration for b_start, b_end in booked_minutes
        ):
            result.append(to_time(t))
        t += step

    return result


@router.get("")
def list_free_slots(business_id: int, day: date, service: str) -> list[str]:
    require_business(business_id)

    service_data = get_json(f"biz:{business_id}:service:{service}")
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

    return free_slots(
        day_hours["open"], day_hours["close"], service_data["minutes"], []
    )
