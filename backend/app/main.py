from fastapi import FastAPI
from .routers import businesses

app = FastAPI()
app.include_router(businesses.router)

@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "healthy"}
