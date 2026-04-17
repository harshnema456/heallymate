import crypto from 'crypto';
import { env } from '../config/env.js';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16; // 128-bit IV for AES-GCM
const TAG_LENGTH = 16;
const KEY_BYTES = 32; // AES-256 requires 32-byte key

// Derive a 32-byte key from the 64-char hex ENCRYPTION_KEY env var
function getKey(): Buffer {
  return Buffer.from(env.ENCRYPTION_KEY, 'hex').subarray(0, KEY_BYTES);
}

export interface EncryptedPayload {
  iv: string;
  ciphertext: string;
  tag: string;
}

/**
 * AES-256-GCM encryption.
 * Used for journal entry content before MongoDB storage.
 *
 * @param plaintext - Raw string to encrypt
 * @returns Object with iv, ciphertext, and auth tag (all hex-encoded)
 */
export function encrypt(plaintext: string): EncryptedPayload {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();

  return {
    iv: iv.toString('hex'),
    ciphertext: encrypted.toString('hex'),
    tag: tag.toString('hex'),
  };
}

/**
 * AES-256-GCM decryption.
 * Throws if data has been tampered (GCM auth tag mismatch).
 *
 * @param payload - EncryptedPayload from encrypt()
 * @returns Decrypted plaintext string
 */
export function decrypt(payload: EncryptedPayload): string {
  const iv = Buffer.from(payload.iv, 'hex');
  const ciphertext = Buffer.from(payload.ciphertext, 'hex');
  const tag = Buffer.from(payload.tag, 'hex');

  const decipher = crypto.createDecipheriv(ALGORITHM, getKey(), iv);
  decipher.setAuthTag(tag);

  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return decrypted.toString('utf8');
}
