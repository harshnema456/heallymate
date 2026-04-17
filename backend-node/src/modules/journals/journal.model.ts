import mongoose, { Schema, type Document } from 'mongoose';

export interface IJournalEntry extends Document {
  userId: mongoose.Types.ObjectId;
  encryptedContent: string;   // AES-256-GCM ciphertext
  iv: string;                 // Hex-encoded IV
  encryptionTag: string;      // GCM auth tag
  moodScore: number;          // 1–10
  tags: string[];
  voiceTranscript: boolean;
  sentimentSummary: {
    score: number;            // -1 to 1
    label: 'positive' | 'neutral' | 'negative';
  } | null;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const journalEntrySchema = new Schema<IJournalEntry>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    encryptedContent: { type: String, required: true },
    iv: { type: String, required: true },
    encryptionTag: { type: String, required: true },
    moodScore: { type: Number, min: 1, max: 10, required: true },
    tags: [{ type: String, trim: true, maxlength: 50 }],
    voiceTranscript: { type: Boolean, default: false },
    sentimentSummary: {
      type: {
        score: { type: Number, min: -1, max: 1 },
        label: { type: String, enum: ['positive', 'neutral', 'negative'] },
      },
      default: null,
    },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

// Compound index for efficient user-scoped queries
journalEntrySchema.index({ userId: 1, isDeleted: 1, createdAt: -1 });
journalEntrySchema.index({ userId: 1, tags: 1 });

export const JournalEntryModel = mongoose.model<IJournalEntry>('JournalEntry', journalEntrySchema);
