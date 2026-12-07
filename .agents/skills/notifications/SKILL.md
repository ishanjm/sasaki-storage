---
name: notifications
description: Guidelines and examples for sending and receiving real-time user/admin notifications with EventEmitter3.
---

# Notification Service Skill

This skill explains how to dispatch and consume user-specific and role-based notifications using the built-in `EventEmitter3` notification system.

## 1. Sending Notifications (Service Layer & API / Form Actions)

Use `sendNotification` from `@/services/notificationService`:

```typescript
import { sendNotification } from '@/services/notificationService';
```

### A. Targeting Admin Users (e.g. for approvals, system alerts)
```typescript
sendNotification({
  targetRole: 'admin',
  title: 'New User Registration',
  message: 'Sarah Connor (sarah@example.com) registered and is awaiting approval.',
  type: 'warning', // 'info' | 'success' | 'warning' | 'error'
  link: '/users', // Optional target URL to navigate upon clicking
});
```

### B. Targeting a Specific User
```typescript
sendNotification({
  userId: user.id,
  title: 'Profile Updated',
  message: 'Your profile changes have been saved successfully.',
  type: 'success',
});
```

### C. Broadcasting to All Users
```typescript
sendNotification({
  targetRole: 'all',
  title: 'Scheduled Maintenance',
  message: 'Platform maintenance scheduled for tonight at 23:00 UTC.',
  type: 'info',
});
```

## 2. Using Notifications in Frontend Components

Use the `useNotifications` React hook:

```tsx
import { useNotifications } from '@/hooks/useNotifications';

export default function MyComponent() {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAll,
    send,
  } = useNotifications();

  return (
    <div>
      <p>Unread: {unreadCount}</p>
      <button onClick={() => send('Hello', 'This is a test notification', 'info')}>
        Trigger Notification
      </button>
    </div>
  );
}
```
