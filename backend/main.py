from fastapi import FastAPI

app = FastAPI(
    title="Fit4Life API",
    description="Gym Management System API",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "message": "Welcome to Fit4Life!",
        "status": "API is running"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}