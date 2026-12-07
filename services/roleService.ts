import { Role, Permission, RolePermission, User } from '../models';
import { CreateRoleInput, UpdateRoleInput } from '../types/role';

export async function getAllRoles() {
  const roles = await Role.findAll({
    include: [
      {
        model: Permission,
        as: 'permissions',
        attributes: ['id', 'name', 'displayName', 'module', 'action'],
        through: { attributes: [] },
      },
    ],
    order: [['id', 'ASC']],
  });

  const users = await User.findAll({
    attributes: ['id', 'firstname', 'lastname', 'email', 'role', 'status'],
  });

  return roles.map((role: any) => {
    const plain = role.toJSON();
    const mappedUsers = users
      .filter((u: any) => u.role === plain.name)
      .map((u: any) => u.toJSON());
    return {
      ...plain,
      userCount: mappedUsers.length,
      users: mappedUsers,
    };
  });
}

export async function getRoleById(id: number) {
  return Role.findByPk(id, {
    include: [
      {
        model: Permission,
        as: 'permissions',
        attributes: ['id', 'name', 'displayName', 'module', 'action'],
        through: { attributes: [] },
      },
    ],
  });
}

export async function createRole(data: CreateRoleInput) {
  const existing = await Role.findOne({ where: { name: data.name } });
  if (existing) {
    throw new Error(`Role with name "${data.name}" already exists`);
  }
  return Role.create({
    name: data.name.toLowerCase().trim(),
    displayName: data.displayName,
    description: data.description || null,
    isSystem: false,
  });
}

export async function updateRole(id: number, data: UpdateRoleInput) {
  const role = await Role.findByPk(id);
  if (!role) {
    throw new Error('Role not found');
  }
  await role.update({
    displayName: data.displayName ?? (role as any).displayName,
    description: data.description !== undefined ? data.description : (role as any).description,
  });
  return getRoleById(id);
}

export async function deleteRole(id: number) {
  const role = await Role.findByPk(id);
  if (!role) {
    throw new Error('Role not found');
  }

  const roleName = (role as any).name;
  if ((role as any).isSystem || roleName === 'admin' || roleName === 'user') {
    throw new Error('System roles cannot be deleted');
  }

  const assignedUsersCount = await User.count({ where: { role: roleName } });
  if (assignedUsersCount > 0) {
    throw new Error(`Cannot delete role "${roleName}" because ${assignedUsersCount} user(s) are currently assigned to it. Please reassign them first.`);
  }

  await RolePermission.destroy({ where: { roleId: id } });
  await role.destroy();
  return { deleted: true };
}

export async function assignPermissionsToRole(roleId: number, permissionIds: number[]) {
  const role = await Role.findByPk(roleId);
  if (!role) {
    throw new Error('Role not found');
  }

  await RolePermission.destroy({ where: { roleId } });

  if (permissionIds && permissionIds.length > 0) {
    const records = permissionIds.map((permissionId) => ({ roleId, permissionId }));
    await RolePermission.bulkCreate(records, { ignoreDuplicates: true });
  }

  return getRoleById(roleId);
}
