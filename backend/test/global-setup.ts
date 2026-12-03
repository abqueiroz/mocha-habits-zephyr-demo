/**
 * Once per e2e run: a throwaway database on the E2E_DATABASE_URL server,
 * migrated, then dropped at the end. The tests never touch the demo's own
 * database.
 */
import { Client } from 'pg';
import type { TestProject } from 'vitest/node';
import { runMigrations } from '../src/database/run-migrations.js';

declare module 'vitest' {
  export interface ProvidedContext {
    databaseUrl: string;
  }
}

export default async function setup(project: TestProject) {
  const serverUrl = process.env.E2E_DATABASE_URL;
  if (!serverUrl) throw new Error('E2E_DATABASE_URL is not set');

  const name = `mocha_e2e_${process.pid}_${Date.now()}`;
  const admin = new Client({ connectionString: serverUrl });
  await admin.connect();
  await admin.query(`CREATE DATABASE ${name}`);
  await admin.end();

  const url = new URL(serverUrl);
  url.pathname = `/${name}`;
  const databaseUrl = url.toString();
  await runMigrations(databaseUrl, () => {});
  project.provide('databaseUrl', databaseUrl);

  return async () => {
    const client = new Client({ connectionString: serverUrl });
    await client.connect();
    await client.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
    await client.end();
  };
}
