export const CODE_BY_STATUS: Record<number, string> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
};

// Auth stub only: trusts an `x-user-role` header. Not real authentication —
// see README. Real auth would verify an identity token, not a client-supplied header.
export const ALLOWED_ROLES = ['staff', 'admin'];
