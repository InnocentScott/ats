import { UserRole } from '@prisma/client';

/**
 * The authenticated principal attached to `request.user` by JwtStrategy.
 * `tenantId` is the spine of multi-tenancy — every tenant-scoped query derives
 * its isolation from this value, never from client input.
 */
export interface AuthUser {
  userId: string;
  tenantId: string;
  email: string;
  role: UserRole;
}

export interface JwtAccessPayload {
  sub: string; // userId
  tid: string; // tenantId
  email: string;
  role: UserRole;
}

export interface JwtRefreshPayload {
  sub: string;
  tid: string;
}
