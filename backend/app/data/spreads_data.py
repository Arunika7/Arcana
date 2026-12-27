"""Tarot spread definitions and position metadata."""

SPREADS = {
    "past-present-future": {
        "id": "past-present-future",
        "name": "Past, Present, Future",
        "card_count": 3,
        "category_recommendations": ["general-reading", "personal-growth", "career-and-professional-life"],
        "description": "A classic three-card timeline exploring what led here, where focus sits today, and where current momentum points next.",
        "positions": [
            {
                "index": 1,
                "title": "The Past",
                "meaning": "Prior experiences, habits, and context that shaped the current situation."
            },
            {
                "index": 2,
                "title": "The Present",
                "meaning": "The immediate reality, key variables, and active themes in play right now."
            },
            {
                "index": 3,
                "title": "The Future",
                "meaning": "The likely direction ahead if current choices and momentum continue."
            }
        ]
    },
    "situation-challenge-advice": {
        "id": "situation-challenge-advice",
        "name": "Situation, Challenge, Advice",
        "card_count": 3,
        "category_recommendations": ["money-and-finances", "career-and-professional-life", "personal-growth", "general-reading"],
        "description": "A concise problem-solving spread built to frame a situation, pinpoint friction, and prompt a practical next step.",
        "positions": [
            {
                "index": 1,
                "title": "Current Situation",
                "meaning": "A snapshot of where things actually stand today."
            },
            {
                "index": 2,
                "title": "The Challenge",
                "meaning": "The central tension, constraint, or blind spot worth addressing."
            },
            {
                "index": 3,
                "title": "Practical Takeaway",
                "meaning": "A constructive lens or action to help navigate the challenge."
            }
        ]
    },
    "decision-path": {
        "id": "decision-path",
        "name": "Decision Matrix & Strategy",
        "card_count": 5,
        "category_recommendations": ["strategic-decision-making", "career-and-professional-life", "general-reading"],
        "description": "A structured five-card spread comparing two paths side by side while surfacing a hidden variable and next step.",
        "positions": [
            {
                "index": 1,
                "title": "Current Foundation",
                "meaning": "Your starting point, baseline assumptions, and core context behind this choice."
            },
            {
                "index": 2,
                "title": "Option A / Direct Path",
                "meaning": "Upsides, trade-offs, and themes tied to pursuing the primary option."
            },
            {
                "index": 3,
                "title": "Option B / Alternative Path",
                "meaning": "Upsides, trade-offs, and themes tied to taking the alternative route."
            },
            {
                "index": 4,
                "title": "Blind Spot / Hidden Factor",
                "meaning": "Unexamined risks, assumptions, or overlooked opportunities worth checking."
            },
            {
                "index": 5,
                "title": "Recommended Next Step",
                "meaning": "The clearest, most grounded posture and concrete action to take next."
            }
        ]
    },
    "creative-vision": {
        "id": "creative-vision",
        "name": "Creative Vision & Innovation",
        "card_count": 5,
        "category_recommendations": ["creative-inspiration", "personal-growth", "career-and-professional-life"],
        "description": "A five-card ideation spread to unblock projects, surface fresh angles, and turn rough ideas into momentum.",
        "positions": [
            {
                "index": 1,
                "title": "The Core Concept",
                "meaning": "The central spark, purpose, and promise of what you are building."
            },
            {
                "index": 2,
                "title": "Momentum Driver",
                "meaning": "What fuels energy, curiosity, and creative traction here."
            },
            {
                "index": 3,
                "title": "Current Block",
                "meaning": "Friction, scope creep, doubt, or fatigue slowing things down."
            },
            {
                "index": 4,
                "title": "Underused Asset",
                "meaning": "A skill, perspective, tool, or collaborator waiting to be tapped."
            },
            {
                "index": 5,
                "title": "Realized Potential",
                "meaning": "Where the project can evolve once the pieces click together."
            }
        ]
    },
    "career-development": {
        "id": "career-development",
        "name": "Career Development",
        "card_count": 5,
        "category_recommendations": ["career-and-professional-life", "money-and-finances", "strategic-decision-making"],
        "description": "A five-card retrospective for taking stock of where you stand, spotting strengths, and planning growth.",
        "positions": [
            {
                "index": 1,
                "title": "Current Standing",
                "meaning": "Where you stand today in terms of impact, craft, and satisfaction."
            },
            {
                "index": 2,
                "title": "Hidden Strengths",
                "meaning": "Underutilized capabilities and assets ready to be leveraged."
            },
            {
                "index": 3,
                "title": "Key Friction",
                "meaning": "Workplace pressures, distractions, or bottlenecks to manage proactively."
            },
            {
                "index": 4,
                "title": "Growth Opportunities",
                "meaning": "Skill expansions, collaborations, or openings worth exploring."
            },
            {
                "index": 5,
                "title": "Long-Term Trajectory",
                "meaning": "The direction and fulfillment achievable through sustained focus."
            }
        ]
    },
    "celtic-cross": {
        "id": "celtic-cross",
        "name": "Celtic Cross",
        "card_count": 10,
        "category_recommendations": ["general-reading", "personal-growth", "career-and-professional-life", "money-and-finances"],
        "description": "The classic ten-card layout for exploring multiple layers of context, trade-offs, perspective, and long-term direction.",
        "positions": [
            {
                "index": 1,
                "title": "Current Focus",
                "meaning": "The central theme, core context, and primary question at hand."
            },
            {
                "index": 2,
                "title": "Immediate Challenge",
                "meaning": "The obstacle, competing priority, or friction crossing the situation."
            },
            {
                "index": 3,
                "title": "Underlying Foundation",
                "meaning": "Deep-seated habits, assumptions, or roots beneath the surface."
            },
            {
                "index": 4,
                "title": "Recent Past",
                "meaning": "Recent events or fading influences moving behind you."
            },
            {
                "index": 5,
                "title": "Best-Case Direction",
                "meaning": "Your active aspirations, ideals, and upper-bound potential."
            },
            {
                "index": 6,
                "title": "Near-Term Horizon",
                "meaning": "The next phase or immediate shift coming into view."
            },
            {
                "index": 7,
                "title": "Your Perspective",
                "meaning": "How you currently view your agency, role, and mindset."
            },
            {
                "index": 8,
                "title": "External Context",
                "meaning": "People, environment, and outside constraints exerting influence."
            },
            {
                "index": 9,
                "title": "Hopes & Concerns",
                "meaning": "The balance between what you're aiming for and what gives you pause."
            },
            {
                "index": 10,
                "title": "Big-Picture Outlook",
                "meaning": "The synthesized trajectory where these combined threads converge."
            }
        ]
    }
}

SPREADS_LIST = list(SPREADS.values())
