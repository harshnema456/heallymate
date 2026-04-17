import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { validate } from '../../middleware/validate.js';
import { createSessionSchema, addMessageSchema } from './session.schema.js';
import * as sessionController from './session.controller.js';

export const sessionsRouter = Router();
sessionsRouter.use(requireAuth);

sessionsRouter.post('/', validate(createSessionSchema), sessionController.create);
sessionsRouter.get('/', sessionController.list);
sessionsRouter.get('/:id', sessionController.getOne);
sessionsRouter.post('/:id/messages', validate(addMessageSchema), sessionController.addMessage);
