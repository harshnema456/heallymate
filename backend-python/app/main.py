from fastapi import FastAPI, Request, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers import chat, sentiment, coping, escalation

app = FastAPI(
    title="HealyMate AI Service",
    description="Python FastAPI microservice for AI/ML features: sentiment analysis, LLM chat, RAG coping recommendations, crisis escalation detection.",
    version="1.0.0",
    docs_url="/docs" if settings.environment == "development" else None,
    redoc_url=None,
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5000"],  # Only Node.js API, not browser-direct
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "X-API-Key"],
)

# ── Internal API Key Auth ─────────────────────────────────────────────────────
async def verify_api_key(request: Request):
    """Verify internal service-to-service API key on all routes."""
    key = request.headers.get("X-API-Key")
    if not key or key != settings.node_api_secret:
        raise HTTPException(status_code=401, detail="Unauthorized")

# ── Health ────────────────────────────────────────────────────────────────────
@app.get("/health")
async def health():
    return {"status": "ok", "service": "healymate-ai"}

# ── Routers ───────────────────────────────────────────────────────────────────
# All AI routes protected by API key auth
app.include_router(
    chat.router,
    prefix="/ai/chat",
    tags=["Chat"],
    dependencies=[Depends(verify_api_key)],
)
app.include_router(
    sentiment.router,
    prefix="/ai/sentiment",
    tags=["Sentiment"],
    dependencies=[Depends(verify_api_key)],
)
app.include_router(
    coping.router,
    prefix="/ai/coping",
    tags=["Coping"],
    dependencies=[Depends(verify_api_key)],
)
app.include_router(
    escalation.router,
    prefix="/ai/escalation",
    tags=["Escalation"],
    dependencies=[Depends(verify_api_key)],
)
