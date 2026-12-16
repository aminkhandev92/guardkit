/**
 * Checks whether a user has at least one of the required roles.
 */
export function hasRole<Role extends string>(
  userRoles: readonly Role[],
  requiredRoles: readonly Role[],
): boolean {
  return requiredRoles.some((role) => userRoles.includes(role));
}

/**
 * Checks whether a user has every required permission.
 */
export function hasPermissions<Permission extends string>(
  userPermissions: readonly Permission[],
  requiredPermissions: readonly Permission[],
): boolean {
  return requiredPermissions.every((permission) =>
    userPermissions.includes(permission),
  );
}
