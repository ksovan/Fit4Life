from fastapi import FastAPI
from backend.routers.members import router as members_router
from backend.routers.management import router as management_router
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Fit4Life API",
    description="Gym Management System API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(members_router)
app.include_router(management_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to Fit4Life!",
        "status": "API is running"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}