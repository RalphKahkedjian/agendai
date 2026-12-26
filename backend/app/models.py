from datetime import date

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


class DayHours(BaseModel):
    open: str = Field(pattern=r"^\d{2}:\d{2}$")
    close: str = Field(pattern=r"^\d{2}:\d{2}$")


class WeekHours(BaseModel):
    monday: DayHours | None = None
    tuesday: DayHours | None = None
    wednesday: DayHours | None = None
    thursday: DayHours | None = None
    friday: DayHours | None = None
    saturday: DayHours | None = None
    sunday: DayHours | None = None


class BookingCreate(BaseModel):
    day: date
    start: str = Field(pattern=r"^\d{2}:\d{2}$")
    service: str
    customer_name: str
    customer_phone: str


class ChatMessage(BaseModel):
    chat_id: str | None = None
    message: str
