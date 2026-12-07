import { Role, Permission, RolePermission } from '../models';
import { UserPermission, RolePermissionEnum, StoragePermission } from '../types/permission';

export async function getPermissionsForRoleName(roleName: string): Promise<string[]> {
  if (!roleName) return [];
  if (roleName.toLowerCase().trim() === 'admin') {
    return ['*'];
  }

  const role = await Role.findOne({
    where: { name: roleName },
    include: [
      {
        model: Permission,
        as: 'permissions',
        attributes: ['name'],
        through: { attributes: [] },
      },
    ],
  });

  if (!role) return [];
  const perms = (role as any).permissions || [];
  return perms.map((p: any) => p.name);
}

export async function getAllPermissions() {
  return Permission.findAll({
    order: [
      ['module', 'ASC'],
      ['action', 'ASC'],
    ],
  });
}

const DEFAULT_PERMISSIONS = [
  { name: UserPermission.CREATE, displayName: 'Create Users', module: 'user', action: 'create' },
  { name: UserPermission.READ, displayName: 'View Users', module: 'user', action: 'read' },
  { name: UserPermission.UPDATE, displayName: 'Update Users', module: 'user', action: 'update' },
  { name: UserPermission.DELETE, displayName: 'Delete Users', module: 'user', action: 'delete' },
  { name: UserPermission.RESET_PASSWORD, displayName: 'Reset User Password', module: 'user', action: 'reset-password' },

  { name: RolePermissionEnum.CREATE, displayName: 'Create Roles', module: 'role', action: 'create' },
  { name: RolePermissionEnum.READ, displayName: 'View Roles', module: 'role', action: 'read' },
  { name: RolePermissionEnum.UPDATE, displayName: 'Update Roles', module: 'role', action: 'update' },
  { name: RolePermissionEnum.DELETE, displayName: 'Delete Roles', module: 'role', action: 'delete' },

  { name: StoragePermission.CREATE, displayName: 'Upload / Create Objects', module: 'storage', action: 'create' },
  { name: StoragePermission.READ, displayName: 'View & Download Storage', module: 'storage', action: 'read' },
  { name: StoragePermission.UPDATE, displayName: 'Update Storage Objects', module: 'storage', action: 'update' },
  { name: StoragePermission.DELETE, displayName: 'Delete Storage Objects', module: 'storage', action: 'delete' },
];

export async function seedDefaultRbac(): Promise<void> {
  for (const perm of DEFAULT_PERMISSIONS) {
    await Permission.findOrCreate({
      where: { name: perm.name },
      defaults: { ...perm, isCustom: false },
    });
  }

  await Role.findOrCreate({
    where: { name: 'admin' },
    defaults: {
      name: 'admin',
      displayName: 'Administrator',
      description: 'Full system access',
      isSystem: true,
    },
  });

  const [userRole] = await Role.findOrCreate({
    where: { name: 'user' },
    defaults: {
      name: 'user',
      displayName: 'Standard User',
      description: 'Default user role with read access to storage',
      isSystem: true,
    },
  });

  const existingRolePerms = await RolePermission.count({ where: { roleId: (userRole as any).id } });
  if (existingRolePerms === 0) {
    const readPerm = await Permission.findOne({ where: { name: StoragePermission.READ } });
    if (readPerm) {
      await RolePermission.findOrCreate({
        where: { roleId: (userRole as any).id, permissionId: (readPerm as any).id },
      });
    }
  }
}
