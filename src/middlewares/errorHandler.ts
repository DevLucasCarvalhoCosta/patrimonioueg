import type { NextFunction, Request, Response } from 'express';

// 404 handler for unmatched routes
export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({ erro: 'Rota não encontrada' });
}

// Global error handler
export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  const status = typeof err?.status === 'number' ? err.status : 500;
  const message = err?.message || 'Erro interno do servidor';
  // Keep production responses minimal to avoid leaking internals
  const body: Record<string, unknown> = { erro: message };
  if (process.env.NODE_ENV === 'development' && err?.stack) {
    body.stack = err.stack;
  }
  res.status(status).json(body);
}
