from fastapi import APIRouter, HTTPException

from ..db import get_json, next_business_id, require_business, set_json
from ..models import BusinessCreate

router = APIRouter(prefix="/businesses", tags=["businesses"])


@router.post("")
def create_business(data: BusinessCreate) -> dict:
    if get_json(f"slug:{data.slug}") is not None:
        raise HTTPException(status_code=409, detail="Slug already taken")

    new_id = next_business_id()
    set_json(f"biz:{new_id}:profile", data.model_dump())
    set_json(f"slug:{data.slug}", {"business_id": new_id})
    return {"id": new_id, **data.model_dump()}


@router.get("/{business_id}")
def get_business(business_id: int) -> dict:
    profile = require_business(business_id)

    return {"id": business_id, **profile}
