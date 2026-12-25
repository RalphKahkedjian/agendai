from fastapi import APIRouter

from ..db import get_json, require_business, set_json
from ..models import WeekHours

router = APIRouter(prefix="/businesses/{business_id}/hours", tags=["hours"])


@router.put("")
def set_hours(business_id: int, data: WeekHours) -> dict:
    require_business(business_id)

    set_json(f"biz:{business_id}:hours", data.model_dump())
    return data.model_dump()


@router.get("")
def get_hours(business_id: int) -> dict:
    require_business(business_id)
    hours = get_json(f"biz:{business_id}:hours")

    if hours is None:
        return WeekHours().model_dump()

    return hours
