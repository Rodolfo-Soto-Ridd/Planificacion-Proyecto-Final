import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { tasksService } from './tasks.service';
import { CreateTaskInput, UpdateTaskInput, UpdateTaskStatusInput, TaskQueryInput } from './tasks.validation';

export class TasksController {
  async create(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      const data: CreateTaskInput = req.body;
      const task = await tasksService.create(userId, data);

      res.status(201).json({
        message: 'Tarea creada exitosamente',
        data: task,
      });
    } catch (error) {
      next(error);
    }
  }

  async findAll(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      const query: TaskQueryInput = req.query;
      const result = await tasksService.findAll(userId, query);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async findById(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      const { id } = req.params;
      const task = await tasksService.findById(userId, id);

      res.status(200).json({
        data: task,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      const { id } = req.params;
      const data: UpdateTaskInput = req.body;
      const task = await tasksService.update(userId, id, data);

      res.status(200).json({
        message: 'Tarea actualizada exitosamente',
        data: task,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      const { id } = req.params;
      const data: UpdateTaskStatusInput = req.body;
      const task = await tasksService.updateStatus(userId, id, data);

      res.status(200).json({
        message: 'Estado de tarea actualizado',
        data: task,
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      const { id } = req.params;
      const result = await tasksService.delete(userId, id);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getStats(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      const stats = await tasksService.getStats(userId);

      res.status(200).json({
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const tasksController = new TasksController();