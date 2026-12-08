// Runs against a running LOCAL instance. Creates and removes test catalog records.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
const base = process.env.TEST_API_URL || 'http://localhost:4000/api';
const db = new PrismaClient();
const marker = randomUUID();
const email = `test-${marker}@example.com`;
let token, author, publisher, book;
async function req(method, path, body, status = 200, authorized = true) { const response = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', 'X-Auth-Mode': 'bearer', ...(authorized && token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) }); const result = await response.json(); assert.equal(response.status, status, JSON.stringify(result)); assert.equal(result.success, status < 400); return result; }
try {
    await req('GET', '/books', null, 401, false);
    const registered = await req('POST', '/auth/register', { name: 'Integration test', email, password: 'TestPassword2026!' }, 201, false);
    token = registered.data.token;
    await req('GET', '/auth/me');
    author = (await req('POST', '/authors', { name: `Test author ${marker}` }, 201)).data;
    publisher = (await req('POST', '/publishers', { name: `Test publisher ${marker}` }, 201)).data;
    await req('GET', `/authors/${author.id}`);
    await req('PUT', `/authors/${author.id}`, { name: `Updated author ${marker}` });
    await req('PUT', `/publishers/${publisher.id}`, { name: `Updated publisher ${marker}` });
    await req('GET', `/publishers/${publisher.id}`);
    const digits = '979' + String(Date.now()).slice(-9);
    const isbn = digits + ((10 - [...digits].reduce((n, c, i) => n + Number(c) * (i % 2 ? 3 : 1), 0) % 10) % 10);
    const input = { title: `Test book ${marker}`, isbn, authorId: author.id, publisherId: publisher.id, publishedYear: 2026 };
    await req('POST', '/books', { ...input, publisherId: null }, 400);
    book = (await req('POST', '/books', input, 201)).data;
    await req('POST', '/books', input, 409);
    await req('GET', `/books/${book.id}`);
    await req('PUT', `/books/${book.id}`, { ...input, title: `Updated ${marker}` });
    const found = await req('GET', `/books?authorId=${author.id}&publisherId=${publisher.id}&search=${marker}&page=1&limit=5&sortBy=title&sortOrder=asc`);
    assert.equal(found.meta.total, 1);
    assert.equal(found.data[0].id, book.id);
    await req('DELETE', `/authors/${author.id}`, null, 409);
    await req('DELETE', `/publishers/${publisher.id}`, null, 409);
    await req('DELETE', `/books/${book.id}`);
    await req('GET', `/books/${book.id}`, null, 404);
    await req('DELETE', `/authors/${author.id}`);
    await req('DELETE', `/publishers/${publisher.id}`);
    await req('POST', '/auth/logout');
    await req('GET', '/books', null, 401);
    const login = await req('POST', '/auth/login', { email, password: 'TestPassword2026!' }, 200, false);
    token = login.data.token;
    await req('POST', '/auth/logout');
    console.log('Integration checks passed.');
}
finally {
    if (book)
        await db.book.deleteMany({ where: { id: book.id } });
    if (author)
        await db.author.deleteMany({ where: { id: author.id } });
    if (publisher)
        await db.publisher.deleteMany({ where: { id: publisher.id } });
    await db.user.deleteMany({ where: { email } });
    await db.$disconnect();
}
