/**
 * ABACUS Tool Schemas
 * Zod schemas for tool parameter validation
 * 
 * Phase 2 - Tasks 2.1-2.8
 * Status: ✅ COMPLETE (8/8 schemas)
 */

import { z } from 'zod';

// ============================================
// Task 2.1: get_all_architectures
// ============================================
export const getAllArchitecturesSchema = z.object({});

// ============================================
// Task 2.2: get_component_types
// ============================================
export const getComponentTypesSchema = z.object({});

// ============================================
// Task 2.3: query_components
// ============================================
export const queryComponentsSchema = z.object({
  component_type: z.string().optional().describe('Filter by component type name (e.g., "Application", "Database")'),
  architecture_name: z.string().optional().describe('Filter by architecture name (e.g., "Production")'),
  property_filters: z.array(z.object({
    type: z.string().describe('Property type (e.g., "Lifecycle")'),
    name: z.string().describe('Property name (e.g., "Status")'),
    value: z.string().describe('Property value (e.g., "Active")'),
  })).optional().describe('Filter by property values'),
  include_properties: z.boolean().default(true).describe('Include component properties in response'),
  include_connections: z.boolean().default(false).describe('Include component connections in response'),
  limit: z.number().default(50).describe('Maximum number of results to return'),
});

// ============================================
// Task 2.4: get_component_details
// ============================================
export const getComponentDetailsSchema = z.object({
  eeid: z.number().describe('EEID of the component to retrieve'),
});

// ============================================
// Task 2.5: get_component_connections
// ============================================
export const getComponentConnectionsSchema = z.object({
  eeid: z.number().describe('EEID of the component'),
  direction: z.enum(['incoming', 'outgoing', 'both']).default('both').describe('Direction of connections to retrieve'),
  include_details: z.boolean().default(true).describe('Include source and sink component details'),
});

// ============================================
// Task 2.6: get_architecture_components
// ============================================
export const getArchitectureComponentsSchema = z.object({
  architecture_name: z.string().describe('Name of the architecture'),
  component_type: z.string().optional().describe('Optional: Filter by component type'),
  include_properties: z.boolean().default(true).describe('Include component properties'),
});

// ============================================
// Task 2.7: get_components_by_property
// ============================================
export const getComponentsByPropertySchema = z.object({
  property_type: z.string().describe('Property type (e.g., "Lifecycle")'),
  property_name: z.string().describe('Property name (e.g., "Status")'),
  property_value: z.string().describe('Property value to search for (e.g., "Retire")'),
  component_type: z.string().optional().describe('Optional: Filter by component type'),
  architecture_name: z.string().optional().describe('Optional: Filter by architecture'),
});

// ============================================
// Task 2.8: get_component_hierarchy
// ============================================
export const getComponentHierarchySchema = z.object({
  eeid: z.number().describe('EEID of the component'),
  include_children: z.boolean().default(true).describe('Include child components'),
  include_parent: z.boolean().default(true).describe('Include parent architecture'),
});
