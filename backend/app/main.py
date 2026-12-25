from fastapi import FastAPI

from .routers import businesses, hours, services

app = FastAPI()
app.include_router(businesses.router)
app.include_router(services.router)
app.include_router(hours.router)

@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "healthy"}
