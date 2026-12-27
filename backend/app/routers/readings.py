"""API router for Tarot Readings lifecycle and interpretation."""
import logging
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from sqlalchemy.orm import selectinload

from backend.app.database import get_db
from backend.app.models import Reading, ReadingSession, ReadingCard, ReadingInterpretation
from backend.app.schemas import (
    ReadingCreateRequest,
    ReadingSelectRequest,
    ReadingRevealRequest,
    ReadingInterpretRequest,
    ReadingDetailResponse,
    ReadingHistoryItem,
    ReadingCardResponse,
    CardResponse,
    ReadingInterpretationResponse
)
from backend.app.data.cards_data import CARDS_BY_ID
from backend.app.data.spreads_data import SPREADS
from backend.app.data.categories_data import CATEGORIES_BY_ID
from backend.app.services.tarot_engine import tarot_engine
from backend.app.services.ai_interpreter import ai_interpreter

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/readings", tags=["readings"])

def _build_reading_response(reading: Reading, session: Optional[ReadingSession] = None) -> ReadingDetailResponse:
    spread_info = SPREADS.get(reading.spread_type, {"name": reading.spread_type, "card_count": 3, "positions": []})
    cat_info = CATEGORIES_BY_ID.get(reading.category, {"name": reading.category})
    positions_map = {p["index"]: p for p in spread_info.get("positions", [])}

    revealed_cards_by_pos = {rc.position: rc for rc in (reading.cards or [])}
    selected_positions = session.selected_positions if session else []

    card_responses = []
    # Build spread positions list
    for idx in range(1, spread_info["card_count"] + 1):
        pos_meta = positions_map.get(idx, {"title": f"Card {idx}", "meaning": ""})
        rc = revealed_cards_by_pos.get(idx)

        if rc:
            card_meta = CARDS_BY_ID.get(rc.card_id)
            card_responses.append(
                ReadingCardResponse(
                    position=idx,
                    position_title=pos_meta["title"],
                    position_meaning=pos_meta["meaning"],
                    orientation=rc.orientation,
                    is_revealed=True,
                    card=CardResponse(**card_meta) if card_meta else None
                )
            )
        else:
            # Card identity remains hidden
            card_responses.append(
                ReadingCardResponse(
                    position=idx,
                    position_title=pos_meta["title"],
                    position_meaning=pos_meta["meaning"],
                    orientation="upright",
                    is_revealed=False,
                    card=None
                )
            )

    interp_response = None
    if reading.interpretation and reading.interpretation.interpretation_text:
        interp_data = reading.interpretation.interpretation_text
        if isinstance(interp_data, str):
            try:
                import json
                interp_data = json.loads(interp_data)
            except Exception:
                interp_data = {}
        try:
            interp_response = ReadingInterpretationResponse(**interp_data)
        except Exception as e:
            logger.error(f"Error parsing interpretation data: {e}")

    return ReadingDetailResponse(
        id=reading.id,
        question=reading.question,
        category=reading.category,
        category_name=cat_info["name"],
        spread_type=reading.spread_type,
        spread_name=spread_info["name"],
        card_count=spread_info["card_count"],
        created_at=reading.created_at,
        status=reading.status,
        session_status=session.session_status if session else "none",
        selected_positions=selected_positions,
        cards=card_responses,
        interpretation=interp_response
    )

@router.post("/create", response_model=ReadingDetailResponse, status_code=status.HTTP_201_CREATED)
async def create_reading(payload: ReadingCreateRequest, db: AsyncSession = Depends(get_db)):
    """
    Step 1-3: Initiates a new reading with category, question, and spread.
    Step 4: Shuffles all 78 cards cryptographically and locks session order on server.
    """
    if payload.spread_type not in SPREADS:
        raise HTTPException(status_code=400, detail=f"Invalid spread type '{payload.spread_type}'")

    reading = Reading(
        question=payload.question.strip(),
        category=payload.category,
        spread_type=payload.spread_type,
        status="created"
    )
    db.add(reading)
    await db.commit()
    await db.refresh(reading)

    # Initialize shuffled deck session
    session = await tarot_engine.initialize_reading_session(db, reading)
    
    # Reload with relations
    res = await db.execute(
        select(Reading)
        .options(selectinload(Reading.cards), selectinload(Reading.session), selectinload(Reading.interpretation))
        .where(Reading.id == reading.id)
    )
    full_reading = res.scalar_one()
    return _build_reading_response(full_reading, session)

@router.post("/{reading_id}/shuffle", response_model=ReadingDetailResponse)
async def reshuffle_deck(reading_id: str, db: AsyncSession = Depends(get_db)):
    """Reshuffles the 78 cards if card selection has not been locked."""
    try:
        session = await tarot_engine.reshuffle_session(db, reading_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    res = await db.execute(
        select(Reading)
        .options(selectinload(Reading.cards), selectinload(Reading.session), selectinload(Reading.interpretation))
        .where(Reading.id == reading_id)
    )
    full_reading = res.scalar_one_or_none()
    if not full_reading:
        raise HTTPException(status_code=404, detail="Reading not found")

    return _build_reading_response(full_reading, session)

@router.post("/{reading_id}/select", response_model=ReadingDetailResponse)
async def select_cards(
    reading_id: str,
    payload: ReadingSelectRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Step 5-6: User selects deck numbers (1-78) or clicks face-down visual cards.
    Validates range, duplicates, and spread size. Locks selection.
    Card identities remain hidden on server.
    """
    try:
        session = await tarot_engine.select_card_positions(
            db, reading_id, payload.selected_positions
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    res = await db.execute(
        select(Reading)
        .options(selectinload(Reading.cards), selectinload(Reading.session), selectinload(Reading.interpretation))
        .where(Reading.id == reading_id)
    )
    full_reading = res.scalar_one()
    return _build_reading_response(full_reading, session)

@router.post("/{reading_id}/reveal", response_model=ReadingDetailResponse)
async def reveal_cards(
    reading_id: str,
    payload: Optional[ReadingRevealRequest] = None,
    db: AsyncSession = Depends(get_db)
):
    """
    Step 7: Reveals cards one by one (by position_index) or all at once.
    Flips the card identities that were predetermined during the shuffle.
    """
    pos_idx = payload.position_index if payload else None
    try:
        await tarot_engine.reveal_cards(db, reading_id, pos_idx)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    res = await db.execute(
        select(Reading)
        .options(selectinload(Reading.cards), selectinload(Reading.session), selectinload(Reading.interpretation))
        .where(Reading.id == reading_id)
    )
    full_reading = res.scalar_one()
    return _build_reading_response(full_reading, full_reading.session)

@router.post("/{reading_id}/interpret", response_model=ReadingDetailResponse)
async def generate_interpretation(
    reading_id: str,
    payload: Optional[ReadingInterpretRequest] = None,
    db: AsyncSession = Depends(get_db)
):
    """
    Step 8: Generates comprehensive AI interpretation for the revealed cards.
    Ensures ethical guidelines, structured format, and persistence.
    """
    res = await db.execute(
        select(Reading)
        .options(selectinload(Reading.cards), selectinload(Reading.session), selectinload(Reading.interpretation))
        .where(Reading.id == reading_id)
    )
    reading = res.scalar_one_or_none()
    if not reading:
        raise HTTPException(status_code=404, detail="Reading not found")

    if not reading.cards:
        raise HTTPException(status_code=400, detail="Cannot interpret reading before cards are revealed")

    # If already interpreted, return existing
    if reading.interpretation and reading.interpretation.interpretation_text:
        return _build_reading_response(reading, reading.session)

    spread_info = SPREADS.get(reading.spread_type, {"positions": []})
    pos_map = {p["index"]: p for p in spread_info.get("positions", [])}

    cards_data = []
    for rc in reading.cards:
        pos_meta = pos_map.get(rc.position, {"title": f"Card {rc.position}", "meaning": ""})
        cards_data.append({
            "card_id": rc.card_id,
            "position": rc.position,
            "position_title": pos_meta["title"],
            "position_meaning": pos_meta["meaning"],
            "orientation": rc.orientation
        })

    provider = payload.provider if payload else None
    api_key = payload.api_key if payload else None

    interp_dict = await ai_interpreter.generate_interpretation(
        question=reading.question,
        category_id=reading.category,
        spread_id=reading.spread_type,
        cards_data=cards_data,
        provider_override=provider,
        api_key_override=api_key
    )

    interp_record = ReadingInterpretation(
        reading_id=reading.id,
        interpretation_text=interp_dict
    )
    reading.interpretation = interp_record
    db.add(interp_record)
    reading.status = "completed"
    if reading.session:
        reading.session.session_status = "completed"

    await db.commit()
    await db.refresh(reading)

    # Re-fetch full reading
    res_updated = await db.execute(
        select(Reading)
        .options(selectinload(Reading.cards), selectinload(Reading.session), selectinload(Reading.interpretation))
        .where(Reading.id == reading_id)
    )
    full_reading = res_updated.scalar_one()
    return _build_reading_response(full_reading, full_reading.session)

@router.get("/history", response_model=list[ReadingHistoryItem])
async def get_reading_history(db: AsyncSession = Depends(get_db)):
    """Retrieve history of all previous readings with card previews."""
    stmt = (
        select(Reading)
        .options(selectinload(Reading.cards))
        .order_by(Reading.created_at.desc())
    )
    result = await db.execute(stmt)
    readings = list(result.scalars().all())

    history = []
    for r in readings:
        spread_info = SPREADS.get(r.spread_type, {"name": r.spread_type, "card_count": 3})
        cat_info = CATEGORIES_BY_ID.get(r.category, {"name": r.category})

        preview_cards = []
        for rc in (r.cards or []):
            cm = CARDS_BY_ID.get(rc.card_id, {})
            preview_cards.append({
                "card_id": rc.card_id,
                "name": cm.get("name", rc.card_id),
                "orientation": rc.orientation,
                "position": rc.position,
                "image_path": cm.get("image_path", "")
            })

        history.append(
            ReadingHistoryItem(
                id=r.id,
                question=r.question,
                category=r.category,
                category_name=cat_info["name"],
                spread_type=r.spread_type,
                spread_name=spread_info["name"],
                card_count=spread_info["card_count"],
                created_at=r.created_at,
                status=r.status,
                preview_cards=preview_cards
            )
        )
    return history

@router.get("/{reading_id}", response_model=ReadingDetailResponse)
async def get_reading(reading_id: str, db: AsyncSession = Depends(get_db)):
    """Retrieve details for a single reading."""
    res = await db.execute(
        select(Reading)
        .options(selectinload(Reading.cards), selectinload(Reading.session), selectinload(Reading.interpretation))
        .where(Reading.id == reading_id)
    )
    reading = res.scalar_one_or_none()
    if not reading:
        raise HTTPException(status_code=404, detail="Reading not found")

    return _build_reading_response(reading, reading.session)

@router.delete("/{reading_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_reading(reading_id: str, db: AsyncSession = Depends(get_db)):
    """Permanently delete a reading from history."""
    res = await db.execute(select(Reading).where(Reading.id == reading_id))
    reading = res.scalar_one_or_none()
    if not reading:
        raise HTTPException(status_code=404, detail="Reading not found")

    await db.delete(reading)
    await db.commit()
    return None
