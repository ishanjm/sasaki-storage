# Server-Side Pagination Rule

All future services that involve listing data (e.g., fetching a collection of records for a table) MUST implement server-side pagination, sorting, and searching.

## Backend Implementation

Services must include a `get<Entity>Paginated` method.

Example pattern using Sequelize:
```typescript
export const getEntitiesPaginated = async (
  page: number = 1,
  limit: number = 10,
  search: string = '',
  sortBy: string = 'createdAt',
  sortOrder: string = 'DESC'
) => {
  const offset = (page - 1) * limit;
  const { Op } = require('sequelize');

  // Adjust search fields as necessary for the specific entity
  const whereClause = search ? {
    [Op.or]: [
      { name: { [Op.like]: `%${search}%` } },
      // ... other searchable fields
    ]
  } : {};

  const { count, rows } = await Entity.findAndCountAll({
    where: whereClause,
    order: [[sortBy, sortOrder]],
    limit,
    offset,
  });

  return {
    data: rows,
    total: count,
    page,
    totalPages: Math.ceil(count / limit)
  };
};
```

## Frontend Integration

1. The frontend API client must support passing query parameters (`page`, `limit`, `search`, `sortBy`, `sortOrder`).
2. Data tables must support toggling `serverSide` mode (using the existing `DataTable` component features).
3. The Redux slice must maintain the paginated state (`data`, `total`, `page`, `totalPages`).
