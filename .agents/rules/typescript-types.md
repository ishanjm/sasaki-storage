# TypeScript Types Rule

To maintain a clean and scalable codebase, all major entity types and interfaces MUST be defined in their own separate files within the `types/` directory.

## Implementation Guidelines

1. **One Entity Per File**: Create a separate file for each major entity (e.g., `types/user.ts`, `types/product.ts`).
2. **Centralized Exports**: Use `types/index.ts` to re-export all types so they can be easily imported throughout the application.

Example `types/index.ts`:
```typescript
export * from './user';
export * from './product';
// generic types like PaginatedData can remain in index.ts or a separate common.ts
```
