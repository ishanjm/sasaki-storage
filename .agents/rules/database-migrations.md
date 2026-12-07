---
name: Database Migrations & Production SQL Generation
description: Rules for tracking database changes, checking schema drift against models, and generating production-ready SQL migration scripts whenever models change.
---

# Database Migrations & Production SQL Generation

In this project, development environments synchronize database tables via Sequelize (`sequelize.sync({ alter: { drop: false } })`). However, **production deployments require explicit, versioned, and reviewable SQL migration scripts**.

Whenever you add or modify Sequelize models (`models/*.ts`), you must check for database drift and generate the corresponding production SQL migration script.

---

## 1. Available Migration Commands

Two dedicated npm scripts are configured in [`package.json`](file:///c:/Ishan/developments/base-app/package.json):

### A. Check for Latest Model Changes & Schema Drift
```bash
npm run db:check-changes
```
- Inspects recent Git commits and uncommitted modifications affecting `models/*.ts`.
- Compares defined Sequelize model definitions against the active database schema (`tables` and `columns`).
- Reports whether models and the database are synchronized or if pending DDL operations exist.

### B. Generate Production SQL Migration
```bash
npm run db:generate-sql
```
- Compares Sequelize models with the database schema.
- Emits pure MySQL DDL statements (`CREATE TABLE`, `ALTER TABLE ... ADD COLUMN`, etc.) wrapped in a safe transaction (`START TRANSACTION; ... COMMIT;`).
- Outputs the timestamped script into `database/migrations/migration_<YYYYMMDDHHMMSS>.sql`.

---

## 2. Standard Workflow When Changing Database Models

Whenever a task requires modifying or adding database schema:

1. **Update / Create the Model**:
   - Define or alter the model functionally in `models/<ModelName>.ts` using `sequelize.define` (following [database-model-registration.md](file:///c:/Ishan/developments/base-app/.agents/rules/database-model-registration.md)).
   - Register the model and any cross-model associations in [`models/index.ts`](file:///c:/Ishan/developments/base-app/models/index.ts).

2. **Verify Pending Changes**:
   - Run:
     ```bash
     npm run db:check-changes
     ```
   - Verify that your new tables or added columns appear under pending changes.

3. **Generate Production SQL Script**:
   - Run:
     ```bash
     npm run db:generate-sql
     ```
   - Inspect the generated `.sql` file in `database/migrations/`.
   - Ensure the generated SQL syntax is valid and covers all required columns, data types, and default values.

4. **Commit the SQL Migration**:
   - Always commit the generated `database/migrations/migration_*.sql` file alongside the model and code changes so production release pipelines can execute the script cleanly.

---

## 3. Migration File Location and Format

- **Directory**: `database/migrations/`
- **Naming Convention**: `migration_YYYYMMDDHHMMSS.sql`
- **Structure**:
  ```sql
  -- =============================================================================
  -- Migration Script: migration_20261019120000.sql
  -- Generated on: 2026-10-19T...
  -- Purpose: Production database delta migration generated from Sequelize models
  -- =============================================================================

  START TRANSACTION;

  -- --- NEW TABLES / COLUMN MODIFICATIONS ---
  ALTER TABLE `applicants` ADD `assignedUserId` INT UNSIGNED NULL ...;

  COMMIT;
  ```
