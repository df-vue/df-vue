/**
 * Types for permission management
 */

import { PermissionSpec } from './schema';

/**
 * Context containing user roles for permission checks
 * (Reserved for future use with more complex permission systems)
 */
export interface PermissionContext {
  roles: string[];
}

/**
 * Resource permission definition
 * Can be either:
 * - Array of roles that have access (string[])
 * - Custom function for checking permissions based on roles array
 */
export type ResourcePermission = PermissionSpec;
