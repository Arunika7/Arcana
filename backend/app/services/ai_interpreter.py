"""Dedicated AI Interpretation Engine with rigorous ethical tarot guardrails."""
import json
import logging
import httpx
from typing import Optional, Any
from backend.app.config import settings
from backend.app.data.cards_data import CARDS_BY_ID
from backend.app.data.spreads_data import SPREADS
from backend.app.data.categories_data import CATEGORIES_BY_ID

logger = logging.getLogger(__name__)

ETHICAL_DISCLAIMER = (
    "Arcana was created as a fun, creative side project and technical demonstration. "
    "Tarot readings provide symbolic archetypal reflection, creative inspiration, and personal contemplation. "
    "Tarot does not scientifically predict the future, guarantee specific life outcomes, or reveal another person's private thoughts. "
    "All interpretations invite you to reflect with conscious free will and discernment."
)

SYSTEM_PROMPT = """You are a sharp, thoughtful Tarot storyteller and creative reflection facilitator drawing on classic Rider-Waite-Smith symbolism.

You will receive:
1. The user's Prompt / Question.
2. The Focus Category.
3. The Spread Type and position meanings.
4. The Drawn Cards, their orientations (Upright or Reversed), and traditional meanings.

GUARDRAILS:
1. Treat Tarot strictly as a creative reflection and storytelling lens—never claim to predict the future or guarantee outcomes.
2. Never speculate about another person's private mind or thoughts.
3. Keep the tone grounded, insightful, engaging, and lightly playful—think thoughtful retrospective facilitator, not dramatic fortune-teller.
4. Avoid fear-mongering, fate/karma clichés, or overly mystical jargon.
5. Use reflective phrasing: "symbolically hints at", "offers a lens on", "invites a second look at", "highlights the theme of".

You MUST output your response strictly as valid JSON matching this schema:
{
  "individual_cards": [
    {
      "card_id": "string",
      "card_name": "string",
      "orientation": "upright" | "reversed",
      "position_title": "string",
      "position_meaning": "string",
      "interpretation": "Clear, engaging interpretation of this card in its position..."
    }
  ],
  "context_meaning": "How these cards connect to the user's specific question...",
  "card_connections": "Notable patterns, contrasts, elemental themes, and threads across the spread...",
  "positive_aspects": "Strengths, tailwinds, and constructive opportunities highlighted by the draw...",
  "challenges_and_cautions": "Potential blind spots, trade-offs, or friction points worth noting...",
  "overall_reading": "A crisp, memorable synthesis of the spread's main narrative...",
  "practical_advice": "One or two concrete, grounded reflection prompts or actions to try next..."
}
"""

class AIInterpreter:
    def __init__(self):
        self.http_client = httpx.AsyncClient(timeout=45.0)

    def _build_prompt_payload(
        self,
        question: str,
        category_id: str,
        spread_id: str,
        cards_data: list[dict]
    ) -> str:
        category_info = CATEGORIES_BY_ID.get(category_id, {"name": category_id, "description": ""})
        spread_info = SPREADS.get(spread_id, {"name": spread_id, "description": "", "positions": []})

        cards_summary = []
        for c in cards_data:
            c_meta = CARDS_BY_ID.get(c["card_id"], {})
            orientation = c["orientation"]
            meaning = c_meta.get("reversed_meaning") if orientation == "reversed" else c_meta.get("upright_meaning")
            
            # Domain-specific lens
            domain_meaning = c_meta.get("general_life_interpretation", "")
            if any(k in category_id for k in ("career", "strategy", "decision", "creative")):
                domain_meaning = c_meta.get("career_interpretation", domain_meaning)
            elif "money" in category_id or "finance" in category_id:
                domain_meaning = c_meta.get("finance_interpretation", domain_meaning)

            cards_summary.append({
                "position_number": c["position"],
                "position_title": c.get("position_title", f"Position {c['position']}"),
                "position_meaning": c.get("position_meaning", ""),
                "card_name": c_meta.get("name", c["card_id"]),
                "arcana": c_meta.get("arcana"),
                "suit": c_meta.get("suit"),
                "orientation": orientation,
                "core_meaning": meaning,
                "thematic_lens": domain_meaning
            })

        payload = {
            "seeker_question": question,
            "reading_category": category_info["name"],
            "spread_name": spread_info["name"],
            "spread_description": spread_info.get("description", ""),
            "cards": cards_summary
        }
        return json.dumps(payload, indent=2)

    async def generate_interpretation(
        self,
        question: str,
        category_id: str,
        spread_id: str,
        cards_data: list[dict],
        provider_override: Optional[str] = None,
        api_key_override: Optional[str] = None
    ) -> dict[str, Any]:
        """
        Generates structured interpretation using LLM API if configured,
        or gracefully falls back to the high-fidelity symbolic synthesizer.
        """
        provider = provider_override or settings.LLM_PROVIDER
        api_key = api_key_override or (settings.GEMINI_API_KEY if provider == "gemini" else settings.OPENAI_API_KEY)

        prompt_context = self._build_prompt_payload(question, category_id, spread_id, cards_data)

        # Attempt Gemini API if key is present
        if provider == "gemini" and api_key:
            try:
                res = await self._call_gemini_api(api_key, prompt_context)
                if res:
                    res["ethical_disclaimer"] = ETHICAL_DISCLAIMER
                    return res
            except Exception as e:
                logger.warning(f"Gemini API call failed, falling back to symbolic engine: {e}")

        # Attempt OpenAI API if key is present
        if provider == "openai" and api_key:
            try:
                res = await self._call_openai_api(api_key, prompt_context)
                if res:
                    res["ethical_disclaimer"] = ETHICAL_DISCLAIMER
                    return res
            except Exception as e:
                logger.warning(f"OpenAI API call failed, falling back to symbolic engine: {e}")

        # High-Fidelity Built-in Fallback Engine
        return self._generate_symbolic_synthesis(question, category_id, spread_id, cards_data)

    async def _call_gemini_api(self, api_key: str, user_payload_str: str) -> Optional[dict]:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.LLM_MODEL}:generateContent?key={api_key}"
        headers = {"Content-Type": "application/json"}
        
        request_body = {
            "contents": [
                {
                    "role": "user",
                    "parts": [
                        {"text": SYSTEM_PROMPT + "\n\nSeeker Reading Context:\n" + user_payload_str}
                    ]
                }
            ],
            "generationConfig": {
                "responseMimeType": "application/json",
                "temperature": 0.7,
                "topP": 0.95
            }
        }
        
        response = await self.http_client.post(url, headers=headers, json=request_body)
        if response.status_code == 200:
            data = response.json()
            text = data["candidates"][0]["content"]["parts"][0]["text"]
            return json.loads(text)
        else:
            logger.warning(f"Gemini API responded with {response.status_code}: {response.text}")
            return None

    async def _call_openai_api(self, api_key: str, user_payload_str: str) -> Optional[dict]:
        url = "https://api.openai.com/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }
        request_body = {
            "model": "gpt-4o-mini",
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": "Seeker Reading Context:\n" + user_payload_str}
            ],
            "response_format": {"type": "json_object"},
            "temperature": 0.7
        }
        response = await self.http_client.post(url, headers=headers, json=request_body)
        if response.status_code == 200:
            data = response.json()
            text = data["choices"][0]["message"]["content"]
            return json.loads(text)
        return None

    def _generate_symbolic_synthesis(
        self,
        question: str,
        category_id: str,
        spread_id: str,
        cards_data: list[dict]
    ) -> dict[str, Any]:
        """
        Deep, eloquent symbolic interpretation engine that adheres to
        all ethical requirements and provides comprehensive answers.
        """
        category_info = CATEGORIES_BY_ID.get(category_id, {"name": "General Life", "description": ""})
        spread_info = SPREADS.get(spread_id, {"name": "Spread", "description": ""})

        individual_interpretations = []
        card_names_with_orientations = []

        major_count = 0
        suits_present = {}

        for c in cards_data:
            c_meta = CARDS_BY_ID.get(c["card_id"], {})
            orientation = c["orientation"]
            c_name = c_meta.get("name", "Unknown Card")
            pos_title = c.get("position_title", f"Position {c['position']}")
            pos_meaning = c.get("position_meaning", "")
            
            if c_meta.get("arcana") == "Major":
                major_count += 1
            if c_meta.get("suit"):
                suits_present[c_meta["suit"]] = suits_present.get(c_meta["suit"], 0) + 1

            card_names_with_orientations.append(f"{c_name} ({orientation.capitalize()})")

            # Craft specific interpretation for this card in position
            if orientation == "upright":
                core_meaning = c_meta.get("upright_meaning", "")
                orientation_note = f"drawn upright, highlights active themes of {core_meaning.lower()}."
            else:
                core_meaning = c_meta.get("reversed_meaning", "")
                orientation_note = f"drawn reversed, puts a reflective spotlight on {core_meaning.lower()}—often a nudge to pause, zoom out, or recalibrate."

            # Lens text
            lens = c_meta.get("general_life_interpretation", "")
            if any(k in category_id for k in ("career", "strategy", "decision", "creative")):
                lens = c_meta.get("career_interpretation", lens)
            elif "money" in category_id or "finance" in category_id:
                lens = c_meta.get("finance_interpretation", lens)

            card_interp_text = (
                f"In the '{pos_title}' slot ({pos_meaning}), {c_name} {orientation_note} "
                f"Through this lens, the archetype suggests: {lens}"
            )

            individual_interpretations.append({
                "card_id": c["card_id"],
                "card_name": c_name,
                "orientation": orientation,
                "position_title": pos_title,
                "position_meaning": pos_meaning,
                "interpretation": card_interp_text
            })

        # Arcana & Elemental synergy analysis
        predominant_suit = max(suits_present, key=suits_present.get) if suits_present else None
        element_map = {
            "Wands": "Fire (initiative, momentum, and creative drive)",
            "Cups": "Water (intuition, empathy, and motivation)",
            "Swords": "Air (analysis, clarity, and direct communication)",
            "Pentacles": "Earth (execution, resources, and practical consistency)"
        }
        element_note = f" The draw leans toward {element_map.get(predominant_suit, 'a balanced mix of suits')}." if predominant_suit else ""

        if major_count >= len(cards_data) / 2:
            arcana_note = "With multiple Major Arcana cards in the mix, this spread points toward bigger-picture themes and meaningful turning points."
        else:
            arcana_note = "A majority of Minor Arcana cards suggests day-to-day choices, steady habits, and practical adjustments carry the most weight here."

        context_meaning = (
            f"Looking at your prompt ('{question}'), these cards work less like a fixed forecast and more like a structured brainstorming mirror. "
            f"{arcana_note}{element_note} "
            f"Within {category_info['name'].lower()}, the draw invites you to check which assumptions deserve reinforcement and which deserve a fresh angle."
        )

        card_connections = (
            f"Across {', '.join(card_names_with_orientations)}, notice how the opening card frames the baseline while the closing card tests where momentum leads. "
            f"Contrasts between upright and reversed draws highlight the healthy tension between pushing forward and stepping back to reflect."
        )

        positive_aspects = (
            f"The strongest signal here is creative agency: the spread draws out usable strengths, fresh perspectives, and room to experiment. "
            f"Lean into the upright themes as tailwinds you can build on right away."
        )

        challenges_and_cautions = (
            f"Watch out for rushing decisions, clinging to sunk costs, or turning assumptions into certainties. "
            f"Treat any reversed cards or friction points as useful stress-tests rather than stop signs."
        )

        overall_reading = (
            f"As a snapshot for '{category_info['name']}', this draw sketches a balanced narrative between perspective and execution. "
            f"Distill what you've already learned into clearer priorities, stay curious about blind spots, and take the next step deliberately."
        )

        practical_advice = (
            f"Pick one card from this spread that surprised you and turn it into a 5-minute journaling prompt. "
            f"Write down one small, concrete experiment you could run this week based on that angle—no crystal ball required."
        )

        return {
            "individual_cards": individual_interpretations,
            "context_meaning": context_meaning,
            "card_connections": card_connections,
            "positive_aspects": positive_aspects,
            "challenges_and_cautions": challenges_and_cautions,
            "overall_reading": overall_reading,
            "practical_advice": practical_advice,
            "ethical_disclaimer": ETHICAL_DISCLAIMER
        }

ai_interpreter = AIInterpreter()
