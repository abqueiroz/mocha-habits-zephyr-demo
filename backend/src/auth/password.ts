// From Mocha Habits (backend/src/auth/password.ts).
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify<string, Buffer, number, Buffer>(scrypt);
const KEY_LENGTH = 64;

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, KEY_LENGTH);

  return `${salt.toString('hex')}:${key.toString('hex')}`;
}

export async function verifyPassword(password: string, hash: string) {
  const [salt, key] = hash.split(':');
  // A hash that isn't ours ('!', set on accounts from before sign-in) matches nothing.
  if (!salt || !key) return false;
  const candidate = await derive(password, Buffer.from(salt, 'hex'), KEY_LENGTH);

  return timingSafeEqual(candidate, Buffer.from(key, 'hex'));
}
