import { serve } from '@hono/node-server';
import { createDatabase, createManagedDatabase } from '@qtech/db';
import { createApp } from './app.js';
import { env } from './env.js';
import { DrizzleCatalogRepository } from './repositories/drizzle-catalog.js';

const { db, pool } = process.env.AMPLIFY_BACKEND_BRANCH_ARN
	? await createManagedDatabase()
	: createDatabase(env.DATABASE_URL);

const app = createApp({
	catalog: new DrizzleCatalogRepository(db),
	corsOrigin: env.CORS_ORIGIN,
});

const server = serve(
	{
		fetch: app.fetch,
		hostname: env.HOST,
		port: env.PORT,
	},
	(info) => {
		console.log(`Qtech API disponible en http://localhost:${info.port}`);
		console.log(`Documentación Swagger UI: http://localhost:${info.port}/docs`);
	},
);

let shuttingDown = false;

async function shutdown(signal: string) {
	if (shuttingDown) return;
	shuttingDown = true;
	console.log(`Recibida señal ${signal}, cerrando servidor...`);

	server.close(async () => {
		await pool.end();
		process.exit(0);
	});
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
