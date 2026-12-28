import { ZodError } from 'zod';
import { HttpError } from '../services/task.service.js';

export function errorMiddleware(err, _req, res, _next) {
    if (err instanceof ZodError) {
        return res.status(400).json({
            error: 'Falha de validação',
            details: err.issues.map((issue) => ({
                path: issue.path.join('.'),
                message: issue.message,
            })),
        });
    }

    if (err instanceof HttpError) {
        return res.status(err.statusCode).json({
            error: err.message,
            ...(err.details ? { details: err.details } : {}),
        });
    }

    console.error('Erro não tratado:', err);
    return res.status(500).json({
        error: 'Erro interno do servidor',
    });
}
