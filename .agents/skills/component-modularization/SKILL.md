---
name: component-modularization
description: Guidelines, heuristics, step-by-step procedures, and boilerplates for decomposing large monolithic React/Next.js components into maintainable, colocated sub-components.
---

# Component Modularization Skill

Use this skill when implementing new complex views, reviewing large React components, or refactoring existing pages whose line count exceeds 200–250 lines or mixes multiple architectural responsibilities.

---

## 1. When to Modularize (Heuristics)

A component should be broken down into sub-components if any of the following apply:
1. **Line Count**: The file exceeds **200–250 lines** of code.
2. **Multiple UI Concerns**: The component renders headers, KPI grids, multiple charts, interactive tables, modals, and print dossiers all in a single file.
3. **Complex Local State**: Multiple unrelated `useState` hooks or event handlers cluttering the top-level scope.
4. **Heavy Inline Utilities**: Inline print templates (e.g. `window.open` HTML generators), chart configuration objects, or complex string parsers defined inside the React component.

---

## 2. Target Colocation Structure

Place route-specific sub-components into a dedicated `components/` directory under that route:

```text
app/(protected)/<feature>/
├── page.tsx                    # Main orchestrator (~100-180 lines)
└── components/                 # Colocated sub-components
    ├── <Feature>Header.tsx     # Title, search bar, primary action buttons
    ├── <Feature>KpiCards.tsx   # Stat summaries and metric cards
    ├── <Feature>Charts.tsx     # Line, bar, or donut visualization widgets
    ├── <Feature>Table.tsx      # Main data table or list presentation
    ├── <Feature>Drawer.tsx     # Sliding panel or details drawer
    ├── <Feature>Modal.tsx      # Create / edit / confirm modals
    ├── printReport.ts          # Heavy print / export formatting helpers
    └── index.ts                # Clean barrel export for the route
```

> [!NOTE]
> Global or multi-feature components (e.g., `Modal.tsx`, `ConfirmModal.tsx`, `DataTable.tsx`) live in the root `components/` directory. Only components unique to `<feature>` belong in `app/(protected)/<feature>/components/`.

---

## 3. Step-by-Step Refactoring Workflow

### Step 1: Identify Functional Blocks
Divide the monolithic JSX into distinct sections:
- **Header Section**: Page title, breadcrumbs, `Refresh`, `Create`, `Print` triggers.
- **Metric Cards**: Aggregated numbers, KPI cards, badge strips.
- **Charts**: Any `react-chartjs-2`, SVG, or canvas components with their options.
- **Data Lists / Tables**: Tables, recent items, activity streams.
- **Modals / Dialogs**: Formik forms, confirmation dialogs.
- **Heavy Utilities**: Print document HTML writers, CSV exporters.

### Step 2: Extract Sub-Components with Typed Props
Create each sub-component file inside `<feature>/components/`:
```tsx
"use client";

import { DashboardMetrics } from "@/services/dashboardService";

interface FinancialKpiCardsProps {
  metrics: DashboardMetrics;
  currencySymbol: string;
}

export default function FinancialKpiCards({
  metrics,
  currencySymbol,
}: FinancialKpiCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Self-contained card rendering */}
    </div>
  );
}
```

### Step 3: Extract Non-UI Utilities
Extract document generators or complex data formatting into dedicated `.ts` files:
```ts
// app/(protected)/<feature>/components/printReport.ts
export const generatePrintDossier = (data: FeatureData) => {
  const printWindow = window.open("", "_blank");
  // Build and print HTML
};
```

### Step 4: Create Barrel Export (`index.ts`)
```ts
// app/(protected)/<feature>/components/index.ts
export { default as FeatureHeader } from "./FeatureHeader";
export { default as FeatureKpiCards } from "./FeatureKpiCards";
export { default as FeatureCharts } from "./FeatureCharts";
export { default as FeatureTable } from "./FeatureTable";
export { generatePrintDossier } from "./printReport";
```

### Step 5: Convert `page.tsx` into a Clean Orchestrator
The main `page.tsx` should only be responsible for:
1. Fetching data (via Redux thunks or service hooks).
2. Evaluating RBAC permissions (`usePermission()`).
3. Managing top-level modals / dialog open states.
4. Rendering the colocated sub-components with permission gating.

Example:
```tsx
"use client";

import { useEffect, useState } from "react";
import { usePermission } from "@/hooks/usePermission";
import {
  FeatureHeader,
  FeatureKpiCards,
  FeatureCharts,
  FeatureTable,
  generatePrintDossier,
} from "./components";

export default function FeaturePage() {
  const { hasPermission } = usePermission();
  const canRead = hasPermission("feature:read");
  const [data, setData] = useState(null);

  return (
    <div className="w-full space-y-6 pb-8">
      <FeatureHeader onRefresh={loadData} onPrint={() => generatePrintDossier(data)} />
      <FeatureKpiCards data={data} />
      <FeatureCharts data={data} />
      <FeatureTable data={data} />
    </div>
  );
}
```

---

## 4. Verification Checklist

Always run the following checks after modularizing components:
- [ ] **Type Safety**: Run `npx tsc --noEmit` to confirm zero unused variables or missing prop types.
- [ ] **Dark Mode Styling**: Ensure all extracted sub-components include `dark:` Tailwind classes.
- [ ] **Permission Gating**: Ensure sensitive sub-blocks (salary, users, logs) are still gated by their respective RBAC permissions.
- [ ] **Colocation**: Verify no feature-specific components were dumped in the global `components/` folder.
