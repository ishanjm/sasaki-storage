---
name: project-architecture
description: Examples and boilerplates for the project's functional architecture and colocation patterns.
---

# Project Architecture Skill

This skill provides examples of the accepted patterns for this project.

## 1. Functional Sequelize Models
**DO NOT** use `class User extends Model`.
**DO USE**:
```typescript
import { DataTypes } from 'sequelize';
import sequelize from '../config/database';

export const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  firstname: { type: new DataTypes.STRING(128), allowNull: false },
}, { tableName: 'users' });
```

## 2. Functional Services
**DO NOT** use `class UserService { static async create() {} }`.
**DO USE**:
```typescript
import { User } from '../models/User';

export const createUser = async (data: any) => {
  await User.sync();
  return await User.create(data);
};
```

## 3. Feature Colocation Structure
```text
app/
  users/
    page.tsx             # The main route page
    UserForm.tsx         # Specific to users page
    CreateUserModal.tsx  # Specific to users page
components/
  Modal.tsx              # Generic, used everywhere
  ThemeSwitcher.tsx      # Generic, global nav
  BrandLogo.tsx          # Dynamic light/dark theme brand logo
```

## 4. Audit Logging Standard
Always record audit logs on backend mutations using `AuditAction` and `AuditEntity` enums:
```typescript
import { recordAuditLog, getRequestClientInfo } from '@/services/auditLogService';
import { AuditAction, AuditEntity } from '@/types/auditLog';

await recordAuditLog({
  userId: user.id,
  userEmail: user.email,
  userName: `${user.firstname} ${user.lastname}`,
  action: AuditAction.create, // create, update, delete, fail, login, logout
  entity: AuditEntity.user,   // user, auth, setting, system
  entityId: String(user.id),
  details: `Created user ${user.email}`,
  ipAddress: clientInfo.ipAddress,
  userAgent: clientInfo.userAgent,
  status: 'success',
});
```

## 5. Real-Time Notification Standard
Trigger notifications with `sendNotification` from `@/services/notificationService`:
```typescript
import { sendNotification } from '@/services/notificationService';

sendNotification({
  targetRole: 'admin',
  title: 'Approval Required',
  message: 'New user registered and awaiting approval.',
  type: 'warning',
  link: '/users',
});
```

