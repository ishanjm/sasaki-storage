---
name: database-model-integrity
description: Guidelines, checklists, and boilerplates for defining new database models and registering them with the central startup integrity check and automatic schema sync.
---

# Database Model Integrity Skill

Use this skill whenever creating or updating Sequelize database models to guarantee they are registered in the startup integrity check and synchronized with the database.

---

## 1. Overview of Startup Integrity Flow

1. Next.js starts up and triggers the `register()` hook in `instrumentation.ts` (Node.js runtime).
2. `instrumentation.ts` calls `initDatabase()` in `config/database.ts`.
3. `initDatabase()`:
   - Validates database connectivity & runs an integrity query (`checkDatabaseIntegrity()`).
   - Imports `models/index.ts` to register all models and associations.
   - Synchronizes all schemas safely using `sequelize.sync({ alter: { drop: false } })`.
   - Seeds baseline system data (roles, permissions, categories).

---

## 2. Step-by-Step: Adding a New Model

### Step 1: Define Model functionally in `models/<ModelName>.ts`
- Use `sequelize.define` (do **not** use ES6 classes extending `Model`).
- Specify table name, column types, validations, and indexes.

```typescript
// models/Customer.ts
import { DataTypes } from 'sequelize';
import sequelize from '../config/database';

export const Customer = sequelize.define('Customer', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: new DataTypes.STRING(150),
    allowNull: false,
  },
  email: {
    type: new DataTypes.STRING(128),
    allowNull: false,
    unique: true,
  },
  status: {
    type: new DataTypes.STRING(32),
    allowNull: false,
    defaultValue: 'active',
  },
}, {
  tableName: 'customers',
  indexes: [
    { unique: true, fields: ['email'] },
    { fields: ['status'] },
    { fields: ['createdAt'] },
  ],
});
```

### Step 2: Register in `models/index.ts`
Import the new model and re-export it in `models/index.ts`:

```typescript
// models/index.ts
...
import { Customer } from './Customer';

// Register any associations with other models
// e.g.:
// Customer.hasMany(CustomerOrder, { foreignKey: 'customerId', as: 'orders' });

export {
  sequelize,
  ...
  Customer,
};
```

### Step 3: Verify Integrity & Types
Run:
```bash
npx tsc --noEmit
```
When the app launches or restarts, the new model's table and indexes are automatically verified and synchronized during startup.
