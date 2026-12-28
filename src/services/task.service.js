import { pool } from '../db/pool.js';

export class HttpError extends Error {
    constructor(statusCode, message, details = null) {
        super(message);
        this.statusCode = statusCode;
        this.details = details;
    }
}

export async function createTask({ name, description = null }) {
    const query = `
    INSERT INTO tasks (name, description)
    VALUES ($1, $2)
    RETURNING id, name, description, completed, created_at, updated_at
  `;
    const { rows } = await pool.query(query, [name, description ?? null]);
    return rows[0];
}

export async function listTasks({ completed, search, limit, offset }) {
    const conditions = [];
    const params = [];

    if (typeof completed === 'boolean') {
        params.push(completed);
        conditions.push(`completed = $${params.length}`);
    }

    if (search) {
        params.push(`%${search}%`);
        conditions.push(
            `(name ILIKE $${params.length} OR COALESCE(description, '') ILIKE $${params.length})`
        );
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countQuery = `SELECT COUNT(*)::int AS total FROM tasks ${whereClause}`;
    const countResult = await pool.query(countQuery, params);

    params.push(limit, offset);
    const dataQuery = `
    SELECT id, name, description, completed, created_at, updated_at
    FROM tasks
    ${whereClause}
    ORDER BY created_at DESC
    LIMIT $${params.length - 1}
    OFFSET $${params.length}
  `;
    const dataResult = await pool.query(dataQuery, params);

    return {
        items: dataResult.rows,
        pagination: {
            total: countResult.rows[0].total,
            limit,
            offset,
        },
    };
}

export async function getTaskById(id) {
    const query = `
    SELECT id, name, description, completed, created_at, updated_at
    FROM tasks
    WHERE id = $1
  `;
    const { rows } = await pool.query(query, [id]);

    if (!rows[0]) {
        throw new HttpError(404, 'Tarefa não encontrada');
    }
    return rows[0];
}

export async function updateTask(id, changes) {
    const fields = [];
    const params = [];

    if (changes.name !== undefined) {
        params.push(changes.name);
        fields.push(`name = $${params.length}`);
    }

    if (changes.description !== undefined) {
        params.push(changes.description);
        fields.push(`description = $${params.length}`);
    }

    if (changes.completed !== undefined) {
        params.push(changes.completed);
        fields.push(`completed = $${params.length}`);
    }

    params.push(id);

    const query = `
    UPDATE tasks
    SET ${fields.join(', ')}
    WHERE id = $${params.length}
    RETURNING id, name, description, completed, created_at, updated_at
  `;

    const { rows } = await pool.query(query, params);
    if (!rows[0]) {
        throw new HttpError(404, 'Tarefa não encontrada');
    }
    return rows[0];
}

export async function deleteTask(id) {
    const query = `DELETE FROM tasks WHERE id = $1 RETURNING id`;
    const { rows } = await pool.query(query, [id]);

    if (!rows[0]) {
        throw new HttpError(404, 'Tarefa não encontrada');
    }
}
