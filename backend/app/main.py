"""Main FastAPI application entrypoint for Arcana Tarot."""
import os
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select

from backend.app.config import settings
from backend.app.database import engine, Base, AsyncSessionLocal
from backend.app.models import TarotCard
from backend.app.data.cards_data import ALL_TAROT_CARDS
from backend.app.routers.cards import router as cards_router
from backend.app.routers.readings import router as readings_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("arcana")

async def seed_tarot_cards_if_needed():
    """Ensure all 78 Tarot cards are seeded and image paths stay synced in the database."""
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(TarotCard))
        existing_cards = {c.id: c for c in result.scalars().all()}

        added_count = 0
        updated_count = 0
        for card in ALL_TAROT_CARDS:
            existing = existing_cards.get(card["id"])
            if existing is None:
                db_card = TarotCard(
                    id=card["id"],
                    name=card["name"],
                    arcana=card["arcana"],
                    suit=card.get("suit"),
                    rank=card.get("rank"),
                    upright_meaning=card["upright_meaning"],
                    reversed_meaning=card["reversed_meaning"],
                    career_interpretation=card.get("career_interpretation"),
                    finance_interpretation=card.get("finance_interpretation"),
                    collaboration_interpretation=card.get("collaboration_interpretation"),
                    general_life_interpretation=card.get("general_life_interpretation"),
                    image_path=card["image_path"],
                )
                session.add(db_card)
                added_count += 1
            else:
                changed = False
                for field in (
                    "upright_meaning",
                    "reversed_meaning",
                    "career_interpretation",
                    "finance_interpretation",
                    "collaboration_interpretation",
                    "general_life_interpretation",
                    "image_path",
                ):
                    if getattr(existing, field) != card.get(field):
                        setattr(existing, field, card.get(field))
                        changed = True
                if changed:
                    updated_count += 1

        if added_count or updated_count:
            await session.commit()
            logger.info(f"Synced Tarot cards: {added_count} added, {updated_count} updated.")
        else:
            logger.info(f"All {len(existing_cards)} Tarot cards already up to date in database.")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create DB tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    await seed_tarot_cards_if_needed()
    yield
    await engine.dispose()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Arcana - Interactive Tarot Reading Web Application with genuine randomization and AI interpretations",
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files directory for card SVGs
static_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "static")
if os.path.exists(static_dir):
    app.mount("/static", StaticFiles(directory=static_dir), name="static")

# Include Routers
app.include_router(cards_router, prefix="/api")
app.include_router(readings_router, prefix="/api")

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Arcana Tarot API",
        "version": settings.VERSION,
        "llm_provider": settings.LLM_PROVIDER,
        "reversals_enabled": settings.ALLOW_REVERSALS,
        "reversal_probability": settings.REVERSAL_PROBABILITY
    }

from typing import Optional
from pydantic import BaseModel, Field

class SettingsUpdate(BaseModel):
    reversal_probability: Optional[float] = Field(default=None, ge=0.0, le=1.0)
    allow_reversals: Optional[bool] = None

@app.get("/api/settings")
def get_settings():
    return {
        "reversal_probability": settings.REVERSAL_PROBABILITY,
        "allow_reversals": settings.ALLOW_REVERSALS,
    }

@app.post("/api/settings")
def update_settings(payload: SettingsUpdate):
    """Update runtime card-draw preferences (AI keys are configured server-side via backend/.env)."""
    if payload.reversal_probability is not None:
        settings.REVERSAL_PROBABILITY = payload.reversal_probability
    if payload.allow_reversals is not None:
        settings.ALLOW_REVERSALS = payload.allow_reversals
    return get_settings()

# Serve built frontend if available
frontend_dist = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "frontend", "dist")
if os.path.exists(frontend_dist):
    frontend_assets = os.path.join(frontend_dist, "assets")
    if os.path.exists(frontend_assets):
        app.mount("/assets", StaticFiles(directory=frontend_assets), name="frontend_assets")

    from fastapi.responses import FileResponse
    from fastapi import HTTPException

    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):
        # Don't intercept API or static requests
        if full_path.startswith("api") or full_path.startswith("static"):
            raise HTTPException(status_code=404, detail="Not Found")
        file_path = os.path.join(frontend_dist, full_path)
        if os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
        index_file = os.path.join(frontend_dist, "index.html")
        if os.path.exists(index_file):
            return FileResponse(index_file)
        raise HTTPException(status_code=404, detail="Not Found")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="127.0.0.1", port=8000, reload=True)
