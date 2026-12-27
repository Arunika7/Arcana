# Arcana • Interactive Tarot Reading Web Application

> [!NOTE]
> **Built just for fun & engineering practice.**
> Arcana is a playful full-stack portfolio project exploring clean API design, cryptographically secure shuffling (`secrets.SystemRandom` + Fisher-Yates), server-managed state machines, smooth 3D card animations, and structured AI narrative generation.
>
> *Tarot is used strictly as a creative reflection and storytelling lens—not for fortune-telling, predictions, or real-world advice.*

An interactive 78-card Rider-Waite-Smith Tarot web application built with **Python FastAPI**, **React + Vite**, **Tailwind CSS**, and **Framer Motion**.

---

## Architecture Overview

```mermaid
flowchart LR
    UI["React + Vite + Framer Motion"] -->|/api/*| API["FastAPI Backend"]
    API --> Engine["Tarot Engine (secrets.SystemRandom Fisher-Yates)"]
    API --> AI["AI Synthesizer (Gemini / OpenAI / Built-in Fallback)"]
    API --> DB[("SQLite (SQLAlchemy Async)")]
    API --> Static["Static Assets (78 CC0 RWS JPGs + SVG Back)"]
```

---

## Features & Highlights

- **Complete 78-Card Rider-Waite-Smith Deck**:
  - 22 Major Arcana (*The Fool* through *The World*) and 56 Minor Arcana across Wands, Cups, Swords, and Pentacles.
  - Authentic public-domain **1909 Rider-Waite-Smith** artwork bundled locally (CC0, sourced via [`geraldfingburke/plateau-tarot-api`](https://github.com/geraldfingburke/plateau-tarot-api) and [Luciella Elisabeth Scarlett's CC0 RWS deck](https://luciellaes.itch.io/rider-waite-smith-tarot-cards-cc0)), paired with a custom ornate SVG card back.
  - Download script included ([download_all_original_rider_waite.py](download_all_original_rider_waite.py)) for reproducible asset provenance.
- **Cryptographic Shuffling & Hidden-State Engine**:
  - Implements **Fisher-Yates** shuffling with Python's `secrets.SystemRandom`.
  - Server-side reading sessions lock the 1–78 card mapping and prevent duplicate or out-of-range selections.
  - Card identities remain hidden on the server until explicitly revealed (one-by-one or reveal-all).
  - Configurable reversal probability (default `35%`, toggleable in Settings).
- **Interactive 8-Step Reading Workflow**:
  1. **Choose a Focus Area**: 6 curated categories tailored for professional & creative reflection:
     - *Career & Professional Growth*
     - *Decision Making & Strategy*
     - *Creative Vision & Projects*
     - *Finance & Resource Planning*
     - *Personal Growth & Mindset*
     - *General Reflection*
  2. **Frame a Prompt**: Open-ended input with category-specific sample prompts.
  3. **Pick a Spread** (6 layouts):
     - **3-Card**: *Past, Present, Future*, *Situation, Challenge, Advice*
     - **5-Card**: *Decision Matrix & Strategy*, *Creative Vision & Innovation*, *Career Development*
     - **10-Card**: *Celtic Cross*
  4. **Shuffle Animation**: Animated 3D card shuffle synced to the backend session.
  5. **Card Selection**: Pick from a visual face-down deck or a numbered grid (1–78).
  6. **Lock Selection**: Server validates and locks chosen positions.
  7. **Reveal Cards**: Smooth 3D card flips with upright/reversed orientation display.
  8. **Structured Interpretation**: Works out of the box with a built-in archetypal synthesizer, or optionally connects to Google Gemini or OpenAI.
- **Deck Explorer & Reading History**:
  - Filter all 78 cards by Arcana, suit, keyword, and upright/reversed preview.
  - Browse, reopen, or delete past readings stored in SQLite.

---

## Tech Stack

- **Backend**: Python 3.11+, FastAPI, SQLAlchemy 2.0 (Async), SQLite + aiosqlite, Pydantic v2, HTTPX, Pytest
- **Frontend**: React 18, Vite 5, Tailwind CSS, Framer Motion, Lucide React, Canvas Confetti
- **Artwork**: 78 CC0 Rider-Waite-Smith illustrations (`.jpg`) + custom geometric card back (`.svg`)

---

## Quick Start

### Option A: Development Mode (separate frontend & backend)

```bash
# Backend
pip install -r backend/requirements.txt
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload

# Frontend (in another terminal)
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

### Option B: Unified Production Server

FastAPI automatically serves the compiled frontend from `frontend/dist`.

```bash
cd frontend
npm install
npm run build
cd ..

python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

- **App**: `http://127.0.0.1:8000`
- **Swagger API Docs**: `http://127.0.0.1:8000/docs`

*(Optional: copy `backend/.env.example` to `backend/.env` if you want to plug in a Gemini or OpenAI API key. Otherwise, the built-in synthesizer runs with zero configuration.)*

---

## Running Tests

The test suite covers deck completeness, Fisher-Yates uniqueness, reversal rules, mapping immutability, duplicate/out-of-range rejection, hidden-state enforcement, Celtic Cross positioning, interpretation structure, persistence/deletion, and REST API integration:

```bash
python -m pytest backend/tests -v
```

---

## REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check & engine status |
| `GET` | `/api/categories` | List the 6 reflection categories |
| `GET` | `/api/spreads` | List the 6 spreads and position definitions |
| `GET` | `/api/cards` | List all 78 cards with optional Arcana/suit filters |
| `GET` | `/api/cards/{card_id}` | Fetch metadata for a specific card |
| `POST` | `/api/readings/create` | Create session & run cryptographic Fisher-Yates shuffle |
| `POST` | `/api/readings/{id}/shuffle` | Reshuffle deck before selection is locked |
| `POST` | `/api/readings/{id}/select` | Validate & lock chosen positions (1–78) |
| `POST` | `/api/readings/{id}/reveal` | Reveal card identities (single or all) |
| `POST` | `/api/readings/{id}/interpret` | Generate structured interpretation |
| `GET` | `/api/readings/history` | List saved readings |
| `GET` | `/api/readings/{id}` | Retrieve full reading with cards & interpretation |
| `DELETE` | `/api/readings/{id}` | Delete a saved reading |
| `GET` | `/api/settings` | Read card-draw preferences (reversals enabled & probability) |
| `POST` | `/api/settings` | Update card-draw preferences *(in-memory; AI keys are server-side via `backend/.env`)* |

---

## Disclaimer & Credits

- **Purpose**: Built purely for fun, learning, and portfolio demonstration. Interpretations are reflective prompts emphasizing personal judgment and free will—never deterministic predictions.
- **Card Artwork**: 1909 Rider-Waite-Smith deck illustrations via [`geraldfingburke/plateau-tarot-api`](https://github.com/geraldfingburke/plateau-tarot-api) (Unlicense) and [Luciella Elisabeth Scarlett's CC0 release](https://luciellaes.itch.io/rider-waite-smith-tarot-cards-cc0).
