from fastapi import APIRouter, Query
from typing import List, Dict, Any, Optional

router = APIRouter()

# ── Static fallback exercises (used in Phase 1 before RAG is implemented) ────
# These match the same categories used in the Node.js CopingExercise model.
STATIC_EXERCISES: List[Dict[str, Any]] = [
    {
        "title": "Box Breathing",
        "description": "A simple 4-count breathing technique used by Navy SEALs to calm the nervous system.",
        "category": "breathing",
        "durationMinutes": 5,
        "steps": [
            "Inhale slowly through your nose for 4 counts",
            "Hold your breath for 4 counts",
            "Exhale slowly through your mouth for 4 counts",
            "Hold empty for 4 counts",
            "Repeat 4–6 cycles",
        ],
        "tags": ["stress", "anxiety", "calm", "focus"],
    },
    {
        "title": "4-7-8 Breathing",
        "description": "A relaxation technique that acts as a natural tranquiliser for the nervous system.",
        "category": "breathing",
        "durationMinutes": 4,
        "steps": [
            "Place the tip of your tongue behind your upper front teeth",
            "Exhale completely through your mouth with a whoosh sound",
            "Close your mouth and inhale through your nose for 4 counts",
            "Hold your breath for 7 counts",
            "Exhale completely through your mouth for 8 counts",
            "Repeat 3–4 cycles",
        ],
        "tags": ["sleep", "anxiety", "relaxation"],
    },
    {
        "title": "5-4-3-2-1 Grounding",
        "description": "Use your five senses to anchor yourself in the present moment.",
        "category": "grounding",
        "durationMinutes": 3,
        "steps": [
            "Name 5 things you can SEE",
            "Name 4 things you can TOUCH",
            "Name 3 things you can HEAR",
            "Name 2 things you can SMELL",
            "Name 1 thing you can TASTE",
        ],
        "tags": ["panic", "anxiety", "dissociation", "present-moment"],
    },
    {
        "title": "Body Scan",
        "description": "A mindfulness practice that systematically brings awareness to each body part.",
        "category": "grounding",
        "durationMinutes": 10,
        "steps": [
            "Lie down or sit comfortably. Close your eyes.",
            "Start at the top of your head — notice any sensations",
            "Slowly move attention down: forehead, eyes, jaw, neck",
            "Continue to shoulders, arms, hands",
            "Move through chest, belly, hips",
            "Finish with legs, feet, and toes",
            "Take 3 deep breaths and gently open your eyes",
        ],
        "tags": ["mindfulness", "tension", "awareness", "relaxation"],
    },
    {
        "title": "Thought Record",
        "description": "Identify and challenge unhelpful thought patterns using cognitive restructuring.",
        "category": "cbt",
        "durationMinutes": 10,
        "steps": [
            "Write down the situation triggering distress",
            "Identify the automatic thought",
            "Rate how strongly you believe it (0–100%)",
            "List evidence FOR the thought",
            "List evidence AGAINST the thought",
            "Write a balanced alternative thought",
            "Re-rate your belief in the original thought",
        ],
        "tags": ["cognitive", "thoughts", "reframe", "distortion"],
    },
    {
        "title": "Gratitude Journal",
        "description": "Write three things you are grateful for to shift attention to positive aspects.",
        "category": "journaling",
        "durationMinutes": 5,
        "steps": [
            "Find a quiet moment",
            "Write down 3 specific things you're grateful for today",
            "For each, write WHY it matters to you",
            "Notice how you feel after writing",
        ],
        "tags": ["gratitude", "positive", "perspective", "wellbeing"],
    },
    {
        "title": "Progressive Muscle Relaxation",
        "description": "Systematically tense and release muscle groups to reduce physical tension.",
        "category": "movement",
        "durationMinutes": 12,
        "steps": [
            "Find a comfortable position. Sit or lie down.",
            "Start with your feet — tense for 5 seconds, release for 15",
            "Move to calves, thighs, buttocks — same pattern",
            "Continue: abdomen, chest, hands, forearms",
            "Then shoulders, neck, jaw, face",
            "Finish with 3 slow breaths, noticing your whole body",
        ],
        "tags": ["tension", "relaxation", "body", "stress"],
    },
]


@router.get("/recommend", response_model=List[Dict[str, Any]])
async def recommend_coping(
    userId: str = Query(..., description="User ID for personalization"),
    category: Optional[str] = Query(None, description="Filter by category"),
):
    """
    Get personalized coping exercise recommendations.
    
    Phase 1: Returns static exercises, optionally filtered by category.
    Phase 3 TODO: Replace with LangChain RAG pipeline:
      - Query Pinecone/Chroma vector DB with user's mood embedding
      - Retrieve semantically similar evidence-based exercises
      - Re-rank by user's completion history and preferences
    """
    if category:
        return [ex for ex in STATIC_EXERCISES if ex["category"] == category]

    return STATIC_EXERCISES
