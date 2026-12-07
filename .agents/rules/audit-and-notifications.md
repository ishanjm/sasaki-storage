---
name: Audit and Notifications Rule
description: Mandatory rules for tracking audit logs and triggering user notifications on all operations
---

# Audit Logging & Notifications Rule

Every new feature, API endpoint, or data modification must integrate both **Audit Logging** and **Real-Time Notifications** following these conventions:

---

## 1. Audit Logging (Backend Operations)

Whenever an API route creates, modifies, deletes, or authenticates resources:
1. Extract client information from the request:
   ```typescript
   import { recordAuditLog, getRequestClientInfo } from '@/services/auditLogService';
   import { AuditAction, AuditEntity } from '@/types/auditLog';

   const clientInfo = getRequestClientInfo(request);
   ```
2. Use the strongly-typed `AuditAction` and `AuditEntity` enums:
   - **AuditAction**: `AuditAction.create`, `AuditAction.update`, `AuditAction.delete`, `AuditAction.fail`, `AuditAction.login`, `AuditAction.logout`
   - **AuditEntity**: `AuditEntity.user`, `AuditEntity.auth`, `AuditEntity.setting`, `AuditEntity.system`
3. Record the audit event inside the API route handler:
   ```typescript
   await recordAuditLog({
     userId: user.id,
     userEmail: user.email,
     userName: `${user.firstname} ${user.lastname}`,
     action: AuditAction.create,
     entity: AuditEntity.user,
     entityId: String(user.id),
     details: `Created new entity: ${user.email}`,
     ipAddress: clientInfo.ipAddress,
     userAgent: clientInfo.userAgent,
     status: 'success', // or 'failure' in catch blocks
   });
   ```
4. In `catch` blocks or validation failures, log failure events with `action: AuditAction.fail` and `status: 'failure'`.

---

## 2. Real-Time Notifications (EventEmitter3)

Whenever an operation occurs that requires user attention, feedback, or admin approval:
1. Dispatch notification using `sendNotification()` from `@/services/notificationService`:
   ```typescript
   import { sendNotification } from '@/services/notificationService';

   // For admin alerts / approvals:
   sendNotification({
     targetRole: 'admin',
     title: 'New User Registration',
     message: 'A new user registered and requires approval.',
     type: 'warning', // 'info' | 'success' | 'warning' | 'error'
     link: '/users',
   });

   // For specific user alerts:
   sendNotification({
     userId: targetUserId,
     title: 'Profile Updated',
     message: 'Your profile settings have been saved.',
     type: 'success',
   });
   ```
2. In frontend React components, use `useNotifications()` hook from `@/hooks/useNotifications` to access notifications, unread counts, and dispatch methods.
