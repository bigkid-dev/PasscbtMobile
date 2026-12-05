import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

async function main() {
    console.log('Testing Prisma Connection...');

    if (!process.env.DATABASE_URL) {
        console.error('Error: DATABASE_URL is not defined in environment variables.');
        return;
    }

    // Mask sensitive info for logging
    const url = process.env.DATABASE_URL;
    const maskedUrl = url.replace(/:([^:]+)@/, ':****@');
    console.log(`Using DATABASE_URL: ${maskedUrl}`);

    const prisma = new PrismaClient();

    try {
        console.log('Attempting to connect...');
        await prisma.$connect();
        console.log('✅ Connection successful!');

        // Try a simple query
        try {
            const count = await prisma.user.count();
            console.log(`✅ Database query successful. User count: ${count}`);
        } catch (queryError) {
            console.error('❌ Connected but failed to query:', queryError);
        }

    } catch (error) {
        console.error('❌ Connection failed:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
