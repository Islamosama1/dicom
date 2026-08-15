import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ALLOWED_ROLES } from '../constants';
import { forbidden } from '../exceptions';

@Injectable()
export class RoleGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const role = request.headers['x-user-role'];

    if (!role || !ALLOWED_ROLES.includes(role)) {
      throw forbidden(
        `Missing or invalid x-user-role header. Expected one of: ${ALLOWED_ROLES.join(', ')}`,
      );
    }
    return true;
  }
}
