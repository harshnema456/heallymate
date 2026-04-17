import mongoose, { Schema, type Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: 'user' | 'counsellor' | 'admin';
  emailVerified: boolean;
  emailVerifyTokenHash?: string;
  emailVerifyTokenExpiresAt?: Date;
  passwordResetTokenHash?: string;
  passwordResetTokenExpiresAt?: Date;
  refreshTokenHash?: string | null;
  refreshTokenExpiresAt?: Date | null;
  loginAttempts: number;
  lockUntil?: Date | null;
  timezone: string;
  theme: 'light' | 'dark';
  notificationPrefs: {
    emailReminders: boolean;
    pushNotifications: boolean;
    reminderTime: string;
  };
  subscription: 'free' | 'pro' | 'enterprise';
  isDeleted: boolean;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    // Sensitive fields — excluded from default queries via select: false
    passwordHash: { type: String, required: true, select: false },
    emailVerifyTokenHash: { type: String, select: false },
    emailVerifyTokenExpiresAt: { type: Date, select: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetTokenExpiresAt: { type: Date, select: false },
    refreshTokenHash: { type: String, default: null, select: false },
    refreshTokenExpiresAt: { type: Date, default: null, select: false },

    role: { type: String, enum: ['user', 'counsellor', 'admin'], default: 'user' },
    emailVerified: { type: Boolean, default: false },
    loginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },

    timezone: { type: String, default: 'UTC' },
    theme: { type: String, enum: ['light', 'dark'], default: 'light' },

    notificationPrefs: {
      emailReminders: { type: Boolean, default: true },
      pushNotifications: { type: Boolean, default: false },
      reminderTime: { type: String, default: '09:00' },
    },

    subscription: {
      type: String,
      enum: ['free', 'pro', 'enterprise'],
      default: 'free',
    },

    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null },
  },
  {
    timestamps: true, // Adds createdAt + updatedAt automatically
    toJSON: {
      transform(_doc, ret) {
        // NEVER return sensitive fields in API responses
        // Cast to mutable record to use delete operator
        const r = ret as Record<string, unknown>;
        delete r['passwordHash'];
        delete r['refreshTokenHash'];
        delete r['refreshTokenExpiresAt'];
        delete r['emailVerifyTokenHash'];
        delete r['emailVerifyTokenExpiresAt'];
        delete r['passwordResetTokenHash'];
        delete r['passwordResetTokenExpiresAt'];
        delete r['loginAttempts'];
        delete r['lockUntil'];
        delete r['__v'];
        return r;
      },
    },
  },
);

// Compound indexes for performance
userSchema.index({ email: 1, isDeleted: 1 });
userSchema.index({ role: 1, isDeleted: 1 });

// TTL index: auto-expire lockout records after 1 day (cleanup)
userSchema.index({ lockUntil: 1 }, { expireAfterSeconds: 86400, sparse: true });

export const UserModel = mongoose.model<IUser>('User', userSchema);
