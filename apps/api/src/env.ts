import { resolve } from 'node:path';
import { config } from 'dotenv';
import { z } from 'zod';

config({ path: resolve(import.meta.dirname, '../../../.env'), quiet: true });

const envSchema = z.object({
	NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
	HOST: z.string().min(1).default('0.0.0.0'),
	PORT: z.coerce.number().int().min(1).max(65535).default(3001),
	CORS_ORIGIN: z.string().min(1).default('http://localhost:4321'),
	DATABASE_URL: z
		.string()
		.min(1)
		.default('postgresql://qtech:qtech@localhost:5432/qtech'),
});

export const env = envSchema.parse(process.env);
