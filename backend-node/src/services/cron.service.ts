import cron from 'node-cron';
import { UserModel } from '../modules/users/user.model.js';
import { hardDeleteUser } from '../modules/users/user.service.js';
import { logger } from '../utils/logger.js';

/**
 * Initialize all cron jobs.
 * Called once from server.ts after DB is connected.
 */
export function startCronJobs(): void {
  // ── GDPR Hard Delete ─────────────────────────────────────────────────────
  // Runs daily at 2:00 AM UTC.
  // Hard-deletes users who were soft-deleted > 30 days ago.
  cron.schedule('0 2 * * *', async () => {
    logger.info('GDPR cron: starting hard-delete pass');
    try {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const usersToDelete = await UserModel.find({
        isDeleted: true,
        deletedAt: { $lt: thirtyDaysAgo },
      }).select('_id');

      let count = 0;
      for (const user of usersToDelete) {
        await hardDeleteUser(user._id.toString());
        count++;
      }

      logger.info('GDPR cron: hard-delete complete', { deletedCount: count });
    } catch (err) {
      logger.error('GDPR cron: error during hard-delete', { error: (err as Error).message });
    }
  });

  // ── Daily Reminder Emails ────────────────────────────────────────────────
  // Runs every hour — checks which users have a reminderTime matching now.
  cron.schedule('0 * * * *', async () => {
    const now = new Date();
    const currentHour = now.getUTCHours().toString().padStart(2, '0');
    const timeStr = `${currentHour}:00`;

    try {
      const users = await UserModel.find({
        isDeleted: false,
        'notificationPrefs.emailReminders': true,
        'notificationPrefs.reminderTime': timeStr,
      }).limit(500);

      // TODO Phase 2: send journal reminder emails
      logger.debug('Reminder cron: users to notify', { count: users.length, timeStr });
    } catch (err) {
      logger.error('Reminder cron error', { error: (err as Error).message });
    }
  });

  logger.info('✅ Cron jobs started (GDPR hard-delete @ 2am, reminders @ hourly)');
}
