---
name: api-documentation
description: Guidelines, standard entity tags, and OpenAPI / Swagger JSDoc boilerplates for documenting API endpoints in Next.js.
---

# API Documentation & Swagger Skill

Use this skill when adding or updating Next.js API route handlers in `app/api/**/*.ts` to ensure consistent, entity-categorized OpenAPI 3.0 documentation.

---

## 1. Registering Entity Tags

All high-level entity tags are registered in `lib/swagger.ts`:

```typescript
// lib/swagger.ts
tags: [
  { name: 'Authentication', description: 'User registration, login, token refresh, and logout.' },
  { name: 'User Profile', description: 'Authenticated user profile and credential management.' },
  { name: 'Users Management', description: 'Admin endpoints for user CRUD and pagination.' },
  { name: 'Roles & RBAC', description: 'Role-based access control, role CRUD, and permissions matrix.' },
  { name: 'Permissions Management', description: 'System and custom granular permissions.' },
  { name: 'Audit Logs', description: 'Security and operational audit trail, query, and statistics.' },
  { name: 'System Settings & Branding', description: 'Global application settings, currencies, and logos.' },
]
```

When building an API for a new module (e.g. `Orders`), register `{ name: 'Orders Management', description: '...' }` in `lib/swagger.ts`.

---

## 2. Standard Endpoint Boilerplates

### A. Paginated Listing (GET)

```typescript
/**
 * @swagger
 * /api/items/paginated:
 *   get:
 *     tags:
 *       - Items Management
 *     summary: Retrieve a paginated list of items
 *     description: Fetches items with support for pagination, search, and sorting.
 *     security:
 *       - BearerAuth: []
 *       - CookieAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           default: createdAt
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: DESC
 *     responses:
 *       200:
 *         description: Paginated item list retrieved successfully
 *       401:
 *         description: Unauthorized session
 */
export async function GET(request: Request) { ... }
```

### B. Create Record (POST)

```typescript
/**
 * @swagger
 * /api/items:
 *   post:
 *     tags:
 *       - Items Management
 *     summary: Create a new item
 *     description: Creates an item record with the provided payload.
 *     security:
 *       - BearerAuth: []
 *       - CookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *                 example: New Item Title
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Item created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
export async function POST(request: Request) { ... }
```

### C. Update Record by ID (PUT)

```typescript
/**
 * @swagger
 * /api/items/{id}:
 *   put:
 *     tags:
 *       - Items Management
 *     summary: Update an item by ID
 *     description: Modifies properties of an existing item record.
 *     security:
 *       - BearerAuth: []
 *       - CookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               status:
 *                 type: string
 *     responses:
 *       200:
 *         description: Item updated successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Item not found
 */
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) { ... }
```

### D. Delete Record by ID (DELETE)

```typescript
/**
 * @swagger
 * /api/items/{id}:
 *   delete:
 *     tags:
 *       - Items Management
 *     summary: Delete an item by ID
 *     description: Permanently deletes the item record with the given ID.
 *     security:
 *       - BearerAuth: []
 *       - CookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item deleted successfully
 *       404:
 *         description: Item not found
 */
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) { ... }
```

---

## 3. Testing & Verification

1. Verify raw generated OpenAPI JSON at `http://localhost:3000/api/swagger`.
2. Inspect the interactive documentation UI at `http://localhost:3000/api-docs`.
