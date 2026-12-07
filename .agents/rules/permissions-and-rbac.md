# RBAC Permission Guidelines & Rules

All features, pages, sub-blocks, action buttons, navigation items, and backend API endpoints must enforce **Role-Based Access Control (RBAC)** using typed permission enums.

---

## 1. Always Use Typed Permission Enums
Never use raw string literals (like `'user:read'` or `'audit_log:delete'`) in code. Always import and use the typed permission enums from `@/types/permission` (or `@/types`):
- `ApplicantPermission` (`create`, `read`, `update`, `delete`)
- `CashbookPermission` (`create`, `read`, `update`, `delete`)
- `UserPermission` (`create`, `read`, `update`, `delete`, `resetPassword`)
- `RolePermissionEnum` (`create`, `read`, `update`, `delete`)
- `SettingPermission` (`create`, `read`, `update`, `delete`)
- `AuditLogPermission` (`read`, `delete`, `create`)
- `AnalyticsPermission` (`read`)
- `Permissions` namespace object (`Permissions.applicant.read`, `Permissions.cashbook.create`, etc.)

---

## 2. Navigation & Menu Visibility
In `Sidebar.tsx` and `MobileNav.tsx`:
- Never show a menu or submenu if the user lacks the required permission.
- Set the `permission` property on `NavItem` or `SubNavItem` using the typed enum.
- Parent menus containing sub-items must only display if the user has permission to view at least one sub-item.

---

## 3. Page-Level Access Guards
Every protected page must:
1. Call `usePermission()` hook.
2. Check the required read permission (e.g. `const canRead = hasPermission(UserPermission.read)`).
3. Redirect unauthorized users via `useEffect` with `router.replace('/dashboard')` or suitable fallback.
4. Return `null` before rendering JSX if `currentUser && !canRead` (or `loading` state).

---

## 4. UI Button, Action & Block Visibility
Never render interactive controls or sensitive content blocks if the user lacks the specific action or module permission:
- **Creation Controls** (`+ Add`, `+ Create`, `Disburse`): `canCreate = hasPermission(EntityPermission.create)`
- **Editing & Status Modifiers** (`Edit`, `Approve`, `Status Toggle`): `canUpdate = hasPermission(EntityPermission.update)`
- **Deletion Actions** (`Delete`, `Trash`): `canDelete = hasPermission(EntityPermission.delete)`
- **Embedded Sub-Blocks & Tabs**:
  - When an entity page displays data from another module or sub-resource (e.g. Applicant Payments on an Applicant profile, Salary history on a User profile, or User Documents on a User profile), the embedded table, summary card, and timeline milestones **MUST be conditionally rendered** using that dedicated module's read permission (e.g. `canReadCashbook = hasPermission(CashbookPermission.read)`, `canReadUserDocs = hasPermission(UserDocumentPermission.read)`).
  - Tabs relating to sub-modules must be excluded from the tab list if the user lacks the permission for that module.
  - If `activeTab` points to a restricted sub-module/tab and the user lacks permission, automatically redirect state to `"general"`.
  - On the Dashboard, financial KPI cards, transaction feeds, and cashflow charts must be gated behind `canReadCashbook`. Candidate funnel charts must be gated behind `canReadApplicants`.

---

## 5. Sub-Resource & Sensitive Entity Permission Isolation (Zero Fallback Rule)
Sub-resources, documents, and sensitive categories must be strictly isolated from general parent record permissions:

1. **Zero Permission Fallback (Strict Anti-Pattern)**:
   - **NEVER** fall back to a broader parent permission if the user lacks the specific sub-resource permission.
   - ❌ **FORBIDDEN (Frontend)**: `const canReadUsers = hasPermission(UserDocumentPermission.read) || hasPermission(UserPermission.read);`
   - ❌ **FORBIDDEN (Backend)**: `try { await authorizeRequest(request, UserDocumentPermission.read); } catch { await authorizeRequest(request, UserPermission.read); }`
   - ✅ **REQUIRED**: Enforce the exact typed sub-resource enum: `hasPermission(UserDocumentPermission.read)`.
2. **Navigation Isolation (`Sidebar.tsx` / `MobileNav.tsx`)**:
   - Sub-navigation items for sensitive sub-entities (e.g. `User Documents`, `Applicant Documents`) must **ONLY** specify their dedicated permission (`UserDocumentPermission.read`, `ApplicantDocumentPermission.read`).
   - Do **NOT** combine parent entity permissions (e.g. `[UserDocumentPermission.read, UserPermission.read]`) on sub-items, as this leaks the navigation link to users who can view users but cannot view user documents.
3. **Data Fetching Hook Isolation**:
   - In React components (`useEffect`), never call client APIs for sub-resources (`loadDocuments()`, `loadSalaries()`, `loadPayments()`) unless the user explicitly holds the respective read permission.
4. **Print Dossiers & Dossier Sections**:
   - Hidden print containers (e.g. `user-printable-dossier`, `applicant-printable-dossier`) must conditionally wrap sensitive sub-resource tables (salary disbursements, verified employee documents) in their respective permission checks (`canReadCashbook`, `canReadUserDocs`, `canReadApplicantDocs`).
5. **Granular Type-Based Permissions**:
   - For sensitive resources that require type-level isolation (e.g. `company_document:policy:read`, `company_document:contract:read`), authorize specific types using helper `canUserViewCompanyDocumentType` and ensure type-restricted users can still access authorized items without requiring the root/all permission.

---

## 6. Backend API Route Authorization
Every backend route handler must verify permissions using `authorizeRequest(request, requiredPermission)` from `@/lib/apiAuth`:
1. **Modifying endpoints** (`POST`, `PUT`, `DELETE`):
   ```ts
   const authContext = await authorizeRequest(request, EntityPermission.update);
   ```
2. **Protected Read endpoints** (`GET`):
   ```ts
   await authorizeRequest(request, EntityPermission.read);
   ```
3. **Dedicated Sub-Resource Endpoints**:
   - `/api/users/[id]/documents`: must authorize `UserDocumentPermission.read` (`GET`), `UserDocumentPermission.create` (`POST`).
   - `/api/users/[id]/documents/[docId]`: must authorize `UserDocumentPermission.read` (`GET`), `UserDocumentPermission.delete` (`DELETE`).
   - `/api/applicants/[id]/documents`: must authorize `ApplicantDocumentPermission.read` (`GET`), `ApplicantDocumentPermission.create` (`POST`).
   - `/api/applicants/[id]/documents/[docId]`: must authorize `ApplicantDocumentPermission.read` (`GET`), `ApplicantDocumentPermission.delete` (`DELETE`).
   - `/api/documents/users`: must authorize `UserDocumentPermission.read`.
   - `/api/documents/applicants`: must authorize `ApplicantDocumentPermission.read`.
4. **General Authenticated endpoints** (e.g. dashboard summary):
   ```ts
   await authorizeRequest(request); // Authenticates session
   ```
5. **Error Handling**: When catching errors, inspect `error.message`. If it starts with `'Forbidden'`, return HTTP `403`. If it indicates not authenticated, return HTTP `401`. Do not return HTTP `500` or `400` for authorization failures.
6. **Audit Trail Actor**: Use `authContext.id` and `authContext.email` for the `userId`, `userEmail`, and `userName` fields in `recordAuditLog` to accurately capture the acting user.

---

## 7. Role Deletion Protection Constraints
1. **System Protected Roles**: Default system roles (e.g. `admin`, `user`) are permanent and must never be deleted.
2. **User-Mapped Roles Constraint**: A custom role must never be deleted if one or more users are currently assigned/mapped to that role.
3. Backend service `deleteRole()` must verify assigned user counts before role deletion and return an explicit error requiring user reassignment.
4. When a custom role with 0 mapped users is deleted, clean up associated records in `role_permissions` join table before destroying the role record.

