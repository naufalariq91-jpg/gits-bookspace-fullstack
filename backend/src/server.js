import { createApp, prisma } from './app.js';
import { config } from './config.js';
await prisma.$connect();
const server = createApp().listen(config.PORT, '0.0.0.0', () => console.log(`BookSpace API on port ${config.PORT}`));
for (const signal of ['SIGINT', 'SIGTERM'])
    process.on(signal, () => server.close(async () => { await prisma.$disconnect(); process.exit(0); }));
