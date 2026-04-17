import random
from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter()


class Message(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    sessionId: str
    message: str
    agentType: str = "general"
    history: List[Message] = []


class ChatResponse(BaseModel):
    response: str
    sentimentScore: Optional[float] = None


# ── Contextual response templates by agent type ──────────────────────────────

GENERAL_RESPONSES = [
    "Thank you for sharing that with me. It takes courage to open up. {follow_up}",
    "I hear you, and what you're feeling is completely valid. {follow_up}",
    "It sounds like you're going through a lot right now. {follow_up}",
    "I appreciate your honesty. Let's explore this together. {follow_up}",
    "That must be really difficult for you. I'm here to listen. {follow_up}",
    "Your feelings matter, and I'm glad you're expressing them. {follow_up}",
]

GENERAL_FOLLOW_UPS = [
    "Can you tell me more about what's been on your mind?",
    "How long have you been feeling this way?",
    "What do you think triggered these feelings?",
    "Is there something specific that would help you feel better right now?",
    "What has helped you cope in similar situations before?",
    "Would you like to explore some coping strategies together?",
    "How are you taking care of yourself today?",
]

CBT_RESPONSES = [
    "Let's look at this thought more closely. When you say '{snippet}', what evidence do you have that supports this belief? And what evidence might challenge it?",
    "I notice there might be a thinking pattern here. Sometimes our minds can fall into traps like all-or-nothing thinking or catastrophising. Does that resonate with you?",
    "That's an interesting thought to examine. On a scale of 0-100%, how strongly do you believe '{snippet}'? Let's see if we can find a more balanced perspective.",
    "I hear you. Let's try a thought record exercise. What was the situation, and what automatic thought came up? We can then look at the evidence together.",
    "It sounds like you might be engaging in emotional reasoning — treating feelings as facts. Let's separate what you're feeling from what's actually happening.",
    "When you think about this situation, what's the worst that could happen? And if it did happen, how would you cope? Often our fears are worse than reality.",
]

SFBT_RESPONSES = [
    "That's meaningful to share. On a scale of 1-10, where would you say you are right now in terms of how you're feeling? What would it take to move just one point higher?",
    "I appreciate you telling me this. Can you think of a time when things were a little bit better? What was different then?",
    "You're clearly resilient to be here talking about this. What strengths have helped you get through difficult times before?",
    "Imagine you wake up tomorrow and this problem is a little bit better — not gone, just a little better. What would be the first thing you'd notice?",
    "Despite everything, what's one small thing that went well today or recently? Even something tiny counts.",
    "It sounds like you already have some idea of what you need. If you could take one small step towards that, what would it be?",
]


def _extract_snippet(message: str, max_len: int = 40) -> str:
    """Extract a meaningful snippet for template insertion."""
    words = message.strip().split()
    snippet = " ".join(words[:8])
    if len(snippet) > max_len:
        snippet = snippet[:max_len] + "…"
    return snippet


def _build_response(agent_type: str, message: str, history: List[Message]) -> str:
    """Build a contextual response based on agent type and message."""
    snippet = _extract_snippet(message)

    if agent_type == "cbt":
        template = random.choice(CBT_RESPONSES)
        return template.format(snippet=snippet)

    elif agent_type == "sfbt":
        return random.choice(SFBT_RESPONSES)

    else:  # general
        template = random.choice(GENERAL_RESPONSES)
        follow_up = random.choice(GENERAL_FOLLOW_UPS)
        return template.format(follow_up=follow_up)


def _estimate_sentiment(message: str) -> float:
    """Simple keyword-based sentiment estimation."""
    positive_words = {"happy", "grateful", "good", "better", "hopeful", "excited",
                      "love", "great", "wonderful", "amazing", "joy", "calm", "peaceful"}
    negative_words = {"sad", "angry", "anxious", "worried", "depressed", "hopeless",
                      "scared", "lonely", "terrible", "awful", "hurt", "pain", "stressed"}

    words = set(message.lower().split())
    pos = len(words & positive_words)
    neg = len(words & negative_words)
    total = pos + neg
    if total == 0:
        return 0.0
    return round((pos - neg) / total, 3)


@router.post("/message", response_model=ChatResponse)
async def chat_message(request: ChatRequest):
    """
    Send a message to the AI therapeutic agent.
    
    Phase 1: Returns contextual template-based responses by agent type.
    Phase 3 TODO: Replace with LangChain multi-agent orchestration using
    OpenAI/Gemini with therapeutic system prompts.
    """
    response_text = _build_response(
        agent_type=request.agentType,
        message=request.message,
        history=request.history,
    )

    sentiment = _estimate_sentiment(request.message)

    return ChatResponse(response=response_text, sentimentScore=sentiment)
