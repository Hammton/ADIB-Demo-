/**
 * ABACUS Tool Definitions
 * Implementation of all ABACUS query tools
 * 
 * Phase 2 - Tasks 2.1-2.8
 * Status: 🔄 IN PROGRESS
 */

import { z } from 'zod';
import { abacusClient } from '@/services/abacus/client';
import { buildODataQuery } from '@/services/abacus/odataBuilder';
import type {
  AbacusArchitecture,
  AbacusComponentType,
  AbacusComponent,
  AbacusConnection,
  ODataResponse
} from '@/types/abacus';
import * as schemas from './schemas';

// Helper function to parse params if they come as a string
function parseParams<T>(params: T | string): T {
  return typeof params === 'string' ? JSON.parse(params) : params;
}

// Simple in-memory cache for frequently accessed data
const cache = {
  architectures: null as AbacusArchitecture[] | null,
  architecturesExpiry: 0,
  componentTypes: null as AbacusComponentType[] | null,
  componentTypesExpiry: 0,
  CACHE_TTL: 5 * 60 * 1000, // 5 minutes
};

function isCacheValid(expiry: number): boolean {
  return Date.now() < expiry;
}

// ============================================
// Task 2.1: get_all_architectures
// ============================================

/**
 * Get a list of all architectures in the ABACUS model
 * This is typically the first tool to call when exploring the data
 */
export async function get_all_architectures(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _params: z.infer<typeof schemas.getAllArchitecturesSchema>
) {
  console.log('[ABACUS Tool] get_all_architectures called - ADIB ONLY MODE');

  // Check cache first
  if (cache.architectures && isCacheValid(cache.architecturesExpiry)) {
    console.log('[ABACUS Tool] ✅ Returning cached ADIB architecture');
    return cache.architectures;
  }

  // Fetch from API
  const data = await abacusClient.get<ODataResponse<AbacusArchitecture>>(
    '/AllArchitectures'
  );

  // Filter to ONLY ADIB architecture
  const result = data.value
    .filter(arch => arch.Name.includes('ADIB') || arch.Name.includes('EA4.0'))
    .map(arch => ({
      EEID: arch.EEID,
      Name: arch.Name,
      Description: arch.Description || '',
    }));

  // Cache the result
  cache.architectures = result;
  cache.architecturesExpiry = Date.now() + cache.CACHE_TTL;
  console.log('[ABACUS Tool] 💾 Cached ADIB architecture for 5 minutes');

  return result;
}

// ============================================
// Task 2.2: get_component_types
// ============================================

/**
 * Get a list of all component types available in the model
 * Useful for discovering what types of components exist
 */
export async function get_component_types(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _params: z.infer<typeof schemas.getComponentTypesSchema>
) {
  console.log('[ABACUS Tool] get_component_types called');

  const data = await abacusClient.get<ODataResponse<AbacusComponentType>>(
    '/ComponentTypes'
  );

  // Return simplified list
  return data.value.map(type => ({
    EEID: type.EEID,
    Name: type.Name,
    Description: type.Description || '',
  }));
}

// ============================================
// Task 2.3: query_components
// ============================================

/**
 * Query components with flexible filters
 * This is the main tool for searching components
 */
export async function query_components(
  params: z.infer<typeof schemas.queryComponentsSchema>
) {
  console.log('[ABACUS Tool] query_components called with:', params);

  const query = buildODataQuery();

  // Add component type filter
  if (params.component_type) {
    query.filterEq('ComponentTypeName', params.component_type);
  }

  // Add architecture filter - ALWAYS default to ADIB
  const architectureName = params.architecture_name || 'Project | EA4.0 (ADIB)';
  query.filterEq('ArchitectureName', architectureName);
  console.log('[ABACUS Tool] Filtering for ADIB architecture:', architectureName);

  // Add property filters
  if (params.property_filters && params.property_filters.length > 0) {
    params.property_filters.forEach(pf => {
      query.filterAny('Properties',
        `p.Type eq '${pf.type}' and p.Name eq '${pf.name}' and p.Value eq '${pf.value}'`
      );
    });
  }

  // Add expansions
  const expansions: string[] = [];
  if (params.include_properties) {
    expansions.push('Properties');
  }
  if (params.include_connections) {
    expansions.push('IncomingConnections', 'OutgoingConnections');
  }
  if (expansions.length > 0) {
    query.expand(...expansions);
  } else {
    // Only select essential fields when no expansions needed (faster queries)
    query.select('EEID', 'Name', 'ComponentTypeName', 'ArchitectureName', 'Description');
  }

  // Add limit
  query.top(params.limit);

  const endpoint = `/Components${query.build()}`;
  const data = await abacusClient.get<ODataResponse<AbacusComponent>>(endpoint);

  return data.value;
}

// TODO: Implement remaining tools in subsequent tasks
// - get_component_details (Task 2.4)
// - get_component_connections (Task 2.5)
// - get_architecture_components (Task 2.6)
// - get_components_by_property (Task 2.7)
// - get_component_hierarchy (Task 2.8)

// ============================================
// Task 2.4: get_component_details
// ============================================

/**
 * Get detailed information about a specific component by EEID
 * Includes properties, type, and connections
 */
export async function get_component_details(
  params: z.infer<typeof schemas.getComponentDetailsSchema>
) {
  console.log('[ABACUS Tool] get_component_details called with EEID:', params.eeid);

  const query = buildODataQuery()
    .expand('Properties', 'ComponentType')
    .build();

  const endpoint = `/Components(${params.eeid})${query}`;
  const data = await abacusClient.get<AbacusComponent>(endpoint);

  return data;
}

// ============================================
// Task 2.5: get_component_connections
// ============================================

/**
 * Get connections for a specific component
 * Can retrieve incoming, outgoing, or both directions
 */
export async function get_component_connections(
  params: z.infer<typeof schemas.getComponentConnectionsSchema> | string
) {
  console.log('[ABACUS Tool] get_component_connections called:', params);
  
  // Parse params if it's a string
  const parsedParams = typeof params === 'string' ? JSON.parse(params) : params;
  
  const eeid = parsedParams.eeid;
  const direction = parsedParams.direction || 'both';

  console.log('[ABACUS Tool] EEID:', eeid, 'Direction:', direction);

  let endpoint = '';

  if (direction === 'incoming') {
    endpoint = `/Components(${eeid})/IncomingConnections`;
  } else if (direction === 'outgoing') {
    endpoint = `/Components(${eeid})/OutgoingConnections`;
  } else {
    endpoint = `/Components(${eeid})/AllConnections`;
  }

  if (parsedParams.include_details) {
    endpoint += '?$expand=SourceComponent,SinkComponent,Properties';
  }

  console.log('[ABACUS Tool] Final endpoint:', endpoint);

  const data = await abacusClient.get<ODataResponse<AbacusConnection>>(endpoint);

  return data.value || data;
}

// ============================================
// Task 2.6: get_architecture_components
// ============================================

/**
 * Get all components in a specific architecture
 * Optionally filter by component type
 */
export async function get_architecture_components(
  params: z.infer<typeof schemas.getArchitectureComponentsSchema> | string
) {
  const parsedParams = parseParams(params);
  console.log('[ABACUS Tool] get_architecture_components called:', parsedParams);

  // ALWAYS default to ADIB architecture
  const architectureName = parsedParams.architecture_name || 'Project | EA4.0 (ADIB)';
  console.log('[ABACUS Tool] Architecture name (ADIB ONLY):', architectureName);

  const query = buildODataQuery()
    .filterEq('ArchitectureName', architectureName);

  if (parsedParams.component_type) {
    query.filterEq('ComponentTypeName', parsedParams.component_type);
  }

  if (parsedParams.include_properties) {
    query.expand('Properties');
  } else {
    // Only select essential fields for faster queries
    query.select('EEID', 'Name', 'ComponentTypeName', 'ArchitectureName', 'Description');
  }

  const endpoint = `/Components${query.build()}`;
  console.log('[ABACUS Tool] Final endpoint:', endpoint);

  const data = await abacusClient.get<ODataResponse<AbacusComponent>>(endpoint);

  return data.value;
}

// ============================================
// Task 2.7: get_components_by_property
// ============================================

/**
 * Find components by specific property values
 * Useful for queries like "Which components are being retired?"
 */
export async function get_components_by_property(
  params: z.infer<typeof schemas.getComponentsByPropertySchema> | string
) {
  const parsedParams = parseParams(params);
  console.log('[ABACUS Tool] get_components_by_property called:', parsedParams);

  const propertyType = parsedParams.property_type;
  const propertyName = parsedParams.property_name;
  const propertyValue = parsedParams.property_value;

  console.log('[ABACUS Tool] Extracted values:', { propertyType, propertyName, propertyValue });

  const propertyFilter = `p/Type eq '${propertyType}' and p/Name eq '${propertyName}' and p/Value eq '${propertyValue}'`;
  console.log('[ABACUS Tool] Filter condition:', propertyFilter);

  const query = buildODataQuery()
    .filterAny('Properties', propertyFilter);

  if (parsedParams.component_type) {
    query.filterEq('ComponentTypeName', parsedParams.component_type);
  }

  // ALWAYS default to ADIB architecture
  const architectureName = parsedParams.architecture_name || 'Project | EA4.0 (ADIB)';
  query.filterEq('ArchitectureName', architectureName);
  console.log('[ABACUS Tool] Filtering for ADIB architecture:', architectureName);

  // Don't expand properties to reduce token usage
  // Only select essential fields
  query.select('EEID', 'Name', 'ComponentTypeName', 'ArchitectureName', 'Description');

  const endpoint = `/Components${query.build()}`;
  console.log('[ABACUS Tool] Final endpoint:', endpoint);

  const data = await abacusClient.get<ODataResponse<AbacusComponent>>(endpoint);

  return data.value;
}

// ============================================
// Task 2.8: get_component_hierarchy
// ============================================

/**
 * Get component hierarchy (parent and children)
 * Useful for understanding component relationships
 */
export async function get_component_hierarchy(
  params: z.infer<typeof schemas.getComponentHierarchySchema>
) {
  console.log('[ABACUS Tool] get_component_hierarchy called:', params);

  const expansions: string[] = [];

  if (params.include_children) {
    expansions.push('Children');
  }

  if (params.include_parent) {
    expansions.push('Architecture');
  }

  const query = buildODataQuery()
    .expand(...expansions)
    .build();

  const endpoint = `/Components(${params.eeid})${query}`;
  const data = await abacusClient.get<AbacusComponent>(endpoint);

  return data;
}
