/**
 * Types for permission management
 */

/**
 * Context containing user roles for permission checks
 */
export interface PermissionContext {
  roles: string[];
}

/**
 * Function type for permission checks
 * Returns true if permission is granted, false otherwise
 */
export type PermissionCheck = (ctx: PermissionContext) => boolean;

/**
 * Resource permission definition
 * Can be either:
 * - Array of roles that have access (string[])
 * - Custom function for complex permission logic (PermissionCheck)
 */
export type ResourcePermission = string[] | PermissionCheck;

/**
 * Check if user has permission based on roles or custom check function
 * @param permission Permission specification (roles or check function)
 * @param context User context with roles
 * @returns Boolean indicating if permission is granted
 */
export function hasPermission(
  permission: ResourcePermission | undefined,
  context: PermissionContext
): boolean {
  // If no permission specified, allow access
  if (!permission) return true;
  
  // If permission is an array of roles, check if user has any of those roles
  if (Array.isArray(permission)) {
    // Empty array means no roles required (public)
    if (permission.length === 0) return true;
    // Check if user has any of the required roles
    return permission.some(role => context.roles.includes(role));
  }
  
  // If permission is a function, execute it with the context
  return permission(context);
}
