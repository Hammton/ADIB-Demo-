/**
 * ABACUS TypeScript Type Definitions
 * Based on ABACUS REST API documentation
 * 
 * Phase 1 - Task 1.6
 * Status: 🔄 IN PROGRESS (Token types complete)
 */

// ============================================
// Authentication Types
// ============================================

/**
 * OAuth2 token response from ABACUS API
 */
export interface AbacusTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

// ============================================
// Component Types
// ============================================

export interface AbacusComponent {
  EEID: number;
  Name: string;
  Description?: string;
  ComponentTypeName?: string;
  ArchitectureName?: string;
  HierarchyPath?: string;
  Created?: string;
  CreatedBy?: string;
  Modified?: string;
  ModifiedBy?: string;
  BaselineElementEEID?: number;
  Properties?: AbacusProperty[];
  ComponentType?: AbacusComponentType;
  IncomingConnections?: AbacusConnection[];
  OutgoingConnections?: AbacusConnection[];
  Children?: AbacusComponent[];
}

export interface AbacusConnection {
  EEID: number;
  Name: string;
  Description?: string;
  ConnectionTypeName?: string;
  ArchitectureName?: string;
  HierarchyPath?: string;
  SourceComponentEEID?: number;
  SinkComponentEEID?: number;
  Created?: string;
  CreatedBy?: string;
  Modified?: string;
  ModifiedBy?: string;
  Properties?: AbacusProperty[];
  SourceComponent?: AbacusComponent;
  SinkComponent?: AbacusComponent;
}

export interface AbacusArchitecture {
  EEID: number;
  Name: string;
  Description?: string;
  Components?: AbacusComponent[];
  Properties?: AbacusProperty[];
  Standards?: AbacusStandard[];
  SyncWithServiceNow?: boolean;
  SyncWithTechnopedia?: boolean;
}

export interface AbacusProperty {
  Identifier?: string;
  Type: string;
  Name: string;
  Value: string;
  Unit?: string;
  DataType?: string;
  DataTypeEnforcement?: string;
  Description?: string;
  Modified?: string;
  ModifiedBy?: string;
}

export interface AbacusComponentType {
  EEID: number;
  Name: string;
  Description?: string;
  DefaultHierarchyPath?: string[];
  Properties?: AbacusProperty[];
  Standards?: AbacusStandard[];
  SyncWithServiceNow?: boolean;
  SyncWithTechnopedia?: boolean;
}

export interface AbacusConnectionType {
  EEID: number;
  Name: string;
  Description?: string;
  Properties?: AbacusProperty[];
}

export interface AbacusStandard {
  EEID: number;
  Name: string;
  Description?: string;
  Properties?: AbacusProperty[];
  SyncWithServiceNow?: boolean;
  SyncWithTechnopedia?: boolean;
}

// ============================================
// OData Response Types
// ============================================

export interface ODataResponse<T> {
  value: T[];
  '@odata.count'?: number;
  '@odata.nextLink'?: string;
}
