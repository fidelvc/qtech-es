import { createDatabaseConnector } from '@aws-amplifygen3/db-js';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.js';

export type Database = NodePgDatabase<typeof schema>;

export function createDatabase(connectionString: string) {
	const pool = new Pool({ connectionString });
	const db = drizzle(pool, { schema });

	return { db, pool };
}

export async function createManagedDatabase() {
	const connector = createDatabaseConnector();
	const pool = new Pool(await connector.pgConfig());
	const db = drizzle(pool, { schema });

	return { db, pool };
}
