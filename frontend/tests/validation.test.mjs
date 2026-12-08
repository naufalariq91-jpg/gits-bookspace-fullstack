import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate, payload, validISBN } from '../lib/validation.mjs';
test('ISBN checks both standard lengths', () => { assert.equal(validISBN('978-0-7352-1129-2'), true); assert.equal(validISBN('0306406152'), true); assert.equal(validISBN('9780735211293'), false); });
test('book requires linked author and publisher', () => { const e = validate('books', { title: 'Test', isbn: '9780735211292', authorId: '', publisherId: '', publishedYear: '2020' }); assert.deepEqual(Object.keys(e), ['authorId', 'publisherId']); });
test('book payload converts form values to API types', () => { assert.deepEqual(payload('books', { title: ' A ', isbn: '978-0735211292', authorId: '2', publisherId: '3', publishedYear: '', description: '' }), { title: 'A', isbn: '9780735211292', authorId: 2, publisherId: 3, publishedYear: null, description: null }); });
test('author and publisher field lengths are validated', () => { assert.ok(validate('authors', { name: ' ', biography: 'a'.repeat(3001) }).biography); assert.ok(validate('publishers', { name: 'P', address: 'a'.repeat(301) }).address); });
