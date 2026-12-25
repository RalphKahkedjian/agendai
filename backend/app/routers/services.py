from fastapi import APIRouter, HTTPException

from ..db import get_json, list_json, require_business, set_json
from ..models import ServiceCreate

router = APIRouter(prefix="/businesses/{business_id}/services", tags=["services"])


@router.post("")
def create_service(business_id: int, data: ServiceCreate) -> dict:

    require_business(business_id)

    business_service = get_json(f"biz:{business_id}:service:{data.id}")
    if business_service is not None:
        raise HTTPException(status_code=409, detail="Service already exists")

    set_json(f"biz:{business_id}:service:{data.id}", data.model_dump())
    return data.model_dump()


@router.get("")
def list_services(business_id: int) -> list[dict]:
    require_business(business_id)

    return list_json(f"biz:{business_id}:service:")
