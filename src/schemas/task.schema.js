import { z } from 'zod';

export const taskIdSchema = z.object({
    id: z.string().uuid('O ID da tarefa deve ser um UUID válido'),
});

export const createTaskSchema = z.object({
    name: z
        .string({ required_error: 'O nome da tarefa é obrigatório' })
        .trim()
        .min(1, 'O nome da tarefa não pode estar vazio')
        .max(160, 'O nome da tarefa deve ter no máximo 160 caracteres'),
    description: z
        .string()
        .trim()
        .max(4000, 'A descrição deve ter no máximo 4000 caracteres')
        .nullable()
        .optional(),
});

export const updateTaskSchema = z
    .object({
        name: z
            .string()
            .trim()
            .min(1, 'O nome da tarefa não pode estar vazio')
            .max(160, 'O nome da tarefa deve ter no máximo 160 caracteres')
            .optional(),
        description: z
            .string()
            .trim()
            .max(4000, 'A descrição deve ter no máximo 4000 caracteres')
            .nullable()
            .optional(),
        completed: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: 'Informe ao menos um campo para atualizar',
    });

export const listTasksQuerySchema = z.object({
    completed: z
        .enum(['true', 'false'])
        .transform((v) => v === 'true')
        .optional(),
    search: z.string().trim().max(160).optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    offset: z.coerce.number().int().min(0).default(0),
});
