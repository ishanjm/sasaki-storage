export enum UserPermission {
  CREATE = 'user:create',
  READ = 'user:read',
  UPDATE = 'user:update',
  DELETE = 'user:delete',
  RESET_PASSWORD = 'user:reset-password',
  // Lowercase aliases
  create = 'user:create',
  read = 'user:read',
  update = 'user:update',
  delete = 'user:delete',
  resetPassword = 'user:reset-password',
}

export enum RolePermissionEnum {
  CREATE = 'role:create',
  READ = 'role:read',
  UPDATE = 'role:update',
  DELETE = 'role:delete',
  // Lowercase aliases
  create = 'role:create',
  read = 'role:read',
  update = 'role:update',
  delete = 'role:delete',
}

export enum StoragePermission {
  CREATE = 'storage:create',
  READ = 'storage:read',
  UPDATE = 'storage:update',
  DELETE = 'storage:delete',
  // Lowercase aliases
  create = 'storage:create',
  read = 'storage:read',
  update = 'storage:update',
  delete = 'storage:delete',
}

export const Permissions = {
  user: UserPermission,
  role: RolePermissionEnum,
  storage: StoragePermission,
} as const;

export interface PermissionItem {
  id: number;
  name: string;
  displayName: string;
  module: string;
  action: string;
  description?: string | null;
  isCustom?: boolean;
}
