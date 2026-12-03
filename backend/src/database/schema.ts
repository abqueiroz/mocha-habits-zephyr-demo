// A cut of Mocha Habits' schema (backend/src/database/schema/): no password,
// sessions, e-mail tokens, follows, challenges or reminders. Everything the
// Home, Goals and Performance pages read is here, column for column.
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
  publicId: text('public_id').notNull().unique(),
  name: text().notNull(),
  /** Shown, never used: the demo has no sign-in. */
  email: text().notNull().unique(),
  /** Every "today" is computed in this timezone, never the server's. */
  timezone: text().notNull().default('America/Sao_Paulo'),
  streakShields: integer('streak_shields').notNull().default(1),
  spentPoints: integer('spent_points').notNull().default(0),
  /** Accumulated daily login bonus points. */
  loginPoints: integer('login_points').notNull().default(0),
  /** Last day (in the user's timezone) the daily login bonus was granted. */
  lastLoginBonusDate: date('last_login_bonus_date'),
  /** Badge shown next to the avatar; only displayed while still unlocked. */
  selectedBadgeId: text('selected_badge_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const streakFreezes = pgTable(
  'streak_freezes',
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    date: date().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('streak_freezes_user_date_unique').on(table.userId, table.date),
    index('streak_freezes_user_date_idx').on(table.userId, table.date),
  ],
);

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
    objectiveTotal: integer('objective_total'),
    objectivePace: integer('objective_pace'),
    objectiveUnit: text('objective_unit').notNull().default(''),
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

/** What a goal with an objective logged on a day (it checks in once it meets the day's target). */
export const goalProgress = pgTable(
  'goal_progress',
  {
    id: uuid().primaryKey().defaultRandom(),
    goalId: uuid('goal_id')
      .notNull()
      .references(() => goals.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    date: date().notNull(),
    amount: integer().notNull(),
    note: text().notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('goal_progress_goal_date_unique').on(table.goalId, table.date),
    index('goal_progress_goal_id_idx').on(table.goalId),
  ],
);

export type User = typeof users.$inferSelect;
export type Goal = typeof goals.$inferSelect;
