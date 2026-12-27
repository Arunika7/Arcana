"""Tarot reading categories and reflective prompts."""

CATEGORIES = [
    {
        "id": "career-and-professional-life",
        "name": "Career & Professional Growth",
        "icon": "Briefcase",
        "description": "Structured prompts for promotions, career transitions, leadership, skill mastery, and workplace dynamics.",
        "sample_questions": [
            "What opportunities and trade-offs should I weigh in my career right now?",
            "Is this a good moment to pursue a role shift or start a side venture?",
            "Which underused strength could create the biggest impact at work?"
        ],
        "default_spread": "career-development"
    },
    {
        "id": "strategic-decision-making",
        "name": "Decision Making & Strategy",
        "icon": "Scale",
        "description": "Frame tough trade-offs, surface blind spots, and explore two paths side by side through archetypal prompts.",
        "sample_questions": [
            "What critical factors should I weigh before committing to this decision?",
            "What blind spots or overlooked opportunities exist in my current plan?",
            "How can I align my next milestone with my longer-term goals?"
        ],
        "default_spread": "decision-path"
    },
    {
        "id": "creative-inspiration",
        "name": "Creative Vision & Projects",
        "icon": "Sparkles",
        "description": "Spark fresh angles, work through creative blocks, and pressure-test ideas for projects, writing, or builds.",
        "sample_questions": [
            "What creative strength can I lean into for my current project?",
            "How can I break through momentum loss or creative fatigue?",
            "What unexpected angle would bring fresh energy to what I'm building?"
        ],
        "default_spread": "creative-vision"
    },
    {
        "id": "money-and-finances",
        "name": "Finance & Resource Planning",
        "icon": "Coins",
        "description": "Grounded reflection prompts around budgeting habits, resource allocation, priorities, and sustainable growth.",
        "sample_questions": [
            "What mindset will help me stay disciplined with my financial goals?",
            "Where might I be over-extending time, energy, or resources right now?",
            "What practical area deserves more focused investment this quarter?"
        ],
        "default_spread": "situation-challenge-advice"
    },
    {
        "id": "personal-growth",
        "name": "Personal Growth & Mindset",
        "icon": "Feather",
        "description": "Self-reflection on habits, resilience, shifting perspectives, and stepping outside comfortable routines.",
        "sample_questions": [
            "What recurring pattern is worth examining more closely right now?",
            "Which outdated habit or assumption am I ready to retire?",
            "How can I balance ambition with rest and perspective?"
        ],
        "default_spread": "past-present-future"
    },
    {
        "id": "general-reading",
        "name": "General Reflection",
        "icon": "Moon",
        "description": "A playful, open-ended snapshot of current themes, upcoming transitions, and big-picture priorities.",
        "sample_questions": [
            "What theme is worth paying closer attention to this week?",
            "What contrasting perspectives might I be overlooking right now?",
            "Where would focused effort give me the clearest momentum?"
        ],
        "default_spread": "celtic-cross"
    }
]

CATEGORIES_BY_ID = {c["id"]: c for c in CATEGORIES}
