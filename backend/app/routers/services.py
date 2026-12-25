from fastapi import APIRouter, HTTPException

from ..db import get_json, list_json, set_json
from ..models import ServiceCreate

router = APIRouter(prefix="/businesses/{business_id}/services", tags=["services"])


@router.post("")
def create_service(business_id: int, data: ServiceCreate) -> dict:
    business_profile = get_json(f"biz:{business_id}:profile")
    if business_profile is None:
        raise HTTPException(status_code=404, detail="Business not found")

    business_service = get_json(f"biz:{business_id}:service:{data.id}")
    if business_service is not None:
        raise HTTPException(status_code=409, detail="Service already exists")

    set_json(f"biz:{business_id}:service:{data.id}", data.model_dump())
    return data.model_dump()


@router.get("")
def list_services(business_id: int) -> list[dict]:
    business = get_json(f"biz:{business_id}:profile")
    if business is None:
        raise HTTPException(status_code=404, detail="Business not found")

    return list_json(f"biz:{business_id}:service:")
