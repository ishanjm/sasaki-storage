---
name: data-table
description: Guidelines and examples for implementing tables using the reusable DataTable component.
---

# DataTable Implementation Guide

Whenever you need to render a table of data, use the `DataTable` component located at `components/DataTable.tsx`. This component wraps `@tanstack/react-table` and automatically provides:
- Global text searching
- Column sorting
- Pagination
- (Optional) Column-specific search

## Implementation Pattern

### 1. Define Columns
Use `useMemo` to define your columns with `ColumnDef` from `@tanstack/react-table`. 

```tsx
import { useMemo } from 'react';
import { ColumnDef } from '@tanstack/react-table';

// Example columns for a 'Product' entity
const columns = useMemo<ColumnDef<any, any>[]>(() => [
  {
    accessorKey: 'name',
    header: 'Product Name',
  },
  {
    accessorKey: 'price',
    header: 'Price',
    cell: (info) => `$${info.getValue() as number}`
  },
  {
    id: 'actions',
    header: 'Actions',
    enableSorting: false, // Actions shouldn't be sortable
    enableColumnFilter: false,
    cell: ({ row }) => (
      <button onClick={() => edit(row.original.id)}>Edit</button>
    )
  }
], []);
```

### 2. Render the DataTable

Import the component and pass the data and columns.

```tsx
import { DataTable } from '@/components/DataTable';

// Inside component:
return (
  <div className="p-4">
    <DataTable 
      data={products} 
      columns={columns} 
      enableColumnSearch={false} // Optional
    />
  </div>
);
```
