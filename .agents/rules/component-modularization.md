---
description: Enforce breaking large monolithic React components into modular, colocated sub-components.
---

# Component Modularization Rule

To keep code maintainable, readable, and performant, all React components in this project must adhere to strict modularization standards:

## 1. Line Count & Complexity Limits
- **Maximum File Size**: React component files (`.tsx`) should aim to be under **200 lines**. Any component exceeding **250 lines** MUST be broken down into sub-components.
- **Single Responsibility Principle**: A page or parent component should serve as an **orchestrator** (handling data fetching, permissions, and layout), not an all-in-one monolith defining inline charts, tables, forms, modals, and print dossiers.

## 2. Feature Colocation Standard
- **Route-Specific Components**: Place sub-components in a `components/` folder directly inside the route directory:
  ```text
  app/(protected)/dashboard/
    page.tsx                # Clean orchestrator (~100-180 lines)
    components/             # Colocated sub-components
      DashboardHeader.tsx
      FinancialKpiCards.tsx
      OperationalBadges.tsx
      CashflowCharts.tsx
      RecentJobOpenings.tsx
      printReport.ts        # Helper logic (print, formatting)
      index.ts              # Barrel export
  ```
- **Global Components**: Only truly reusable, multi-page components belong in the root `components/` folder (e.g., `components/Modal.tsx`, `components/DataTable.tsx`).

## 3. Clear Decomposition Guidelines
When a component grows large, decompose it by logical concerns:
1. **Header & Actions**: Title, search, action buttons, filters.
2. **Metric & KPI Grids**: Cards displaying aggregations or quick stats.
3. **Charts & Visualizations**: Chart.js or canvas widgets with their options.
4. **Data Lists & Feeds**: Feeds, tables, or item rows.
5. **Modals & Drawers**: Creation, editing, confirmation dialogs.
6. **Non-UI Helpers**: Document printing, heavy data transformers, or complex SVG/canvas exporters should be extracted into standalone `.ts` helper files.

## 4. Barrel Exports & Props Typing
- Always provide an `index.ts` in the colocated `components/` folder for clean imports in `page.tsx`.
- Every sub-component must have an explicit, typed TypeScript interface for its props (e.g., `interface FinancialKpiCardsProps`).
