export function validISBN(value) { const s = value.replace(/[\s-]/g, '').toUpperCase(); if (/^\d{9}[\dX]$/.test(s))
    return [...s].reduce((n, c, i) => n + (c === 'X' ? 10 : Number(c)) * (10 - i), 0) % 11 === 0; if (/^\d{13}$/.test(s))
    return [...s].reduce((n, c, i) => n + Number(c) * (i % 2 ? 3 : 1), 0) % 10 === 0; return false; }
export function validate(kind, f) { const errors = {}; const required = (k, max) => { if (!f[k]?.trim() || f[k].trim().length > max)
    errors[k] = `Required, maximum ${max} characters.`; }; if (kind === 'books') {
    required('title', 200);
    if (!validISBN(f.isbn || ''))
        errors.isbn = 'Enter a valid ISBN-10 or ISBN-13.';
    if (!Number.isInteger(Number(f.authorId)) || Number(f.authorId) <= 0)
        errors.authorId = 'Choose an author.';
    if (!Number.isInteger(Number(f.publisherId)) || Number(f.publisherId) <= 0)
        errors.publisherId = 'Choose a publisher.';
    if (f.publishedYear && (!Number.isInteger(Number(f.publishedYear)) || Number(f.publishedYear) < 1 || Number(f.publishedYear) > 2100))
        errors.publishedYear = 'Enter a year from 1 to 2100.';
    if ((f.description || '').length > 3000)
        errors.description = 'Maximum 3000 characters.';
}
else {
    required('name', 120);
    const k = kind === 'authors' ? 'biography' : 'address', max = kind === 'authors' ? 3000 : 300;
    if ((f[k] || '').length > max)
        errors[k] = `Maximum ${max} characters.`;
} return errors; }
export function payload(kind, f) { if (kind === 'books')
    return { title: f.title.trim(), isbn: f.isbn.replace(/[\s-]/g, '').toUpperCase(), publishedYear: f.publishedYear ? Number(f.publishedYear) : null, authorId: Number(f.authorId), publisherId: Number(f.publisherId), description: f.description?.trim() || null }; const k = kind === 'authors' ? 'biography' : 'address'; return { name: f.name.trim(), [k]: f[k]?.trim() || null }; }
