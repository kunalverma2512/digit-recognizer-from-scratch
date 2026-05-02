import os
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import predict, training

load_dotenv()

app = FastAPI(
    title="Neural Network From Scratch API",
    description="A neural network built with NumPy only — no ML frameworks",
    version="1.0.0",
)

_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173")
ALLOWED_ORIGINS = [o.strip() for o in _origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(predict.router)
app.include_router(training.router)


@app.get("/")
def root():
    return {"message": "Neural Network API is running", "docs": "/docs"}
