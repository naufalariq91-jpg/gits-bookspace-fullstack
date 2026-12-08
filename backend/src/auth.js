import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { rateLimit } from 'express-rate-limit';
import { config } from './config.js';
import { HttpError, ok } from './http.js';
import { loginSchema, registerSchema } from './validation.js';
const cookieName = 'bookspace_session';
const cookieOptions = { httpOnly: true, secure: config.COOKIE_SECURE, sameSite: 'strict', path: '/' };
const jwtOptions = { algorithm: 'HS256', issuer: 'bookspace-api', audience: 'bookspace' };
const publicUser = { id: true, name: true, email: true, createdAt: true };
export function authentication(prisma) {
    return async (req, res, next) => {
        const header = req.get('authorization');
        const token = header ? (header.match(/^Bearer (\S+)$/i) || [])[1] : req.cookies[cookieName];
        if (!token)
            throw new HttpError(401, 'Authentication required');
        let claims;
        try {
            claims = jwt.verify(token, config.JWT_SECRET, { algorithms: ['HS256'], issuer: jwtOptions.issuer, audience: jwtOptions.audience });
        }
        catch {
            throw new HttpError(401, 'Invalid or expired session');
        }
        if (typeof claims !== 'object' || typeof claims.jti !== 'string' || !/^\d+$/.test(claims.sub || ''))
            throw new HttpError(401, 'Invalid session');
        const session = await prisma.session.findUnique({ where: { id: claims.jti }, include: { user: { select: publicUser } } });
        if (!session || session.userId !== Number(claims.sub) || session.expiresAt <= new Date())
            throw new HttpError(401, 'Session expired or revoked');
        req.user = session.user;
        req.sessionId = session.id;
        next();
    };
}
export function authRoutes(prisma) {
    const router = Router();
    const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false, handler: (req, res) => res.status(429).json({ success: false, message: 'Too many authentication attempts. Try again later.' }) });
    async function issue(req, res, user, status = 200) {
        const id = randomUUID();
        await prisma.session.deleteMany({ where: { expiresAt: { lte: new Date() } } });
        await prisma.session.create({ data: { id, userId: user.id, expiresAt: new Date(Date.now() + config.JWT_TTL_SECONDS * 1000) } });
        const token = jwt.sign({}, config.JWT_SECRET, { ...jwtOptions, subject: String(user.id), jwtid: id, expiresIn: config.JWT_TTL_SECONDS });
        if (req.get('x-auth-mode') === 'bearer')
            return ok(res, { user, token, expiresIn: config.JWT_TTL_SECONDS }, status);
        res.cookie(cookieName, token, { ...cookieOptions, maxAge: config.JWT_TTL_SECONDS * 1000 });
        return ok(res, { user }, status);
    }
    router.post('/register', limiter, async (req, res) => {
        const { name, email, password } = registerSchema.parse(req.body);
        const user = await prisma.user.create({ data: { name, email, passwordHash: await bcrypt.hash(password, 12) }, select: publicUser });
        return issue(req, res, user, 201);
    });
    router.post('/login', limiter, async (req, res) => {
        const { email, password } = loginSchema.parse(req.body);
        const record = await prisma.user.findUnique({ where: { email } });
        if (!record || !await bcrypt.compare(password, record.passwordHash))
            throw new HttpError(401, 'Incorrect email or password');
        const { passwordHash, ...user } = record;
        return issue(req, res, user);
    });
    router.get('/me', authentication(prisma), (req, res) => ok(res, req.user));
    router.post('/logout', authentication(prisma), async (req, res) => {
        await prisma.session.deleteMany({ where: { id: req.sessionId } });
        res.clearCookie(cookieName, cookieOptions);
        return ok(res, { message: 'Logged out' });
    });
    return router;
}
