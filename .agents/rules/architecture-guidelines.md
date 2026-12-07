---
name: Architecture Guidelines
description: Core architectural patterns and coding conventions for the project
---

# Architecture & Implementation Guidelines

When working on this codebase, always adhere to the following established implementation patterns:

## 1. Functional Architecture over Classes
Do not use ES6 classes for models, services, or controllers. Use functional programming approaches:
- **Sequelize Models**: Use `sequelize.define()` instead of extending `Model`. 
- **Services**: Export standalone asynchronous functions (`export const doSomething = async () => {...}`) instead of wrapping them in a static service class.
- **Components**: Always use React functional components (never class components).

## 2. Feature-based Component Colocation
Keep feature-specific components as close to their usage as possible:
- If a component (e.g., `UserForm` or `CreateUserModal`) is only used within a specific route (e.g., `app/users/page.tsx`), it must be placed directly inside that route's folder (e.g., `app/users/`).
- Only place generic, reusable components (like a generic `Button` or the global `Modal` wrapper) in the root `components/` directory.

## 3. Dark Mode (Tailwind v4 & next-themes)
The project uses `next-themes` combined with Tailwind CSS v4 class-based dark mode.
- Do not use media-query-based dark mode for utility classes.
- Always include explicit `dark:` utility classes (e.g., `dark:bg-gray-900`, `dark:text-white`) on all UI components to ensure they theme correctly.
- If creating new layouts, wrap them in the `ThemeProvider` to prevent hydration mismatches and ensure `next-themes` manages the `.dark` class correctly.

## 4. State Management
- Use **Redux Toolkit** for global application state (e.g., loaded users).
- Use **Redux Persist** where state needs to survive page reloads.
- Hydrate Redux state from API responses within `useEffect` or server actions where appropriate.

## 5. Audit Logging Standard
For every backend operation or API mutation:
- Extract client info with `getRequestClientInfo(request)`.
- Use the typed enums `AuditAction` (`create`, `update`, `delete`, `fail`, `login`, `logout`) and `AuditEntity` (`user`, `auth`, `setting`, `system`).
- Call `recordAuditLog()` for all successful and failed operations.

## 6. Real-Time Notifications Standard
- Use `sendNotification()` from `@/services/notificationService` (powered by EventEmitter3) whenever user alerts or admin approval actions occur.
- Frontend components should use the `useNotifications()` hook.

## 7. RBAC Permission Enforcement Standard
- Always use typed permission enums from `@/types` (`UserPermission`, `RolePermissionEnum`, `SettingPermission`, `AuditLogPermission`, `AnalyticsPermission`).
- Frontend components: Use `usePermission()` hook for page route guards, menu visibility, and action button/icon rendering.
- Backend routes: Enforce authorization with `authorizeRequest(request, requiredPermission)` from `@/lib/apiAuth`.


