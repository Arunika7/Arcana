"""Generate the 78-card Rider-Waite-Smith Tarot metadata dataset.

Card images are downloaded separately via download_all_original_rider_waite.py
from CC0 public-domain sources.
"""
import json

MAJOR_ARCANA = [
    {
        "id": "major-00-the-fool",
        "name": "The Fool",
        "arcana": "Major",
        "suit": None,
        "rank": "0",
        "roman": "0",
        "symbol": "compass",
        "upright_meaning": "New beginnings, curiosity, spontaneity, fresh perspective, leap of faith",
        "reversed_meaning": "Recklessness, hesitation, poor timing, naive assumptions, overconfidence",
        "career_interpretation": "A bold new career path, venture, or creative project. Embrace learning as a beginner.",
        "finance_interpretation": "Unconventional financial opportunities; avoid impulsive spending or uncalculated gambles.",
        "collaboration_interpretation": "Fresh voices and adventurous collaborators who push the group outside its comfort zone.",
        "general_life_interpretation": "Step into unfamiliar territory with curiosity, humility, and room to experiment.",
    },
    {
        "id": "major-01-the-magician",
        "name": "The Magician",
        "arcana": "Major",
        "suit": None,
        "rank": "1",
        "roman": "I",
        "symbol": "infinity",
        "upright_meaning": "Execution, resourcefulness, focus, inspired action, mastery",
        "reversed_meaning": "Illusion, scattered effort, wasted talent, manipulation, hesitation",
        "career_interpretation": "You already have the skills and tools to push your goals forward. Take decisive initiative.",
        "finance_interpretation": "Skillful resource management and turning creative ideas into tangible value.",
        "collaboration_interpretation": "Inspiring teammates who spark momentum and turn discussion into purposeful execution.",
        "general_life_interpretation": "Align clear intent with practical effort to turn ideas into concrete results.",
    },
    {
        "id": "major-02-the-high-priestess",
        "name": "The High Priestess",
        "arcana": "Major",
        "suit": None,
        "rank": "2",
        "roman": "II",
        "symbol": "crescent-moon",
        "upright_meaning": "Intuition, quiet observation, pattern recognition, mystery, restraint",
        "reversed_meaning": "Ignored instincts, hidden information, surface-level thinking, withdrawal",
        "career_interpretation": "Discretion and research serve you better than loud moves right now. Look closely behind the scenes.",
        "finance_interpretation": "Keep plans private while verifying details. Read beneath the surface before committing.",
        "collaboration_interpretation": "Thoughtful trust built through discretion, active listening, and reading between the lines.",
        "general_life_interpretation": "Pause before reacting. The quiet signals often matter as much as the obvious ones.",
    },
    {
        "id": "major-03-the-empress",
        "name": "The Empress",
        "arcana": "Major",
        "suit": None,
        "rank": "3",
        "roman": "III",
        "symbol": "venus",
        "upright_meaning": "Abundance, creativity, nurturing, growth, craft, warmth",
        "reversed_meaning": "Creative block, over-functioning, dependency, neglected upkeep, burnout",
        "career_interpretation": "A fertile stretch for creative work, mentoring, and seeing long-term projects bear fruit.",
        "finance_interpretation": "Steady material growth built through sustainable habits and smart stewardship.",
        "collaboration_interpretation": "Supportive environments where encouragement, feedback, and psychological safety fuel great work.",
        "general_life_interpretation": "Invest care in what you want to grow—good ideas thrive with patience and room to breathe.",
    },
    {
        "id": "major-04-the-emperor",
        "name": "The Emperor",
        "arcana": "Major",
        "suit": None,
        "rank": "4",
        "roman": "IV",
        "symbol": "throne",
        "upright_meaning": "Structure, stability, ownership, disciplined leadership, clear boundaries",
        "reversed_meaning": "Rigidity, micromanagement, loss of control, chaos, inflexible rules",
        "career_interpretation": "Step into clear ownership, bring order to messy systems, and execute structured plans.",
        "finance_interpretation": "Sound budgeting, fiscal discipline, and building durable long-term foundations.",
        "collaboration_interpretation": "Dependable allies who bring pragmatic counsel, accountability, and clear roles.",
        "general_life_interpretation": "Strong frameworks create freedom. Define clear boundaries and lead with steady consistency.",
    },
    {
        "id": "major-05-the-hierophant",
        "name": "The Hierophant",
        "arcana": "Major",
        "suit": None,
        "rank": "5",
        "roman": "V",
        "symbol": "keys",
        "upright_meaning": "Mentorship, tradition, shared standards, institutions, proven methods",
        "reversed_meaning": "Dogmatism, challenging norms, unconventional paths, questioning orthodoxy",
        "career_interpretation": "Lean into established best practices, mentorship, training, or formal credentials.",
        "finance_interpretation": "Stick to proven, conservative approaches and well-understood financial instruments.",
        "collaboration_interpretation": "Communities and teams united by shared ethics, standards, and mutual learning.",
        "general_life_interpretation": "Learn the fundamentals thoroughly before deciding which conventions are worth reinventing.",
    },
    {
        "id": "major-06-the-lovers",
        "name": "The Lovers",
        "arcana": "Major",
        "suit": None,
        "rank": "6",
        "roman": "VI",
        "symbol": "hearts",
        "upright_meaning": "Alignment, values-based choices, harmony, synergy, commitment",
        "reversed_meaning": "Misaligned values, disharmony, friction, avoidance, poor trade-offs",
        "career_interpretation": "Meaningful partnerships and aligning your work with core personal values at a key fork.",
        "finance_interpretation": "Coordinated financial goals and making ethical, well-balanced trade-offs.",
        "collaboration_interpretation": "High-trust teamwork where complementary strengths and transparent choices reinforce each other.",
        "general_life_interpretation": "When facing a major choice, pick the path that stays consistent with your core values.",
    },
    {
        "id": "major-07-the-chariot",
        "name": "The Chariot",
        "arcana": "Major",
        "suit": None,
        "rank": "7",
        "roman": "VII",
        "symbol": "chariot",
        "upright_meaning": "Determination, momentum, focused drive, discipline, overcoming hurdles",
        "reversed_meaning": "Scattered energy, aggression, lack of direction, forcing progress, stall",
        "career_interpretation": "Progress through sustained focus, healthy competitiveness, and balancing competing priorities.",
        "finance_interpretation": "Financial milestones reached through discipline and resolute follow-through.",
        "collaboration_interpretation": "Teammates who keep you accountable to ambitious goals and push momentum forward.",
        "general_life_interpretation": "Steer competing instincts toward one clear destination rather than pulling in two directions.",
    },
    {
        "id": "major-08-strength",
        "name": "Strength",
        "arcana": "Major",
        "suit": None,
        "rank": "8",
        "roman": "VIII",
        "symbol": "lion",
        "upright_meaning": "Courage, composure, patience, resilience, quiet confidence",
        "reversed_meaning": "Self-doubt, impatience, reactivity, exhaustion, hesitation",
        "career_interpretation": "Calm resilience under pressure. Influencing outcomes with poise rather than force.",
        "finance_interpretation": "Managing impulsive urges and keeping a steady hand through short-term swings.",
        "collaboration_interpretation": "Being a steady, empathetic anchor when tensions run high across a team.",
        "general_life_interpretation": "Durable strength looks like composure and patience, not louder pressure.",
    },
    {
        "id": "major-09-the-hermit",
        "name": "The Hermit",
        "arcana": "Major",
        "suit": None,
        "rank": "9",
        "roman": "IX",
        "symbol": "lantern",
        "upright_meaning": "Introspection, deep focus, solitude, thoughtful analysis, guidance",
        "reversed_meaning": "Isolation, over-withdrawal, tuning out feedback, getting stuck in your head",
        "career_interpretation": "Stepping back to assess long-term fit; ideal for mentoring, architecture, or deep solo work.",
        "finance_interpretation": "Focusing on genuine priorities over noise or status spending.",
        "collaboration_interpretation": "Trading constant chatter for fewer, deeper, intellectually honest conversations.",
        "general_life_interpretation": "Quiet review often surfaces the clarity you can't hear in a crowded room.",
    },
    {
        "id": "major-10-wheel-of-fortune",
        "name": "Wheel of Fortune",
        "arcana": "Major",
        "suit": None,
        "rank": "10",
        "roman": "X",
        "symbol": "wheel",
        "upright_meaning": "Turning points, cycles, timing, adaptability, unexpected shifts",
        "reversed_meaning": "Resisting change, repeating cycles, bad timing, feeling stalled",
        "career_interpretation": "Shifting timing and unexpected openings—stay adaptable so you can catch the wave.",
        "finance_interpretation": "Expect natural ups and downs; prepare buffers during strong stretches.",
        "collaboration_interpretation": "Reconnecting with past contacts or encountering timely collaborations that reshape plans.",
        "general_life_interpretation": "Circumstances run in cycles. Adaptability beats trying to freeze the wheel in place.",
    },
    {
        "id": "major-11-justice",
        "name": "Justice",
        "arcana": "Major",
        "suit": None,
        "rank": "11",
        "roman": "XI",
        "symbol": "scales",
        "upright_meaning": "Fairness, objectivity, cause and effect, accountability, clarity",
        "reversed_meaning": "Bias, evasiveness, unfair terms, dodging accountability, inconsistency",
        "career_interpretation": "Fair dispute resolution, clear contracts, transparent metrics, and ethical leadership.",
        "finance_interpretation": "Balanced books, clear agreements, and equitable compensation for effort delivered.",
        "collaboration_interpretation": "Mutual respect and accountability; clearing up misunderstandings with calm facts.",
        "general_life_interpretation": "Weigh trade-offs honestly and align decisions with verifiable facts and clear principles.",
    },
    {
        "id": "major-12-the-hanged-man",
        "name": "The Hanged Man",
        "arcana": "Major",
        "suit": None,
        "rank": "12",
        "roman": "XII",
        "symbol": "halo",
        "upright_meaning": "New perspective, strategic pause, reframing, patience, letting go",
        "reversed_meaning": "Stalling, unnecessary stubbornness, sunk-cost thinking, frustration",
        "career_interpretation": "A purposeful pause to rethink strategy. Breakthroughs often arrive from reframing the problem.",
        "finance_interpretation": "Hold off on major commitments until assumptions and priorities are double-checked.",
        "collaboration_interpretation": "Setting ego aside to genuinely understand a colleague's constraints and point of view.",
        "general_life_interpretation": "Flipping the problem upside down reveals options invisible from your usual vantage point.",
    },
    {
        "id": "major-13-death",
        "name": "Death",
        "arcana": "Major",
        "suit": None,
        "rank": "13",
        "roman": "XIII",
        "symbol": "rose",
        "upright_meaning": "Endings, transition, sunsetting old systems, transformation, renewal",
        "reversed_meaning": "Fear of change, clinging to legacy habits, delayed transitions, stagnation",
        "career_interpretation": "Closing out a stale role or legacy project to make room for a stronger next chapter.",
        "finance_interpretation": "Retiring unhelpful financial habits and restructuring from clean fundamentals.",
        "collaboration_interpretation": "Gracefully winding down outgrown working arrangements to create space for better fits.",
        "general_life_interpretation": "Every clean ending frees up capacity for what actually belongs next.",
    },
    {
        "id": "major-14-temperance",
        "name": "Temperance",
        "arcana": "Major",
        "suit": None,
        "rank": "14",
        "roman": "XIV",
        "symbol": "chalices",
        "upright_meaning": "Balance, moderation, synthesis, pacing, steady calibration",
        "reversed_meaning": "Imbalance, extremes, impatience, clashing approaches, overcorrection",
        "career_interpretation": "Diplomatic coordination, sustainable pacing, and blending diverse ideas into one solution.",
        "finance_interpretation": "Balanced allocation between saving, investing, and practical day-to-day spending.",
        "collaboration_interpretation": "Level-headed teammates who bridge differing viewpoints and steady group momentum.",
        "general_life_interpretation": "Durable progress usually comes from deliberate calibration rather than extreme swings.",
    },
    {
        "id": "major-15-the-devil",
        "name": "The Devil",
        "arcana": "Major",
        "suit": None,
        "rank": "15",
        "roman": "XV",
        "symbol": "pentagram",
        "upright_meaning": "Attachments, burnout loops, tunnel vision, golden handcuffs, temptation",
        "reversed_meaning": "Breaking unhelpful habits, reclaiming autonomy, clarity, reset",
        "career_interpretation": "Feeling stuck in an unfulfilling setup or chasing status over health—spot the trade-offs clearly.",
        "finance_interpretation": "Watch for lifestyle creep, avoidable debt, or reflexive spending patterns.",
        "collaboration_interpretation": "Unhealthy pressure or drama-driven dynamics that drain focus rather than building trust.",
        "general_life_interpretation": "Notice which constraints are genuinely fixed and which ones are simply old habits.",
    },
    {
        "id": "major-16-the-tower",
        "name": "The Tower",
        "arcana": "Major",
        "suit": None,
        "rank": "16",
        "roman": "XVI",
        "symbol": "lightning",
        "upright_meaning": "Sudden disruption, hard truth, structural reset, breakthrough, shock",
        "reversed_meaning": "Narrow escape, delaying inevitable fixes, resisting necessary overhaul",
        "career_interpretation": "Unexpected org shifts or failing assumptions that clear the way for a sturdier foundation.",
        "finance_interpretation": "Plan for sudden surprises—stress-test fragile plans and safeguard core essentials.",
        "collaboration_interpretation": "Candid friction that clears away unspoken assumptions and exposes what holds up.",
        "general_life_interpretation": "When a shaky assumption breaks down early, rebuilding on honest ground beats patching cracks.",
    },
    {
        "id": "major-17-the-star",
        "name": "The Star",
        "arcana": "Major",
        "suit": None,
        "rank": "17",
        "roman": "XVII",
        "symbol": "star",
        "upright_meaning": "Optimism, renewal, inspiration, long-term vision, calm clarity",
        "reversed_meaning": "Discouragement, fatigue, losing the thread, skepticism, stalled morale",
        "career_interpretation": "Energizing creative work, growing recognition, and clearer alignment with where you're headed.",
        "finance_interpretation": "Renewed confidence and a steady, realistic outlook after a tighter stretch.",
        "collaboration_interpretation": "Constructive, generous teammates who lift morale and keep the bigger vision visible.",
        "general_life_interpretation": "After a demanding stretch, rebuild with steady optimism and a clear north star.",
    },
    {
        "id": "major-18-the-moon",
        "name": "The Moon",
        "arcana": "Major",
        "suit": None,
        "rank": "18",
        "roman": "XVIII",
        "symbol": "moon-phases",
        "upright_meaning": "Ambiguity, uncertainty, assumptions, unspoken doubts, incomplete data",
        "reversed_meaning": "Clarity returning, confusion lifted, verifying facts, easing anxiety",
        "career_interpretation": "Incomplete requirements or unclear agendas—ask sharper questions before locking in commitments.",
        "finance_interpretation": "Vague terms or optimistic projections; verify the numbers before acting.",
        "collaboration_interpretation": "Mixed signals and misunderstandings—replace guessing with direct, calm clarification.",
        "general_life_interpretation": "Don't treat uncertainty as worst-case certainty. Gather facts until the path clears.",
    },
    {
        "id": "major-19-the-sun",
        "name": "The Sun",
        "arcana": "Major",
        "suit": None,
        "rank": "19",
        "roman": "XIX",
        "symbol": "sun",
        "upright_meaning": "Clarity, vitality, visible success, optimism, momentum, celebration",
        "reversed_meaning": "Temporary setback, muted energy, over-optimism, burnout risk",
        "career_interpretation": "Strong results, well-earned visibility, creative energy, and projects hitting their stride.",
        "finance_interpretation": "Positive momentum, solid returns, and breathing room for longer-term goals.",
        "collaboration_interpretation": "High-energy teamwork, shared wins, and transparent communication that keeps everyone aligned.",
        "general_life_interpretation": "Enjoy clear wins openly—simplicity, honesty, and energy amplify good results.",
    },
    {
        "id": "major-20-judgement",
        "name": "Judgement",
        "arcana": "Major",
        "suit": None,
        "rank": "20",
        "roman": "XX",
        "symbol": "trumpet",
        "upright_meaning": "Evaluation, decisive pivot, accountability, renewal, clarity of purpose",
        "reversed_meaning": "Over-criticism, avoiding decisions, dwelling on past mistakes, hesitation",
        "career_interpretation": "A natural milestone for evaluating your trajectory and stepping decisively into your next tier.",
        "finance_interpretation": "Honest review of past choices to build sharper, more mature financial discipline.",
        "collaboration_interpretation": "Closing old loops constructively and working together with clearer expectations.",
        "general_life_interpretation": "Step back, take an honest retrospective, keep the lessons, and move forward decisively.",
    },
    {
        "id": "major-21-the-world",
        "name": "The World",
        "arcana": "Major",
        "suit": None,
        "rank": "21",
        "roman": "XXI",
        "symbol": "wreath",
        "upright_meaning": "Completion, integration, mastery, global scope, milestone achieved",
        "reversed_meaning": "Loose ends, almost finished, delayed wrap-up, skipping the retrospective",
        "career_interpretation": "Wrapping up a flagship initiative, broad recognition, or reaching a major career milestone.",
        "finance_interpretation": "Balanced, well-integrated financial standing and achieving long-running goals.",
        "collaboration_interpretation": "Cross-functional harmony, broad networks, and celebrating shared execution at the finish line.",
        "general_life_interpretation": "Close the loop properly before starting the next cycle—integration locks in the win.",
    },
]

SUITS = [
    {
        "suit": "Wands",
        "element": "Fire",
        "theme": "Initiative, Creativity, Energy, Ambition, Momentum",
        "color": "#e07a5f",
    },
    {
        "suit": "Cups",
        "element": "Water",
        "theme": "Emotions, Intuition, Empathy, Reflection, Culture",
        "color": "#3d5a80",
    },
    {
        "suit": "Swords",
        "element": "Air",
        "theme": "Analysis, Clarity, Strategy, Conflict, Communication",
        "color": "#98c1d9",
    },
    {
        "suit": "Pentacles",
        "element": "Earth",
        "theme": "Resources, Craft, Stability, Execution, Practicality",
        "color": "#2a9d8f",
    },
]

MINOR_RANKS = [
    ("Ace", "1", "raw potential, spark, new seed", "missed opportunity, blocked flow, delay"),
    ("Two", "2", "balance, dual decisions, partnership, contemplation", "imbalance, indecision, conflict, split focus"),
    ("Three", "3", "expansion, teamwork, initial accomplishment, growth", "delays, creative block, frustration, scattered energy"),
    ("Four", "4", "stability, foundation, contemplation, security", "restlessness, rigidity, stagnation, breaking boundaries"),
    ("Five", "5", "challenge, conflict, setback, temporary friction", "recovery, resolving tension, learning lessons, reset"),
    ("Six", "6", "harmony, victory, generosity, reciprocity, transition", "pride, unequal exchange, lingering resentment"),
    ("Seven", "7", "assessment, defense, choices, patience, strategy", "doubt, overwhelm, quitting too early, blind spots"),
    ("Eight", "8", "speed, dedication, movement, mastery, progress", "burnout, haste, stagnation, feeling boxed in"),
    ("Nine", "9", "resilience, culmination, satisfaction, endurance", "exhaustion, anxiety, complacency, near the finish"),
    ("Ten", "10", "completion, culmination, full cycle, major outcome", "overburdened, collapse, shedding excess, fresh start"),
    ("Page", "Page", "curiosity, new signal, eager learner, fresh idea", "inexperience, noise, procrastination, missed signal"),
    ("Knight", "Knight", "action, momentum, driven pursuit, bold execution", "rashness, impulsiveness, inconsistency, stalled push"),
    ("Queen", "Queen", "mature mastery, composure, steady judgment, empathy", "insecurity, micromanaging, defensiveness, fatigue"),
    ("King", "King", "leadership, strategic command, seasoned wisdom, scale", "rigidity, overreach, aloofness, dogmatic control"),
]

def generate_minor_arcana():
    cards = []
    for suit_info in SUITS:
        suit = suit_info["suit"]
        element = suit_info["element"]
        suit_lower = suit.lower()

        for rank_name, rank_val, upright_base, rev_base in MINOR_RANKS:
            card_id = f"{suit_lower}-{rank_val.lower()}-{rank_name.lower()}-of-{suit_lower}"
            full_name = f"{rank_name} of {suit}"

            if suit == "Wands":
                career = f"Creative drive, initiative, and vigorous momentum in active projects ({rank_name})."
                finance = "Proactive pursuit of growth goals; balance speed with realistic pacing."
                collaboration = "High-energy teamwork, creative brainstorming, and shared enthusiasm for bold bets."
                life = "Channel enthusiasm into focused experiments so momentum compounds instead of scattering."
            elif suit == "Cups":
                career = f"Purpose-driven work, strong team rapport, and thoughtful leadership ({rank_name})."
                finance = "Make choices that support long-term peace of mind, not short-term stress."
                collaboration = "Empathetic, high-trust collaboration grounded in listening and mutual respect."
                life = "Notice the emotional context behind decisions—logic works best when paired with self-awareness."
            elif suit == "Swords":
                career = f"Sharp analysis, structured strategy, and clear decision-making ({rank_name})."
                finance = "Objective evaluation, transparent terms, and disciplined risk management."
                collaboration = "Direct, intellectually honest feedback and crisp communication that cuts ambiguity."
                life = "Separate verifiable facts from assumptions so clarity leads the way."
            else:  # Pentacles
                career = f"Tangible output, craft quality, steady advancement, and durable systems ({rank_name})."
                finance = "Solid fundamentals, prudent allocation, and sustainable compounding over time."
                collaboration = "Reliable, grounded teammates who follow through consistently on practical commitments."
                life = "Steady, repeatable habits outperform sudden bursts—build things designed to last."

            cards.append({
                "id": card_id,
                "name": full_name,
                "arcana": "Minor",
                "suit": suit,
                "rank": rank_name,
                "upright_meaning": f"{suit} ({element}): {upright_base.capitalize()}.",
                "reversed_meaning": f"{suit} shadow: {rev_base.capitalize()}.",
                "career_interpretation": career,
                "finance_interpretation": finance,
                "collaboration_interpretation": collaboration,
                "general_life_interpretation": life,
            })
    return cards

def build_all_cards():
    cards = []
    for m in MAJOR_ARCANA:
        cards.append({
            "id": m["id"],
            "name": m["name"],
            "arcana": m["arcana"],
            "suit": m["suit"],
            "rank": m["rank"],
            "upright_meaning": m["upright_meaning"],
            "reversed_meaning": m["reversed_meaning"],
            "career_interpretation": m["career_interpretation"],
            "finance_interpretation": m["finance_interpretation"],
            "collaboration_interpretation": m["collaboration_interpretation"],
            "general_life_interpretation": m["general_life_interpretation"],
            "image_path": f"/static/cards/{m['id']}.jpg",
        })
    for m in generate_minor_arcana():
        m["image_path"] = f"/static/cards/{m['id']}.jpg"
        cards.append(m)
    return cards

if __name__ == "__main__":
    all_cards = build_all_cards()
    print(f"Total cards: {len(all_cards)}")
    assert len(all_cards) == 78, f"Expected 78 cards, got {len(all_cards)}"

    py_path = "backend/app/data/cards_data.py"
    with open(py_path, "w", encoding="utf-8") as f:
        f.write("# -*- coding: utf-8 -*-\n")
        f.write('"""Complete 78-card Rider-Waite-Smith Tarot deck dataset."""\n')
        f.write("import json\n\n")
        f.write("_CARDS_JSON = '''" + json.dumps(all_cards, indent=2, ensure_ascii=False) + "'''\n\n")
        f.write("ALL_TAROT_CARDS = json.loads(_CARDS_JSON)\n")
        f.write("CARDS_BY_ID = {c['id']: c for c in ALL_TAROT_CARDS}\n")
    print(f"Wrote {py_path}")
