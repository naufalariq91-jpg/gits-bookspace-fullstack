import { Router } from 'express';
import { authorSchema, publisherSchema, bookSchema, idSchema, listSchema } from './validation.js';
import { HttpError, ok } from './http.js';
const defs = { authors: { model: 'author', schema: authorSchema }, publishers: { model: 'publisher', schema: publisherSchema }, books: { model: 'book', schema: bookSchema } };
export function buildWhere(kind, q) {
    const contains = { contains: q.search, mode: 'insensitive' };
    return { ...(q.search ? { OR: kind === 'books' ? [{ title: contains }, { isbn: contains }, { author: { name: contains } }, { publisher: { name: contains } }] : [{ name: contains }] } : {}), ...(q.authorId ? { authorId: q.authorId } : {}), ...(q.publisherId ? { publisherId: q.publisherId } : {}) };
}
export function catalogRoutes(prisma, kind) {
    const router = Router(), { model, schema } = defs[kind], db = prisma[model];
    const include = kind === 'books' ? { author: { select: { id: true, name: true } }, publisher: { select: { id: true, name: true } } } : { _count: { select: { books: true } } };
    router.get('/', async (req, res) => {
        const q = listSchema(kind).parse(req.query), where = buildWhere(kind, q);
        const orderBy = [{ [q.sortBy]: q.sortOrder }, ...(q.sortBy === 'id' ? [] : [{ id: 'asc' }])];
        const [total, rows] = await prisma.$transaction([db.count({ where }), db.findMany({ where, orderBy, skip: (q.page - 1) * q.limit, take: q.limit, include })]);
        return ok(res, rows, 200, { page: q.page, limit: q.limit, total, totalPages: Math.ceil(total / q.limit) });
    });
    router.get('/:id', async (req, res) => {
        const data = await db.findUnique({ where: { id: idSchema.parse(req.params.id) }, include });
        if (!data)
            throw new HttpError(404, 'Record not found');
        return ok(res, data);
    });
    router.post('/', async (req, res) => ok(res, await db.create({ data: schema.parse(req.body), include }), 201));
    router.put('/:id', async (req, res) => ok(res, await db.update({ where: { id: idSchema.parse(req.params.id) }, data: schema.parse(req.body), include })));
    router.delete('/:id', async (req, res) => {
        await db.delete({ where: { id: idSchema.parse(req.params.id) } });
        return ok(res, { message: 'Record deleted' });
    });
    return router;
}
