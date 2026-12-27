"""Pydantic schemas for request validation and API responses."""
from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel, Field, ConfigDict

# ==================== Card Schemas ====================

class CardBase(BaseModel):
    id: str
    name: str
    arcana: str
    suit: Optional[str] = None
    rank: Optional[str] = None
    upright_meaning: str
    reversed_meaning: str
    career_interpretation: Optional[str] = None
    finance_interpretation: Optional[str] = None
    collaboration_interpretation: Optional[str] = None
    general_life_interpretation: Optional[str] = None
    image_path: str

class CardResponse(CardBase):
    model_config = ConfigDict(from_attributes=True)

# ==================== Spread & Category Schemas ====================

class SpreadPositionSchema(BaseModel):
    index: int
    title: str
    meaning: str

class SpreadSchema(BaseModel):
    id: str
    name: str
    card_count: int
    category_recommendations: list[str]
    description: str
    positions: list[SpreadPositionSchema]

class CategorySchema(BaseModel):
    id: str
    name: str
    icon: str
    description: str
    sample_questions: list[str]
    default_spread: str

# ==================== Reading Request Schemas ====================

class ReadingCreateRequest(BaseModel):
    question: str = Field(..., min_length=2, max_length=1000, description="The user's question for the cards")
    category: str = Field(..., description="ID of the chosen category")
    spread_type: str = Field(..., description="ID of the chosen spread")

class ReadingSelectRequest(BaseModel):
    # Selected deck positions (1 to 78)
    selected_positions: list[int] = Field(..., min_length=1, max_length=10, description="1-based deck positions selected by the user")

class ReadingRevealRequest(BaseModel):
    # Reveal a specific spread position (1..N) or omit to reveal all selected cards
    position_index: Optional[int] = None

class ReadingInterpretRequest(BaseModel):
    provider: Optional[str] = None
    api_key: Optional[str] = None

# ==================== Reading Response Schemas ====================

class ReadingCardResponse(BaseModel):
    position: int
    position_title: str
    position_meaning: str
    orientation: str
    is_revealed: bool
    card: Optional[CardResponse] = None

class ReadingInterpretationResponse(BaseModel):
    individual_cards: list[dict[str, Any]]
    context_meaning: str
    card_connections: str
    positive_aspects: str
    challenges_and_cautions: str
    overall_reading: str
    practical_advice: str
    ethical_disclaimer: str

class ReadingDetailResponse(BaseModel):
    id: str
    question: str
    category: str
    category_name: str
    spread_type: str
    spread_name: str
    card_count: int
    created_at: datetime
    status: str
    session_status: str
    selected_positions: list[int]
    cards: list[ReadingCardResponse]
    interpretation: Optional[ReadingInterpretationResponse] = None

class ReadingHistoryItem(BaseModel):
    id: str
    question: str
    category: str
    category_name: str
    spread_type: str
    spread_name: str
    card_count: int
    created_at: datetime
    status: str
    preview_cards: list[dict[str, Any]]
