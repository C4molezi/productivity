import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { pool } from './db/pool.js';
import { errorMiddleware } from './middlewares/error.middleware.js';
import { notFoundMiddleware } from './middlewares/notFound.middleware.js';
import { docsRouter } from './routes/docs.routes.js';
import { taskRouter } from './routes/task.routes.js';

const app = express();

app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '64kb' }));

app.get('/health', async (_req, res, next) => {
    try {
        await pool.query('SELECT 1');
        res.status(200).json({ status: 'ok', database: 'connected' });
    } catch (err) {
        next(err);
    }
});

app.use('/', docsRouter);
app.use('/api/tasks', taskRouter);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

const server = app.listen(env.port, () => {
    console.log(`API rodando em http://localhost:${env.port} (docs em /docs)`);
}); async function shutdown(signal) {
    console.log(`Recebido ${signal}, encerrando servidor...`);
    server.close(async () => {
        await pool.end();
        process.exit(0);
    });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
