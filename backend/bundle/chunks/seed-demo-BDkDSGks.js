import { n as __exportAll } from "./rolldown-runtime-BuRBZLzk.js";
import { C as IndexedColumn, E as is, S as pgEnum, T as entityKind, _ as text, b as SQL, g as timestamp, h as uuid, m as pgTable, n as Pool, r as DEMO_USER_EMAIL, s as eq, t as drizzle, v as integer, w as unique, y as date } from "./driver-C7DGKH2k.js";
import { randomInt } from "node:crypto";
// dist/common/public-id.js
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const LENGTH = 10;
/** Holding an ID is what grants access, so IDs must not be guessable. */
function generatePublicId() {
	return Array.from({ length: LENGTH }, () => ALPHABET[randomInt(32)]).join("");
}
// ../node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_pg@8.23.1/node_modules/drizzle-orm/pg-core/indexes.js
var IndexBuilderOn = class {
	constructor(unique, name) {
		this.unique = unique;
		this.name = name;
	}
	static [entityKind] = "PgIndexBuilderOn";
	on(...columns) {
		return new IndexBuilder(columns.map((it) => {
			if (is(it, SQL)) return it;
			it = it;
			const clonedIndexedColumn = new IndexedColumn(it.name, !!it.keyAsName, it.columnType, it.indexConfig);
			it.indexConfig = JSON.parse(JSON.stringify(it.defaultConfig));
			return clonedIndexedColumn;
		}), this.unique, false, this.name);
	}
	onOnly(...columns) {
		return new IndexBuilder(columns.map((it) => {
			if (is(it, SQL)) return it;
			it = it;
			const clonedIndexedColumn = new IndexedColumn(it.name, !!it.keyAsName, it.columnType, it.indexConfig);
			it.indexConfig = it.defaultConfig;
			return clonedIndexedColumn;
		}), this.unique, true, this.name);
	}
	/**
	* Specify what index method to use. Choices are `btree`, `hash`, `gist`, `spgist`, `gin`, `brin`, or user-installed access methods like `bloom`. The default method is `btree.
	*
	* If you have the `pg_vector` extension installed in your database, you can use the `hnsw` and `ivfflat` options, which are predefined types.
	*
	* **You can always specify any string you want in the method, in case Drizzle doesn't have it natively in its types**
	*
	* @param method The name of the index method to be used
	* @param columns
	* @returns
	*/
	using(method, ...columns) {
		return new IndexBuilder(columns.map((it) => {
			if (is(it, SQL)) return it;
			it = it;
			const clonedIndexedColumn = new IndexedColumn(it.name, !!it.keyAsName, it.columnType, it.indexConfig);
			it.indexConfig = JSON.parse(JSON.stringify(it.defaultConfig));
			return clonedIndexedColumn;
		}), this.unique, true, this.name, method);
	}
};
var IndexBuilder = class {
	static [entityKind] = "PgIndexBuilder";
	/** @internal */
	config;
	constructor(columns, unique, only, name, method = "btree") {
		this.config = {
			name,
			columns,
			unique,
			only,
			method
		};
	}
	concurrently() {
		this.config.concurrently = true;
		return this;
	}
	with(obj) {
		this.config.with = obj;
		return this;
	}
	where(condition) {
		this.config.where = condition;
		return this;
	}
	/** @internal */
	build(table) {
		return new Index(this.config, table);
	}
};
var Index = class {
	static [entityKind] = "PgIndex";
	config;
	constructor(config, table) {
		this.config = {
			...config,
			table
		};
	}
};
function index(name) {
	return new IndexBuilderOn(false, name);
}
// dist/database/schema.js
var schema_exports = /* @__PURE__ */ __exportAll({
	checkIns: () => checkIns$1,
	goalPeriod: () => goalPeriod,
	goalProgress: () => goalProgress$1,
	goalVisibility: () => goalVisibility,
	goals: () => goals$1,
	streakFreezes: () => streakFreezes$1,
	users: () => users$1
});
const goalPeriod = pgEnum("goal_period", [
	"daily",
	"weekly",
	"monthly"
]);
const goalVisibility = pgEnum("goal_visibility", ["public", "private"]);
const users$1 = pgTable("users", {
	id: uuid().primaryKey().defaultRandom(),
	publicId: text("public_id").notNull().unique(),
	name: text().notNull(),
	/** Shown, never used: the demo has no sign-in. */
	email: text().notNull().unique(),
	/** Every "today" is computed in this timezone, never the server's. */
	timezone: text().notNull().default("America/Sao_Paulo"),
	streakShields: integer("streak_shields").notNull().default(1),
	spentPoints: integer("spent_points").notNull().default(0),
	/** Accumulated daily login bonus points. */
	loginPoints: integer("login_points").notNull().default(0),
	/** Last day (in the user's timezone) the daily login bonus was granted. */
	lastLoginBonusDate: date("last_login_bonus_date"),
	/** Badge shown next to the avatar; only displayed while still unlocked. */
	selectedBadgeId: text("selected_badge_id"),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});
const streakFreezes$1 = pgTable("streak_freezes", {
	id: uuid().primaryKey().defaultRandom(),
	userId: uuid("user_id").notNull().references(() => users$1.id, { onDelete: "cascade" }),
	date: date().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [unique("streak_freezes_user_date_unique").on(table.userId, table.date), index("streak_freezes_user_date_idx").on(table.userId, table.date)]);
const goals$1 = pgTable("goals", {
	id: uuid().primaryKey().defaultRandom(),
	userId: uuid("user_id").notNull().references(() => users$1.id, { onDelete: "cascade" }),
	title: text().notNull(),
	description: text().notNull().default(""),
	period: goalPeriod().notNull(),
	/** Days per period; 1 for daily goals. */
	target: integer().notNull().default(1),
	objectiveTotal: integer("objective_total"),
	objectivePace: integer("objective_pace"),
	objectiveUnit: text("objective_unit").notNull().default(""),
	visibility: goalVisibility().notNull().default("private"),
	startDate: date("start_date").notNull(),
	endDate: date("end_date"),
	archivedAt: timestamp("archived_at", { withTimezone: true }),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [index("goals_user_id_idx").on(table.userId)]);
/** One per goal per day: the only thing that scores. */
const checkIns$1 = pgTable("check_ins", {
	id: uuid().primaryKey().defaultRandom(),
	goalId: uuid("goal_id").notNull().references(() => goals$1.id, { onDelete: "cascade" }),
	userId: uuid("user_id").notNull().references(() => users$1.id, { onDelete: "cascade" }),
	date: date().notNull(),
	note: text().notNull().default(""),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [unique("check_ins_goal_date_unique").on(table.goalId, table.date), index("check_ins_user_date_idx").on(table.userId, table.date)]);
/** What a goal with an objective logged on a day (it checks in once it meets the day's target). */
const goalProgress$1 = pgTable("goal_progress", {
	id: uuid().primaryKey().defaultRandom(),
	goalId: uuid("goal_id").notNull().references(() => goals$1.id, { onDelete: "cascade" }),
	userId: uuid("user_id").notNull().references(() => users$1.id, { onDelete: "cascade" }),
	date: date().notNull(),
	amount: integer().notNull(),
	note: text().notNull().default(""),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [unique("goal_progress_goal_date_unique").on(table.goalId, table.date), index("goal_progress_goal_id_idx").on(table.goalId)]);
// dist/common/dates.js
const toUtc = (date) => /* @__PURE__ */ new Date(`${date}T00:00:00Z`);
const toIso = (date) => date.toISOString().slice(0, 10);
/** The calendar date in a timezone, as YYYY-MM-DD. */
function dateIn(timezone, at = /* @__PURE__ */ new Date()) {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: timezone,
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).format(at);
}
function addDays(date, days) {
	const result = toUtc(date);
	result.setUTCDate(result.getUTCDate() + days);
	return toIso(result);
}
/** 0 is Sunday, matching the columns of the contribution graph. */
function dayOfWeek(date) {
	return toUtc(date).getUTCDay();
}
/** The calendar day, week (Sunday to Saturday) or month containing `date`. */
function periodBounds(date, period) {
	if (period === "daily") return {
		start: date,
		end: date
	};
	if (period === "weekly") {
		const start = addDays(date, -dayOfWeek(date));
		return {
			start,
			end: addDays(start, 6)
		};
	}
	const { year, month } = {
		year: toUtc(date).getUTCFullYear(),
		month: toUtc(date).getUTCMonth()
	};
	return {
		start: toIso(new Date(Date.UTC(year, month, 1))),
		end: toIso(new Date(Date.UTC(year, month + 1, 0)))
	};
}
// dist/goals/objective.js
/**
* Computes the total progress of an objective and recalibrates the per-check-in
* target from the remaining balance and the remaining planned sessions.
*/
function computeObjective(config, entries, today) {
	const plannedSessions = Math.ceil(config.total / config.pace);
	const beforeToday = entries.filter(({ date }) => date < today);
	const completedBeforeToday = beforeToday.reduce((sum, { amount }) => sum + amount, 0);
	const sessionsBeforeToday = beforeToday.length;
	const todayDone = entries.find(({ date }) => date === today)?.amount ?? 0;
	const completed = completedBeforeToday + todayDone;
	const remaining = Math.max(0, config.total - completed);
	const remainingBeforeToday = Math.max(0, config.total - completedBeforeToday);
	const remainingSessionsAtStart = Math.max(1, plannedSessions - sessionsBeforeToday);
	const todayTarget = remainingBeforeToday === 0 ? config.pace : Math.min(remainingBeforeToday, Math.max(1, Math.ceil(remainingBeforeToday / remainingSessionsAtStart)));
	const doneToday = todayDone >= todayTarget || todayDone > 0 && completed >= config.total;
	const sessionsAfterToday = Math.max(1, plannedSessions - (sessionsBeforeToday + (todayDone > 0 ? 1 : 0)));
	const currentPace = remaining === 0 ? 0 : todayDone > 0 ? Math.min(remaining, Math.max(1, Math.ceil(remaining / sessionsAfterToday))) : todayTarget;
	const remainingCheckIns = remaining === 0 ? 0 : todayDone > 0 ? sessionsAfterToday : remainingSessionsAtStart;
	return {
		total: config.total,
		unit: config.unit,
		pace: config.pace,
		currentPace,
		todayTarget,
		todayDone,
		completed,
		remaining,
		remainingCheckIns,
		doneToday
	};
}
// dist/database/seed-demo.js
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
const { checkIns, goalProgress, goals, streakFreezes, users } = schema_exports;
const TIMEZONE = "America/Sao_Paulo";
const SAMPLE_GOALS = [
	{
		title: "Read 10 pages",
		description: "Before bed",
		period: "daily",
		target: 1,
		chance: .78,
		startedDaysAgo: 420,
		notes: ["Finished chapter 3", "Started a new book"]
	},
	{
		title: "Drink 2 L of water",
		period: "daily",
		target: 1,
		chance: .86,
		startedDaysAgo: 400
	},
	{
		title: "Meditate for 10 minutes",
		period: "daily",
		target: 1,
		chance: .6,
		startedDaysAgo: 300,
		notes: ["4-7-8 breathing"]
	},
	{
		title: "Run 5 km",
		description: "In the park",
		period: "weekly",
		target: 3,
		chance: .45,
		startedDaysAgo: 380,
		notes: ["5:40 pace", "In the rain"]
	},
	{
		title: "Study Spanish",
		period: "weekly",
		target: 4,
		chance: .55,
		startedDaysAgo: 250
	},
	{
		title: "Call the family",
		period: "weekly",
		target: 1,
		chance: .18,
		startedDaysAgo: 420
	},
	{
		title: "Sort out the finances",
		period: "monthly",
		target: 2,
		chance: .08,
		startedDaysAgo: 200
	},
	{
		title: "Learn the guitar",
		period: "weekly",
		target: 2,
		chance: .3,
		startedDaysAgo: 360,
		archived: true
	},
	{
		title: "Read \"The Great Gatsby\"",
		description: "A whole book, a little at a time",
		period: "daily",
		target: 1,
		chance: .75,
		startedDaysAgo: 18,
		objective: {
			total: 180,
			pace: 12,
			unit: "pages"
		},
		notes: ["The party chapter"]
	},
	{
		title: "Cycle 300 km",
		period: "weekly",
		target: 3,
		chance: .4,
		startedDaysAgo: 45,
		objective: {
			total: 300,
			pace: 15,
			unit: "km"
		}
	}
];
/** mulberry32: a tiny seeded PRNG, so the sample is the same on every run. */
function random(seed) {
	let state = seed;
	return () => {
		state |= 0;
		state = state + 0x6d2b79f5 | 0;
		let t = Math.imul(state ^ state >>> 15, 1 | state);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
/**
* Fills the demo user, with a connection of its own, closed at the end. Run by
* `seed.ts` (docker compose, by hand) and by `main.ts` when RUN_SEED is set.
*/
async function seedDemoData({ databaseUrl, userId, reset = false, log }) {
	const pool = new Pool({
		connectionString: databaseUrl,
		max: 1
	});
	const db = drizzle({
		client: pool,
		schema: schema_exports
	});
	try {
		const today = dateIn(TIMEZONE);
		const createdAt = new Date(Date.parse(`${addDays(today, -420)}T12:00:00Z`));
		await db.insert(users).values({
			id: userId,
			publicId: generatePublicId(),
			name: "Guest",
			email: DEMO_USER_EMAIL,
			timezone: TIMEZONE,
			createdAt
		}).onConflictDoUpdate({
			target: users.id,
			set: { createdAt }
		});
		if (reset) {
			await db.delete(goals).where(eq(goals.userId, userId));
			await db.delete(streakFreezes).where(eq(streakFreezes.userId, userId));
			await db.update(users).set({
				name: "Guest",
				email: DEMO_USER_EMAIL,
				streakShields: 1,
				spentPoints: 0,
				loginPoints: 0,
				lastLoginBonusDate: null,
				selectedBadgeId: null
			}).where(eq(users.id, userId));
			log("Removed existing goals and reset the demo user (name, shields, points spent, badge)");
		} else if ((await db.select({ id: goals.id }).from(goals).where(eq(goals.userId, userId)).limit(1)).length) {
			log("The demo user already has goals; nothing to do (use --reset to start over)");
			return;
		}
		const next = random(20261202);
		const rows = [];
		const progressRows = [];
		const offDays = /* @__PURE__ */ new Set([addDays(today, -26)]);
		for (let offset = -420; offset < 0; offset += 1) if (next() < .035) offDays.add(addDays(today, offset));
		for (let offset = -130; offset > -137; offset -= 1) offDays.add(addDays(today, offset));
		for (const [index, sample] of SAMPLE_GOALS.entries()) {
			const startDate = addDays(today, -sample.startedDaysAgo);
			const [goal] = await db.insert(goals).values({
				userId,
				title: sample.title,
				description: sample.description ?? "",
				period: sample.period,
				target: sample.target,
				objectiveTotal: sample.objective?.total ?? null,
				objectivePace: sample.objective?.pace ?? null,
				objectiveUnit: sample.objective?.unit ?? "",
				visibility: index % 3 === 0 ? "public" : "private",
				startDate,
				archivedAt: sample.archived ? new Date(Date.parse(`${addDays(today, -40)}T12:00:00Z`)) : null,
				createdAt: new Date(createdAt.getTime() + index * 1e3)
			}).returning({ id: goals.id });
			const lastDay = sample.archived ? -41 : -1;
			for (let offset = -sample.startedDaysAgo; offset <= lastDay; offset += 1) {
				const date = addDays(today, offset);
				if (offDays.has(date)) continue;
				const weekend = [0, 6].includes(dayOfWeek(date)) ? .75 : 1;
				if (next() >= sample.chance * weekend) continue;
				const note = sample.notes && next() < .08 ? sample.notes[Math.floor(next() * sample.notes.length)] : "";
				if (!sample.objective) {
					rows.push({
						goalId: goal.id,
						userId,
						date,
						note
					});
					continue;
				}
				const entries = progressRows.filter((row) => row.goalId === goal.id).map((row) => ({
					date: row.date,
					amount: row.amount
				}));
				const { todayTarget, remaining } = computeObjective(sample.objective, entries, date);
				if (remaining === 0) break;
				const amount = next() < .15 ? Math.max(1, Math.floor(todayTarget / 2)) : todayTarget;
				progressRows.push({
					goalId: goal.id,
					userId,
					date,
					amount,
					note
				});
				if (computeObjective(sample.objective, [...entries, {
					date,
					amount
				}], date).doneToday) rows.push({
					goalId: goal.id,
					userId,
					date,
					note
				});
			}
		}
		for (let start = 0; start < rows.length; start += 500) await db.insert(checkIns).values(rows.slice(start, start + 500));
		if (progressRows.length) await db.insert(goalProgress).values(progressRows);
		log(`Created ${SAMPLE_GOALS.length} goals, ${rows.length} check-ins and ${progressRows.length} days of objective progress`);
	} finally {
		await pool.end();
	}
}
export { dayOfWeek as a, goalProgress$1 as c, streakFreezes$1 as d, users$1 as f, dateIn as i, goals$1 as l, computeObjective as n, periodBounds as o, generatePublicId as p, addDays as r, checkIns$1 as s, seedDemoData as t, schema_exports as u };

//# sourceMappingURL=seed-demo-BDkDSGks.js.map