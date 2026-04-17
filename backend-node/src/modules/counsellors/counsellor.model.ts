import mongoose, { Schema, type Document } from 'mongoose';

export interface ICounsellor extends Document {
  userId: mongoose.Types.ObjectId;
  bio: string;
  specialties: string[];
  languages: string[];
  qualifications: string[];
  photoUrl: string;
  availability: Array<{ dayOfWeek: number; startTime: string; endTime: string }>;
  rating: number;
  reviewCount: number;
  isVerified: boolean;
  createdAt: Date;
}

export interface ICounsellorSession extends Document {
  userId: mongoose.Types.ObjectId;
  counsellorId: mongoose.Types.ObjectId;
  scheduledAt: Date;
  durationMinutes: number;
  status: 'booked' | 'completed' | 'cancelled' | 'no_show';
  meetingUrl: string | null;
  userNotes: string | null;
  counsellorNotes: string | null;
  rating: number | null;
  review: string | null;
  createdAt: Date;
}

const counsellorSchema = new Schema<ICounsellor>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    bio: { type: String, default: '' },
    specialties: [{ type: String }],
    languages: [{ type: String }],
    qualifications: [{ type: String }],
    photoUrl: { type: String, default: '' },
    availability: [
      {
        dayOfWeek: { type: Number, min: 0, max: 6 },
        startTime: String,
        endTime: String,
        _id: false,
      },
    ],
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

const counsellorSessionSchema = new Schema<ICounsellorSession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    counsellorId: { type: Schema.Types.ObjectId, ref: 'Counsellor', required: true, index: true },
    scheduledAt: { type: Date, required: true },
    durationMinutes: { type: Number, default: 50 },
    status: {
      type: String,
      enum: ['booked', 'completed', 'cancelled', 'no_show'],
      default: 'booked',
    },
    meetingUrl: { type: String, default: null },
    userNotes: { type: String, default: null },
    counsellorNotes: { type: String, default: null }, // Should be encrypted in production
    rating: { type: Number, min: 1, max: 5, default: null },
    review: { type: String, default: null },
  },
  { timestamps: true },
);

counsellorSessionSchema.index({ userId: 1, scheduledAt: -1 });
counsellorSessionSchema.index({ counsellorId: 1, scheduledAt: -1 });

export const CounsellorModel = mongoose.model<ICounsellor>('Counsellor', counsellorSchema);
export const CounsellorSessionModel = mongoose.model<ICounsellorSession>('CounsellorSession', counsellorSessionSchema);
