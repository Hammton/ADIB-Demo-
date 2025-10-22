/**
 * ABACUS Tools Export
 * Registers all ABACUS tools with Thesys C1
 * 
 * Phase 2 - Task 2.9
 * Status: ✅ COMPLETE (8/8 tools registered)
 */

import { zodToJsonSchema } from 'zod-to-json-schema';
import * as toolDefs from './toolDefs';
import * as schemas from './schemas';

/**
 * ABACUS tools for Thesys C1
 * These tools allow the AI to query enterprise architecture data
 */
export const abacusTools = [
  // ============================================
  // Discovery Tools (Tier 1)
  // ============================================
  {
    type: 'function' as const,
    function: {
      name: 'get_all_architectures',
      description: 'Get a list of all architectures in the ABACUS model. Use this first to discover available architectures.',
      parameters: zodToJsonSchema(schemas.getAllArchitecturesSchema),
      function: toolDefs.get_all_architectures,
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_component_types',
      description: 'Get a list of all component types available (e.g., Application, Database, Server). Use this to discover what types of components exist.',
      parameters: zodToJsonSchema(schemas.getComponentTypesSchema),
      function: toolDefs.get_component_types,
    },
  },
  
  // ============================================
  // Query Tools (Tier 2)
  // ============================================
  {
    type: 'function' as const,
    function: {
      name: 'query_components',
      description: 'Query components with flexible filters. Can filter by component type, architecture, and property values. This is the main tool for searching components.',
      parameters: zodToJsonSchema(schemas.queryComponentsSchema),
      function: toolDefs.query_components,
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_component_details',
      description: 'Get detailed information about a specific component by EEID. Includes all properties, type information, and connections.',
      parameters: zodToJsonSchema(schemas.getComponentDetailsSchema),
      function: toolDefs.get_component_details,
    },
  },
  
  // ============================================
  // Relationship Tools (Tier 3)
  // ============================================
  {
    type: 'function' as const,
    function: {
      name: 'get_component_connections',
      description: 'Get connections for a component. Can retrieve incoming connections (dependencies), outgoing connections, or both. Useful for impact analysis.',
      parameters: zodToJsonSchema(schemas.getComponentConnectionsSchema),
      function: toolDefs.get_component_connections,
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_architecture_components',
      description: 'Get all components in a specific architecture. Optionally filter by component type.',
      parameters: zodToJsonSchema(schemas.getArchitectureComponentsSchema),
      function: toolDefs.get_architecture_components,
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_components_by_property',
      description: 'Find components by specific property values. Useful for queries like "Which components are being retired?" or "Find components without owners".',
      parameters: zodToJsonSchema(schemas.getComponentsByPropertySchema),
      function: toolDefs.get_components_by_property,
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_component_hierarchy',
      description: 'Get component hierarchy including parent architecture and child components. Useful for understanding component structure.',
      parameters: zodToJsonSchema(schemas.getComponentHierarchySchema),
      function: toolDefs.get_component_hierarchy,
    },
  },
];
