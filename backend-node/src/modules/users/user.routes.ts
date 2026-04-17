import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { validate } from '../../middleware/validate.js';
import { updateProfileSchema, deleteAccountSchema } from './user.schema.js';
import * as userController from './user.controller.js';

export const usersRouter = Router();

// All routes require authentication
usersRouter.use(requireAuth);

usersRouter.get('/me', userController.getMe);
usersRouter.patch('/me', validate(updateProfileSchema), userController.updateMe);
usersRouter.get('/me/stats', userController.getStats);                            // Dashboard stats
usersRouter.get('/me/export', userController.exportData);           // GDPR Article 20
usersRouter.delete('/me', validate(deleteAccountSchema), userController.deleteAccount); // GDPR Article 17
