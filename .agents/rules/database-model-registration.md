---
name: Database Model Registration & Startup Integrity
description: Rules for creating and registering new Sequelize models to guarantee inclusion in the database integrity check and automatic startup synchronization.
---

# Database Model Registration & Startup Integrity Rules

Whenever you define, modify, or add a **new database model** in this project, you must register it in the central registry so it is validated and synchronized during startup.

---

## 1. Defining the Model
- Models must be defined functionally using `sequelize.define` in `models/<ModelName>.ts` (do **not** use ES6 classes extending `Model`).
- Specify explicit table names (`tableName: '...'`) and indexes.
- Define internal associations (or colocate them with related models).

```typescript
// models/MyNewEntity.ts
import { DataTypes } from 'sequelize';
import sequelize from '../config/database';

export const MyNewEntity = sequelize.define('MyNewEntity', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true,
  },
  title: {
    type: new DataTypes.STRING(150),
    allowNull: false,
  },
}, {
  tableName: 'my_new_entities',
});
```

---

## 2. Mandatory Registration in `models/index.ts`
Every model must be imported and re-exported in [`models/index.ts`](file:///c:/Ishan/developments/base-app/models/index.ts).

```typescript
// models/index.ts
...
import { MyNewEntity } from './MyNewEntity';

// Set up cross-model associations if any circular dependencies exist
// e.g., ModelA.hasMany(ModelB, ...)

export {
  ...
  MyNewEntity,
};
```

### Why this is mandatory:
- On Next.js startup, the `register()` hook in `instrumentation.ts` calls `initDatabase()` in `config/database.ts`.
- `initDatabase()` dynamically imports `models/index.ts` to load all schemas and associations before running `sequelize.sync({ alter: { drop: false } })` and checking database integrity.
- If a model is **not** imported in `models/index.ts`, it will **not** be included in the startup schema synchronization or integrity verification, which can cause runtime errors (e.g., missing table errors) when queried.

---

## 3. Checklist for Adding a New Model
When adding any new database model:
1. [ ] Create model file in `models/<ModelName>.ts` using `sequelize.define`.
2. [ ] Import and export the model in `models/index.ts`.
3. [ ] Register any cross-model relationships / foreign keys in `models/index.ts` (with association guards if needed).
4. [ ] If the model requires default seed data, add a seeding function called by `initDatabase()` in `config/database.ts` or in the model's service.
5. [ ] Run `npx tsc --noEmit` to verify type integrity.
