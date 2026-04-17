import mongoose, { Schema, type Document } from 'mongoose';

export interface IEscalationLog extends Document {
  userId: mongoose.Types.ObjectId;
  sessionId: mongoose.Types.ObjectId | null;
  triggerSource: 'journal' | 'chat';
  level: 1 | 2 | 3;
  keywordMatch: string[];   // Pattern names only — NEVER raw text
  actionTaken: 'suggestion_shown' | 'counsellor_prompted' | 'crisis_banner_shown';
  dismissed: boolean;
  createdAt: Date;
}

const escalationLogSchema = new Schema<IEscalationLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sessionId: { type: Schema.Types.ObjectId, ref: 'AISession', default: null },
    triggerSource: { type: String, enum: ['journal', 'chat'], required: true },
    level: { type: Number, enum: [1, 2, 3], required: true },
    // Store matched pattern names ONLY — never store the actual user text
    keywordMatch: [{ type: String }],
    actionTaken: {
      type: String,
      enum: ['suggestion_shown', 'counsellor_prompted', 'crisis_banner_shown'],
      required: true,
    },
    dismissed: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// TTL index: auto-purge escalation logs after 90 days (per PRD)
escalationLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });
escalationLogSchema.index({ userId: 1, createdAt: -1 });

export const EscalationLogModel = mongoose.model<IEscalationLog>('EscalationLog', escalationLogSchema);
