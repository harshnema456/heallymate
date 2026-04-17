import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { validate } from '../../middleware/validate.js';
import { counsellorListQuerySchema, bookSessionSchema, reviewSessionSchema } from './counsellor.schema.js';
import * as counsellorController from './counsellor.controller.js';

export const counsellorsRouter = Router();
counsellorsRouter.use(requireAuth);

// Counsellor directory
counsellorsRouter.get('/', validate(counsellorListQuerySchema, 'query'), counsellorController.listCounsellors);
counsellorsRouter.get('/:id', counsellorController.getCounsellor);

// Booking
counsellorsRouter.post('/sessions', validate(bookSessionSchema), counsellorController.bookSession);
counsellorsRouter.get('/sessions/my', counsellorController.getUserSessions);
counsellorsRouter.patch('/sessions/:id/cancel', counsellorController.cancelSession);
counsellorsRouter.post('/sessions/:id/review', validate(reviewSessionSchema), counsellorController.reviewSession);
