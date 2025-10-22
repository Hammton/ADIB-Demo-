/**
 * Unit Tests for OData Query Builder
 * 
 * Phase 1 - Task 1.5
 * Status: ✅ IMPLEMENTED
 */

import { buildODataQuery } from '@/services/abacus/odataBuilder';

describe('ODataQueryBuilder', () => {
  describe('simple filters', () => {
    test('builds simple equality filter', () => {
      const query = buildODataQuery()
        .filterEq('Name', 'TestApp')
        .build();
      
      expect(query).toBe("?$filter=Name eq 'TestApp'");
    });

    test('builds numeric equality filter', () => {
      const query = buildODataQuery()
        .filterEq('EEID', 123)
        .build();
      
      expect(query).toBe('?$filter=EEID eq 123');
    });

    test('builds not-equal filter', () => {
      const query = buildODataQuery()
        .filterNe('Status', 'Inactive')
        .build();
      
      expect(query).toBe("?$filter=Status ne 'Inactive'");
    });

    test('builds contains filter', () => {
      const query = buildODataQuery()
        .filterContains('Name', 'App')
        .build();
      
      expect(query).toBe("?$filter=contains(Name, 'App')");
    });

    test('builds startsWith filter', () => {
      const query = buildODataQuery()
        .filterStartsWith('Name', 'Test')
        .build();
      
      expect(query).toBe("?$filter=startswith(Name, 'Test')");
    });

    test('builds greater than filter', () => {
      const query = buildODataQuery()
        .filterGt('EEID', 100)
        .build();
      
      expect(query).toBe('?$filter=EEID gt 100');
    });

    test('builds less than filter', () => {
      const query = buildODataQuery()
        .filterLt('EEID', 1000)
        .build();
      
      expect(query).toBe('?$filter=EEID lt 1000');
    });

    test('builds greater than or equal filter', () => {
      const query = buildODataQuery()
        .filterGe('EEID', 100)
        .build();
      
      expect(query).toBe('?$filter=EEID ge 100');
    });

    test('builds less than or equal filter', () => {
      const query = buildODataQuery()
        .filterLe('EEID', 1000)
        .build();
      
      expect(query).toBe('?$filter=EEID le 1000');
    });
  });

  describe('multiple filters', () => {
    test('builds multiple filters with AND', () => {
      const query = buildODataQuery()
        .filterEq('ComponentTypeName', 'Application')
        .filterEq('ArchitectureName', 'Production')
        .build();
      
      expect(query).toBe(
        "?$filter=ComponentTypeName eq 'Application' and ArchitectureName eq 'Production'"
      );
    });

    test('combines different filter types', () => {
      const query = buildODataQuery()
        .filterEq('ComponentTypeName', 'Application')
        .filterContains('Name', 'Test')
        .filterGt('EEID', 100)
        .build();
      
      expect(query).toContain("ComponentTypeName eq 'Application'");
      expect(query).toContain("contains(Name, 'Test')");
      expect(query).toContain('EEID gt 100');
      expect(query).toContain(' and ');
    });
  });

  describe('expand', () => {
    test('builds expand with single relation', () => {
      const query = buildODataQuery()
        .expand('Properties')
        .build();
      
      expect(query).toBe('?$expand=Properties');
    });

    test('builds expand with multiple relations', () => {
      const query = buildODataQuery()
        .expand('Properties', 'ComponentType')
        .build();
      
      expect(query).toBe('?$expand=Properties,ComponentType');
    });

    test('builds expand with chained calls', () => {
      const query = buildODataQuery()
        .expand('Properties')
        .expand('ComponentType')
        .build();
      
      expect(query).toBe('?$expand=Properties,ComponentType');
    });
  });

  describe('select', () => {
    test('builds select with single field', () => {
      const query = buildODataQuery()
        .select('EEID')
        .build();
      
      expect(query).toBe('?$select=EEID');
    });

    test('builds select with multiple fields', () => {
      const query = buildODataQuery()
        .select('EEID', 'Name', 'Description')
        .build();
      
      expect(query).toBe('?$select=EEID,Name,Description');
    });
  });

  describe('pagination', () => {
    test('builds top', () => {
      const query = buildODataQuery()
        .top(10)
        .build();
      
      expect(query).toBe('?$top=10');
    });

    test('builds skip', () => {
      const query = buildODataQuery()
        .skip(20)
        .build();
      
      expect(query).toBe('?$skip=20');
    });

    test('builds top and skip together', () => {
      const query = buildODataQuery()
        .skip(20)
        .top(10)
        .build();
      
      expect(query).toContain('$top=10');
      expect(query).toContain('$skip=20');
    });

    test('throws error on negative top value', () => {
      expect(() => {
        buildODataQuery().top(-1);
      }).toThrow('top() value must be non-negative');
    });

    test('throws error on negative skip value', () => {
      expect(() => {
        buildODataQuery().skip(-1);
      }).toThrow('skip() value must be non-negative');
    });
  });

  describe('orderBy', () => {
    test('builds orderBy ascending', () => {
      const query = buildODataQuery()
        .orderBy('Name', 'asc')
        .build();
      
      expect(query).toBe('?$orderby=Name asc');
    });

    test('builds orderBy descending', () => {
      const query = buildODataQuery()
        .orderBy('Name', 'desc')
        .build();
      
      expect(query).toBe('?$orderby=Name desc');
    });

    test('defaults to ascending when direction not specified', () => {
      const query = buildODataQuery()
        .orderBy('Name')
        .build();
      
      expect(query).toBe('?$orderby=Name asc');
    });
  });

  describe('complex queries', () => {
    test('builds query with all options', () => {
      const query = buildODataQuery()
        .filterEq('ComponentTypeName', 'Application')
        .expand('Properties')
        .select('EEID', 'Name')
        .orderBy('Name', 'asc')
        .top(10)
        .skip(5)
        .build();
      
      expect(query).toContain('$filter=ComponentTypeName eq \'Application\'');
      expect(query).toContain('$expand=Properties');
      expect(query).toContain('$select=EEID,Name');
      expect(query).toContain('$orderby=Name asc');
      expect(query).toContain('$top=10');
      expect(query).toContain('$skip=5');
    });

    test('builds complex filter with property any()', () => {
      const query = buildODataQuery()
        .filterAny('Properties', "p.Type eq 'Lifecycle' and p.Value eq 'Active'")
        .build();
      
      expect(query).toBe(
        "?$filter=Properties/any(p: p.Type eq 'Lifecycle' and p.Value eq 'Active')"
      );
    });

    test('combines regular filter with any() filter', () => {
      const query = buildODataQuery()
        .filterEq('ArchitectureName', 'Production')
        .filterAny('Properties', "p.Type eq 'Lifecycle' and p.Value eq 'Retire'")
        .expand('Properties', 'ComponentType')
        .build();
      
      expect(query).toContain("ArchitectureName eq 'Production'");
      expect(query).toContain("Properties/any(p: p.Type eq 'Lifecycle' and p.Value eq 'Retire')");
      expect(query).toContain('$expand=Properties,ComponentType');
    });
  });

  describe('string escaping', () => {
    test('escapes single quotes in string values', () => {
      const query = buildODataQuery()
        .filterEq('Name', "O'Brien's App")
        .build();
      
      expect(query).toBe("?$filter=Name eq 'O''Brien''s App'");
    });

    test('escapes single quotes in contains filter', () => {
      const query = buildODataQuery()
        .filterContains('Name', "O'Brien")
        .build();
      
      expect(query).toBe("?$filter=contains(Name, 'O''Brien')");
    });

    test('handles multiple single quotes', () => {
      const query = buildODataQuery()
        .filterEq('Name', "It's a 'test'")
        .build();
      
      expect(query).toBe("?$filter=Name eq 'It''s a ''test'''");
    });
  });

  describe('buildUrl', () => {
    test('builds URL with query string', () => {
      const url = buildODataQuery()
        .filterEq('Name', 'Test')
        .buildUrl('/Components');
      
      expect(url).toBe("/Components?$filter=Name eq 'Test'");
    });

    test('builds URL without query string when no filters', () => {
      const url = buildODataQuery()
        .buildUrl('/Components');
      
      expect(url).toBe('/Components');
    });
  });

  describe('empty query', () => {
    test('returns empty string when no options specified', () => {
      const query = buildODataQuery().build();
      
      expect(query).toBe('');
    });
  });

  describe('raw filter', () => {
    test('allows raw filter expression', () => {
      const query = buildODataQuery()
        .filter("Name eq 'Test' or Name eq 'Demo'")
        .build();
      
      expect(query).toBe("?$filter=Name eq 'Test' or Name eq 'Demo'");
    });

    test('combines raw filter with typed filters', () => {
      const query = buildODataQuery()
        .filterEq('ComponentTypeName', 'Application')
        .filter("(Name eq 'Test' or Name eq 'Demo')")
        .build();
      
      expect(query).toContain("ComponentTypeName eq 'Application'");
      expect(query).toContain("(Name eq 'Test' or Name eq 'Demo')");
      expect(query).toContain(' and ');
    });
  });

  describe('method chaining', () => {
    test('supports fluent interface', () => {
      const builder = buildODataQuery();
      
      expect(builder.filterEq('Name', 'Test')).toBe(builder);
      expect(builder.expand('Properties')).toBe(builder);
      expect(builder.top(10)).toBe(builder);
    });
  });
});
