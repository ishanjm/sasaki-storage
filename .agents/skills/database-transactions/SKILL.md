---
name: database-transactions
description: Guidelines, boilerplates, and best practices for wrapping multiple database calls in Sequelize transaction scopes to guarantee rollback on failure.
---

# Database Transactions Skill

Use this skill whenever implementing backend services or API routes that perform multiple database queries, updates, or relational cascade operations.

---

## 1. Managed Transactions Pattern

Sequelize managed transactions handle both `COMMIT` and `ROLLBACK` automatically:

```typescript
import sequelize from '@/config/database';
import { Role } from '@/models/Role';
import { RolePermission } from '@/models/RolePermission';
import { User } from '@/models/User';
import { Op } from 'sequelize';

export const deleteRoleWithMappings = async (roleId: string | number) => {
  return await sequelize.transaction(async (t) => {
    // 1. Verify existence within transaction
    const role = await Role.findByPk(roleId, { transaction: t });
    if (!role) {
      throw new Error('Role not found');
    }

    // 2. Business check within transaction
    const mappedUsers = await User.count({
      where: { role: (role as any).name },
      transaction: t,
    });
    if (mappedUsers > 0) {
      throw new Error(`Cannot delete role with ${mappedUsers} assigned user(s)`);
    }

    // 3. Delete dependent join records
    await RolePermission.destroy({
      where: { roleId },
      transaction: t,
    });

    // 4. Delete parent entity
    await role.destroy({ transaction: t });

    return true;
  });
};
```

---

## 2. Relational Mapping / Matrix Replacement Pattern

When replacing a many-to-many relationship (such as permissions for a role, tags for a product, or categories):

```typescript
export const updateRolePermissionsAtomic = async (
  roleId: number | string,
  newPermissionIds: number[]
) => {
  return await sequelize.transaction(async (t) => {
    // 1. Ensure target role exists
    const role = await Role.findByPk(roleId, { transaction: t });
    if (!role) {
      throw new Error('Role not found');
    }

    // 2. Remove previous associations
    await RolePermission.destroy({
      where: { roleId },
      transaction: t,
    });

    // 3. Insert new associations
    if (newPermissionIds.length > 0) {
      const records = newPermissionIds.map((permId) => ({
        roleId: Number(roleId),
        permissionId: permId,
      }));
      await RolePermission.bulkCreate(records, { transaction: t });
    }

    return true;
  });
};
```

---

## 3. Critical Checklist

1. **Always pass `{ transaction: t }`**: Every query inside the callback must receive the `t` object in its options.
2. **Do not swallow errors inside the transaction**: If you use a `try/catch` inside the callback, you must rethrow the error (`throw err`) so Sequelize knows to roll back.
3. **Database connection import**: Always import `sequelize` from `@/config/database` (or `../config/database`).
