import { ResourcePermission } from '../types/permission';

/**
 * Check if user has permission based on roles or custom check function
 * @param permission Permission specification (roles or check function)
 * @param roles Array of user roles
 * @returns Boolean indicating if permission is granted
 */
export function hasPermission(
  permission: ResourcePermission | undefined,
  roles: string[]
): boolean {
  // If no permission specified, allow access
  if (!permission) return true;
  
  // If permission is an array of roles, check if user has any of those roles
  if (Array.isArray(permission)) {
    // Empty array means no roles required (public)
    if (permission.length === 0) return true;
    // Check if user has any of the required roles
    return permission.some(role => roles.includes(role));
  }
  
  // If permission is a function, execute it with the roles
  return permission({ roles });
}
