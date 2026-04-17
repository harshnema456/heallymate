import type { Metadata } from 'next';
import DashboardLayout from '../dashboard/layout';

export const metadata: Metadata = { title: 'Dashboard' };

// Re-export layout for all dashboard sub-routes
export { default } from '../dashboard/layout';
