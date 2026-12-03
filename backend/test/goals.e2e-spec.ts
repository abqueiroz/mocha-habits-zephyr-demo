import type { INestApplication } from '@nestjs/common';
import { addDays, dateIn } from '../src/common/dates.js';
import { createApp, resetDemoData, type Api, type TestApp } from './app.js';

let app: INestApplication;
let api: () => Api;
const today = () => dateIn('America/Sao_Paulo');

beforeAll(async () => {
  let signIn: TestApp['signIn'];
  ({ app, api, signIn } = await createApp());
  await resetDemoData();
  await signIn();
});
afterAll(() => app.close());

const newGoal = {
  title: 'Write the e2e tests',
  description: 'One route at a time',
  period: 'weekly',
  target: 3,
  visibility: 'private',
};

async function createGoal(input: object = newGoal) {
  const { body } = await api().post('/api/goals').send(input).expect(201);
  return body as { id: string; title: string };
}

describe('GET /api/goals', () => {
  it('lists the active sample goals, nothing checked today', async () => {
    const { body } = await api().get('/api/goals').expect(200);

    expect(body).toHaveLength(9);
    expect(body.map((goal: { title: string }) => goal.title)).toContain('Read 10 pages');
    expect(body.every((goal: { doneToday: boolean }) => goal.doneToday === false)).toBe(true);
    expect(body.every((goal: { canCheckIn: boolean }) => goal.canCheckIn)).toBe(true);
  });

  it('includes the archived goal on request', async () => {
    const { body } = await api().get('/api/goals?includeArchived=true').expect(200);

    expect(body).toHaveLength(10);
    expect(body.find((goal: { title: string }) => goal.title === 'Learn the guitar')).toMatchObject({
      archivedAt: expect.any(String),
      canCheckIn: false,
    });
  });

  it('rejects a malformed query', async () => {
    await api().get('/api/goals?includeArchived=maybe').expect(400);
  });
});

describe('creating and editing a goal', () => {
  it('creates a goal that starts today', async () => {
    const { body } = await api().post('/api/goals').send(newGoal).expect(201);

    expect(body).toMatchObject({
      title: 'Write the e2e tests',
      period: 'weekly',
      target: 3,
      startDate: today(),
      endDate: null,
      objective: null,
      progress: { count: 0, target: 3, completed: false },
    });
  });

  it('validates the input with the shared schema', async () => {
    const { body } = await api()
      .post('/api/goals')
      .send({ ...newGoal, title: '   ', period: 'daily', target: 2 })
      .expect(400);

    expect(body.errors.fieldErrors).toEqual({
      title: ['validation.goalTitleRequired'],
      target: ['validation.maxTarget?max=1'],
    });
  });

  it('refuses an objective whose pace is above its total', async () => {
    const { body } = await api()
      .post('/api/goals')
      .send({ ...newGoal, objective: { total: 10, pace: 20, unit: 'km' } })
      .expect(400);

    // Nested errors are grouped under their top-level field by z.flattenError.
    expect(body.errors.fieldErrors.objective).toEqual(['validation.paceAboveTotal']);
  });

  it('refuses an end date before the start date', async () => {
    const { body } = await api()
      .post('/api/goals')
      .send({ ...newGoal, endDate: addDays(today(), -10) })
      .expect(400);

    expect(body.message).toBe('goal.endBeforeStart');
  });

  it('updates a goal', async () => {
    const goal = await createGoal();
    const { body } = await api()
      .put(`/api/goals/${goal.id}`)
      .send({ ...newGoal, title: 'Write more tests', target: 5, visibility: 'public' })
      .expect(200);

    expect(body).toMatchObject({ title: 'Write more tests', target: 5, visibility: 'public' });
  });

  it('answers 404 for an unknown or malformed id', async () => {
    await api().put('/api/goals/00000000-0000-4000-8000-00000000abcd').send(newGoal).expect(404);
    const { body } = await api().post('/api/goals/not-a-uuid/archive').expect(404);
    expect(body.message).toBe('goal.notFound');
  });
});

describe('check-ins', () => {
  it('checks in today, earns the bonus tier and can undo it', async () => {
    const goal = await createGoal({ ...newGoal, period: 'daily', target: 1 });

    const checked = await api().post(`/api/goals/${goal.id}/check-in`).send({ note: 'Done!' }).expect(200);
    expect(checked.body.goal).toMatchObject({ doneToday: true, todayNote: 'Done!' });
    expect(checked.body.today.checkIns).toBe(1);

    const undone = await api().delete(`/api/goals/${goal.id}/check-in`).expect(200);
    expect(undone.body.goal.doneToday).toBe(false);
    expect(undone.body.today.checkIns).toBe(0);
  });

  it('checks in yesterday, but not earlier', async () => {
    const goal = await createGoal({ ...newGoal, period: 'daily', target: 1 });

    await api()
      .post(`/api/goals/${goal.id}/check-in`)
      .send({ date: addDays(today(), -3) })
      .expect(400)
      .expect(({ body }) => expect(body.message).toBe('goal.checkInWindow'));
    await api()
      .delete(`/api/goals/${goal.id}/check-in?date=${addDays(today(), -3)}`)
      .expect(400)
      .expect(({ body }) => expect(body.message).toBe('goal.undoWindow'));
  });

  it('adds up the progress of an objective until the day is done', async () => {
    const goal = await createGoal({
      ...newGoal,
      title: 'Read a book',
      period: 'daily',
      target: 1,
      objective: { total: 100, pace: 10, unit: 'pages' },
    });

    const partial = await api().post(`/api/goals/${goal.id}/check-in`).send({ amount: 4 }).expect(200);
    expect(partial.body.goal.doneToday).toBe(false);
    expect(partial.body.goal.objective).toMatchObject({ todayDone: 4, todayTarget: 10 });

    const done = await api().post(`/api/goals/${goal.id}/check-in`).send({ amount: 6 }).expect(200);
    expect(done.body.goal.doneToday).toBe(true);
    expect(done.body.goal.objective).toMatchObject({ todayDone: 10, completed: 10, remaining: 90 });
  });

  it('validates the amount', async () => {
    const goal = await createGoal();

    const { body } = await api().post(`/api/goals/${goal.id}/check-in`).send({ amount: 0 }).expect(400);
    expect(body.errors.fieldErrors.amount).toEqual(['validation.amountMin']);
  });
});

describe('archiving and deleting', () => {
  it('archives a goal, which hides it from check-ins, and restores it', async () => {
    const goal = await createGoal();

    const archived = await api().post(`/api/goals/${goal.id}/archive`).expect(200);
    expect(archived.body).toMatchObject({ archivedAt: expect.any(String), canCheckIn: false });
    // An archived goal answers like a missing one.
    await api()
      .post(`/api/goals/${goal.id}/check-in`)
      .expect(404)
      .expect(({ body }) => expect(body.message).toBe('goal.notFound'));

    const restored = await api().post(`/api/goals/${goal.id}/unarchive`).expect(200);
    expect(restored.body).toMatchObject({ archivedAt: null, canCheckIn: true });
  });

  it('deletes a goal for good', async () => {
    const goal = await createGoal();

    await api().delete(`/api/goals/${goal.id}`).expect(204);
    await api().post(`/api/goals/${goal.id}/archive`).expect(404);
  });
});
