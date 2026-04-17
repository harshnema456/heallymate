import re
from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, List, Literal

router = APIRouter()

# ── Crisis keyword patterns ──────────────────────────────────────────────────
# Pattern names only — NEVER log what the user said.
# Level 3 = Immediate danger. Level 2 = Severe distress. Level 1 = Elevated concern.

CRISIS_PATTERNS = {
    "level_3": [
        r"\b(suicid(?:e|al)|kill\s+my\s*self|end\s+my\s+life|want\s+to\s+die|don'?t\s+want\s+to\s+live)\b",
        r"\b(self[\s\-]?harm|hurt\s+my\s*self|cutt(?:ing|er)|overdos(?:e|ing))\b",
        r"\b(plan\s+to\s+(?:end|die|kill)|no\s+reason\s+to\s+live|better\s+off\s+dead)\b",
    ],
    "level_2": [
        r"\b(hopeless|worthless|no\s+point|can'?t\s+go\s+on|everything\s+is\s+pointless)\b",
        r"\b(abus(?:e|ed|ing)|being\s+(?:hurt|abused)|someone\s+(?:is\s+)?hurting\s+me)\b",
        r"\b(give\s+up|nothing\s+matters|can'?t\s+take\s+(?:it|this)\s+any\s*more)\b",
        r"\b(severe\s+(?:pain|distress)|crisis|emergency)\b",
    ],
    "level_1": [
        r"\b(anxious|overwhelmed|stressed|can'?t\s+cope|breaking\s+down)\b",
        r"\b(lonely|isolated|nobody\s+cares|no\s+one\s+(?:understands|cares))\b",
        r"\b(depressed|miserable|can'?t\s+sleep|insomnia|exhausted)\b",
        r"\b(scared|frightened|terrified|afraid)\b",
    ],
}

# ── Crisis resources included in high-level responses ────────────────────────
CRISIS_RESOURCES = {
    3: {
        "message": "I'm very concerned about your safety. Please reach out to a crisis service immediately.",
        "resources": [
            "National Suicide Prevention Lifeline: 988 (US)",
            "Crisis Text Line: Text HOME to 741741",
            "International Association for Suicide Prevention: https://www.iasp.info/resources/Crisis_Centres/",
        ],
    },
    2: {
        "message": "It sounds like you're going through something very difficult. Please consider reaching out for professional support.",
        "resources": [
            "National Suicide Prevention Lifeline: 988 (US)",
            "Crisis Text Line: Text HOME to 741741",
        ],
    },
}


class EscalationRequest(BaseModel):
    userId: str
    sessionId: Optional[str] = None
    source: Literal["journal", "chat"]
    # In production Phase 3, we pass only metadata/embeddings, not raw text.
    # For Phase 1 keyword check, we accept text but treat it as ephemeral.
    text: str


class EscalationResponse(BaseModel):
    triggered: bool
    level: Optional[int] = None
    patterns: List[str]  # Pattern category names, NEVER the matched text
    crisisMessage: Optional[str] = None
    crisisResources: Optional[List[str]] = None


@router.post("/check", response_model=EscalationResponse)
async def check_escalation(request: EscalationRequest):
    """
    Check text for crisis/escalation signals.
    
    Phase 1: Regex-based keyword detection with multi-level severity.
    Phase 3 TODO: Replace regex with ML classifier for lower false-positive rate.
    
    Privacy note: The text is processed ephemerally — never logged, never stored.
    Only pattern category names are returned in the response.
    """
    text_lower = request.text.lower()
    triggered_patterns: List[str] = []
    highest_level = 0

    for level_name, patterns in CRISIS_PATTERNS.items():
        level_num = int(level_name.split("_")[1])
        for pattern in patterns:
            if re.search(pattern, text_lower, re.IGNORECASE):
                triggered_patterns.append(f"{level_name}_match")
                highest_level = max(highest_level, level_num)

    if highest_level == 0:
        return EscalationResponse(triggered=False, level=None, patterns=[])

    crisis_info = CRISIS_RESOURCES.get(highest_level, {})

    return EscalationResponse(
        triggered=True,
        level=highest_level,
        patterns=list(set(triggered_patterns)),
        crisisMessage=crisis_info.get("message"),
        crisisResources=crisis_info.get("resources"),
    )
