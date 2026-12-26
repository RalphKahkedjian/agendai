from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers import bookings, businesses, chat, hours, services, slots

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(businesses.router)
app.include_router(services.router)
app.include_router(hours.router)
app.include_router(slots.router)
app.include_router(bookings.router)
app.include_router(chat.router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "healthy"}
