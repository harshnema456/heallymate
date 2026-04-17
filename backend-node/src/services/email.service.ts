import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (!transporter) {
    if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
      logger.warn('Email service not configured — SMTP vars missing. Emails will not be sent.');
      // Return a mock transporter in dev
      return nodemailer.createTransport({ jsonTransport: true });
    }
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT ?? 465,
      secure: (env.SMTP_PORT ?? 465) === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    });
  }
  return transporter;
}

async function sendMail(to: string, subject: string, html: string): Promise<void> {
  const transport = getTransporter();
  await transport.sendMail({
    from: env.EMAIL_FROM ?? 'noreply@healymate.com',
    to,
    subject,
    html,
  });
  logger.info('Email sent', { to: to.replace(/@.*/, '@***'), subject });
}

export async function sendVerificationEmail(
  email: string,
  name: string,
  token: string,
): Promise<void> {
  const verifyUrl = `${env.CLIENT_URL}/verify-email?token=${token}`;
  await sendMail(
    email,
    'Verify your HealyMate account',
    `
    <h2>Welcome to HealyMate, ${name}!</h2>
    <p>Please verify your email address to get started.</p>
    <a href="${verifyUrl}" style="background:#2E3311;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;">
      Verify Email
    </a>
    <p>This link expires in 24 hours.</p>
    <p>If you didn't create this account, please ignore this email.</p>
    `,
  );
}

export async function sendPasswordResetEmail(
  email: string,
  name: string,
  token: string,
): Promise<void> {
  const resetUrl = `${env.CLIENT_URL}/reset-password?token=${token}`;
  await sendMail(
    email,
    'Reset your HealyMate password',
    `
    <h2>Password Reset Request</h2>
    <p>Hi ${name}, we received a request to reset your password.</p>
    <a href="${resetUrl}" style="background:#2E3311;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;">
      Reset Password
    </a>
    <p>This link expires in 1 hour.</p>
    <p>If you didn't request this, please ignore this email — your password hasn't changed.</p>
    `,
  );
}

export async function sendBookingConfirmationEmail(
  email: string,
  name: string,
  scheduledAt: Date,
): Promise<void> {
  await sendMail(
    email,
    'Your HealyMate session is confirmed',
    `
    <h2>Session Confirmed!</h2>
    <p>Hi ${name}, your counselling session has been booked.</p>
    <p><strong>Date &amp; Time:</strong> ${scheduledAt.toUTCString()}</p>
    <p>You'll receive a meeting link 30 minutes before your session.</p>
    `,
  );
}
