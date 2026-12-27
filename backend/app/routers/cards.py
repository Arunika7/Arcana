"""API router for Tarot Cards, Spreads, and Categories."""
from typing import Optional
from fastapi import APIRouter, HTTPException, Query
from backend.app.data.cards_data import ALL_TAROT_CARDS, CARDS_BY_ID
from backend.app.data.spreads_data import SPREADS, SPREADS_LIST
from backend.app.data.categories_data import CATEGORIES, CATEGORIES_BY_ID
from backend.app.schemas import CardResponse, SpreadSchema, CategorySchema

router = APIRouter(tags=["cards"])

@router.get("/cards", response_model=list[CardResponse])
def get_all_cards(
    arcana: Optional[str] = Query(None, description="Filter by Major or Minor"),
    suit: Optional[str] = Query(None, description="Filter by Wands, Cups, Swords, Pentacles"),
    search: Optional[str] = Query(None, description="Search cards by name or meaning")
):
    """Retrieve all 78 Rider-Waite cards with optional filters."""
    cards = ALL_TAROT_CARDS
    if arcana:
        cards = [c for c in cards if c["arcana"].lower() == arcana.lower()]
    if suit:
        cards = [c for c in cards if c.get("suit") and c["suit"].lower() == suit.lower()]
    if search:
        s = search.lower()
        cards = [
            c for c in cards
            if s in c["name"].lower()
            or s in c["upright_meaning"].lower()
            or s in c["reversed_meaning"].lower()
        ]
    return cards

@router.get("/cards/{card_id}", response_model=CardResponse)
def get_card_by_id(card_id: str):
    """Retrieve detailed metadata for a single card by its unique identifier."""
    card = CARDS_BY_ID.get(card_id)
    if not card:
        raise HTTPException(status_code=404, detail=f"Card '{card_id}' not found")
    return card

@router.get("/spreads", response_model=list[SpreadSchema])
def get_spreads():
    """List all available Tarot spreads with position metadata."""
    return SPREADS_LIST

@router.get("/spreads/{spread_id}", response_model=SpreadSchema)
def get_spread_by_id(spread_id: str):
    """Retrieve position definitions for a specific Tarot spread."""
    spread = SPREADS.get(spread_id)
    if not spread:
        raise HTTPException(status_code=404, detail=f"Spread '{spread_id}' not found")
    return spread

@router.get("/categories", response_model=list[CategorySchema])
def get_categories():
    """List all supported reading categories and recommended spreads."""
    return CATEGORIES
