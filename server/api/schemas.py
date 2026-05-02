from pydantic import BaseModel
from typing import List


class PredictRequest(BaseModel):
    pixels: List[float]   # exactly 784 values, 0.0 to 1.0


class PredictResponse(BaseModel):
    prediction: int              # digit 0-9
    confidences: List[float]     # 10 values, sum to ~1.0


class ModelStatusResponse(BaseModel):
    exists: bool
    message: str


class TrainAuthRequest(BaseModel):
    key_hash: str  # SHA-256 hex digest of the 9-digit PIN (raw PIN never transmitted)


class TrainAuthResponse(BaseModel):
    token: str       # UUID one-time stream token
    expires_in: int  # seconds until token expires
