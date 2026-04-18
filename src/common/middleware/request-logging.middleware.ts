import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

@Injectable()
export class RequestLoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(request: Request, response: Response, next: NextFunction): void {
    const startedAt = Date.now();

    response.on('finish', () => {
      const duration = Date.now() - startedAt;
      const forwardedFor = request.headers['x-forwarded-for'];
      const clientIp = Array.isArray(forwardedFor)
        ? forwardedFor[0]
        : typeof forwardedFor === 'string' && forwardedFor.trim()
          ? forwardedFor.split(',')[0]?.trim()
          : request.ip;

      this.logger.log(
        `${request.method} ${request.originalUrl} ${response.statusCode} ${duration}ms ip=${clientIp ?? 'unknown'}`,
      );
    });

    next();
  }
}
