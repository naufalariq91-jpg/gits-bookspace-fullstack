import { z } from 'zod';
const text = max => z.string().trim().min(1).max(max);
const optionalText = max => z.string().trim().max(max).nullable().optional().transform(v => v || null);
export const idSchema = z.coerce.number().int().positive().max(2147483647);
const bodyId = z.number().int().positive().max(2147483647);
export const registerSchema = z.object({ name: text(120), email: z.string().trim().email().max(254).transform(v => v.toLowerCase()), password: z.string().min(8).max(72).refine(v => Buffer.byteLength(v, 'utf8') <= 72, 'Password must be at most 72 bytes') }).strict();
export const loginSchema = registerSchema.omit({ name: true });
export const authorSchema = z.object({ name: text(120), biography: optionalText(3000) }).strict();
export const publisherSchema = z.object({ name: text(120), address: optionalText(300) }).strict();
export function validISBN(s) {
    if (/^\d{9}[\dX]$/.test(s))
        return [...s].reduce((sum, c, i) => sum + (c === 'X' ? 10 : Number(c)) * (10 - i), 0) % 11 === 0;
    if (/^\d{13}$/.test(s))
        return [...s].reduce((sum, c, i) => sum + Number(c) * (i % 2 ? 3 : 1), 0) % 10 === 0;
    return false;
}
export const bookSchema = z.object({ title: text(200), isbn: z.string().trim().transform(s => s.replace(/[\s-]/g, '').toUpperCase()).refine(validISBN, 'Enter a valid ISBN-10 or ISBN-13'), publishedYear: z.number().int().min(1).max(2100).nullable().optional().transform(v => v ?? null), description: optionalText(3000), authorId: bodyId, publisherId: bodyId }).strict();
export function listSchema(kind) {
    const fields = kind === 'books' ? ['title', 'isbn', 'publishedYear', 'createdAt', 'updatedAt', 'id'] : ['name', 'createdAt', 'updatedAt', 'id'];
    return z.object({ page: z.coerce.number().int().min(1).max(100000).default(1), limit: z.coerce.number().int().min(1).max(100).default(10), search: z.string().trim().max(200).optional().default(''), sortBy: z.enum(fields).default('createdAt'), sortOrder: z.enum(['asc', 'desc']).default('desc'), ...(kind === 'books' ? { authorId: idSchema.optional(), publisherId: idSchema.optional() } : {}) }).strict();
}
