from pydantic import BaseModel


class BusinessCreate(BaseModel):
    name: str
    slug: str
    phone: str
    timezone: str = "Asia/Beirut"
