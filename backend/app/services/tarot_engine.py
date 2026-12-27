"""Cryptographically secure Tarot Shuffling and Card Selection Engine."""
import secrets
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from backend.app.config import settings
from backend.app.data.cards_data import ALL_TAROT_CARDS, CARDS_BY_ID
from backend.app.data.spreads_data import SPREADS
from backend.app.models import Reading, ReadingSession, ReadingCard

class TarotEngine:
    def __init__(self):
        # Python's secrets.SystemRandom provides genuine OS-level cryptographic entropy
        self._rng = secrets.SystemRandom()

    def fisher_yates_shuffle(self, items: list) -> list:
        """Fisher-Yates shuffle using SystemRandom."""
        shuffled = list(items)
        n = len(shuffled)
        for i in range(n - 1, 0, -1):
            j = self._rng.randint(0, i)
            shuffled[i], shuffled[j] = shuffled[j], shuffled[i]
        return shuffled

    def generate_shuffled_deck(self, reversal_prob: Optional[float] = None) -> list[dict]:
        """
        Creates a newly shuffled 78-card deck using Fisher-Yates with genuine randomness.
        Each card is paired with its locked orientation (upright or reversed).
        Returns a list of 78 dicts: [{"card_id": str, "orientation": str}]
        """
        if reversal_prob is None:
            reversal_prob = settings.REVERSAL_PROBABILITY if settings.ALLOW_REVERSALS else 0.0

        card_ids = [c["id"] for c in ALL_TAROT_CARDS]
        assert len(card_ids) == 78, "Must contain all 78 unique cards"

        # Apply Fisher-Yates shuffle
        shuffled_ids = self.fisher_yates_shuffle(card_ids)

        # Pre-assign orientations during shuffle according to configurable randomization rule
        deck = []
        for cid in shuffled_ids:
            is_reversed = (self._rng.random() < reversal_prob) if settings.ALLOW_REVERSALS else False
            deck.append({
                "card_id": cid,
                "orientation": "reversed" if is_reversed else "upright"
            })
        return deck

    async def initialize_reading_session(self, db: AsyncSession, reading: Reading) -> ReadingSession:
        """
        Initializes a secure session for the reading.
        Generates and securely stores the shuffled 78-card order on the backend.
        """
        shuffled_order = self.generate_shuffled_deck()

        session = ReadingSession(
            reading_id=reading.id,
            shuffled_card_order=shuffled_order,
            selected_positions=[],
            session_status="active"
        )
        db.add(session)
        reading.status = "shuffled"
        await db.commit()
        await db.refresh(session)
        return session

    async def reshuffle_session(self, db: AsyncSession, reading_id: str) -> ReadingSession:
        """Allows re-shuffling the deck as long as card selection hasn't been locked."""
        result = await db.execute(select(ReadingSession).where(ReadingSession.reading_id == reading_id))
        session = result.scalar_one_or_none()
        if not session:
            raise ValueError("Reading session not found")

        if session.session_status != "active":
            raise ValueError("Cannot reshuffle an active selection that has already been locked or revealed")

        session.shuffled_card_order = self.generate_shuffled_deck()
        session.selected_positions = []
        
        result_reading = await db.execute(select(Reading).where(Reading.id == reading_id))
        reading = result_reading.scalar_one()
        reading.status = "shuffled"
        
        await db.commit()
        await db.refresh(session)
        return session

    async def select_card_positions(
        self,
        db: AsyncSession,
        reading_id: str,
        selected_positions: list[int]
    ) -> ReadingSession:
        """
        Locks user's selection of deck positions (1 to 78).
        Validates:
        1. All positions in range 1-78.
        2. No duplicate positions.
        3. Count matches the chosen spread.
        4. Never modifies mapping after user starts selecting.
        """
        # Fetch reading and session
        res_r = await db.execute(select(Reading).where(Reading.id == reading_id))
        reading = res_r.scalar_one_or_none()
        if not reading:
            raise ValueError("Reading not found")

        res_s = await db.execute(select(ReadingSession).where(ReadingSession.reading_id == reading_id))
        session = res_s.scalar_one_or_none()
        if not session:
            raise ValueError("Reading session not found")

        if session.session_status not in ("active", "selecting"):
            raise ValueError(f"Session is already in '{session.session_status}' state")

        spread_info = SPREADS.get(reading.spread_type)
        if not spread_info:
            raise ValueError(f"Unknown spread type '{reading.spread_type}'")

        expected_count = spread_info["card_count"]
        if len(selected_positions) != expected_count:
            raise ValueError(f"Spread '{spread_info['name']}' requires exactly {expected_count} cards, got {len(selected_positions)}")

        # Validate range and uniqueness
        seen = set()
        for pos in selected_positions:
            if not isinstance(pos, int) or pos < 1 or pos > 78:
                raise ValueError(f"Invalid deck position {pos}. Must be an integer between 1 and 78.")
            if pos in seen:
                raise ValueError(f"Duplicate card position {pos} selected. Each position must be unique.")
            seen.add(pos)

        # Lock selection without revealing cards yet
        session.selected_positions = selected_positions
        session.session_status = "locked"
        reading.status = "selected"

        await db.commit()
        await db.refresh(session)
        return session

    async def reveal_cards(
        self,
        db: AsyncSession,
        reading_id: str,
        position_index: Optional[int] = None
    ) -> list[ReadingCard]:
        """
        Reveals cards corresponding to locked positions.
        Maps the pre-shuffled deck order to the spread positions.
        position_index: if specified, reveals a specific position (1-based);
        if None, reveals all selected cards.
        """
        res_r = await db.execute(select(Reading).where(Reading.id == reading_id))
        reading = res_r.scalar_one_or_none()
        if not reading:
            raise ValueError("Reading not found")

        res_s = await db.execute(select(ReadingSession).where(ReadingSession.reading_id == reading_id))
        session = res_s.scalar_one_or_none()
        if not session:
            raise ValueError("Reading session not found")

        if not session.selected_positions:
            raise ValueError("No cards have been selected yet. Select cards first.")

        shuffled_deck = session.shuffled_card_order
        selected_positions = session.selected_positions

        # Check existing revealed ReadingCard entries
        existing_res = await db.execute(
            select(ReadingCard).where(ReadingCard.reading_id == reading_id).order_by(ReadingCard.position)
        )
        existing_cards = list(existing_res.scalars().all())
        existing_pos_set = {c.position for c in existing_cards}

        # Positions to reveal
        if position_index is not None:
            if position_index < 1 or position_index > len(selected_positions):
                raise ValueError(f"Invalid position index {position_index}")
            positions_to_process = [position_index]
        else:
            positions_to_process = list(range(1, len(selected_positions) + 1))

        new_cards = []
        for spread_idx in positions_to_process:
            if spread_idx in existing_pos_set:
                continue
            
            deck_position = selected_positions[spread_idx - 1]  # 1-based to 0-based
            card_info = shuffled_deck[deck_position - 1]

            rc = ReadingCard(
                reading_id=reading_id,
                card_id=card_info["card_id"],
                position=spread_idx,
                orientation=card_info["orientation"]
            )
            db.add(rc)
            new_cards.append(rc)

        if new_cards:
            await db.commit()

        # Update status
        all_cards_res = await db.execute(
            select(ReadingCard).where(ReadingCard.reading_id == reading_id).order_by(ReadingCard.position)
        )
        all_cards = list(all_cards_res.scalars().all())

        if len(all_cards) == len(selected_positions):
            reading.status = "revealed"
            session.session_status = "revealed"
            await db.commit()

        return all_cards

tarot_engine = TarotEngine()
