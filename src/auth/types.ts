/**
 * Identity and access data GuardKit can attach to an authenticated request.
 */
export interface AuthContext<
  Role extends string = string,
  Permission extends string = string,
> {
  /** Stable identifier for the authenticated user or service. */
  id: string;

  /** Roles assigned to this identity. */
  roles: readonly Role[];

  /** Optional fine-grained permissions. */
  permissions?: readonly Permission[];
}

/**
 * Keeps role names as string literal types for TypeScript autocomplete.
 */
export function defineRoles<const Roles extends readonly string[]>(
  roles: Roles,
): Roles {
  return roles;
}

/**
 * Keeps permission names as string literal types for TypeScript autocomplete.
 */
export function definePermissions<const Permissions extends readonly string[]>(
  permissions: Permissions,
): Permissions {
  return permissions;
}
