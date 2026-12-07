# API Documentation & Swagger Guidelines

All backend API routes (`app/api/**/*.ts`) must provide comprehensive OpenAPI 3.0 / Swagger JSDoc documentation categorized by entity.

---

## 1. Mandatory OpenAPI Tags by Entity

Every API route handler must declare a `tags` array containing the specific entity domain name. Endpoints must never be left uncategorized.

Standard entity tags configured in `lib/swagger.ts`:
- `Authentication` — Login, registration, token refresh, logout.
- `User Profile` — Logged-in user's profile and credential management.
- `Users Management` — Admin endpoints for user CRUD and server pagination.
- `Roles & RBAC` — Role creation, updates, permissions matrix, and role KPIs.
- `Permissions Management` — Standard and custom granular permissions.
- `Audit Logs` — Audit log ingestion, pagination, and activity statistics.
- `System Settings & Branding` — Global settings, currencies, and theme logos.

If introducing a new entity domain (e.g. `Invoices`, `Products`), declare the tag and description in `lib/swagger.ts` `tags` array first.

---

## 2. Standard Endpoint Documentation Requirements

Every route handler must include:
1. **`tags`**: Grouping tag name.
2. **`summary`**: Concise 1-sentence action summary.
3. **`description`**: Clear operational explanation.
4. **`security`**: Specify `- BearerAuth: []` and `- CookieAuth: []` for protected endpoints.
5. **`parameters`**: For path parameters (`in: path`, `name: id`) and query parameters (`in: query`, `name: search`, `page`, `limit`).
6. **`requestBody`**: Full JSON schema for `POST` and `PUT` requests with properties, types, and example values.
7. **`responses`**: Explicit HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `500`) with meaningful descriptions.

---

## 3. Swagger Route Annotation Template

```ts
/**
 * @swagger
 * /api/example/{id}:
 *   put:
 *     tags:
 *       - Example Entity
 *     summary: Update an example record
 *     description: Modifies properties of an existing record by identifier.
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
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       200:
 *         description: Record updated successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Record not found
 */
```

---

## 4. Swagger UI Viewing

The interactive API documentation is rendered at `/api-docs` using `swagger-ui-react` and reads dynamic specifications from `/api/swagger`.
