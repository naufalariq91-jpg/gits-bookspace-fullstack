import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const db = new PrismaClient();
const seedBooks = [
    ['Atomic Habits', '9780735211292', 2018, 'James Clear', 'Avery', 'Small habits, remarkable results.'],
    ['Deep Work', '9781455586691', 2016, 'Cal Newport', 'Grand Central Publishing', 'Focus in a distracted world.'],
    ['The Psychology of Money', '9780857197689', 2020, 'Morgan Housel', 'Harriman House', 'Lessons on wealth and behavior.'],
    ['Digital Minimalism', '9780525536512', 2019, 'Cal Newport', 'Portfolio', 'A thoughtful approach to technology.'],
    ['The 7 Habits of Highly Effective People', '9781982137274', 2020, 'Stephen R. Covey', 'Simon & Schuster', 'Principles for personal effectiveness.'],
    ['Thinking, Fast and Slow', '9780374533557', 2013, 'Daniel Kahneman', 'Farrar, Straus and Giroux', 'Two systems of human thinking.'],
    ['The Lean Startup', '9780307887894', 2011, 'Eric Ries', 'Crown Business', 'An iterative approach to building products.'],
    ['Start with Why', '9781591846444', 2011, 'Simon Sinek', 'Portfolio', 'The importance of purpose.'],
    ['The Alchemist', '9780062315007', 2014, 'Paulo Coelho', 'HarperOne', 'A journey of self-discovery.'],
    ['Essentialism', '9780804137386', 2014, 'Greg McKeown', 'Crown Business', 'Pursuing what matters most.'],
    ['The Power of Habit', '9780812981605', 2014, 'Charles Duhigg', 'Random House', 'How habits work.'],
    ['Show Your Work!', '9780761178972', 2014, 'Austin Kleon', 'Workman Publishing', 'Share your creative process.']
];
async function main() {
    const email = (process.env.DEMO_EMAIL || '').trim().toLowerCase(), password = process.env.DEMO_PASSWORD;
    if (!email || !password || password.length < 8 || Buffer.byteLength(password) > 72)
        throw new Error('Set DEMO_EMAIL and DEMO_PASSWORD before seeding');
    await db.user.upsert({ where: { email }, update: {}, create: { name: 'Demo Librarian', email, passwordHash: await bcrypt.hash(password, 12) } });
    for (const [title, isbn, publishedYear, authorName, publisherName, description] of seedBooks) {
        if (await db.book.findUnique({ where: { isbn } }))
            continue;
        const author = await db.author.findFirst({ where: { name: authorName } }) || await db.author.create({ data: { name: authorName } });
        const publisher = await db.publisher.findFirst({ where: { name: publisherName } }) || await db.publisher.create({ data: { name: publisherName } });
        await db.book.create({ data: { title, isbn, publishedYear, description, authorId: author.id, publisherId: publisher.id } });
    }
    console.log('Demo data ready. Existing records were not overwritten.');
}
try {
    await main();
}
finally {
    await db.$disconnect();
}
