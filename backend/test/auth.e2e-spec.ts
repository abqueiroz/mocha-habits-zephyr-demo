/**
 * Mocha's sign-in flow over HTTP: sign up with an e-mailed code, sign in and
 * out, reset a forgotten password. The e-mails are read from MailService.
 */
import type { INestApplication } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { createHash } from 'node:crypto';
import { vi, type MockInstance } from 'vitest';
import { DATABASE } from '../src/database/database.constants.js';
import type { Database } from '../src/database/database.types.js';
import { sessions } from '../src/database/schema.js';
import { MailService, type Mail } from '../src/mail/mail.service.js';
import { createApp, resetDemoData, type TestApp } from './app.js';

let app: INestApplication;
let anonymous: TestApp['anonymous'];
let signIn: TestApp['signIn'];
let send: MockInstance<(mail: Mail) => Promise<void>>;

const timezone = 'America/Sao_Paulo';
const lastMail = () => send.mock.calls.at(-1)![0];
const codeIn = (mail: Mail) => mail.text.match(/\b(\d{6})\b/)![1]!;
const asUser = (token: string) => ({ Authorization: `Bearer ${token}` });

beforeAll(async () => {
  ({ app, anonymous, signIn } = await createApp());
  await resetDemoData();
  send = vi.spyOn(app.get(MailService), 'send');
});
afterAll(() => app.close());
// Braces: a function returned from beforeEach would run as its cleanup.
beforeEach(() => {
  send.mockClear();
});

describe('protected routes', () => {
  it('answer 401 without a session or with an unknown token', async () => {
    await anonymous().get('/api/goals').expect(401);
    await anonymous().get('/api/auth/me').set(asUser('not-a-real-token')).expect(401);
  });

  it('stay open where they must: health and sign-in', async () => {
    await anonymous().get('/api/health/live').expect(200);
    await anonymous().post('/api/auth/logout').expect(204);
  });
});

describe('signing in', () => {
  it('signs in the demo account and answers the person and a token', async () => {
    const { body } = await anonymous()
      .post('/api/auth/login')
      .send({ email: 'GUEST@mocha.demo', password: 'mocha-demo', timezone })
      .expect(200);

    expect(body.user).toMatchObject({ name: 'Guest', email: 'guest@mocha.demo' });
    expect(body.token).toMatch(/^[\w-]{43}$/);
    await anonymous().get('/api/auth/me').set(asUser(body.token)).expect(200);
  });

  it('refuses a wrong password or an unknown e-mail with the same message', async () => {
    for (const credentials of [
      { email: 'guest@mocha.demo', password: 'wrong-password' },
      { email: 'nobody@mocha.demo', password: 'mocha-demo' },
    ]) {
      const { body } = await anonymous()
        .post('/api/auth/login')
        .send({ ...credentials, timezone })
        .expect(401);
      expect(body.message).toBe('auth.invalidCredentials');
    }
  });

  it('ends the session on sign-out', async () => {
    const token = await signIn();

    await anonymous().post('/api/auth/logout').set(asUser(token)).expect(204);

    await anonymous().get('/api/auth/me').set(asUser(token)).expect(401);
  });
});

describe('session expiry', () => {
  const DAY_MS = 24 * 60 * 60 * 1000;
  const hashOf = (token: string) => createHash('sha256').update(token).digest('hex');
  const db = () => app.get<Database>(DATABASE);
  const setExpiry = (token: string, expiresAt: Date) =>
    db().update(sessions).set({ expiresAt }).where(eq(sessions.tokenHash, hashOf(token)));
  const expiryOf = async (token: string) => {
    const [row] = await db()
      .select({ expiresAt: sessions.expiresAt })
      .from(sessions)
      .where(eq(sessions.tokenHash, hashOf(token)));
    return row!.expiresAt.getTime();
  };

  it('lasts 7 days from sign-in', async () => {
    const token = await signIn();
    const left = (await expiryOf(token)) - Date.now();
    expect(left).toBeGreaterThan(7 * DAY_MS - 60_000);
    expect(left).toBeLessThanOrEqual(7 * DAY_MS);
  });

  it('moves forward when a session close to its end is used', async () => {
    const token = await signIn();
    await setExpiry(token, new Date(Date.now() + 60 * 60 * 1000));

    await anonymous().get('/api/auth/me').set(asUser(token)).expect(200);

    expect((await expiryOf(token)) - Date.now()).toBeGreaterThan(7 * DAY_MS - 60_000);
  });

  it('ends a session left unused past its expiry', async () => {
    const token = await signIn();
    await setExpiry(token, new Date(Date.now() - 1000));

    await anonymous().get('/api/auth/me').set(asUser(token)).expect(401);
  });
});

describe('signing up', () => {
  const person = { name: 'Ada', email: 'ada@example.com', password: 'analytical-engine', timezone };
  let code = '';

  it('creates the account and e-mails a 6-digit code', async () => {
    await anonymous().post('/api/auth/register').send(person).expect(201, { emailSent: true });

    expect(lastMail()).toMatchObject({ to: 'ada@example.com', subject: 'Your Mocha Habits confirmation code' });
    code = codeIn(lastMail());
    expect(code).toMatch(/^\d{6}$/);
  });

  it('holds back another code for a minute, so nobody floods an inbox', async () => {
    await anonymous()
      .post('/api/auth/verify-email/resend')
      .send({ email: person.email, password: person.password })
      .expect(429);
    expect(send).not.toHaveBeenCalled();
  });

  it('does not let the account in before the code', async () => {
    const { body } = await anonymous()
      .post('/api/auth/login')
      .send({ email: person.email, password: person.password, timezone })
      .expect(403);
    expect(body.message).toBe('auth.emailNotVerified');
  });

  it('refuses a wrong code, then enters with the right one', async () => {
    const wrong = code === '000000' ? '111111' : '000000';

    await anonymous()
      .post('/api/auth/verify-email')
      .send({ email: person.email, password: person.password, code: wrong, timezone })
      .expect(400)
      .expect(({ body }) => expect(body.message).toBe('auth.codeRejected'));

    const { body } = await anonymous()
      .post('/api/auth/verify-email')
      .send({ email: person.email, password: person.password, code, timezone })
      .expect(200);
    expect(body.user).toMatchObject({ name: 'Ada', email: 'ada@example.com' });

    // A new account starts empty: its own data, not the demo's.
    const goals = await anonymous().get('/api/goals').set(asUser(body.token)).expect(200);
    expect(goals.body).toEqual([]);
  });

  it('refuses an e-mail that already has an account', async () => {
    const { body } = await anonymous().post('/api/auth/register').send(person).expect(409);
    expect(body.message).toBe('auth.emailTaken');
  });

  it('validates the form with the shared schema', async () => {
    const { body } = await anonymous()
      .post('/api/auth/register')
      .send({ name: '', email: 'not-an-email', password: 'short', timezone })
      .expect(400);
    expect(body.errors.fieldErrors).toEqual({
      name: ['validation.nameRequired'],
      email: ['validation.invalidEmail'],
      password: ['validation.passwordTooShort'],
    });
  });
});

describe('resetting a forgotten password', () => {
  it('answers 204 whether or not the account exists', async () => {
    await anonymous().post('/api/auth/forgot-password').send({ email: 'nobody@example.com' }).expect(204);
  });

  it('e-mails a link, which sets a new password and ends every session', async () => {
    const oldToken = await signIn();

    await anonymous().post('/api/auth/forgot-password').send({ email: 'guest@mocha.demo' }).expect(204);
    await vi.waitFor(() => expect(send).toHaveBeenCalled());
    const mail = lastMail();
    expect(mail.subject).toBe('Reset your Mocha Habits password');
    const link = new URL(mail.text.match(/https:\/\/app\.example\/reset-password#token=[\w-]+/)![0]);
    const token = new URLSearchParams(link.hash.slice(1)).get('token')!;

    await anonymous().post('/api/auth/reset-password').send({ token, password: 'brand-new-password' }).expect(204);

    await anonymous().get('/api/auth/me').set(asUser(oldToken)).expect(401);
    await signIn('guest@mocha.demo', 'brand-new-password');
    await anonymous()
      .post('/api/auth/reset-password')
      .send({ token, password: 'another-password' })
      .expect(400)
      .expect(({ body }) => expect(body.message).toBe('auth.resetLinkInvalid'));

    // The other files sign in with the demo password.
    await resetDemoData();
  });
});
