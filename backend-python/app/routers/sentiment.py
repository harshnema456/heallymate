from fastapi import APIRouter
from pydantic import BaseModel
from typing import Literal, Optional

router = APIRouter()


class SentimentRequest(BaseModel):
    """
    Anonymized sentiment analysis request.
    IMPORTANT: Never receives raw journal text — only metadata.
    """
    moodScore: float      # 1-10 scale from user
    wordCount: int        # Word count only, not content
    userId: str           # For pattern tracking only


class SentimentResponse(BaseModel):
    score: float          # -1 to 1
    label: Literal["positive", "neutral", "negative"]


@router.post("/analyze", response_model=SentimentResponse)
async def analyze_sentiment(request: SentimentRequest):
    """
    Analyze sentiment from anonymized journal metadata.
    
    Phase 1 STUB: Derives sentiment from moodScore.
    Phase 3 TODO: Replace with HuggingFace BERT inference on anonymized embedding.
    
    Privacy note: This endpoint intentionally accepts only metadata (moodScore, wordCount),
    never the raw journal text. The plaintext never leaves the Node.js server.
    """
    # Phase 1 stub: map mood score to sentiment
    normalized = (request.moodScore - 5.5) / 4.5  # Normalize 1-10 to ~-1 to 1
    
    if normalized > 0.15:
        label = "positive"
    elif normalized < -0.15:
        label = "negative"
    else:
        label = "neutral"
    
    # Phase 3 TODO:
    # from transformers import pipeline
    # classifier = pipeline("sentiment-analysis", model=settings.huggingface_model)
    # result = classifier(anonymized_embedding)  # NOT raw text
    
    return SentimentResponse(score=round(normalized, 3), label=label)
