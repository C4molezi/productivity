import {
    createTaskSchema,
    listTasksQuerySchema,
    taskIdSchema,
    updateTaskSchema,
} from '../schemas/task.schema.js';
import * as taskService from '../services/task.service.js';

export async function create(req, res, next) {
    try {
        const payload = createTaskSchema.parse(req.body);
        const task = await taskService.createTask(payload);
        res.status(201).json({ data: task });
    } catch (err) {
        next(err);
    }
}

export async function list(req, res, next) {
    try {
        const query = listTasksQuerySchema.parse(req.query);
        const result = await taskService.listTasks(query);
        res.status(200).json(result);
    } catch (err) {
        next(err);
    }
}

export async function getById(req, res, next) {
    try {
        const { id } = taskIdSchema.parse(req.params);
        const task = await taskService.getTaskById(id);
        res.status(200).json({ data: task });
    } catch (err) {
        next(err);
    }
}

export async function update(req, res, next) {
    try {
        const { id } = taskIdSchema.parse(req.params);
        const payload = updateTaskSchema.parse(req.body);
        const task = await taskService.updateTask(id, payload);
        res.status(200).json({ data: task });
    } catch (err) {
        next(err);
    }
}

export async function remove(req, res, next) {
    try {
        const { id } = taskIdSchema.parse(req.params);
        await taskService.deleteTask(id);
        res.status(204).send();
    } catch (err) {
        next(err);
    }
}
