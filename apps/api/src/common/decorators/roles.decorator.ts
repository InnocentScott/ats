import { SetMetadata } from '@nestjs/common';
import { UserRole } from '@prisma/client';

export const ROLES_KEY = 'roles';

/**
 * Restricts a route to the given roles. Enforced by RolesGuard at the service
 * boundary's controller layer (RBAC checks, see CLAUDE.md).
 * Usage: `@Roles('OWNER', 'RECRUITER')`.
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
