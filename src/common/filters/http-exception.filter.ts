import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const response = http.getResponse<Response>();
    const request = http.getRequest<Request>();

    const isHttpException = exception instanceof HttpException;
    const status = isHttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const payload = isHttpException ? exception.getResponse() : null;
    const message =
      isHttpException && typeof payload === 'object' && payload !== null
        ? ((payload as { message?: unknown }).message ?? exception.message)
        : exception instanceof Error
          ? exception.message
          : 'Internal server error';

    const error =
      isHttpException && typeof payload === 'object' && payload !== null
        ? ((payload as { error?: string }).error ?? HttpStatus[status] ?? 'Error')
        : 'Internal Server Error';

    response.status(status).json({
      success: false,
      statusCode: status,
      error,
      message,
      path: request.originalUrl,
      timestamp: new Date().toISOString(),
    });
  }
}
