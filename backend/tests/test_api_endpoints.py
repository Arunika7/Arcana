"""End-to-End integration tests for all FastAPI REST endpoints."""
import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from backend.app.main import app, seed_tarot_cards_if_needed
from backend.app.database import engine, Base

@pytest_asyncio.fixture(autouse=True)
async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    await seed_tarot_cards_if_needed()
    yield

@pytest.mark.asyncio
async def test_health_check_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        res = await client.get("/api/health")
        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "healthy"
        assert data["service"] == "Arcana Tarot API"

@pytest.mark.asyncio
async def test_get_categories_and_spreads():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        # Categories
        res_cat = await client.get("/api/categories")
        assert res_cat.status_code == 200
        categories = res_cat.json()
        assert len(categories) == 6
        assert any(c["id"] == "career-and-professional-life" for c in categories)
        assert any(c["id"] == "strategic-decision-making" for c in categories)
        assert not any(c["id"] in {"love-and-relationships", "future-spouse", "love-vs-arranged-marriage", "someones-feelings"} for c in categories)

        # Spreads
        res_spr = await client.get("/api/spreads")
        assert res_spr.status_code == 200
        spreads = res_spr.json()
        assert len(spreads) == 6
        assert any(s["id"] == "celtic-cross" for s in spreads)
        assert any(s["id"] == "decision-path" for s in spreads)

@pytest.mark.asyncio
async def test_get_cards_and_single_card():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        res = await client.get("/api/cards")
        assert res.status_code == 200
        cards = res.json()
        assert len(cards) == 78

        # Filter by Major
        res_maj = await client.get("/api/cards?arcana=Major")
        assert res_maj.status_code == 200
        assert len(res_maj.json()) == 22

        # Filter by suit
        res_cups = await client.get("/api/cards?suit=Cups")
        assert res_cups.status_code == 200
        assert len(res_cups.json()) == 14

        # Single card
        res_fool = await client.get("/api/cards/major-00-the-fool")
        assert res_fool.status_code == 200
        assert res_fool.json()["name"] == "The Fool"

@pytest.mark.asyncio
async def test_full_reading_workflow_lifecycle():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        # STEP 1: Create Reading
        create_payload = {
            "question": "What path is best for my creative calling?",
            "category": "career-and-professional-life",
            "spread_type": "situation-challenge-advice"
        }
        res_create = await client.post("/api/readings/create", json=create_payload)
        assert res_create.status_code == 201
        reading = res_create.json()
        reading_id = reading["id"]
        assert reading["status"] == "shuffled"
        assert reading["card_count"] == 3
        # Card identities must remain hidden
        for c in reading["cards"]:
            assert c["is_revealed"] is False
            assert c["card"] is None

        # STEP 2: Reshuffle
        res_shuffle = await client.post(f"/api/readings/{reading_id}/shuffle")
        assert res_shuffle.status_code == 200

        # STEP 3: Select Card Positions (3 cards from 1-78)
        select_payload = {"selected_positions": [7, 21, 64]}
        res_select = await client.post(f"/api/readings/{reading_id}/select", json=select_payload)
        assert res_select.status_code == 200
        reading_selected = res_select.json()
        assert reading_selected["status"] == "selected"
        assert reading_selected["selected_positions"] == [7, 21, 64]

        # STEP 4: Reveal First Card only
        res_reveal_1 = await client.post(f"/api/readings/{reading_id}/reveal", json={"position_index": 1})
        assert res_reveal_1.status_code == 200
        r_partially_revealed = res_reveal_1.json()
        assert r_partially_revealed["cards"][0]["is_revealed"] is True
        assert r_partially_revealed["cards"][0]["card"] is not None
        assert r_partially_revealed["cards"][1]["is_revealed"] is False

        # STEP 5: Reveal Remaining Cards
        res_reveal_all = await client.post(f"/api/readings/{reading_id}/reveal")
        assert res_reveal_all.status_code == 200
        r_all_revealed = res_reveal_all.json()
        for c in r_all_revealed["cards"]:
            assert c["is_revealed"] is True
            assert c["card"] is not None

        # STEP 6: Generate Interpretation
        res_interpret = await client.post(f"/api/readings/{reading_id}/interpret")
        assert res_interpret.status_code == 200
        r_interpreted = res_interpret.json()
        assert r_interpreted["status"] == "completed"
        assert r_interpreted["interpretation"] is not None
        interp = r_interpreted["interpretation"]
        assert len(interp["individual_cards"]) == 3
        assert len(interp["overall_reading"]) > 20
        assert "ethical_disclaimer" in interp

        # STEP 7: Check in History
        res_history = await client.get("/api/readings/history")
        assert res_history.status_code == 200
        history = res_history.json()
        assert any(h["id"] == reading_id for h in history)

        # STEP 8: Get Reading by ID
        res_get = await client.get(f"/api/readings/{reading_id}")
        assert res_get.status_code == 200
        assert res_get.json()["id"] == reading_id

        # STEP 9: Delete Reading
        res_del = await client.delete(f"/api/readings/{reading_id}")
        assert res_del.status_code == 204

        # Confirm deleted
        res_get_deleted = await client.get(f"/api/readings/{reading_id}")
        assert res_get_deleted.status_code == 404

@pytest.mark.asyncio
async def test_settings_endpoints():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        res = await client.get("/api/settings")
        assert res.status_code == 200
        data = res.json()
        assert "reversal_probability" in data
        assert "allow_reversals" in data

        # Update settings
        res_post = await client.post("/api/settings", json={"reversal_probability": 0.45, "allow_reversals": True})
        assert res_post.status_code == 200
        updated = res_post.json()
        assert updated["reversal_probability"] == 0.45
