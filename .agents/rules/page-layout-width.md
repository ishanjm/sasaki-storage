---
description: Layout and full-width design rules for all pages across the application.
---

# Page Layout & Full Width Rules

1. **Full Width by Default (`w-full`)**:
   - All pages in `app/(protected)/**` must take the full available width of the main content area (`w-full`).
   - Do NOT restrict page root containers with fixed or max-width constraints (such as `max-w-5xl`, `max-w-4xl`, `max-w-6xl`, `max-w-md`, `max-w-lg`, `container mx-auto`) unless explicitly requested for a specific isolated dialog or login card.

2. **Consistent Responsive Spacing**:
   - Top-level page wrappers should use `w-full space-y-6` with standard responsive padding already provided by `ProtectedLayout`.

3. **Inner Component Scaling**:
   - Grid cards, KPI blocks, data tables, and detail panels must dynamically scale to fill the full viewport width (`grid-cols-1 md:grid-cols-2 lg:grid-cols-4`, `w-full`, etc.).
