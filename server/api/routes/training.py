# api/routes/training.py
import json
import asyncio
import hashlib
import hmac
import os
import threading
import uuid
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse

from neural_network.trainer import train_and_stream
from api.schemas import TrainAuthRequest, TrainAuthResponse

router = APIRouter()
executor = ThreadPoolExecutor(max_workers=1)

# ── Global training guard ──────────────────────────────────────────────────────
_training_active = False

# ── One-time token store: { token_str: expiry_datetime } ──────────────────────
_tokens: dict = {}
_token_lock = threading.Lock()

# Load admin secret hash from environment (set via .env / deployment secret)
_ADMIN_HASH = os.getenv("TRAIN_SECRET_HASH", "").strip().lower()


# ── Security helpers ───────────────────────────────────────────────────────────

def _verify_key_hash(submitted: str) -> bool:
    """
    Compare the submitted SHA-256 hash (sent by browser) against the stored hash.

    Security properties:
    1. Raw PIN is never transmitted — browser hashes it first with SHA-256.
    2. hmac.compare_digest performs a constant-time comparison, preventing
       timing attacks where an attacker could infer the correct hash by
       measuring how long the comparison takes.
    """
    if not _ADMIN_HASH:
        return False
    return hmac.compare_digest(submitted.strip().lower(), _ADMIN_HASH)


def _issue_token() -> str:
    """
    Generate a cryptographically random UUID token valid for 10 minutes.

    One-time use: the token is consumed (removed from the store) when the
    /train/stream endpoint validates it, so replaying the same token fails.
    """
    token = str(uuid.uuid4())
    with _token_lock:
        _tokens[token] = datetime.now(timezone.utc) + timedelta(minutes=10)
    return token


def _consume_token(token: str) -> bool:
    """
    Validate and immediately remove the token (one-time use).
    Returns False if token doesn't exist or has expired.
    """
    with _token_lock:
        expiry = _tokens.pop(token, None)
    if expiry is None:
        return False
    return datetime.now(timezone.utc) < expiry


# ── Auth endpoint ──────────────────────────────────────────────────────────────

@router.post("/train/auth", response_model=TrainAuthResponse)
async def authenticate_admin(request: TrainAuthRequest):
    """
    Step 1 of 2: Validate admin PIN hash → issue one-time stream token.

    Full security flow:
      Browser  →  SHA-256(PIN)  →  POST /train/auth  →  Server
      Server   →  hmac.compare_digest(hash, stored_hash)
      Server   →  uuid4 token (10 min TTL, single-use)  →  Browser
      Browser  →  GET /train/stream?token=<uuid>

    Why this design:
    - Raw PIN never leaves the browser (SHA-256 is one-way)
    - Constant-time comparison prevents timing side-channel attacks
    - One-time token means intercepted tokens cannot be reused
    """
    if not _verify_key_hash(request.key_hash):
        # Return generic message to avoid confirming whether the hash format was correct
        raise HTTPException(status_code=401, detail="Invalid admin key.")

    token = _issue_token()
    return TrainAuthResponse(token=token, expires_in=600)


# ── Training stream endpoint ───────────────────────────────────────────────────

@router.get("/train/stream")
async def stream_training(
    token: str = Query(..., description="One-time auth token from POST /train/auth")
):
    """
    Step 2 of 2: Validate one-time token → stream training progress as SSE.

    The token is consumed immediately on validation so it cannot be reused.
    """
    global _training_active

    if not _consume_token(token):
        raise HTTPException(status_code=401, detail="Invalid or expired token. Request a new one.")

    if _training_active:
        raise HTTPException(status_code=409, detail="Training is already in progress.")

    queue = asyncio.Queue()
    loop = asyncio.get_event_loop()

    def run_training():
        global _training_active
        _training_active = True
        try:
            for progress in train_and_stream():
                loop.call_soon_threadsafe(queue.put_nowait, progress)
        except Exception as e:
            err_payload = {"error": str(e), "done": True}
            loop.call_soon_threadsafe(queue.put_nowait, err_payload)
        finally:
            _training_active = False
            loop.call_soon_threadsafe(queue.put_nowait, None)

    executor.submit(run_training)

    async def event_generator():
        while True:
            progress = await queue.get()
            if progress is None:
                break
            yield f"data: {json.dumps(progress)}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )
