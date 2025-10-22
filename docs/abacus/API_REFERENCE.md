# ABACUS Integration API Reference

**Status:** In Progress - Phase 1  
**Last Updated:** [Date]

## Authentication

### getAbacusToken()
**Status:** TODO - Task 1.3

Returns a valid ABACUS access token (cached or fresh).

```typescript
const token = await getAbacusToken();
```

## API Client

### AbacusClient
**Status:** TODO - Task 1.4

Base client for making authenticated requests to ABACUS.

```typescript
const data = await abacusClient.get('/Components?$top=10');
```

## Query Builder

### buildODataQuery()
**Status:** TODO - Task 1.5

Creates a type-safe OData query builder.

```typescript
const query = buildODataQuery()
  .filterEq('ComponentTypeName', 'Application')
  .expand('Properties')
  .top(10)
  .build();
```

## Tools

**Status:** TODO - Phase 2

Tools will be documented as they are implemented in Phase 2.

## Types

**Status:** TODO - Task 1.6

TypeScript interfaces will be documented as they are defined.
