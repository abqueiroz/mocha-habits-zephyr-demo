import { randomInt } from 'node:crypto';

// No 0/O or 1/I, because people read these IDs to each other.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const LENGTH = 10;

/** Holding an ID is what grants access, so IDs must not be guessable. */
export function generatePublicId() {
  return Array.from(
    { length: LENGTH },
    () => ALPHABET[randomInt(ALPHABET.length)],
  ).join('');
}
