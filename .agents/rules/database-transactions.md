# Database Transactions & Atomicity Guidelines

Whenever an API route, background worker, or backend service executes **multiple database operations** (or read-modify-write validations that must be atomic), you must use a **Sequelize Managed Transaction** (`sequelize.transaction(...)`) to guarantee all-or-nothing atomicity and automatic rollback upon error.

---

## 1. Core Rule: Mandatory Transaction Scope for Multi-DB Operations

If a service function or API endpoint performs more than one database call (e.g., creation + association, delete entity + delete relation mappings, bulk updates, multi-table mutations, or balance transfers), it **must** be executed within a transaction scope.

```ts
import sequelize from '@/config/database';

export const performMultiDbAction = async (...) => {
  return await sequelize.transaction(async (t) => {
    // 1. First DB operation (MUST pass { transaction: t })
    const entity = await ModelA.create(..., { transaction: t });

    // 2. Second DB operation (MUST pass { transaction: t })
    await ModelB.bulkCreate(..., { transaction: t });

    // If ANY exception is thrown here, Sequelize automatically rolls back all changes!
    return entity;
  });
};
```

---

## 2. Passing the Transaction Object (`t`)

Always pass `{ transaction: t }` to **every single database query** within the transaction block:
- `Model.findOne({ where: ..., transaction: t })`
- `Model.create(data, { transaction: t })`
- `Model.update(data, { where: ..., transaction: t })`
- `Model.destroy({ where: ..., transaction: t })`
- `Model.bulkCreate(rows, { transaction: t })`
- `instance.save({ transaction: t })`
- `instance.update(data, { transaction: t })`
- `instance.destroy({ transaction: t })`

Failing to pass `{ transaction: t }` causes that query to run outside the transaction, defeating the rollback mechanism.

---

## 3. Automatic vs Manual Rollback

Use Sequelize's managed transaction callback (`await sequelize.transaction(async (t) => { ... })`):
- **Commit**: Occurs automatically when the callback promise resolves.
- **Rollback**: Occurs automatically when any error or exception is thrown inside the callback.
- Do not catch errors inside the callback without rethrowing them, otherwise the transaction will mistakenly commit.

---

## 4. Key Scenarios Requiring Transactions

1. **Role Permissions Assignment**:
   - Deleting old `role_permissions` rows + inserting new `role_permissions` mappings.
2. **Entity Deletion with Joined Records**:
   - Deleting relation records (e.g. `role_permissions`) + deleting parent entity (`roles` or `permissions`).
3. **Custom Permission Creation**:
   - Inserting `Permission` row + mapping to default admin role in `RolePermission`.
4. **Branding & System Configuration**:
   - Updating primary theme key (e.g. `logo_light`) + fallback default key (`logo`).
5. **User Profile Updates**:
   - Checking email collision across other IDs + updating user credentials/hashes.
