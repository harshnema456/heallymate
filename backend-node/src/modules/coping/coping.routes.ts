import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { validate } from '../../middleware/validate.js';
import { copingListQuerySchema } from './coping.schema.js';
import * as copingController from './coping.controller.js';

export const copingRouter = Router();
copingRouter.use(requireAuth);

// GET /api/v1/coping — returns all exercises (used by frontend dashboard)
copingRouter.get('/', copingController.listExercises);

// Detailed routes
copingRouter.get('/recommended', copingController.getRecommended);
copingRouter.get('/exercises', validate(copingListQuerySchema, 'query'), copingController.listExercises);
copingRouter.post('/exercises/:id/complete', copingController.markComplete);
copingRouter.post('/exercises/:id/favourite', copingController.toggleFavourite);

// Short aliases used by the frontend
copingRouter.post('/:id/complete', copingController.markComplete);
copingRouter.post('/:id/favourite', copingController.toggleFavourite);
