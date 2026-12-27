"""SQLAlchemy ORM models for Arcana Tarot application."""
import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from backend.app.database import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

class TarotCard(Base):
    __tablename__ = "tarot_cards"

    id = Column(String(64), primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    arcana = Column(String(20), nullable=False)
    suit = Column(String(20), nullable=True)
    rank = Column(String(20), nullable=True)
    upright_meaning = Column(Text, nullable=False)
    reversed_meaning = Column(Text, nullable=False)
    career_interpretation = Column(Text, nullable=True)
    finance_interpretation = Column(Text, nullable=True)
    collaboration_interpretation = Column(Text, nullable=True)
    general_life_interpretation = Column(Text, nullable=True)
    image_path = Column(String(255), nullable=False)

    reading_cards = relationship("ReadingCard", back_populates="card")

class Reading(Base):
    __tablename__ = "readings"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    question = Column(Text, nullable=False)
    category = Column(String(100), nullable=False)
    spread_type = Column(String(100), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    status = Column(String(30), default="created", nullable=False)  # created, shuffled, selected, revealed, completed

    # Relationships
    session = relationship("ReadingSession", back_populates="reading", uselist=False, cascade="all, delete-orphan")
    cards = relationship("ReadingCard", back_populates="reading", order_by="ReadingCard.position", cascade="all, delete-orphan")
    interpretation = relationship("ReadingInterpretation", back_populates="reading", uselist=False, cascade="all, delete-orphan")

class ReadingSession(Base):
    __tablename__ = "reading_sessions"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    reading_id = Column(String(36), ForeignKey("readings.id", ondelete="CASCADE"), nullable=False, unique=True)
    # Stored as JSON list of dicts: [{"card_id": "...", "orientation": "upright"|"reversed"}]
    shuffled_card_order = Column(JSON, nullable=False)
    # Stored as list of selected 1-based indices: [12, 34, 77]
    selected_positions = Column(JSON, default=list, nullable=False)
    session_status = Column(String(30), default="active", nullable=False)  # active, locked, revealed, completed

    reading = relationship("Reading", back_populates="session")

class ReadingCard(Base):
    __tablename__ = "reading_cards"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    reading_id = Column(String(36), ForeignKey("readings.id", ondelete="CASCADE"), nullable=False)
    card_id = Column(String(64), ForeignKey("tarot_cards.id"), nullable=False)
    position = Column(Integer, nullable=False)  # 1-based spread index
    orientation = Column(String(20), default="upright", nullable=False)  # "upright" or "reversed"

    reading = relationship("Reading", back_populates="cards")
    card = relationship("TarotCard", back_populates="reading_cards")

class ReadingInterpretation(Base):
    __tablename__ = "reading_interpretations"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    reading_id = Column(String(36), ForeignKey("readings.id", ondelete="CASCADE"), nullable=False, unique=True)
    interpretation_text = Column(JSON, nullable=False)  # Structured interpretation dict
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    reading = relationship("Reading", back_populates="interpretation")
