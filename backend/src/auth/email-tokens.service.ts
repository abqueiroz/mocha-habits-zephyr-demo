// From Mocha Habits (backend/src/auth/email-tokens.service.ts).
import { Inject, Injectable } from '@nestjs/common';
import { and, eq, gt, lt, or, sql } from 'drizzle-orm';
import { createHash, randomBytes, randomInt } from 'node:crypto';
import { DATABASE } from '../database/database.constants.js';
import type { Database } from '../database/database.types.js';
import { emailTokens } from '../database/schema.js';
import { hashPassword, verifyPassword } from './password.js';

export const VERIFICATION_CODE_TTL_MINUTES = 15;
export const RESET_LINK_TTL_MINUTES = 30;
export const MAX_CODE_ATTEMPTS = 5;

const MINUTE_MS = 60_000;
/** Between two messages of the same kind, and how many fit in a window. */
const SEND_COOLDOWN_MS = MINUTE_MS;
const SEND_WINDOW_MS = 60 * MINUTE_MS;
export const MAX_SENDS_PER_WINDOW = 5;

export type EmailTokenPurpose = typeof emailTokens.$inferSelect.purpose;

/** Reset tokens are long and random, so a fast hash is enough (and can be looked up). */
export const hashResetToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');

/**
 * The secrets sent by e-mail: one live per person and purpose, stored hashed.
 * The row also limits sending, so nobody's inbox can be flooded from here.
 */
@Injectable()
export class EmailTokensService {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  /** A new code, replacing the last one; nothing when it is too soon to send again. */
  async issueCode(userId: string) {
    const code = String(randomInt(1_000_000)).padStart(6, '0');
    // Six digits: a fast hash of them could be reversed by trying them all.
    const hash = await hashPassword(code);
    const issued = await this.issue(
      userId,
      'verifyEmail',
      hash,
      VERIFICATION_CODE_TTL_MINUTES,
    );
    return issued ? code : undefined;
  }

  /** A new reset token, replacing the last one; nothing when it is too soon. */
  async issueResetToken(userId: string) {
    const token = randomBytes(32).toString('base64url');
    const issued = await this.issue(
      userId,
      'resetPassword',
      hashResetToken(token),
      RESET_LINK_TTL_MINUTES,
    );
    return issued ? token : undefined;
  }

  /** The message didn't go out: it doesn't count, and the next try needn't wait. */
  async releaseCooldown(userId: string, purpose: EmailTokenPurpose) {
    await this.db
      .update(emailTokens)
      .set({
        sentAt: new Date(0),
        expiresAt: new Date(0),
        sentCount: sql`${emailTokens.sentCount} - 1`,
      })
      .where(this.is(userId, purpose));
  }

  /** Whether the person still has a code they can type. */
  async hasLiveCode(userId: string) {
    const rows = await this.db
      .select({ userId: emailTokens.userId })
      .from(emailTokens)
      .where(this.liveCode(userId));
    return rows.length > 0;
  }

  /** True once, for the right code. Every try counts, right or wrong. */
  async redeemCode(userId: string, code: string) {
    // Counted before comparing, in one statement: parallel guesses can't share a try.
    const [row] = await this.db
      .update(emailTokens)
      .set({ attempts: sql`${emailTokens.attempts} + 1` })
      .where(this.liveCode(userId))
      .returning({ tokenHash: emailTokens.tokenHash });
    if (!row || !(await verifyPassword(code, row.tokenHash))) return false;

    const used = await this.db
      .delete(emailTokens)
      .where(
        and(
          this.is(userId, 'verifyEmail'),
          eq(emailTokens.tokenHash, row.tokenHash),
        ),
      )
      .returning({ userId: emailTokens.userId });
    return used.length > 0;
  }

  /** One statement, so parallel requests can't both pass the limits. */
  private async issue(
    userId: string,
    purpose: EmailTokenPurpose,
    tokenHash: string,
    ttlMinutes: number,
  ) {
    const now = new Date();
    const windowOver = lt(
      emailTokens.windowStartedAt,
      new Date(now.getTime() - SEND_WINDOW_MS),
    );

    const rows = await this.db
      .insert(emailTokens)
      .values({
        userId,
        purpose,
        tokenHash,
        expiresAt: new Date(now.getTime() + ttlMinutes * MINUTE_MS),
        sentAt: now,
        windowStartedAt: now,
      })
      .onConflictDoUpdate({
        target: [emailTokens.userId, emailTokens.purpose],
        set: {
          tokenHash: sql`excluded.token_hash`,
          expiresAt: sql`excluded.expires_at`,
          sentAt: sql`excluded.sent_at`,
          attempts: 0,
          windowStartedAt: sql`case when ${windowOver} then excluded.window_started_at else ${emailTokens.windowStartedAt} end`,
          sentCount: sql`case when ${windowOver} then 1 else ${emailTokens.sentCount} + 1 end`,
        },
        setWhere: and(
          lt(emailTokens.sentAt, new Date(now.getTime() - SEND_COOLDOWN_MS)),
          or(windowOver, lt(emailTokens.sentCount, MAX_SENDS_PER_WINDOW)),
        ),
      })
      .returning({ userId: emailTokens.userId });
    return rows.length > 0;
  }

  private is(userId: string, purpose: EmailTokenPurpose) {
    return and(eq(emailTokens.userId, userId), eq(emailTokens.purpose, purpose));
  }

  private liveCode(userId: string) {
    return and(
      this.is(userId, 'verifyEmail'),
      gt(emailTokens.expiresAt, new Date()),
      lt(emailTokens.attempts, MAX_CODE_ATTEMPTS),
    );
  }
}
