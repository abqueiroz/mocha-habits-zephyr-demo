import type { INestApplication } from '@nestjs/common';
import { addDays, dateIn } from '../src/common/dates.js';
import { createApp, resetDemoData, type Api, type TestApp } from './app.js';

let app: INestApplication;
let api: () => Api;
let publicId: string;
const today = () => dateIn('America/Sao_Paulo');

beforeAll(async () => {
  let signIn: TestApp['signIn'];
  ({ app, api, signIn } = await createApp());
  await resetDemoData();
  await signIn();
  publicId = (await api().get('/api/auth/me')).body.publicId;
});
afterAll(() => app.close());

describe('GET /api/profiles/:publicId', () => {
  it("returns the owner's full profile: stats, graph and activity", async () => {
    const { body } = await api().get(`/api/profiles/${publicId}`).expect(200);

    expect(body).toMatchObject({
      user: { publicId, name: 'Guest' },
      isOwner: true,
      year: null,
      today: { date: today(), checkIns: 0 },
      streakShields: { available: 1, max: 3, cost: 500 },
    });
    expect(body.stats.checkIns).toBeGreaterThan(1000);
    expect(body.stats.longestStreak).toBeGreaterThan(body.stats.currentStreak - 1);
    expect(body.contributions.length).toBeGreaterThan(300);
    expect(body.activity.length).toBeGreaterThan(0);
    expect(body.years[0]).toBe(Number(today().slice(0, 4)));
  });

  it('accepts the public id in any case', async () => {
    await api().get(`/api/profiles/${publicId.toLowerCase()}?view=home`).expect(200);
  });

  it('serves the lighter Home view, without the graph', async () => {
    const { body } = await api().get(`/api/profiles/${publicId}?view=home`).expect(200);

    expect(Object.keys(body).sort()).toEqual(
      ['bonusTiers', 'goals', 'isOwner', 'stats', 'streakShields', 'today', 'user'].sort(),
    );
  });

  it('serves a calendar year', async () => {
    const year = Number(today().slice(0, 4)) - 1;
    const { body } = await api().get(`/api/profiles/${publicId}?year=${year}`).expect(200);

    expect(body.year).toBe(year);
    expect(body.range).toEqual({ from: `${year}-01-01`, to: `${year}-12-31` });
  });

  it('validates the query and answers 404 for an unknown person', async () => {
    await api().get(`/api/profiles/${publicId}?year=1900`).expect(400);
    await api()
      .get('/api/profiles/ZZZZZZZZZZ')
      .expect(404)
      .expect(({ body }) => expect(body.message).toBe('person.notFound'));
  });
});

describe('daily login bonus', () => {
  it('is granted once a day', async () => {
    await api().post('/api/profiles/daily-login').expect(200, { date: today(), awarded: true, points: 5 });
    await api().post('/api/profiles/daily-login').expect(200, { date: today(), awarded: false, points: 0 });

    const { body } = await api().get(`/api/profiles/${publicId}?view=home`).expect(200);
    expect(body.stats.loginPoints).toBe(5);
  });
});

describe('streak shields', () => {
  it('buys shields with points, up to the maximum', async () => {
    const before = (await api().get(`/api/profiles/${publicId}?view=home`)).body.streakShields;

    const { body } = await api().post('/api/profiles/streak-shields/buy').expect(200);
    expect(body.streakShields.available).toBe(before.available + 1);
    expect(body.streakShields.spentPoints).toBe(before.spentPoints + 500);

    await api().post('/api/profiles/streak-shields/buy').expect(200);
    await api()
      .post('/api/profiles/streak-shields/buy')
      .expect(400)
      .expect(({ body: error }) => expect(error.message).toBe('shield.limitReached?max=3'));
  });

  it('protects today with a shield, once', async () => {
    const { body } = await api().post('/api/profiles/streak-shields/use').send({}).expect(200);
    expect(body.streakShields.available).toBe(2);
    expect(body.streakShields.frozenDates).toContain(today());

    await api()
      .post('/api/profiles/streak-shields/use')
      .send({ date: today() })
      .expect(400)
      .expect(({ body: error }) => expect(error.message).toBe('shield.dateAlreadyProtected'));
  });

  it('only protects today or yesterday', async () => {
    await api()
      .post('/api/profiles/streak-shields/use')
      .send({ date: addDays(today(), -5) })
      .expect(400)
      .expect(({ body }) => expect(body.message).toBe('shield.window'));
  });

  it('refuses when no shield is left', async () => {
    await api().post('/api/profiles/streak-shields/use').send({ date: addDays(today(), -1) }).expect(200);
    await resetDemoData();
    await api().post('/api/profiles/streak-shields/use').send({}).expect(200);
    await api()
      .post('/api/profiles/streak-shields/use')
      .send({ date: addDays(today(), -1) })
      .expect(400)
      .expect(({ body }) => expect(body.message).toBe('shield.none'));
  });
});

describe('badges', () => {
  it('lists every badge with its progress', async () => {
    const { body } = await api().get('/api/badges').expect(200);
    const byId = Object.fromEntries(body.badges.map((badge: { id: string }) => [badge.id, badge]));

    expect(body.badges).toHaveLength(10);
    expect(byId['streak-30']).toMatchObject({ unlocked: true });
    expect(byId['streak-365']).toMatchObject({ unlocked: false });
    expect(byId['goals-5']).toMatchObject({ unlocked: true, progress: 10 });
    expect(byId['goals-15']).toMatchObject({ unlocked: false });
  });

  it('shows an unlocked badge on the profile, and clears it', async () => {
    await api().put('/api/badges/selected').send({ badgeId: 'streak-30' }).expect(200);
    const profile = (await api().get(`/api/profiles/${publicId}`)).body;
    expect(profile.badge).toMatchObject({ id: 'streak-30', category: 'streak' });

    await api().put('/api/badges/selected').send({ badgeId: null }).expect(200);
    expect((await api().get('/api/badges')).body.selectedBadgeId).toBeNull();
  });

  it('refuses a locked or unknown badge', async () => {
    await api()
      .put('/api/badges/selected')
      .send({ badgeId: 'streak-365' })
      .expect(400)
      .expect(({ body }) => expect(body.message).toBe('badge.locked'));
    await api()
      .put('/api/badges/selected')
      .send({ badgeId: 'nope-1' })
      .expect(400)
      .expect(({ body }) => expect(body.message).toBe('badge.unknown'));
  });
});
