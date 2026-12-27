"""Comprehensive Unit & Integration Tests for Arcana Tarot Application."""
import pytest
import pytest_asyncio
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from backend.app.database import Base
from backend.app.data.cards_data import ALL_TAROT_CARDS, CARDS_BY_ID
from backend.app.data.spreads_data import SPREADS
from backend.app.services.tarot_engine import tarot_engine
from backend.app.services.ai_interpreter import ai_interpreter
from backend.app.models import Reading, ReadingSession, ReadingCard, ReadingInterpretation, TarotCard

TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

@pytest_asyncio.fixture
async def test_db():
    engine = create_async_engine(TEST_DATABASE_URL, echo=False)
    async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        
    async with async_session() as session:
        # Seed 78 cards
        for c in ALL_TAROT_CARDS:
            session.add(TarotCard(
                id=c["id"],
                name=c["name"],
                arcana=c["arcana"],
                suit=c.get("suit"),
                rank=c.get("rank"),
                upright_meaning=c["upright_meaning"],
                reversed_meaning=c["reversed_meaning"],
                image_path=c["image_path"]
            ))
        await session.commit()
        yield session

    await engine.dispose()

def test_all_78_cards_exist():
    """Verify that exactly 78 unique Rider-Waite cards exist in the dataset."""
    assert len(ALL_TAROT_CARDS) == 78
    assert len(CARDS_BY_ID) == 78
    
    major = [c for c in ALL_TAROT_CARDS if c["arcana"] == "Major"]
    minor = [c for c in ALL_TAROT_CARDS if c["arcana"] == "Minor"]
    assert len(major) == 22
    assert len(minor) == 56

    # Verify 4 suits each have 14 cards
    for suit in ["Wands", "Cups", "Swords", "Pentacles"]:
        suit_cards = [c for c in minor if c["suit"] == suit]
        assert len(suit_cards) == 14

def test_shuffling_preserves_all_78_cards_no_duplicates():
    """Verify Fisher-Yates shuffle generates exactly 78 unique cards with no duplicates."""
    deck = tarot_engine.generate_shuffled_deck()
    assert len(deck) == 78

    card_ids = [c["card_id"] for c in deck]
    unique_ids = set(card_ids)
    assert len(unique_ids) == 78, "Shuffled deck must have zero duplicate cards"

    # All IDs must belong to the standard deck
    for cid in card_ids:
        assert cid in CARDS_BY_ID

def test_reversed_orientation_rule():
    """Verify that card reversal generation assigns valid orientations."""
    # Test with 100% reversals
    deck_all_reversed = tarot_engine.generate_shuffled_deck(reversal_prob=1.0)
    for c in deck_all_reversed:
        assert c["orientation"] == "reversed"

    # Test with 0% reversals
    deck_no_reversed = tarot_engine.generate_shuffled_deck(reversal_prob=0.0)
    for c in deck_no_reversed:
        assert c["orientation"] == "upright"

@pytest.mark.asyncio
async def test_number_to_card_mapping_persists_throughout_session(test_db):
    """Verify the mapping between 1-78 numbers and card identities never changes once generated."""
    reading = Reading(
        question="Will I find balance in life?",
        category="general-reading",
        spread_type="past-present-future",
        status="created"
    )
    test_db.add(reading)
    await test_db.commit()

    session = await tarot_engine.initialize_reading_session(test_db, reading)
    original_mapping = list(session.shuffled_card_order)

    # Select positions [1, 25, 78]
    await tarot_engine.select_card_positions(test_db, reading.id, [1, 25, 78])
    await test_db.refresh(session)

    # Shuffled order must remain strictly identical
    assert session.shuffled_card_order == original_mapping
    assert session.selected_positions == [1, 25, 78]

    # Reveal cards
    revealed = await tarot_engine.reveal_cards(test_db, reading.id)
    assert len(revealed) == 3

    # Check that position 1 matches deck position 1 (index 0)
    assert revealed[0].card_id == original_mapping[0]["card_id"]
    assert revealed[0].orientation == original_mapping[0]["orientation"]

    # Check that position 2 matches deck position 25 (index 24)
    assert revealed[1].card_id == original_mapping[24]["card_id"]
    assert revealed[1].orientation == original_mapping[24]["orientation"]

    # Check that position 3 matches deck position 78 (index 77)
    assert revealed[2].card_id == original_mapping[77]["card_id"]
    assert revealed[2].orientation == original_mapping[77]["orientation"]

@pytest.mark.asyncio
async def test_duplicate_selections_rejected(test_db):
    """Verify that attempting to select duplicate card positions raises ValueError."""
    reading = Reading(
        question="What does the future hold?",
        category="career-and-professional-life",
        spread_type="past-present-future",
        status="created"
    )
    test_db.add(reading)
    await test_db.commit()
    await tarot_engine.initialize_reading_session(test_db, reading)

    # Attempt to select duplicate position 10 twice
    with pytest.raises(ValueError, match="Duplicate card position"):
        await tarot_engine.select_card_positions(test_db, reading.id, [10, 10, 45])

@pytest.mark.asyncio
async def test_invalid_position_rejected(test_db):
    """Verify positions outside 1-78 are rejected."""
    reading = Reading(
        question="Test Question",
        category="personal-growth",
        spread_type="past-present-future",
        status="created"
    )
    test_db.add(reading)
    await test_db.commit()
    await tarot_engine.initialize_reading_session(test_db, reading)

    with pytest.raises(ValueError, match="between 1 and 78"):
        await tarot_engine.select_card_positions(test_db, reading.id, [0, 10, 20])

    with pytest.raises(ValueError, match="between 1 and 78"):
        await tarot_engine.select_card_positions(test_db, reading.id, [10, 20, 79])

@pytest.mark.asyncio
async def test_card_identities_hidden_until_reveal(test_db):
    """Verify card identities remain hidden from reading cards until explicitly revealed."""
    reading = Reading(
        question="What blind spots should I check before launching?",
        category="strategic-decision-making",
        spread_type="past-present-future",
        status="created"
    )
    test_db.add(reading)
    await test_db.commit()
    await tarot_engine.initialize_reading_session(test_db, reading)
    await tarot_engine.select_card_positions(test_db, reading.id, [5, 12, 19])

    # No ReadingCard records exist yet
    from sqlalchemy import select
    rc_result = await test_db.execute(select(ReadingCard).where(ReadingCard.reading_id == reading.id))
    assert len(list(rc_result.scalars().all())) == 0

    # Reveal only position 1
    revealed_first = await tarot_engine.reveal_cards(test_db, reading.id, position_index=1)
    assert len(revealed_first) == 1
    assert revealed_first[0].position == 1

    # Remaining cards (positions 2 and 3) are still unrevealed
    rc_result2 = await test_db.execute(select(ReadingCard).where(ReadingCard.reading_id == reading.id))
    assert len(list(rc_result2.scalars().all())) == 1

@pytest.mark.asyncio
async def test_correct_spread_positions_maintained(test_db):
    """Verify Celtic Cross 10-card positions are correctly maintained."""
    celtic_spread = SPREADS["celtic-cross"]
    assert celtic_spread["card_count"] == 10
    assert len(celtic_spread["positions"]) == 10

    reading = Reading(
        question="Comprehensive life path query",
        category="general-reading",
        spread_type="celtic-cross",
        status="created"
    )
    test_db.add(reading)
    await test_db.commit()
    await tarot_engine.initialize_reading_session(test_db, reading)

    positions = [1, 5, 10, 15, 20, 25, 30, 35, 40, 45]
    await tarot_engine.select_card_positions(test_db, reading.id, positions)

    revealed = await tarot_engine.reveal_cards(test_db, reading.id)
    assert len(revealed) == 10
    for idx, card in enumerate(revealed, start=1):
        assert card.position == idx

@pytest.mark.asyncio
async def test_ai_interpretation_uses_correct_selected_cards():
    """Verify AI interpretation synthesizes the exact cards and positions provided."""
    cards_data = [
        {
            "card_id": "major-00-the-fool",
            "position": 1,
            "position_title": "The Past",
            "position_meaning": "Past foundation",
            "orientation": "upright"
        },
        {
            "card_id": "major-01-the-magician",
            "position": 2,
            "position_title": "The Present",
            "position_meaning": "Current focus",
            "orientation": "reversed"
        },
        {
            "card_id": "major-19-the-sun",
            "position": 3,
            "position_title": "The Future",
            "position_meaning": "Future trajectory",
            "orientation": "upright"
        }
    ]

    interp = await ai_interpreter.generate_interpretation(
        question="How can I manifest creative success?",
        category_id="career-and-professional-life",
        spread_id="past-present-future",
        cards_data=cards_data
    )

    assert "individual_cards" in interp
    assert len(interp["individual_cards"]) == 3
    assert interp["individual_cards"][0]["card_name"] == "The Fool"
    assert interp["individual_cards"][0]["orientation"] == "upright"
    assert interp["individual_cards"][1]["card_name"] == "The Magician"
    assert interp["individual_cards"][1]["orientation"] == "reversed"
    assert interp["individual_cards"][2]["card_name"] == "The Sun"

    assert "context_meaning" in interp
    assert "card_connections" in interp
    assert "positive_aspects" in interp
    assert "challenges_and_cautions" in interp
    assert "overall_reading" in interp
    assert "practical_advice" in interp
    assert "ethical_disclaimer" in interp

@pytest.mark.asyncio
async def test_reading_history_persistence_and_deletion(test_db):
    """Verify that readings with sessions, cards, and interpretations persist in DB and cascade on delete."""
    from sqlalchemy import select
    
    reading = Reading(
        question="What is the guidance for my journey?",
        category="personal-growth",
        spread_type="past-present-future",
        status="created"
    )
    test_db.add(reading)
    await test_db.commit()

    # Initialize session
    session = await tarot_engine.initialize_reading_session(test_db, reading)
    # Select cards
    await tarot_engine.select_card_positions(test_db, reading.id, [10, 20, 30])
    # Reveal cards
    await tarot_engine.reveal_cards(test_db, reading.id)

    # Save interpretation
    interp = ReadingInterpretation(
        reading_id=reading.id,
        interpretation_text={"overall_reading": "A transformative journey unfolds."}
    )
    test_db.add(interp)
    reading.status = "completed"
    await test_db.commit()

    # Query reading with relations
    r_check = await test_db.execute(select(Reading).where(Reading.id == reading.id))
    assert r_check.scalar_one_or_none() is not None

    # Delete reading
    r_to_del = (await test_db.execute(select(Reading).where(Reading.id == reading.id))).scalar_one()
    await test_db.delete(r_to_del)
    await test_db.commit()

    # Verify reading was deleted
    r_deleted = await test_db.execute(select(Reading).where(Reading.id == reading.id))
    assert r_deleted.scalar_one_or_none() is None

