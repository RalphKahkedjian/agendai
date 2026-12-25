from pydantic import BaseModel, Field


class BusinessCreate(BaseModel):
    name: str
    slug: str
    phone: str
    timezone: str = "Asia/Beirut"


class ServiceCreate(BaseModel):
    id: str
    name: str
    minutes: int = Field(gt=0)
    price: float = Field(ge=0)
