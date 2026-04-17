import mongoose, { Schema, type Document } from 'mongoose';

export interface IMessage {
  role: 'user' | 'assistant';
  content: string;
  sentimentScore: number | null;
  timestamp: Date;
}

export interface IAISession extends Document {
  userId: mongoose.Types.ObjectId;
  messages: IMessage[];
  overallSentiment: number | null;
  escalationTriggered: boolean;
  escalationLevel: 1 | 2 | 3 | null;
  agentType: 'general' | 'cbt' | 'sfbt';
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema<IMessage>(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    sentimentScore: { type: Number, min: -1, max: 1, default: null },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false },
);

const aiSessionSchema = new Schema<IAISession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    messages: [messageSchema],
    overallSentiment: { type: Number, min: -1, max: 1, default: null },
    escalationTriggered: { type: Boolean, default: false },
    escalationLevel: { type: Number, enum: [1, 2, 3, null], default: null },
    agentType: { type: String, enum: ['general', 'cbt', 'sfbt'], default: 'general' },
  },
  { timestamps: true },
);

aiSessionSchema.index({ userId: 1, createdAt: -1 });

export const AISessionModel = mongoose.model<IAISession>('AISession', aiSessionSchema);
