import prisma from '../../config/database';
import { AppError } from '../../middleware/errorHandler';
import { CreateTaskInput, UpdateTaskInput, UpdateTaskStatusInput, TaskQueryInput } from './tasks.validation';
import { Prisma } from '@prisma/client';

export class TasksService {
  async create(userId: string, data: CreateTaskInput) {
    const task = await prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        userId,
        projectId: data.projectId,
      },
      include: {
        project: {
          select: {
            id: true,
            name: true,
            color: true,
          },
        },
        tags: true,
      },
    });

    return task;
  }

  async findAll(userId: string, query: TaskQueryInput) {
    const where: Prisma.TaskWhereInput = {
      userId,
    };

    // Filtros
    if (query.status) {
      where.status = query.status;
    }

    if (query.priority) {
      where.priority = query.priority;
    }

    if (query.projectId) {
      where.projectId = query.projectId;
    }

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    // Paginación
    const page = parseInt(query.page || '1');
    const limit = parseInt(query.limit || '50');
    const skip = (page - 1) * limit;

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        include: {
          project: {
            select: {
              id: true,
              name: true,
              color: true,
            },
          },
          tags: true,
        },
        orderBy: [
          { status: 'asc' },
          { priority: 'desc' },
          { dueDate: 'asc' },
          { createdAt: 'desc' },
        ],
        skip,
        take: limit,
      }),
      prisma.task.count({ where }),
    ]);

    return {
      data: tasks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(userId: string, taskId: string) {
    const task = await prisma.task.findFirst({
      where: {
        id: taskId,
        userId,
      },
      include: {
        project: {
          select: {
            id: true,
            name: true,
            color: true,
          },
        },
        tags: true,
      },
    });

    if (!task) {
      throw new AppError(404, 'Tarea no encontrada');
    }

    return task;
  }

  async update(userId: string, taskId: string, data: UpdateTaskInput) {
    // Verificar que la tarea existe y pertenece al usuario
    await this.findById(userId, taskId);

    const task = await prisma.task.update({
      where: { id: taskId },
      data: {
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
        projectId: data.projectId,
        completedAt: data.status === 'DONE' ? new Date() : null,
      },
      include: {
        project: {
          select: {
            id: true,
            name: true,
            color: true,
          },
        },
        tags: true,
      },
    });

    return task;
  }

  async updateStatus(userId: string, taskId: string, data: UpdateTaskStatusInput) {
    // Verificar que la tarea existe y pertenece al usuario
    await this.findById(userId, taskId);

    const task = await prisma.task.update({
      where: { id: taskId },
      data: {
        status: data.status,
        completedAt: data.status === 'DONE' ? new Date() : null,
      },
      include: {
        project: {
          select: {
            id: true,
            name: true,
            color: true,
          },
        },
        tags: true,
      },
    });

    return task;
  }

  async delete(userId: string, taskId: string) {
    // Verificar que la tarea existe y pertenece al usuario
    await this.findById(userId, taskId);

    await prisma.task.delete({
      where: { id: taskId },
    });

    return { message: 'Tarea eliminada exitosamente' };
  }

  async getStats(userId: string) {
    const [total, todo, inProgress, done, overdue] = await Promise.all([
      prisma.task.count({ where: { userId } }),
      prisma.task.count({ where: { userId, status: 'TODO' } }),
      prisma.task.count({ where: { userId, status: 'IN_PROGRESS' } }),
      prisma.task.count({ where: { userId, status: 'DONE' } }),
      prisma.task.count({
        where: {
          userId,
          status: { not: 'DONE' },
          dueDate: { lt: new Date() },
        },
      }),
    ]);

    return {
      total,
      todo,
      inProgress,
      done,
      overdue,
    };
  }
}

export const tasksService = new TasksService();