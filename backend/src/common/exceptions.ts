import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

export function notFound(message: string): NotFoundException {
  return new NotFoundException({ code: 'NOT_FOUND', message });
}

export function badRequest(code: string, message: string): BadRequestException {
  return new BadRequestException({ code, message });
}

export function conflict(code: string, message: string): ConflictException {
  return new ConflictException({ code, message });
}

export function forbidden(message: string): ForbiddenException {
  return new ForbiddenException({ code: 'FORBIDDEN', message });
}
