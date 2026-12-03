/*
 * From Mocha Habits (backend/src/auth/auth.service.ts), without what the demo
 * doesn't have: reminders, the language of the e-mails (English only),
 * password change and account deletion. The session token goes back to the
 * app in the response body (see auth.controller.ts).
 */
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ThrottlerException } from '@nestjs/throttler';
import type {
  AccountUpdateInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResendCodeInput,
  ResetPasswordInput,
  VerifyEmailInput,
} from '@mocha-demo/api-types';
import { msg } from '@mocha-demo/api-types';
import { and, eq, gt, sql } from 'drizzle-orm';
import { createHash, randomBytes } from 'node:crypto';
import { generatePublicId } from '../common/public-id.js';
import type { Env } from '../config/env.js';
import { DATABASE } from '../database/database.constants.js';
import type { Database } from '../database/database.types.js';
import { emailTokens, sessions, users, type User } from '../database/schema.js';
import { MailService } from '../mail/mail.service.js';
import { passwordResetMail, verificationCodeMail, type MailContent } from '../mail/mail.templates.js';
import type { AuthUser } from './auth.types.js';
import {
  EmailTokensService,
  hashResetToken,
  RESET_LINK_TTL_MINUTES,
  VERIFICATION_CODE_TTL_MINUTES,
  type EmailTokenPurpose,
} from './email-tokens.service.js';
import { hashPassword, verifyPassword } from './password.js';
import { SessionCache } from './session-cache.js';

const DAY_MS = 24 * 60 * 60 * 1000;
/**
 * A session ends after 7 days without use. The app keeps the token in
 * localStorage (cross-site, no cookie), so a copy left on a device or taken by
 * a script stops working a week after it was last used, not 30 days.
 */
export const SESSION_TTL_MS = 7 * DAY_MS;
/** Each use pushes the expiry forward, at most once a day per session. */
export const SESSION_RENEW_AFTER_MS = DAY_MS;

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

type MailRecipient = Pick<User, 'id' | 'publicId' | 'email'>;

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  // Compared when the e-mail is unknown, so both cases take the same time.
  private readonly decoyHash = hashPassword('decoy');
  // Spares the guard a query per request; evicted by whatever ends a session
  // or changes the user row.
  private readonly sessionCache = new SessionCache();

  constructor(
    @Inject(DATABASE) private readonly db: Database,
    private readonly emailTokens: EmailTokensService,
    private readonly mail: MailService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  /** The account exists from here on, but nobody can enter it before the code. */
  async register({ password, ...input }: RegisterInput) {
    const [user] = await this.db
      .insert(users)
      .values({ ...input, publicId: generatePublicId(), passwordHash: await hashPassword(password) })
      .onConflictDoNothing({ target: users.email })
      .returning();

    if (!user) return this.registerAgain(input.email, password);

    this.logger.log(`User ${user.publicId} registered`);
    // A failed send doesn't undo the account: the app offers to try again.
    return { emailSent: (await this.sendCode(user)) === 'sent' };
  }

  /**
   * Someone who lost the first e-mail signs up again: with the same password,
   * an unconfirmed account goes back to the code step (sending one when the
   * last is not recent) instead of a dead end. Anything else is a taken e-mail,
   * which the 409 already told, so comparing the password reveals nothing new.
   */
  private async registerAgain(email: string, password: string) {
    const [found] = await this.db.select().from(users).where(eq(users.email, email));

    if (!found || found.emailVerifiedAt || !(await verifyPassword(password, found.passwordHash))) {
      this.logger.warn('Registration rejected: e-mail already in use');
      throw new ConflictException(msg('auth.emailTaken'));
    }

    this.logger.log(`User ${found.publicId} signed up again before confirming`);
    // `tooSoon` means a code went out under a minute ago: it is in the inbox.
    return { emailSent: (await this.sendCode(found)) !== 'failed' };
  }

  async login({ email, password, timezone }: LoginInput) {
    const account = await this.authenticate(email, password);

    if (!account.emailVerifiedAt) {
      // Someone who closed the app to read the e-mail comes back through
      // here: the code they are about to type must still work.
      if (!(await this.emailTokens.hasLiveCode(account.id))) await this.sendCode(account);
      throw new ForbiddenException(msg('auth.emailNotVerified'));
    }

    return this.enter(account, timezone);
  }

  /** Asks for the password too: a code alone opens nothing. */
  async verifyEmail({ email, password, code, timezone }: VerifyEmailInput) {
    const account = await this.authenticate(email, password);

    if (!account.emailVerifiedAt) {
      if (!(await this.emailTokens.redeemCode(account.id, code))) {
        this.logger.warn(`Wrong or expired e-mail code for user ${account.publicId}`);
        throw new BadRequestException(msg('auth.codeRejected'));
      }
      await this.db.update(users).set({ emailVerifiedAt: new Date() }).where(eq(users.id, account.id));
      this.logger.log(`User ${account.publicId} verified their e-mail`);
    }

    return this.enter(account, timezone);
  }

  async resendCode({ email, password }: ResendCodeInput) {
    const account = await this.authenticate(email, password);
    if (account.emailVerifiedAt) return;

    const result = await this.sendCode(account);
    if (result === 'tooSoon') throw new ThrottlerException();
    if (result === 'failed') throw new ServiceUnavailableException(msg('auth.emailSendFailed'));
  }

  /**
   * Not awaited by the request: looking up the account and sending take time
   * that would tell whether the e-mail has an account.
   */
  requestPasswordReset(input: ForgotPasswordInput) {
    return this.sendResetLink(input).catch((error: unknown) =>
      this.logger.error(
        'Could not handle a password reset request',
        error instanceof Error ? error.stack : String(error),
      ),
    );
  }

  private async sendResetLink({ email }: ForgotPasswordInput) {
    const [user] = await this.db
      .select({ id: users.id, publicId: users.publicId, email: users.email })
      .from(users)
      .where(eq(users.email, email));
    if (!user) return;

    const token = await this.emailTokens.issueResetToken(user.id);
    if (!token) {
      this.logger.warn(`Reset link for user ${user.publicId} held back: too many requests`);
      return;
    }

    // In the fragment, which browsers never send to a server or as a Referer.
    const link = new URL('/reset-password', this.config.get('APP_URL', { infer: true }));
    link.hash = `token=${token}`;
    await this.deliver(user, 'resetPassword', passwordResetMail(link.href, RESET_LINK_TTL_MINUTES));
  }

  /**
   * The link proves the person reads that inbox, so it also verifies the
   * address. That is how an owner recovers an address someone else signed up
   * with: the other password, code and sessions stop working.
   */
  async resetPassword({ token, password }: ResetPasswordInput) {
    const passwordHash = await hashPassword(password);

    const userId = await this.db.transaction(async (tx) => {
      const [used] = await tx
        .delete(emailTokens)
        .where(
          and(
            eq(emailTokens.purpose, 'resetPassword'),
            eq(emailTokens.tokenHash, hashResetToken(token)),
            gt(emailTokens.expiresAt, new Date()),
          ),
        )
        .returning({ userId: emailTokens.userId });
      if (!used) return undefined;

      // Before the sessions: it locks the row that createSession reads.
      await tx
        .update(users)
        .set({ passwordHash, emailVerifiedAt: sql`coalesce(${users.emailVerifiedAt}, now())` })
        .where(eq(users.id, used.userId));
      await tx.delete(sessions).where(eq(sessions.userId, used.userId));
      await tx.delete(emailTokens).where(eq(emailTokens.userId, used.userId));
      return used.userId;
    });

    if (!userId) {
      this.logger.warn('Password reset rejected: unknown, used or expired link');
      throw new BadRequestException(msg('auth.resetLinkInvalid'));
    }
    this.sessionCache.deleteUser(userId);
    this.logger.log(`User ${userId} reset their password; all sessions ended`);
  }

  private async sendCode(user: MailRecipient): Promise<'sent' | 'tooSoon' | 'failed'> {
    const code = await this.emailTokens.issueCode(user.id);
    if (!code) return 'tooSoon';

    const delivered = await this.deliver(
      user,
      'verifyEmail',
      verificationCodeMail(code, VERIFICATION_CODE_TTL_MINUTES),
    );
    return delivered ? 'sent' : 'failed';
  }

  private async deliver(user: MailRecipient, purpose: EmailTokenPurpose, content: MailContent) {
    try {
      await this.mail.send({ to: user.email, ...content });
      return true;
    } catch (error) {
      this.logger.error(
        `Could not send the ${purpose} e-mail to user ${user.publicId}`,
        error instanceof Error ? error.stack : String(error),
      );
      await this.emailTokens.releaseCooldown(user.id, purpose);
      return false;
    }
  }

  private async authenticate(email: string, password: string) {
    const [found] = await this.db.select().from(users).where(eq(users.email, email));

    const valid = await verifyPassword(password, found?.passwordHash ?? (await this.decoyHash));

    if (!found || !valid) {
      // The e-mail stays out of the log: it is personal data.
      this.logger.warn(
        found ? `Failed login for user ${found.publicId}: wrong password` : 'Failed login: unknown e-mail',
      );
      throw new UnauthorizedException(msg('auth.invalidCredentials'));
    }
    return found;
  }

  private async enter(account: User, timezone: string): Promise<{ user: AuthUser; token: string }> {
    const token = await this.createSession(account.id, account.passwordHash);
    const user = timezone === account.timezone ? account : await this.changeTimezone(account, timezone);
    this.logger.log(`User ${user.publicId} logged in`);
    return { user, token };
  }

  async logout(token: string) {
    const tokenHash = hashToken(token);
    this.sessionCache.delete(tokenHash);
    const ended = await this.db
      .delete(sessions)
      .where(eq(sessions.tokenHash, tokenHash))
      .returning({ userId: sessions.userId });

    if (ended.length > 0) this.logger.log(`Session ended for user ${ended[0]!.userId}`);
  }

  /**
   * The settings form (name) and the app's timezone sync both land here, each
   * sending only its field. Timezone follows the device, so "today" and
   * streaks stay on local time when the person travels.
   */
  async updateAccount(user: AuthUser, { name, timezone }: AccountUpdateInput): Promise<AuthUser> {
    let updated = user;
    if (name !== undefined && name !== user.name) {
      [updated] = await this.db.update(users).set({ name }).where(eq(users.id, user.id)).returning();
      this.sessionCache.deleteUser(user.id);
      this.logger.log(`User ${user.publicId} changed their name`);
    }
    if (timezone !== undefined && timezone !== user.timezone) {
      updated = await this.changeTimezone(updated!, timezone);
      this.logger.log(`User ${user.publicId} moved to timezone ${timezone}`);
    }
    return updated!;
  }

  private async changeTimezone(user: User, timezone: string) {
    const [updated] = await this.db.update(users).set({ timezone }).where(eq(users.id, user.id)).returning();
    // Every device's "today" follows the new timezone at once, not after the cache TTL.
    this.sessionCache.deleteUser(user.id);
    return updated ?? user;
  }

  /** Runs on every authenticated request: from the cache when it was looked up recently. */
  async findUserByToken(token: string): Promise<AuthUser | undefined> {
    const tokenHash = hashToken(token);
    const cached = this.sessionCache.get(tokenHash);
    if (cached) return cached;

    const snapshot = this.sessionCache.snapshot();
    const [found] = await this.db
      .select({ user: users, expiresAt: sessions.expiresAt })
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, new Date())));
    if (!found) return undefined;

    const expiresAt = await this.renewSession(tokenHash, found.expiresAt);
    this.sessionCache.set(tokenHash, found.user, expiresAt, snapshot);
    return found.user;
  }

  /** Sliding expiry: a session in use stays alive; one left alone ends. */
  private async renewSession(tokenHash: string, expiresAt: Date) {
    const now = Date.now();
    if (expiresAt.getTime() - now > SESSION_TTL_MS - SESSION_RENEW_AFTER_MS) return expiresAt;

    const renewed = new Date(now + SESSION_TTL_MS);
    await this.db.update(sessions).set({ expiresAt: renewed }).where(eq(sessions.tokenHash, tokenHash));
    return renewed;
  }

  /**
   * Only while the password that was checked is still the current one: a
   * sign-in racing with a password reset must not outlive it.
   */
  private async createSession(userId: string, passwordHash: string) {
    const token = randomBytes(32).toString('base64url');

    await this.db.transaction(async (tx) => {
      const [current] = await tx
        .select({ passwordHash: users.passwordHash })
        .from(users)
        .where(eq(users.id, userId))
        .for('share');
      if (current?.passwordHash !== passwordHash) {
        throw new UnauthorizedException(msg('auth.invalidCredentials'));
      }
      await tx.insert(sessions).values({
        tokenHash: hashToken(token),
        userId,
        expiresAt: new Date(Date.now() + SESSION_TTL_MS),
      });
    });

    return token;
  }
}
