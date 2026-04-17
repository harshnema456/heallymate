import mongoose, { Schema, type Document } from 'mongoose';

export interface ICopingExercise extends Document {
  title: string;
  description: string;
  category: 'breathing' | 'grounding' | 'cbt' | 'journaling' | 'movement';
  durationMinutes: number;
  steps: string[];
  tags: string[];
  embeddingId: string | null;
  createdAt: Date;
}

export interface IUserCopingProgress extends Document {
  userId: mongoose.Types.ObjectId;
  exerciseId: mongoose.Types.ObjectId;
  status: 'completed' | 'favourited';
  completedAt: Date | null;
  createdAt: Date;
}

const copingExerciseSchema = new Schema<ICopingExercise>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ['breathing', 'grounding', 'cbt', 'journaling', 'movement'],
      required: true,
      index: true,
    },
    durationMinutes: { type: Number, required: true, min: 1 },
    steps: [{ type: String }],
    tags: [{ type: String }],
    embeddingId: { type: String, default: null },
  },
  { timestamps: true },
);

const userCopingProgressSchema = new Schema<IUserCopingProgress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    exerciseId: { type: Schema.Types.ObjectId, ref: 'CopingExercise', required: true },
    status: { type: String, enum: ['completed', 'favourited'], required: true },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

userCopingProgressSchema.index({ userId: 1, exerciseId: 1, status: 1 }, { unique: true });

export const CopingExerciseModel = mongoose.model<ICopingExercise>('CopingExercise', copingExerciseSchema);
export const UserCopingProgressModel = mongoose.model<IUserCopingProgress>('UserCopingProgress', userCopingProgressSchema);
