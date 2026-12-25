from fastapi import FastAPI

from .routers import businesses, services

app = FastAPI()
app.include_router(businesses.router)
app.include_router(services.router)

@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "healthy"}
