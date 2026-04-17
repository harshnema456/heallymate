// Augment Express Request with HealyMate user payload
// This is the single source of truth for req.user shape

declare global {
  namespace Express {
    interface Request {
      user?: {
        _id: string;
        role: string;
      };
    }
  }
}

export {};
