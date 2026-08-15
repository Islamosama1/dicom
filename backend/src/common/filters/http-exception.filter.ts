import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { CODE_BY_STATUS } from '../constants';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();
      const shaped =
        typeof body === 'string'
          ? { statusCode: status, code: codeFor(status), message: body }
          : {
              statusCode: status,
              code: (body as any).code ?? codeFor(status),
              message: (body as any).message ?? exception.message,
            };
      response.status(status).json(shaped);
      return;
    }

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: 'INTERNAL_ERROR',
      message: 'Unexpected error',
    });
  }
}

function codeFor(status: number): string {
  return CODE_BY_STATUS[status] ?? 'ERROR';
}
