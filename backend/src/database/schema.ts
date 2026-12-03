// A cut of Mocha Habits' schema (backend/src/database/schema/): no e-mail,
// password, sessions, objectives, challenges or streak shields.
import {
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';

export const goalPeriod = pgEnum('goal_period', ['daily', 'weekly', 'monthly']);
export const goalVisibility = pgEnum('goal_visibility', ['public', 'private']);

export const users = pgTable('users', {
  id: uuid().primaryKey().defaultRandom(),
  name: text().notNull(),
  /** Every "today" is computed in this timezone, never the server's. */
  timezone: text().notNull().default('America/Sao_Paulo'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const goals = pgTable(
  'goals',
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: text().notNull(),
    description: text().notNull().default(''),
    period: goalPeriod().notNull(),
    /** Days per period; 1 for daily goals. */
    target: integer().notNull().default(1),
    visibility: goalVisibility().notNull().default('private'),
    startDate: date('start_date').notNull(),
    endDate: date('end_date'),
    archivedAt: timestamp('archived_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('goals_user_id_idx').on(table.userId)],
);

/** One per goal per day: the only thing that scores. */
export const checkIns = pgTable(
  'check_ins',
  {
    id: uuid().primaryKey().defaultRandom(),
    goalId: uuid('goal_id')
      .notNull()
      .references(() => goals.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    date: date().notNull(),
    note: text().notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('check_ins_goal_date_unique').on(table.goalId, table.date),
    index('check_ins_user_date_idx').on(table.userId, table.date),
  ],
);

export type User = typeof users.$inferSelect;
export type Goal = typeof goals.$inferSelect;
