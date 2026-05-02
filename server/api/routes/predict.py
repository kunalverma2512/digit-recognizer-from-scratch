import os
import numpy as np
from fastapi import APIRouter, HTTPException
from neural_network.network import NeuralNetwork
from api.schemas import PredictRequest, PredictResponse, ModelStatusResponse

router = APIRouter()

# ---------------------------------------------------------------------------
# Lazy model loading — the model is loaded from disk once on first request
# and then reused for every subsequent predict call.
# ---------------------------------------------------------------------------
_model = None


def get_model() -> NeuralNetwork:
    """Load the trained model from disk on first call; return cached instance thereafter."""
    global _model
    if _model is None:
        _model = NeuralNetwork()
        _model.load("models/weights.npz")
    return _model


@router.post("/predict", response_model=PredictResponse)
def predict(request: PredictRequest):
    """Accept 784 normalised pixel values and return the predicted digit with confidences.

    Request body:  { "pixels": [784 floats in 0.0–1.0] }
    Response body: { "prediction": int, "confidences": [10 floats] }
    """
    if len(request.pixels) != 784:
        raise HTTPException(
            status_code=400,
            detail="Expected exactly 784 pixel values."
        )

    try:
        model = get_model()
    except FileNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="Model not found. Please train first."
        )

    # Reshape flat list → (784, 1) column vector for forward pass
    X = np.array(request.pixels, dtype=np.float64).reshape(784, 1)
    probs = model.forward(X)   # shape (10, 1)

    prediction = int(np.argmax(probs, axis=0)[0])
    confidences = probs.flatten().tolist()

    return PredictResponse(prediction=prediction, confidences=confidences)


@router.get("/model/status", response_model=ModelStatusResponse)
def model_status():
    """Check whether a trained model weight file exists on disk.

    Response body: { "exists": bool, "message": str }
    """
    exists = os.path.exists("models/weights.npz")
    return ModelStatusResponse(
        exists=exists,
        message="Model ready" if exists else "No trained model found. Run training first."
    )
