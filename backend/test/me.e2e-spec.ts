import type { INestApplication } from '@nestjs/common';
import { createApp, resetDemoData, type Api, type TestApp } from './app.js';

let app: INestApplication;
let api: () => Api;

beforeAll(async () => {
  let signIn: TestApp['signIn'];
  ({ app, api, signIn } = await createApp());
  await resetDemoData();
  await signIn();
});
afterAll(() => app.close());

describe('health', () => {
  it('reports the process alive without touching the database', async () => {
    await api().get('/api/health/live').expect(200, { status: 'ok' });
  });

  it('reports the database reachable', async () => {
    await api().get('/api/health').expect(200, { status: 'ok', database: 'ok' });
  });
});

describe('GET /api/me', () => {
  it('returns the demo user, without internal fields', async () => {
    const { body } = await api().get('/api/auth/me').expect(200);

    expect(body).toEqual({
      publicId: expect.stringMatching(/^[0-9A-Z]{10}$/),
      name: 'Guest',
      email: 'guest@mocha.demo',
      timezone: 'America/Sao_Paulo',
    });
  });
});

describe('PATCH /api/me', () => {
  it('changes the name and the timezone', async () => {
    const { body } = await api()
      .patch('/api/auth/me')
      .send({ name: '  Arthur  ', timezone: 'Europe/Lisbon' })
      .expect(200);

    expect(body).toMatchObject({ name: 'Arthur', timezone: 'Europe/Lisbon' });
    await api().get('/api/auth/me').expect(200).expect(({ body: me }) => expect(me.name).toBe('Arthur'));
    await api().patch('/api/auth/me').send({ timezone: 'America/Sao_Paulo' }).expect(200);
  });

  it('answers 400 with field errors as message keys', async () => {
    const { body } = await api().patch('/api/auth/me').send({ name: '', timezone: 'Mars/Base' }).expect(400);

    expect(body.message).toBe('validation.failed');
    expect(body.errors.fieldErrors).toEqual({
      name: ['validation.nameRequired'],
      timezone: ['validation.invalidTimezone'],
    });
  });

  it('leaves the user unchanged when nothing changes', async () => {
    const before = (await api().get('/api/auth/me')).body;
    const { body } = await api().patch('/api/auth/me').send({}).expect(200);

    expect(body).toEqual(before);
  });
});

describe('security headers and CORS', () => {
  it('sends helmet headers and allows the Zephyr origins', async () => {
    const origin = 'https://mochancodes-9-shell-mocha-habits-zephyr-demo-abqu-1-ze.zephyrcloud.app';
    const response = await api().get('/api/health/live').set('Origin', origin).expect(200);

    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['access-control-allow-origin']).toBe(origin);
  });

  it('does not allow an unknown origin', async () => {
    const response = await api().get('/api/health/live').set('Origin', 'https://evil.example').expect(200);

    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });
});
