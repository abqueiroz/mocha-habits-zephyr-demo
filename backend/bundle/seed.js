import { C as Pool, T as envSchema, i as eq, t as drizzle } from "./chunks/driver-BUKN8us9.js";
import { n as dateIn, r as dayOfWeek, s as schema_exports, t as addDays } from "./chunks/dates-CZ8W-7ab.js";
// dist/database/seed.js
/**
* Sample data for the demo user: goals and about 14 months of check-ins, so
* the graph, streaks and the year switch have something to show.
*
* Idempotent: it does nothing when the user already has goals. `--reset`
* deletes the user's goals (and by cascade their check-ins) first.
* Deterministic: the same seed draws the same days, run after run, except
* that the dates follow today.
*/
const { checkIns, goals, users } = schema_exports;
const TIMEZONE = "America/Sao_Paulo";
const SAMPLE_GOALS = [
	{
		title: "Ler 10 páginas",
		description: "Antes de dormir",
		period: "daily",
		target: 1,
		chance: .78,
		startedDaysAgo: 420,
		notes: ["Terminei o capítulo 3", "Livro novo começado"]
	},
	{
		title: "Beber 2 L de água",
		period: "daily",
		target: 1,
		chance: .86,
		startedDaysAgo: 400
	},
	{
		title: "Meditar 10 minutos",
		period: "daily",
		target: 1,
		chance: .6,
		startedDaysAgo: 300,
		notes: ["Respiração 4-7-8"]
	},
	{
		title: "Correr 5 km",
		description: "No parque",
		period: "weekly",
		target: 3,
		chance: .45,
		startedDaysAgo: 380,
		notes: ["Pace de 5:40", "Com chuva"]
	},
	{
		title: "Estudar inglês",
		period: "weekly",
		target: 4,
		chance: .55,
		startedDaysAgo: 250
	},
	{
		title: "Ligar para a família",
		period: "weekly",
		target: 1,
		chance: .18,
		startedDaysAgo: 420
	},
	{
		title: "Organizar as finanças",
		period: "monthly",
		target: 2,
		chance: .08,
		startedDaysAgo: 200
	},
	{
		title: "Aprender violão",
		period: "weekly",
		target: 2,
		chance: .3,
		startedDaysAgo: 360,
		archived: true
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
async function seed() {
	const env = envSchema.pick({
		DATABASE_URL: true,
		DEMO_USER_ID: true
	}).parse(process.env);
	const userId = env.DEMO_USER_ID ?? "00000000-0000-4000-8000-000000000001";
	const reset = process.argv.includes("--reset");
	const pool = new Pool({
		connectionString: env.DATABASE_URL,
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
			name: "Visitante",
			timezone: TIMEZONE,
			createdAt
		}).onConflictDoUpdate({
			target: users.id,
			set: { createdAt }
		});
		if (reset) {
			await db.delete(goals).where(eq(goals.userId, userId));
			console.log("[seed] Removed existing goals");
		} else if ((await db.select({ id: goals.id }).from(goals).where(eq(goals.userId, userId)).limit(1)).length) {
			console.log("[seed] The demo user already has goals; nothing to do (use --reset to start over)");
			return;
		}
		const next = random(20261202);
		const rows = [];
		for (const [index, sample] of SAMPLE_GOALS.entries()) {
			const startDate = addDays(today, -sample.startedDaysAgo);
			const [goal] = await db.insert(goals).values({
				userId,
				title: sample.title,
				description: sample.description ?? "",
				period: sample.period,
				target: sample.target,
				visibility: index % 3 === 0 ? "public" : "private",
				startDate,
				archivedAt: sample.archived ? new Date(Date.parse(`${addDays(today, -40)}T12:00:00Z`)) : null,
				createdAt: new Date(createdAt.getTime() + index * 1e3)
			}).returning({ id: goals.id });
			const lastDay = sample.archived ? -41 : -1;
			for (let offset = -sample.startedDaysAgo; offset <= lastDay; offset += 1) {
				const date = addDays(today, offset);
				const weekend = [0, 6].includes(dayOfWeek(date)) ? .75 : 1;
				if (next() >= sample.chance * weekend) continue;
				const note = sample.notes && next() < .08 ? sample.notes[Math.floor(next() * sample.notes.length)] : "";
				rows.push({
					goalId: goal.id,
					userId,
					date,
					note
				});
			}
		}
		for (let start = 0; start < rows.length; start += 500) await db.insert(checkIns).values(rows.slice(start, start + 500));
		console.log(`[seed] Created ${SAMPLE_GOALS.length} goals and ${rows.length} check-ins`);
	} finally {
		await pool.end();
	}
}
try {
	await seed();
} catch (error) {
	console.error("[seed] Failed", error);
	process.exitCode = 1;
}
export {};

//# sourceMappingURL=seed.js.map