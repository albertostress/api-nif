import { Injectable, Logger, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

@Injectable()
export class ApiKeyMiddleware implements NestMiddleware {
  private readonly logger = new Logger(ApiKeyMiddleware.name);

  constructor(private readonly configService: ConfigService) {}

  use(request: Request, _response: Response, next: NextFunction): void {
    if (request.method === 'OPTIONS') {
      next();
      return;
    }

    if (request.path === '/') {
      next();
      return;
    }

    const url = request.originalUrl || request.url || '';
    if (
      url === '/docs' ||
      url.startsWith('/docs/') ||
      url === '/docs-json' ||
      url === '/docs-yaml' ||
      url === '/ui'
    ) {
      next();
      return;
    }

    const expectedApiKey = this.configService.get<string>('API_KEY');
    const providedApiKey = request.header('x-api-key');

    if (!expectedApiKey || !providedApiKey) {
      this.logger.warn(`Rejected request without API key: ${request.method} ${request.originalUrl}`);
      throw new UnauthorizedException('Missing API key.');
    }

    const expectedBuffer = Buffer.from(expectedApiKey);
    const providedBuffer = Buffer.from(providedApiKey);
    const valid =
      expectedBuffer.length === providedBuffer.length && timingSafeEqual(expectedBuffer, providedBuffer);

    if (!valid) {
      this.logger.warn(`Rejected request with invalid API key: ${request.method} ${request.originalUrl}`);
      throw new UnauthorizedException('Invalid API key.');
    }

    next();
  }
}
