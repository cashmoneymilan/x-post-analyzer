"""
X Post Analyzer - Backend API

FastAPI backend for scoring tweets against algorithm compliance
and personal taste alignment.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.routers import score, similar, suggest
from app.services.taste_scorer import is_corpus_loaded, get_embedder


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events."""
    # Startup: Pre-load embedding model if available
    print("Starting X Post Analyzer API...")
    try:
        embedder = get_embedder()
        if embedder:
            print("Embedding model loaded successfully")
        else:
            print("Warning: Embedding model not available - taste scoring disabled")
    except Exception as e:
        print(f"Warning: Could not pre-load embedder: {e}")

    if is_corpus_loaded():
        print("Taste corpus loaded successfully")
    else:
        print("Warning: Taste corpus not loaded - taste scoring will return neutral (50)")

    yield

    # Shutdown
    print("Shutting down X Post Analyzer API...")


app = FastAPI(
    title="X Post Analyzer API",
    description="Analyze draft tweets against algorithm compliance and personal taste alignment",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS configuration for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:3002",
        "http://localhost:3003",
        "http://localhost:3004",
        "http://localhost:3005",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3004",
        "https://*.vercel.app",  # Production frontend
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(score.router)
app.include_router(similar.router)
app.include_router(suggest.router)


@app.get("/")
async def root():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": "X Post Analyzer API",
        "version": "1.0.0",
        "corpus_loaded": is_corpus_loaded(),
    }


@app.get("/api/health")
async def health():
    """Detailed health check."""
    return {
        "status": "healthy",
        "corpus_loaded": is_corpus_loaded(),
        "embedder_available": get_embedder() is not None,
    }
