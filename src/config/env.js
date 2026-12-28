import 'dotenv/config';

const port = Number(process.env.PORT ?? 3000);

if (!Number.isInteger(port) || port <= 0) {
    throw new Error('PORT inválida no arquivo .env');
}

if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL é obrigatória no arquivo .env');
}

export const env = {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    port,
    databaseUrl: process.env.DATABASE_URL,
};
