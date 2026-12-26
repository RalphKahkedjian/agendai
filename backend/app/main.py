from fastapi import FastAPI

from .routers import bookings, businesses, chat, hours, services, slots

app = FastAPI()
app.include_router(businesses.router)
app.include_router(services.router)
app.include_router(hours.router)
app.include_router(slots.router)
app.include_router(bookings.router)
app.include_router(chat.router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "healthy"}
