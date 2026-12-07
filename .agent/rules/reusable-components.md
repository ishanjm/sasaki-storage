# Reusable Components

- Keep pages (`app/**/page.tsx`) thin; compose feature and UI components instead of writing monolithic page components.
- Place generic, domain-agnostic UI primitives in `components/ui/` (e.g., `AlertBanner`, `StatCard`).
- Place domain-specific feature components in `components/<feature>/` (e.g., `components/storage/QuotaBar.tsx`, `components/storage/ObjectsTable.tsx`).
- Extract shared formatting or pure helpers into `lib/` (e.g., `lib/format.ts`) instead of duplicating them across components.
- Whenever a UI pattern appears more than once (e.g., stat cards, alert banners), extract it into a props-driven reusable component.
