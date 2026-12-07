# DataTable Rule

When a user requests a table to display data, or you are designing a dashboard view that lists entities:
1. **Never** use raw `<table>` HTML tags.
2. **Always** use the reusable `DataTable` component located at `components/DataTable.tsx`.
3. If the table requires sorting, pagination, or searching, do not implement these manually; the `DataTable` handles them automatically via `@tanstack/react-table`.

Consult the `data-table` skill (`.agents/skills/data-table/SKILL.md`) for an example of how to implement it.
