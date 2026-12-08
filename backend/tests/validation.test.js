import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bookSchema, authorSchema, registerSchema, listSchema } from '../src/validation.js';
import { buildWhere } from '../src/catalog.js';
test('normalizes ISBN and rejects missing relations', () => { const b = { title: ' A ', isbn: '978-0735211292', authorId: 1, publisherId: 2 }; assert.equal(bookSchema.parse(b).isbn, '9780735211292'); assert.equal(bookSchema.safeParse({ ...b, publisherId: undefined }).success, false); assert.equal(bookSchema.safeParse({ ...b, isbn: '9780735211293' }).success, false); });
test('auth normalizes email and rejects short passwords', () => { assert.equal(registerSchema.parse({ name: ' A ', email: 'A@EXAMPLE.COM', password: '12345678' }).email, 'a@example.com'); assert.equal(registerSchema.safeParse({ name: 'A', email: 'a@example.com', password: '123' }).success, false); });
test('limits, sorts and filters are whitelisted', () => { assert.equal(listSchema('books').safeParse({ limit: 101 }).success, false); assert.equal(listSchema('books').safeParse({ sortBy: 'passwordHash' }).success, false); assert.equal(listSchema('authors').safeParse({ authorId: '1' }).success, false); const q = listSchema('books').parse({ authorId: '2', search: 'hello' }); assert.equal(buildWhere('books', q).authorId, 2); assert.equal(buildWhere('books', q).OR.length, 4); });
test('empty author and unknown fields are rejected', () => { assert.equal(authorSchema.safeParse({ name: ' ' }).success, false); assert.equal(authorSchema.safeParse({ name: 'A', admin: true }).success, false); });
