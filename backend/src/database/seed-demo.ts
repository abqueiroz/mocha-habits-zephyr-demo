/**
 * Sample data for the demo user: goals (two with an objective) and about 14
 * months of check-ins, so the graph, streaks, objectives and the year switch
 * have something to show.
 *
 * Idempotent: it does nothing when the user already has goals. `--reset`
 * deletes the user's goals (and by cascade their check-ins and progress),
 * and resets their name, streak shields, points spent and chosen badge, first.
 * Deterministic: the same seed draws the same days, run after run, except
 * that the dates follow today.
 */
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { DEFAULT_DEMO_PASSWORD, DEMO_USER_EMAIL } from '../config/env.js';
import { hashPassword } from '../auth/password.js';
import { addDays, dateIn, dayOfWeek } from '../common/dates.js';
import { generatePublicId } from '../common/public-id.js';
import { computeObjective } from '../goals/objective.js';
import * as schema from './schema.js';

const { checkIns, goalProgress, goals, streakFreezes, users } = schema;

const HISTORY_DAYS = 420;
const TIMEZONE = 'America/Sao_Paulo';

type SampleGoal = {
  title: string;
  description?: string;
  period: 'daily' | 'weekly' | 'monthly';
  target: number;
  /** Chance of a check-in on a given day. */
  chance: number;
  /** Days before today the goal started. */
  startedDaysAgo: number;
  archived?: boolean;
  notes?: string[];
  /** Mocha's objective: a total, the planned amount per check-in, a unit. */
  objective?: { total: number; pace: number; unit: string };
};

const SAMPLE_GOALS: SampleGoal[] = [
  { title: 'Read 10 pages', description: 'Before bed', period: 'daily', target: 1, chance: 0.78, startedDaysAgo: 420, notes: ['Finished chapter 3', 'Started a new book'] },
  { title: 'Drink 2 L of water', period: 'daily', target: 1, chance: 0.86, startedDaysAgo: 400 },
  { title: 'Meditate for 10 minutes', period: 'daily', target: 1, chance: 0.6, startedDaysAgo: 300, notes: ['4-7-8 breathing'] },
  { title: 'Run 5 km', description: 'In the park', period: 'weekly', target: 3, chance: 0.45, startedDaysAgo: 380, notes: ['5:40 pace', 'In the rain'] },
  { title: 'Study Spanish', period: 'weekly', target: 4, chance: 0.55, startedDaysAgo: 250 },
  { title: 'Call the family', period: 'weekly', target: 1, chance: 0.18, startedDaysAgo: 420 },
  { title: 'Sort out the finances', period: 'monthly', target: 2, chance: 0.08, startedDaysAgo: 200 },
  { title: 'Learn the guitar', period: 'weekly', target: 2, chance: 0.3, startedDaysAgo: 360, archived: true },
  { title: 'Read "The Great Gatsby"', description: 'A whole book, a little at a time', period: 'daily', target: 1, chance: 0.75, startedDaysAgo: 18, objective: { total: 180, pace: 12, unit: 'pages' }, notes: ['The party chapter'] },
  { title: 'Cycle 300 km', period: 'weekly', target: 3, chance: 0.4, startedDaysAgo: 45, objective: { total: 300, pace: 15, unit: 'km' } },
];

/** mulberry32: a tiny seeded PRNG, so the sample is the same on every run. */
function random(seed: number) {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type SeedOptions = {
  databaseUrl: string;
  userId: string;
  /** The demo account's password (DEMO_PASSWORD). */
  password?: string;
  /** Start over: delete the user's goals and reset the user first. */
  reset?: boolean;
  log: (message: string) => void;
};

/**
 * Fills the demo user, with a connection of its own, closed at the end. Run by
 * `seed.ts` (docker compose, by hand) and by `main.ts` when RUN_SEED is set.
 */
export async function seedDemoData({
  databaseUrl,
  userId,
  password = DEFAULT_DEMO_PASSWORD,
  reset = false,
  log,
}: SeedOptions) {
  const pool = new Pool({ connectionString: databaseUrl, max: 1 });
  const db = drizzle({ client: pool, schema });

  try {
    const passwordHash = await hashPassword(password);
    const today = dateIn(TIMEZONE);
    const createdAt = new Date(Date.parse(`${addDays(today, -HISTORY_DAYS)}T12:00:00Z`));

    await db
      .insert(users)
      .values({
        id: userId,
        publicId: generatePublicId(),
        name: 'Guest',
        email: DEMO_USER_EMAIL,
        timezone: TIMEZONE,
        passwordHash,
        emailVerifiedAt: createdAt,
        createdAt,
      })
      // Also on a database from before sign-in existed: the demo account gets
      // its password, so the login screen's hint always works.
      .onConflictDoUpdate({ target: users.id, set: { createdAt, passwordHash, emailVerifiedAt: createdAt } });

    if (reset) {
      await db.delete(goals).where(eq(goals.userId, userId));
      await db.delete(streakFreezes).where(eq(streakFreezes.userId, userId));
      await db
        .update(users)
        .set({
          name: 'Guest',
          email: DEMO_USER_EMAIL,
          streakShields: 1,
          spentPoints: 0,
          loginPoints: 0,
          lastLoginBonusDate: null,
          selectedBadgeId: null,
        })
        .where(eq(users.id, userId));
      log('Removed existing goals and reset the demo user (name, shields, points spent, badge)');
    } else if ((await db.select({ id: goals.id }).from(goals).where(eq(goals.userId, userId)).limit(1)).length) {
      log('The demo user already has goals; nothing to do (use --reset to start over)');
      return;
    }

    const next = random(20261202);
    const rows: Array<typeof checkIns.$inferInsert> = [];
    const progressRows: Array<typeof goalProgress.$inferInsert> = [];

    // Days with nothing done at all: a few scattered ones, a week of holiday,
    // and one 26 days ago, so the current streak reads like a real person's.
    const offDays = new Set<string>([addDays(today, -26)]);
    for (let offset = -HISTORY_DAYS; offset < 0; offset += 1) {
      if (next() < 0.035) offDays.add(addDays(today, offset));
    }
    for (let offset = -130; offset > -137; offset -= 1) offDays.add(addDays(today, offset));

    for (const [index, sample] of SAMPLE_GOALS.entries()) {
      const startDate = addDays(today, -sample.startedDaysAgo);
      const [goal] = await db
        .insert(goals)
        .values({
          userId,
          title: sample.title,
          description: sample.description ?? '',
          period: sample.period,
          target: sample.target,
          objectiveTotal: sample.objective?.total ?? null,
          objectivePace: sample.objective?.pace ?? null,
          objectiveUnit: sample.objective?.unit ?? '',
          visibility: index % 3 === 0 ? 'public' : 'private',
          startDate,
          archivedAt: sample.archived ? new Date(Date.parse(`${addDays(today, -40)}T12:00:00Z`)) : null,
          // Keeps the goals in the order above on every list.
          createdAt: new Date(createdAt.getTime() + index * 1000),
        })
        .returning({ id: goals.id });

      // Today stays open, so the demo starts with something to check.
      const lastDay = sample.archived ? -41 : -1;
      for (let offset = -sample.startedDaysAgo; offset <= lastDay; offset += 1) {
        const date = addDays(today, offset);
        if (offDays.has(date)) continue;
        // A little less on weekends, as people really do.
        const weekend = [0, 6].includes(dayOfWeek(date)) ? 0.75 : 1;
        if (next() >= sample.chance * weekend) continue;
        const note = sample.notes && next() < 0.08 ? sample.notes[Math.floor(next() * sample.notes.length)]! : '';

        if (!sample.objective) {
          rows.push({ goalId: goal!.id, userId, date, note });
          continue;
        }
        // As the API records it: the day's amount, and a check-in once it
        // meets the day's (recalibrated) target. Some days fall short.
        const entries = progressRows
          .filter((row) => row.goalId === goal!.id)
          .map((row) => ({ date: row.date, amount: row.amount }));
        const { todayTarget, remaining } = computeObjective(sample.objective, entries, date);
        if (remaining === 0) break;
        const amount = next() < 0.15 ? Math.max(1, Math.floor(todayTarget / 2)) : todayTarget;
        progressRows.push({ goalId: goal!.id, userId, date, amount, note });
        if (computeObjective(sample.objective, [...entries, { date, amount }], date).doneToday) {
          rows.push({ goalId: goal!.id, userId, date, note });
        }
      }
    }

    for (let start = 0; start < rows.length; start += 500) {
      await db.insert(checkIns).values(rows.slice(start, start + 500));
    }
    if (progressRows.length) await db.insert(goalProgress).values(progressRows);
    log(
      `Created ${SAMPLE_GOALS.length} goals, ${rows.length} check-ins and ${progressRows.length} days of objective progress`,
    );
  } finally {
    await pool.end();
  }
}
