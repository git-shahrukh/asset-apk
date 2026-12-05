import type { Permission, PermissionAction } from '../types';

const WILDCARD_RESOURCES = new Set(['*', 'all']);
const WILDCARD_ACTIONS = new Set(['*', 'all']);

export function hasPermission(
  permissions: readonly Permission[] | undefined,
  resource: string,
  action: PermissionAction,
): boolean {
  if (!permissions?.length || !resource) return false;

  const requestedResource = resource.trim().toLowerCase();
  return permissions.some((permission) => {
    if (!permission || typeof permission.resource !== 'string' || !Array.isArray(permission.action)) return false;
    const permissionResource = permission.resource.trim().toLowerCase();
    const resourceMatches = permissionResource === requestedResource || WILDCARD_RESOURCES.has(permissionResource);
    if (!resourceMatches) return false;

    return permission.action.some((permissionAction) => {
      const normalizedAction = permissionAction.trim().toLowerCase();
      return normalizedAction === action || WILDCARD_ACTIONS.has(normalizedAction);
    });
  });
}

export function permissionError(resource: string, action: PermissionAction) {
  return new Error(`You do not have permission to ${action} ${resource}.`);
}
