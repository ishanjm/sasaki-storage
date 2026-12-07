---
name: rbac-permissions
description: Guidelines, typed enums, and boilerplate examples for enforcing RBAC permissions across navigation, pages, buttons, and API routes.
---

# RBAC Permissions Skill

Use this skill when implementing new data models, pages, interactive buttons, navigation items, embedded sub-blocks, or backend API routes.

---

## 1. Defining New Permissions

When adding a new data model or module (e.g. `Order`, `Product`, `Applicant`, `Cashbook`):
1. Add standard actions to `APP_MODULE_DEFINITIONS` in `services/permissionService.ts`.
2. Add a typed enum in `types/permission.ts`:
```ts
export enum OrderPermission {
  CREATE = 'order:create',
  READ = 'order:read',
  UPDATE = 'order:update',
  DELETE = 'order:delete',
  create = 'order:create',
  read = 'order:read',
  update = 'order:update',
  delete = 'order:delete',
}
```
3. Export it in `Permissions` namespace and re-export in `types/index.ts`.

---

## 2. Using `usePermission()` in Frontend Components

```tsx
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { usePermission } from '@/hooks/usePermission';
import { UserPermission, CashbookPermission } from '@/types';

export default function UsersPage() {
  const router = useRouter();
  const { hasPermission, user } = usePermission();

  const canRead = hasPermission(UserPermission.read);
  const canCreate = hasPermission(UserPermission.create);
  const canUpdate = hasPermission(UserPermission.update);
  const canDelete = hasPermission(UserPermission.delete);
  const canReadCashbook = hasPermission(CashbookPermission.read);

  // 1. Page Access Guard
  useEffect(() => {
    if (user && !canRead) {
      router.replace('/dashboard');
    }
  }, [user, canRead, router]);

  if (user && !canRead) {
    return null;
  }

  return (
    <div className="w-full space-y-6">
      {/* 2. Action Controls (only visible if permitted) */}
      {canCreate && (
        <button onClick={...}>+ Add User</button>
      )}

      {/* Action Columns in DataTable */}
      {canUpdate && <button title="Edit User"><Edit className="w-4 h-4" /></button>}
      {canDelete && <button title="Delete User"><Trash2 className="w-4 h-4" /></button>}

      {/* 3. Cross-Module Sub-Block Gating */}
      {/* If this component shows embedded Cashbook/Salary data, gate it behind Cashbook permissions */}
      {canReadCashbook && (
        <SalaryHistoryWidget userId={user.id} />
      )}
    </div>
  );
}
```

---

## 3. Dynamic Tabs, Sub-Block Gating & Sub-Resource Isolation

When an entity profile (e.g. `/users/[id]` or `/applicants/[id]`) includes tabs, files, or panels for sub-resources (such as user documents, applicant documents, salary records, or payment vouchers):

### 1. Zero-Fallback Rule (Critical)
Never fallback to broader parent permissions:
- ❌ **Anti-pattern**: `const canReadUsers = hasPermission(UserDocumentPermission.read) || hasPermission(UserPermission.read);`
- ❌ **Anti-pattern**: `try { await authorizeRequest(request, UserDocumentPermission.read); } catch { await authorizeRequest(request, UserPermission.read); }`
- ✅ **Strict Pattern**: Check ONLY the dedicated enum: `hasPermission(UserDocumentPermission.read)`.

### 2. Gate Tabs & State Redirection
```tsx
const canReadDocs = hasPermission(UserDocumentPermission.read);
const canReadCashbook = hasPermission(CashbookPermission.read);

const tabs = [
  { id: "general", label: "General Information", icon: UserIcon },
  ...(canReadDocs
    ? [{ id: "documents", label: "Documents & Files", icon: FolderArchive, count: docs.length }]
    : []),
  ...(canReadCashbook
    ? [{ id: "salary", label: "Salary History", icon: Banknote, count: salaries.length }]
    : []),
];

// Fallback safety if activeTab is manipulated via URL or state
useEffect(() => {
  if (activeTab === "documents" && !canReadDocs) setActiveTab("general");
  if (activeTab === "salary" && !canReadCashbook) setActiveTab("general");
}, [activeTab, canReadDocs, canReadCashbook]);
```

### 3. Gate Data Fetching Hooks (`useEffect`)
Never invoke client APIs for sub-resources unconditionally:
```tsx
useEffect(() => {
  loadProfile();
  if (canReadDocs) {
    loadDocuments();
  }
  if (canReadCashbook) {
    loadSalaries();
  }
}, [id, canReadDocs, canReadCashbook]);
```

### 4. Gate Action Buttons & Modals
- Upload button & modal: `canCreateDocs = hasPermission(UserDocumentPermission.create)`
- Delete button & confirmation modal: `canDeleteDocs = hasPermission(UserDocumentPermission.delete)`

### 5. Gate Hidden Print Dossiers
In `#user-printable-dossier` or `#applicant-printable-dossier`, ensure sensitive sub-resource sections (salary history, employee uploaded documents) are wrapped in permission guards:
```tsx
{canReadCashbook && (
  <div className="section-title">Salary Disbursements Summary</div>
)}
{canReadDocs && (
  <div className="section-title">Attached Verified Documents</div>
)}
```

### 6. Dashboard Widgets
- Financial KPI cards, accounting ledgers, and cashflow charts must check `canReadCashbook`.
- Candidate funnel charts and applicant count badges must check `canReadApplicants`.
- User count badges must check `canReadUsers`.

---

## 4. Sidebar & MobileNav Navigation Mapping

```tsx
import { UserPermission, AuditLogPermission, SettingPermission, RolePermissionEnum, CashbookPermission, ApplicantPermission } from '@/types';

const navItems: NavItem[] = [
  {
    name: "Applicants",
    href: "/applicants",
    icon: UserCheck2,
    permission: ApplicantPermission.read,
  },
  {
    name: "Cashbook",
    icon: BookOpen,
    subItems: [
      { name: "Capital Money", href: "/cashbook/capital", permission: CashbookPermission.read },
      { name: "Applicant Payments", href: "/cashbook/applicant-payments", permission: CashbookPermission.read },
      { name: "Company Expenses", href: "/cashbook/company-expenses", permission: CashbookPermission.read },
      { name: "Employee Salaries", href: "/cashbook/salary", permission: CashbookPermission.read },
    ],
  },
  {
    name: "Audit Logs",
    href: "/audit-logs",
    icon: ShieldCheck,
    permission: AuditLogPermission.read,
  },
  {
    name: "Settings",
    icon: SettingsIcon,
    subItems: [
      { name: "General", href: "/settings", permission: SettingPermission.read },
      { name: "Users", href: "/users", permission: UserPermission.read },
      { name: "Roles", href: "/roles", permission: RolePermissionEnum.read },
    ],
  },
];
```

---

## 5. Backend API Route Protection & Audit Actor Logging

```ts
import { NextResponse } from 'next/server';
import { authorizeRequest } from '@/lib/apiAuth';
import { UserPermission } from '@/types';
import { recordAuditLog, getRequestClientInfo } from '@/services/auditLogService';
import { AuditAction, AuditEntity } from '@/types/auditLog';

export async function POST(request: Request) {
  const clientInfo = getRequestClientInfo(request);

  try {
    // 1. Authorize with typed permission enum
    const authContext = await authorizeRequest(request, UserPermission.create);

    // 2. Business logic
    const body = await request.json();
    const result = await createUser(body);

    // 3. Record Audit Log with the authenticated actor's context
    await recordAuditLog({
      userId: authContext.id,
      userEmail: authContext.email,
      userName: authContext.email,
      action: AuditAction.create,
      entity: AuditEntity.user,
      entityId: String(result.id),
      details: `Created user ${result.email}`,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
      status: 'success',
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    // 4. Return appropriate status codes (403 for Forbidden)
    const isForbidden = error.message?.startsWith('Forbidden');
    return NextResponse.json(
      { error: error.message || 'Operation failed' },
      { status: isForbidden ? 403 : 400 }
    );
  }
}
```

---

## 6. Role Deletion Protection (Prevent Deleting Mapped Roles)

When deleting a role, ensure that:
1. System-protected roles (`isSystem: true`) are blocked from deletion.
2. The role is checked against `User.count({ where: { [Op.or]: [{ role: roleName }, { role: roleName.toLowerCase() }, { role: String(id) }, { role: roleDisplayName }] } })`.
3. If mapped users exist, throw a descriptive error requiring user reassignment.
4. Joined `role_permissions` rows are cleaned up prior to destroying the role.

