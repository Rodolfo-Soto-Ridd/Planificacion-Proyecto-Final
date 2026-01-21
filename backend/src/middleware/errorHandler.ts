import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public isOperational = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void => {
  console.error('Error:', err);

  // Errores de validación de Zod
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Error de validación',
      message: 'Datos de entrada inválidos',
      details: err.errors.map(e => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  // Errores operacionales conocidos
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
      message: err.message,
    });
    return;
  }

  // Errores de Prisma
  if (err.name === 'PrismaClientKnownRequestError') {
    const prismaError = err as any;
    
    if (prismaError.code === 'P2002') {
      res.status(409).json({
        error: 'Conflicto',
        message: 'Ya existe un registro con estos datos',
      });
      return;
    }
    
    if (prismaError.code === 'P2025') {
      res.status(404).json({
        error: 'No encontrado',
        message: 'El recurso solicitado no existe',
      });
      return;
    }
  }

  // Error genérico del servidor
  res.status(500).json({
    error: 'Error del servidor',
    message: process.env.NODE_ENV === 'production' 
      ? 'Ha ocurrido un error interno' 
      : err.message,
  });
};

export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    error: 'No encontrado',
    message: `Ruta ${req.method} ${req.path} no encontrada`,
  });
};