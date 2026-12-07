---
name: audit-logging
description: Guidelines, enums, and code examples for recording audit logs on all backend operations and API routes.
---

# Audit Logging Skill

This skill explains how to record audit logs for every user event, authentication action, or administrative operation in the application.

## 1. Import Enums & Service

Always import `AuditAction`, `AuditEntity`, `recordAuditLog`, and `getRequestClientInfo`:

```typescript
import { recordAuditLog, getRequestClientInfo } from '@/services/auditLogService';
import { AuditAction, AuditEntity } from '@/types/auditLog';
```

## 2. Enums Available

### AuditAction
- `AuditAction.create` ('create')
- `AuditAction.update` ('update')
- `AuditAction.delete` ('delete')
- `AuditAction.fail` ('fail')
- `AuditAction.login` ('login')
- `AuditAction.logout` ('logout')

### AuditEntity
- `AuditEntity.user` ('USER')
- `AuditEntity.auth` ('AUTH')
- `AuditEntity.setting` ('SETTING')
- `AuditEntity.system` ('SYSTEM')

## 3. Standard API Implementation Pattern

```typescript
export async function POST(request: Request) {
  const clientInfo = getRequestClientInfo(request);

  try {
    const body = await request.json();
    const result = await someServiceFunction(body);

    // Record success log
    await recordAuditLog({
      userId: result.userId,
      userEmail: result.userEmail,
      userName: result.userName,
      action: AuditAction.create,
      entity: AuditEntity.user,
      entityId: String(result.id),
      details: `Created entity ${result.name}`,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
      status: 'success',
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    // Record failure log
    await recordAuditLog({
      action: AuditAction.fail,
      entity: AuditEntity.user,
      details: `Operation failed: ${error.message}`,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
      status: 'failure',
    });

    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
```
