/**
 * OData Query Builder
 * Type-safe builder for constructing OData V4 query strings
 * 
 * Phase 1 - Task 1.5
 * Status: ✅ IMPLEMENTED
 */

/**
 * OData Query Builder
 * Provides a fluent API for building OData V4 query strings
 * 
 * @example
 * const query = buildODataQuery()
 *   .filterEq('ComponentTypeName', 'Application')
 *   .expand('Properties', 'ComponentType')
 *   .top(10)
 *   .build();
 * // Result: ?$filter=ComponentTypeName eq 'Application'&$expand=Properties,ComponentType&$top=10
 */
export class ODataQueryBuilder {
  private filters: string[] = [];
  private expansions: string[] = [];
  private selections: string[] = [];
  private topValue?: number;
  private skipValue?: number;
  private orderByValue?: string;

  /**
   * Add a raw filter expression
   * @param condition - OData filter condition
   * @returns this for chaining
   */
  filter(condition: string): this {
    this.filters.push(condition);
    return this;
  }

  /**
   * Add an equality filter
   * @param field - Field name
   * @param value - Value to compare (string or number)
   * @returns this for chaining
   * 
   * @example
   * .filterEq('Name', 'TestApp')
   * // Result: Name eq 'TestApp'
   */
  filterEq(field: string, value: string | number): this {
    if (typeof value === 'string') {
      const escapedValue = this.escapeString(value);
      this.filters.push(`${field} eq '${escapedValue}'`);
    } else {
      this.filters.push(`${field} eq ${value}`);
    }
    return this;
  }

  /**
   * Add a not-equal filter
   * @param field - Field name
   * @param value - Value to compare
   * @returns this for chaining
   */
  filterNe(field: string, value: string | number): this {
    if (typeof value === 'string') {
      const escapedValue = this.escapeString(value);
      this.filters.push(`${field} ne '${escapedValue}'`);
    } else {
      this.filters.push(`${field} ne ${value}`);
    }
    return this;
  }

  /**
   * Add a contains filter (substring search)
   * @param field - Field name
   * @param value - Substring to search for
   * @returns this for chaining
   * 
   * @example
   * .filterContains('Name', 'App')
   * // Result: contains(Name, 'App')
   */
  filterContains(field: string, value: string): this {
    const escapedValue = this.escapeString(value);
    this.filters.push(`contains(${field}, '${escapedValue}')`);
    return this;
  }

  /**
   * Add a startsWith filter
   * @param field - Field name
   * @param value - Prefix to search for
   * @returns this for chaining
   */
  filterStartsWith(field: string, value: string): this {
    const escapedValue = this.escapeString(value);
    this.filters.push(`startswith(${field}, '${escapedValue}')`);
    return this;
  }

  /**
   * Add an any() filter for collections (e.g., Properties)
   * @param collection - Collection name (e.g., 'Properties')
   * @param condition - Condition to apply to collection items (use 'p.' prefix for fields)
   * @returns this for chaining
   * 
   * @example
   * .filterAny('Properties', "p.Type eq 'Lifecycle' and p.Value eq 'Active'")
   * // Result: Properties/any(p: p.Type eq 'Lifecycle' and p.Value eq 'Active')
   */
  filterAny(collection: string, condition: string): this {
    this.filters.push(`${collection}/any(p: ${condition})`);
    return this;
  }

  /**
   * Add greater than filter
   * @param field - Field name
   * @param value - Value to compare
   * @returns this for chaining
   */
  filterGt(field: string, value: number): this {
    this.filters.push(`${field} gt ${value}`);
    return this;
  }

  /**
   * Add greater than or equal filter
   * @param field - Field name
   * @param value - Value to compare
   * @returns this for chaining
   */
  filterGe(field: string, value: number): this {
    this.filters.push(`${field} ge ${value}`);
    return this;
  }

  /**
   * Add less than filter
   * @param field - Field name
   * @param value - Value to compare
   * @returns this for chaining
   */
  filterLt(field: string, value: number): this {
    this.filters.push(`${field} lt ${value}`);
    return this;
  }

  /**
   * Add less than or equal filter
   * @param field - Field name
   * @param value - Value to compare
   * @returns this for chaining
   */
  filterLe(field: string, value: number): this {
    this.filters.push(`${field} le ${value}`);
    return this;
  }

  /**
   * Expand related entities
   * @param relations - One or more relation names to expand
   * @returns this for chaining
   * 
   * @example
   * .expand('Properties', 'ComponentType')
   * // Result: $expand=Properties,ComponentType
   */
  expand(...relations: string[]): this {
    this.expansions.push(...relations);
    return this;
  }

  /**
   * Select specific fields
   * @param fields - One or more field names to select
   * @returns this for chaining
   * 
   * @example
   * .select('EEID', 'Name', 'Description')
   * // Result: $select=EEID,Name,Description
   */
  select(...fields: string[]): this {
    this.selections.push(...fields);
    return this;
  }

  /**
   * Limit number of results
   * @param count - Maximum number of results
   * @returns this for chaining
   * 
   * @example
   * .top(10)
   * // Result: $top=10
   */
  top(count: number): this {
    if (count < 0) {
      throw new Error('top() value must be non-negative');
    }
    this.topValue = count;
    return this;
  }

  /**
   * Skip number of results (for pagination)
   * @param count - Number of results to skip
   * @returns this for chaining
   * 
   * @example
   * .skip(20)
   * // Result: $skip=20
   */
  skip(count: number): this {
    if (count < 0) {
      throw new Error('skip() value must be non-negative');
    }
    this.skipValue = count;
    return this;
  }

  /**
   * Order results by field
   * @param field - Field name to order by
   * @param direction - Sort direction ('asc' or 'desc')
   * @returns this for chaining
   * 
   * @example
   * .orderBy('Name', 'asc')
   * // Result: $orderby=Name asc
   */
  orderBy(field: string, direction: 'asc' | 'desc' = 'asc'): this {
    this.orderByValue = `${field} ${direction}`;
    return this;
  }

  /**
   * Build the final OData query string
   * @returns OData query string (e.g., '?$filter=...&$expand=...')
   * 
   * @example
   * const query = buildODataQuery()
   *   .filterEq('ComponentTypeName', 'Application')
   *   .expand('Properties')
   *   .top(10)
   *   .build();
   * // Returns: '?$filter=ComponentTypeName eq 'Application'&$expand=Properties&$top=10'
   */
  build(): string {
    const parts: string[] = [];

    // Add filter
    if (this.filters.length > 0) {
      const filterString = this.filters.join(' and ');
      parts.push(`$filter=${filterString}`);
    }

    // Add expand
    if (this.expansions.length > 0) {
      parts.push(`$expand=${this.expansions.join(',')}`);
    }

    // Add select
    if (this.selections.length > 0) {
      parts.push(`$select=${this.selections.join(',')}`);
    }

    // Add orderby
    if (this.orderByValue) {
      parts.push(`$orderby=${this.orderByValue}`);
    }

    // Add top
    if (this.topValue !== undefined) {
      parts.push(`$top=${this.topValue}`);
    }

    // Add skip
    if (this.skipValue !== undefined) {
      parts.push(`$skip=${this.skipValue}`);
    }

    // Return empty string if no query parameters
    if (parts.length === 0) {
      return '';
    }

    return `?${parts.join('&')}`;
  }

  /**
   * Build URL with query string
   * @param baseEndpoint - Base endpoint (e.g., '/Components')
   * @returns Full endpoint with query string
   * 
   * @example
   * const url = buildODataQuery()
   *   .filterEq('Name', 'Test')
   *   .buildUrl('/Components');
   * // Returns: '/Components?$filter=Name eq 'Test''
   */
  buildUrl(baseEndpoint: string): string {
    const query = this.build();
    return `${baseEndpoint}${query}`;
  }

  /**
   * Escape single quotes in string values for OData
   * @private
   */
  private escapeString(value: string): string {
    // In OData, single quotes are escaped by doubling them
    return value.replace(/'/g, "''");
  }
}

/**
 * Create a new OData query builder
 * 
 * @returns New ODataQueryBuilder instance
 * 
 * @example
 * const query = buildODataQuery()
 *   .filterEq('ComponentTypeName', 'Application')
 *   .expand('Properties')
 *   .top(10)
 *   .build();
 */
export function buildODataQuery(): ODataQueryBuilder {
  return new ODataQueryBuilder();
}
