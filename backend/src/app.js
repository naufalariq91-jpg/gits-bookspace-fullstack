import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import { PrismaClient } from '@prisma/client';
import { readFileSync } from 'node:fs';
import { config } from './config.js';
import { authentication, authRoutes } from './auth.js';
import { catalogRoutes } from './catalog.js';
import { errorHandler, HttpError, ok } from './http.js';
export const prisma = new PrismaClient();
export function createApp(db = prisma) {
    const app = express(), origins = [config.FRONTEND_ORIGIN, config.API_ORIGIN].map(s => new URL(s).origin);
    app.disable('x-powered-by');
    app.use(helmet({ contentSecurityPolicy: { directives: { ...helmet.contentSecurityPolicy.getDefaultDirectives(), 'script-src': ["'self'"], 'style-src': ["'self'", "'unsafe-inline'"], 'upgrade-insecure-requests': null } } }));
    app.use(cors({ origin(origin, cb) { cb(null, !origin || origins.includes(origin)); }, credentials: true }));
    app.use(express.json({ limit: '100kb' }));
    app.use(cookieParser());
    app.use('/api', (req, res, next) => {
        res.set('Cache-Control', 'no-store');
        if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
            const origin = req.get('origin');
            if (origin && !origins.includes(origin))
                throw new HttpError(403, 'Origin not allowed');
            if (req.cookies.bookspace_session && !origin && !req.get('authorization') && req.get('sec-fetch-site') === 'cross-site')
                throw new HttpError(403, 'Origin not allowed');
        }
        next();
    });
    app.get('/api/health', async (req, res) => { await db.$queryRaw `SELECT 1`; return ok(res, { status: 'ok' }); });
    const spec = JSON.parse(readFileSync(new URL('./openapi.json', import.meta.url), 'utf8'));
    app.get('/api/openapi.json', (req, res) => res.json(spec));
    app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec, { swaggerOptions: { persistAuthorization: false } }));
    app.use('/api/auth', authRoutes(db));
    for (const kind of ['books', 'authors', 'publishers'])
        app.use(`/api/${kind}`, authentication(db), catalogRoutes(db, kind));
    app.use((req, res, next) => next(new HttpError(404, 'Endpoint not found')));
    app.use(errorHandler);
    return app;
}
