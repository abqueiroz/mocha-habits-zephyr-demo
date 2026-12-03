import { n as __exportAll } from "./rolldown-runtime-BuRBZLzk.js";
import { S as is, b as unique, d as uuid, f as timestamp, g as SQL, h as date, m as integer, p as text, u as pgTable, v as pgEnum, x as entityKind, y as IndexedColumn } from "./driver-BUKN8us9.js";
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
	checkIns: () => checkIns,
	goalPeriod: () => goalPeriod,
	goalVisibility: () => goalVisibility,
	goals: () => goals,
	users: () => users
});
const goalPeriod = pgEnum("goal_period", [
	"daily",
	"weekly",
	"monthly"
]);
const goalVisibility = pgEnum("goal_visibility", ["public", "private"]);
const users = pgTable("users", {
	id: uuid().primaryKey().defaultRandom(),
	name: text().notNull(),
	/** Every "today" is computed in this timezone, never the server's. */
	timezone: text().notNull().default("America/Sao_Paulo"),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});
const goals = pgTable("goals", {
	id: uuid().primaryKey().defaultRandom(),
	userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
	title: text().notNull(),
	description: text().notNull().default(""),
	period: goalPeriod().notNull(),
	/** Days per period; 1 for daily goals. */
	target: integer().notNull().default(1),
	visibility: goalVisibility().notNull().default("private"),
	startDate: date("start_date").notNull(),
	endDate: date("end_date"),
	archivedAt: timestamp("archived_at", { withTimezone: true }),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [index("goals_user_id_idx").on(table.userId)]);
/** One per goal per day: the only thing that scores. */
const checkIns = pgTable("check_ins", {
	id: uuid().primaryKey().defaultRandom(),
	goalId: uuid("goal_id").notNull().references(() => goals.id, { onDelete: "cascade" }),
	userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
	date: date().notNull(),
	note: text().notNull().default(""),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [unique("check_ins_goal_date_unique").on(table.goalId, table.date), index("check_ins_user_date_idx").on(table.userId, table.date)]);
// dist/domain/dates.js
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
export { checkIns as a, users as c, periodBounds as i, dateIn as n, goals as o, dayOfWeek as r, schema_exports as s, addDays as t };

//# sourceMappingURL=dates-CZ8W-7ab.js.map