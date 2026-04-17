import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

const AI_TIMEOUT_MS = 10_000; // 10 seconds

/**
 * HTTP proxy to Python FastAPI AI microservice.
 * All calls include the internal shared secret for service-to-service auth.
 * Falls back gracefully if AI service is unavailable (circuit breaker pattern).
 */
async function callAI<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!env.AI_SERVICE_URL) {
    throw new Error('AI_SERVICE_URL not configured');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

  try {
    const res = await fetch(`${env.AI_SERVICE_URL}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': env.AI_SERVICE_API_KEY ?? '',
        ...options.headers,
      },
    });

    if (!res.ok) {
      throw new Error(`AI service error: ${res.status} ${res.statusText}`);
    }

    return res.json() as Promise<T>;
  } finally {
    clearTimeout(timeout);
  }
}

export interface SentimentResult {
  score: number;    // -1 to 1
  label: 'positive' | 'neutral' | 'negative';
}

/**
 * Analyze sentiment of a journal entry.
 * IMPORTANT: Only sends anonymized metadata (moodScore, wordCount) — NOT raw text.
 */
export async function analyzeSentiment(data: {
  moodScore: number;
  wordCount: number;
  userId: string;
}): Promise<SentimentResult> {
  try {
    return await callAI<SentimentResult>('/ai/sentiment/analyze', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  } catch (err) {
    logger.warn('Sentiment analysis unavailable — using fallback', { error: (err as Error).message });
    // Fallback: derive sentiment from mood score
    const score = (data.moodScore - 5.5) / 4.5;
    return {
      score,
      label: score > 0.15 ? 'positive' : score < -0.15 ? 'negative' : 'neutral',
    };
  }
}

/**
 * Get RAG-powered coping exercise recommendations.
 */
export async function getRecommendedCoping(userId: string): Promise<unknown[]> {
  return callAI<unknown[]>(`/ai/coping/recommend?userId=${userId}`, { method: 'GET' });
}

/**
 * Check text for crisis/escalation signals.
 * The text is processed ephemerally by the Python service — never stored.
 */
export async function checkEscalation(data: {
  userId: string;
  sessionId?: string;
  source: 'journal' | 'chat';
  text: string;
}): Promise<{
  triggered: boolean;
  level: 1 | 2 | 3 | null;
  patterns: string[];
  crisisMessage?: string;
  crisisResources?: string[];
}> {
  try {
    return await callAI('/ai/escalation/check', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  } catch (err) {
    logger.warn('Escalation check unavailable', { error: (err as Error).message });
    return { triggered: false, level: null, patterns: [] };
  }
}

/**
 * Send a chat message to the AI agent and get a response.
 */
export async function sendChatMessage(data: {
  sessionId: string;
  message: string;
  agentType: string;
  history: Array<{ role: string; content: string }>;
}): Promise<{ response: string; sentimentScore: number | null }> {
  return callAI('/ai/chat/message', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}
