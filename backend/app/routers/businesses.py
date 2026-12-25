from fastapi import FastAPI, APIRouter, HTTPException
from ..models import BusinessCreate
from ..db import get_json, set_json, next_business_id

router = APIRouter(prefix="/businesses", tags=["businesses"])

@router.post("/businesses")
def create_business(data: BusinessCreate) -> dict:
    if get_json(f"slug:{data.slug}") is not None:
        raise HTTPException(status_code=409, detail="Slug already taken")

    new_id = next_business_id()
    set_json(f"biz:{new_id}:profile", data.model_dump())
    set_json(f"slug:{data.slug}", {"business_id": new_id})
    return {"id": new_id, **data.model_dump()}

@router.get("/businesses")
def get_business(business_id: int) -> dict:
    profile = get_json(f"biz:{business_id}:profile")
    if profile is None:
        raise HTTPException(status_code=404, detail="Business not found")

    return {"id": business_id, **profile}