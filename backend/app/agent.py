from datetime import date, datetime
from zoneinfo import ZoneInfo

from fastapi import HTTPException
from google.genai import types

from .db import get_json, list_json
from .llm import MODEL, client
from .models import BookingCreate
from .routers.bookings import cancel_booking, create_booking
from .routers.slots import compute_free_slots


def make_tools(business_id: int) -> list:
    def list_services() -> list[dict]:
        """
        List the services this business offers, with their length in minutes and price.
        """
        print("[tool] list_services()")
        return list_json(f"biz:{business_id}:service:")

    def list_free_slots(day: str, service_id: str) -> dict:
        """
        List free start times for a service on a day. day is YYYY-MM-DD.
        """
        print(f"[tool] list_free_slots(day={day}, service_id={service_id})")
        try:
            slots = compute_free_slots(business_id, date.fromisoformat(day), service_id)
            return {"slots": slots}
        except HTTPException as e:
            return {"error": e.detail}
        except ValueError as e:
            return {"error": str(e)}

    def book(
        day: str, start: str, service_id: str, customer_name: str, customer_phone: str
    ) -> dict:
        """
        Book an appointment. day is YYYY-MM-DD, start is HH:MM and must be one of the free slots.
        """
        print(
            f"[tool] book(day={day}, start={start}, service_id={service_id}, name={customer_name}, phone={customer_phone})"
        )
        try:
            booking = create_booking(
                business_id,
                BookingCreate(
                    day=day,
                    start=start,
                    service=service_id,
                    customer_name=customer_name,
                    customer_phone=customer_phone,
                ),
            )
            return {
                "status": "booked",
                "message": "The appointment is confirmed. Tell the customer it is booked.",
                "booking": booking,
            }
        except HTTPException as e:
            return {"error": e.detail}
        except ValueError as e:
            return {"error": str(e)}

    def cancel(day: str, start: str, customer_phone: str) -> dict:
        """
        Cancel an existing appointment.

        day is YYYY-MM-DD and start is HH:MM, the start time of the booking, customer_phone must be the phone number used when booking: ask the customer for it before calling this tool.
        """

        print(f"[tool] cancel(day={day}, start={start}, phone={customer_phone})")
        booking = get_json(f"biz:{business_id}:booking:{day}:{start}")

        if booking is None:
            return {"error": "Booking not found"}

        if booking["customer_phone"] != customer_phone:
            return {"error": "Phone number does not match"}

        cancel_booking(business_id, date.fromisoformat(day), start)
        return {"status": "cancelled"}

    return [list_services, list_free_slots, book, cancel]


def build_instructions(business_id: int) -> str:
    profile = get_json(f"biz:{business_id}:profile")
    today = datetime.now(ZoneInfo(profile["timezone"])).date()

    return f"""You are the booking assistant of {profile["name"]}.
Today is {today.isoformat()} ({today.strftime("%A")}). Use it to understand
words like "today", "tomorrow" or "next Monday", and always pass dates to
tools as YYYY-MM-DD.

Rules:
- Only help with appointments at {profile["name"]}. Politely decline anything else.
- Never invent services, prices or times. Use list_services and list_free_slots.
- Before suggesting times, call list_free_slots, and only offer times from its result.
- Before booking, ask for the customer's name and phone number, then confirm
  the service, day and time with them.
- Call book only once per appointment.
- After every tool call, always reply to the customer with the result.
- If a tool returns an error, explain it simply, call list_free_slots again,
  and offer the new free times.
- To cancel, ask for the day, the start time and the phone number used when booking.
- Keep answers short and friendly. Reply in the customer's language.
- When book returns status "booked", the appointment is confirmed. Tell the
  customer right away, and do not check the free slots again.
"""


def start_chat(business_id: int, history: list | None = None):
    return client.chats.create(
        model=MODEL,
        history=history or [],
        config=types.GenerateContentConfig(
            tools=make_tools(business_id),
            system_instruction=build_instructions(business_id),
        ),
    )
