import { C as Pool, t as drizzle } from "./driver-BUKN8us9.js";
import crypto from "node:crypto";
import fs from "node:fs";
// ../node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_pg@8.23.1/node_modules/drizzle-orm/migrator.js
function readMigrationFiles(config) {
	const migrationFolderTo = config.migrationsFolder;
	const migrationQueries = [];
	const journalPath = `${migrationFolderTo}/meta/_journal.json`;
	if (!fs.existsSync(journalPath)) throw new Error(`Can't find meta/_journal.json file`);
	const journalAsString = fs.readFileSync(`${migrationFolderTo}/meta/_journal.json`).toString();
	const journal = JSON.parse(journalAsString);
	for (const journalEntry of journal.entries) {
		const migrationPath = `${migrationFolderTo}/${journalEntry.tag}.sql`;
		try {
			const query = fs.readFileSync(`${migrationFolderTo}/${journalEntry.tag}.sql`).toString();
			const result = query.split("--> statement-breakpoint").map((it) => {
				return it;
			});
			migrationQueries.push({
				sql: result,
				bps: journalEntry.breakpoints,
				folderMillis: journalEntry.when,
				hash: crypto.createHash("sha256").update(query).digest("hex")
			});
		} catch {
			throw new Error(`No file ${migrationPath} found in ${migrationFolderTo} folder`);
		}
	}
	return migrationQueries;
}
// ../node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_pg@8.23.1/node_modules/drizzle-orm/node-postgres/migrator.js
async function migrate(db, config) {
	const migrations = readMigrationFiles(config);
	await db.dialect.migrate(migrations, db.session, config);
}
// dist/database/run-migrations.js
/**
* Applies pending migrations from `drizzle/` (relative to the working
* directory) with a connection of its own, closed at the end.
*/
async function runMigrations(databaseUrl, log) {
	const pool = new Pool({
		connectionString: databaseUrl,
		max: 1
	});
	try {
		log("Applying migrations");
		await migrate(drizzle({ client: pool }), { migrationsFolder: "drizzle" });
		log("Migrations applied");
	} finally {
		await pool.end();
	}
}
export { runMigrations as t };

//# sourceMappingURL=run-migrations-dxjhARVe.js.map