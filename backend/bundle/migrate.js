import { T as envSchema } from "./chunks/driver-BUKN8us9.js";
import { t as runMigrations } from "./chunks/run-migrations-dxjhARVe.js";
// dist/database/migrate.js
const { DATABASE_URL } = envSchema.pick({ DATABASE_URL: true }).parse(process.env);
try {
	await runMigrations(DATABASE_URL, (message) => console.log(`[migrate] ${message}`));
} catch (error) {
	console.error("[migrate] Migrations failed", error);
	process.exitCode = 1;
}
export {};

//# sourceMappingURL=migrate.js.map