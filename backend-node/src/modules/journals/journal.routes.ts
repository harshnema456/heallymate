import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { validate } from '../../middleware/validate.js';
import { createJournalSchema, updateJournalSchema, journalListQuerySchema } from './journal.schema.js';
import * as journalController from './journal.controller.js';

export const journalsRouter = Router();

journalsRouter.use(requireAuth);

journalsRouter.post('/', validate(createJournalSchema), journalController.createEntry);
journalsRouter.get('/', validate(journalListQuerySchema, 'query'), journalController.listEntries);
journalsRouter.get('/export', journalController.exportEntries);
journalsRouter.get('/:id', journalController.getEntry);
journalsRouter.patch('/:id', validate(updateJournalSchema), journalController.updateEntry);
journalsRouter.delete('/:id', journalController.deleteEntry);
