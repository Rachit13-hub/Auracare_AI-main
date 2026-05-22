import os
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from preprocessing import preprocess_image
from skin_analyzer import analyzer


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load ML models once at startup before serving any requests."""
    analyzer.load_models()
    yield


app = FastAPI(
    title="AuraCare ML Service",
    version="1.0.0",
    lifespan=lifespan,
)

_default_origins = "http://localhost:5000,http://localhost:5173,http://127.0.0.1:5000,http://127.0.0.1:5173"
_allowed_origins = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", _default_origins).split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


class AnalyzeRequest(BaseModel):
    image: str  # raw base64 string (with or without data URI prefix)


@app.get("/health")
def health():
    return {
        "status": "ok",
        "models_loaded": analyzer.ready,
        "version": "1.0.0",
    }


@app.post("/analyze")
async def analyze(req: AnalyzeRequest):
    if not analyzer.ready:
        raise HTTPException(
            status_code=503,
            detail=(
                "ML models not loaded. "
                "Place skin_type_model.h5 and concern_model.h5 in ml/models/ "
                "then restart the service."
            ),
        )

    start = time.perf_counter()

    try:
        tensor, metadata = preprocess_image(req.image)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    result = analyzer.infer(tensor, metadata)
    result["metadata"]["processingTime"] = int((time.perf_counter() - start) * 1000)

    # ── Debug log — remove after verification ──────────────────────────────
    print("\n" + "="*50)
    print(f"[ML] Skin type : {result['skinType']} ({result['skinTypeConfidence']}%)")
    print(f"[ML] Health score: {result['healthScore']}")
    print(f"[ML] Face detected: {result['metadata']['faceDetected']}")
    print(f"[ML] Concerns ({len(result['concerns'])}):")
    for c in result['concerns']:
        print(f"      {c['name']:<22} severity={c['severity']}%  confidence={c['confidence']}%")
    print(f"[ML] Processing time: {result['metadata']['processingTime']}ms")
    print("="*50)
    # ───────────────────────────────────────────────────────────────────────

    return result
