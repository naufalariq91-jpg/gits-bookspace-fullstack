import 'dotenv/config';
import { z } from 'zod';
const schema = z.object({
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    DATABASE_URL: z.string().min(1),
    JWT_SECRET: z.string().min(32).refine(s => !s.startsWith('replace_'), 'Generate a random JWT secret'),
    JWT_TTL_SECONDS: z.coerce.number().int().min(60).max(86400).default(28800),
    FRONTEND_ORIGIN: z.string().url().default('http://localhost:3000'),
    API_ORIGIN: z.string().url().default('http://localhost:4000'),
    COOKIE_SECURE: z.enum(['true', 'false']).default('false').transform(v => v === 'true'),
});
export const config = schema.parse(process.env);
