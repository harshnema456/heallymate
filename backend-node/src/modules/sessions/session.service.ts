import { AISessionModel } from './session.model.js';
import { assertOwnership } from '../../utils/ownershipCheck.js';
import { sendChatMessage, checkEscalation } from '../../services/aiProxy.service.js';
import { EscalationLogModel } from '../escalation/escalation.model.js';
import { logger } from '../../utils/logger.js';
import mongoose from 'mongoose';
import type { CreateSessionInput, AddMessageInput } from './session.schema.js';

export async function createSession(userId: string, input: CreateSessionInput) {
  return AISessionModel.create({ userId, agentType: input.agentType, messages: [] });
}

export async function listSessions(userId: string, page: number, limit: number) {
  const skip = (page - 1) * limit;
  const [sessions, total] = await Promise.all([
    AISessionModel.find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-messages'),
    AISessionModel.countDocuments({ userId }),
  ]);
  return { sessions, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
}

export async function getSession(userId: string, sessionId: string) {
  return assertOwnership(AISessionModel, sessionId, userId);
}

/**
 * Add a user message, proxy it to the Python AI service, store the AI reply.
 * Also checks for crisis/escalation signals after every user message.
 */
export async function addMessage(userId: string, sessionId: string, input: AddMessageInput) {
  const session = await assertOwnership(AISessionModel, sessionId, userId);

  // 1. Store the user's message immediately
  const userMessage = { role: input.role, content: input.content, timestamp: new Date() };
  await AISessionModel.findByIdAndUpdate(sessionId, {
    $push: { messages: userMessage },
  });

  // 2. If role is 'user', call the AI service for a response
  if (input.role === 'user') {
    try {
      // Build history for context (last 20 messages)
      const history = (session.messages ?? []).slice(-20).map((m: { role: string; content: string }) => ({
        role: m.role,
        content: m.content,
      }));

      const aiResult = await sendChatMessage({
        sessionId,
        message: input.content,
        agentType: session.agentType,
        history,
      });

      // 3. Store the AI reply
      const assistantMessage = {
        role: 'assistant',
        content: aiResult.response,
        sentimentScore: aiResult.sentimentScore,
        timestamp: new Date(),
      };
      await AISessionModel.findByIdAndUpdate(sessionId, {
        $push: { messages: assistantMessage },
      });

      // 4. Run escalation check asynchronously — don't block the response
      checkEscalation({ userId, sessionId, source: 'chat', text: input.content })
        .then(async (result) => {
          if (result.triggered && result.level) {
            await EscalationLogModel.create({
              userId: new mongoose.Types.ObjectId(userId),
              sessionId: new mongoose.Types.ObjectId(sessionId),
              triggerSource: 'chat',
              level: result.level,
              keywordMatch: result.patterns,
              actionTaken:
                result.level === 3
                  ? 'crisis_banner_shown'
                  : result.level === 2
                    ? 'counsellor_prompted'
                    : 'suggestion_shown',
              dismissed: false,
            });
            logger.warn('Escalation auto-triggered from chat', { userId, level: result.level });
          }
        })
        .catch((err: Error) => logger.error('Escalation check failed', { error: err.message }));
    } catch (err) {
      logger.warn('AI service unavailable — message stored without AI reply', {
        error: (err as Error).message,
      });
    }
  }

  // Return the updated session with all messages
  return AISessionModel.findById(sessionId);
}
