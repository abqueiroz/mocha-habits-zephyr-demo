/**
 * Sample data for the demo user: goals and about 14 months of check-ins, so
 * the graph, streaks and the year switch have something to show.
 *
 * Idempotent: it does nothing when the user already has goals. `--reset`
 * deletes the user's goals (and by cascade their check-ins) first.
 * Deterministic: the same seed draws the same days, run after run, except
 * that the dates follow today.
 */
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { DEFAULT_DEMO_USER_ID, envSchema } from '../config/env.js';
import { addDays, dateIn, dayOfWeek } from '../domain/dates.js';
import * as schema from './schema.js';

const { checkIns, goals, users } = schema;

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
};

const SAMPLE_GOALS: SampleGoal[] = [
  { title: 'Ler 10 páginas', description: 'Antes de dormir', period: 'daily', target: 1, chance: 0.78, startedDaysAgo: 420, notes: ['Terminei o capítulo 3', 'Livro novo começado'] },
  { title: 'Beber 2 L de água', period: 'daily', target: 1, chance: 0.86, startedDaysAgo: 400 },
  { title: 'Meditar 10 minutos', period: 'daily', target: 1, chance: 0.6, startedDaysAgo: 300, notes: ['Respiração 4-7-8'] },
  { title: 'Correr 5 km', description: 'No parque', period: 'weekly', target: 3, chance: 0.45, startedDaysAgo: 380, notes: ['Pace de 5:40', 'Com chuva'] },
  { title: 'Estudar inglês', period: 'weekly', target: 4, chance: 0.55, startedDaysAgo: 250 },
  { title: 'Ligar para a família', period: 'weekly', target: 1, chance: 0.18, startedDaysAgo: 420 },
  { title: 'Organizar as finanças', period: 'monthly', target: 2, chance: 0.08, startedDaysAgo: 200 },
  { title: 'Aprender violão', period: 'weekly', target: 2, chance: 0.3, startedDaysAgo: 360, archived: true },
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

async function seed() {
  const env = envSchema.pick({ DATABASE_URL: true, DEMO_USER_ID: true }).parse(process.env);
  const userId = env.DEMO_USER_ID ?? DEFAULT_DEMO_USER_ID;
  const reset = process.argv.includes('--reset');
  const pool = new Pool({ connectionString: env.DATABASE_URL, max: 1 });
  const db = drizzle({ client: pool, schema });

  try {
    const today = dateIn(TIMEZONE);
    const createdAt = new Date(Date.parse(`${addDays(today, -HISTORY_DAYS)}T12:00:00Z`));

    await db
      .insert(users)
      .values({ id: userId, name: 'Visitante', timezone: TIMEZONE, createdAt })
      .onConflictDoUpdate({ target: users.id, set: { createdAt } });

    if (reset) {
      await db.delete(goals).where(eq(goals.userId, userId));
      console.log('[seed] Removed existing goals');
    } else if ((await db.select({ id: goals.id }).from(goals).where(eq(goals.userId, userId)).limit(1)).length) {
      console.log('[seed] The demo user already has goals; nothing to do (use --reset to start over)');
      return;
    }

    const next = random(20261202);
    const rows: Array<typeof checkIns.$inferInsert> = [];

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
        rows.push({ goalId: goal!.id, userId, date, note });
      }
    }

    for (let start = 0; start < rows.length; start += 500) {
      await db.insert(checkIns).values(rows.slice(start, start + 500));
    }
    console.log(`[seed] Created ${SAMPLE_GOALS.length} goals and ${rows.length} check-ins`);
  } finally {
    await pool.end();
  }
}

try {
  await seed();
} catch (error) {
  console.error('[seed] Failed', error);
  process.exitCode = 1;
}
