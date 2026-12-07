---
name: reusable-components
description: Structure UI into small, props-driven reusable components under components/ui and components/<feature> instead of monolithic pages.
---

# Reusable Components

When building or refactoring UI in this codebase:

1. **Thin Pages**: Keep `app/**/page.tsx` minimal; delegate rendering to feature/container components.
2. **UI Primitives (`components/ui/`)**: Extract repeated visual patterns (e.g., `AlertBanner`, `StatCard`) into small, props-driven components with explicit TypeScript interfaces.
3. **Feature Components (`components/<feature>/`)**: Break large feature views into focused sections (e.g., `StorageStatsGrid`, `QuotaBar`, `UploadDropzone`, `ObjectsTable`).
4. **Shared Helpers (`lib/`)**: Put pure utilities like `formatBytes` and `formatDate` in `lib/format.ts` so multiple components can reuse them without duplication.
