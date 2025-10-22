# ABACUS Integration Implementation Plan
## Complete Phase-by-Phase Execution Guide with Testing Checkpoints

---

# **PROJECT: Replace Financial Datasets API with ABACUS REST API**

**Project Goal:** Transform the financial analytics app into an enterprise architecture analytics platform powered by ABACUS data.

**Start Date:** [To be filled]  
**Target Completion:** 6 weeks from start  
**Current Phase:** Phase 0 (Pre-Implementation)

---

## **TABLE OF CONTENTS**

1. [Phase 0: Pre-Implementation Analysis](#phase-0-pre-implementation-analysis)
2. [Phase 1: Infrastructure Setup](#phase-1-infrastructure-setup)
3. [Phase 2: Tool Development](#phase-2-tool-development)
4. [Phase 3: AI Integration](#phase-3-ai-integration)
5. [Phase 4: UI/UX Adaptation](#phase-4-uiux-adaptation)
6. [Phase 5: Testing & Validation](#phase-5-testing--validation)
7. [Phase 6: Deployment & Monitoring](#phase-6-deployment--monitoring)
8. [Phase 7: Documentation & Handoff](#phase-7-documentation--handoff)

---

## **PHASE 0: PRE-IMPLEMENTATION ANALYSIS**
**Duration:** 3-5 days  
**Status:** ⏸️ NOT STARTED  
**Dependencies:** None  
**Blocking:** All other phases

### **Objectives:**
- Understand ABACUS data structure
- Validate authentication works
- Map user queries to ABACUS capabilities
- Define success criteria

---

### **Task 0.1: ABACUS Data Discovery**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 2 hours

**Steps:**
1. Use your Python script (`generic_abacus_confluence.py`) as reference
2. Run exploratory queries against ABACUS instance
3. Document findings

**Queries to Run:**
```bash
# Using curl or Postman

# 1. Get access token
curl -X POST https://arqitek-ae.avolutionsoftware.com/api/Token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=password&username=user.02&password=dq@engineering"

# Save token as: TOKEN="Bearer <access_token>"

# 2. List all architectures
curl -X GET "https://arqitek-ae.avolutionsoftware.com/api/AllArchitectures" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"

# 3. List all component types
curl -X GET "https://arqitek-ae.avolutionsoftware.com/api/ComponentTypes" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"

# 4. Get sample components (first 10)
curl -X GET "https://arqitek-ae.avolutionsoftware.com/api/Components?\$top=10&\$expand=Properties,ComponentType" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"

# 5. Get sample connections
curl -X GET "https://arqitek-ae.avolutionsoftware.com/api/Connections?\$top=10&\$expand=SourceComponent,SinkComponent" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

**Document in:** `docs/ABACUS_DATA_DISCOVERY.md`

**Template:**
```markdown
# ABACUS Data Discovery Report

## Date: [Date]
## Instance: https://arqitek-ae.avolutionsoftware.com/api

### Available Architectures
- [List architecture names and EEIDs]

### Available Component Types
- [List component type names and EEIDs]

### Sample Component Structure
{
  "EEID": 123,
  "Name": "Example App",
  "ComponentTypeName": "Application",
  "Properties": [
    { "Name": "Lifecycle", "Value": "Active" },
    { "Name": "Owner", "Value": "IT Team" }
  ]
}

### Common Property Types Found
- [List property types: Lifecycle, Owner, Criticality, etc.]

### Sample Connection Structure
[Document connection structure]

### Data Quality Observations
- [Note any missing data, inconsistencies, etc.]
```

**Acceptance Criteria:**
- ✅ Successfully authenticated and received token
- ✅ Retrieved at least 5 architectures
- ✅ Retrieved at least 10 component types
- ✅ Retrieved sample components with properties
- ✅ Retrieved sample connections
- ✅ Documented findings in markdown file

**Testing:**
```bash
# Validation script
node scripts/validate-abacus-access.js

# Should output:
# ✅ Authentication successful
# ✅ Found X architectures
# ✅ Found Y component types
# ✅ Found Z components
# ✅ Data structure validated
```

---

### **Task 0.2: Token Lifecycle Testing**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 1 hour

**Steps:**
1. Get access token
2. Record timestamp
3. Wait 30 minutes, test if still valid
4. Wait 1 hour, test if still valid
5. Wait 2 hours, test if still valid
6. Document expiry time

**Test Script:**
```python
# scripts/test_token_expiry.py
import time
import requests
from datetime import datetime

token = get_abacus_access_token(...)
print(f"Token obtained at: {datetime.now()}")

test_intervals = [1800, 3600, 7200, 14400]  # 30min, 1h, 2h, 4h

for interval in test_intervals:
    print(f"\nWaiting {interval/60} minutes...")
    time.sleep(interval)
    
    response = requests.get(
        "https://arqitek-ae.avolutionsoftware.com/api/Components?$top=1",
        headers={"Authorization": f"Bearer {token}"}
    )
    
    if response.status_code == 200:
        print(f"✅ Token still valid after {interval/60} minutes")
    elif response.status_code == 401:
        print(f"❌ Token expired after {interval/60} minutes")
        break
    else:
        print(f"⚠️ Unexpected status: {response.status_code}")
```

**Document in:** `docs/ABACUS_TOKEN_LIFECYCLE.md`

**Acceptance Criteria:**
- ✅ Documented exact token expiry time
- ✅ Documented token response structure
- ✅ Defined refresh strategy
- ✅ Identified if `expires_in` field exists in response

---

### **Task 0.3: User Query Mapping**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 2 hours

**Steps:**
1. List 15-20 realistic user queries for enterprise architecture
2. Map each query to required ABACUS endpoints
3. Identify required tools
4. Define expected visualizations

**Document in:** `docs/USER_QUERY_MAPPING.md`

**Example Queries to Map:**
1. Show me all Applications in Production
2. What systems depend on Database XYZ?
3. Which components are marked for retirement?
4. List all components without an assigned owner
5. Show me the most connected components
6. What's the architecture of our payment system?
7. Find all components with high criticality
8. Show me all interfaces between applications
9. Which systems are running on legacy technology?
10. What's the impact if we retire Application ABC?
11. List all databases and their connected applications
12. Show me components by lifecycle stage
13. What's the complexity of our architecture?
14. Find all components missing required properties
15. Show me the hierarchy of System XYZ

**Acceptance Criteria:**
- ✅ Documented 15+ realistic user queries
- ✅ Mapped each to ABACUS endpoints
- ✅ Identified required tools (8-10 unique tools)
- ✅ Defined visualization for each query type

---

### **Task 0.4: Success Criteria Definition**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 1 hour

**Document in:** `docs/SUCCESS_CRITERIA.md`

**Template:**
```markdown
# ABACUS Integration Success Criteria

## Functional Requirements
- [ ] User can query components by type
- [ ] User can query components by architecture
- [ ] User can query components by property values
- [ ] User can view component connections
- [ ] User can see component hierarchies
- [ ] AI generates appropriate visualizations
- [ ] Network graphs display correctly
- [ ] Tables display component properties
- [ ] Error messages are user-friendly

## Performance Requirements
- [ ] Token fetch < 500ms
- [ ] Component query < 2s
- [ ] Full response (query to UI) < 5s
- [ ] Token cache hit rate > 95%

## Quality Requirements
- [ ] Unit test coverage > 80%
- [ ] Integration tests pass 100%
- [ ] E2E tests cover 5+ user flows
- [ ] No console errors in production
- [ ] Error rate < 1%
```

**Acceptance Criteria:**
- ✅ All stakeholders reviewed and approved criteria
- ✅ Metrics are measurable
- ✅ Criteria cover functional, performance, quality, UX, and docs

---

### **Phase 0 Completion Checklist:**
- [ ] Task 0.1: Data Discovery completed
- [ ] Task 0.2: Token Lifecycle tested
- [ ] Task 0.3: User Queries mapped
- [ ] Task 0.4: Success Criteria defined
- [ ] All documentation reviewed
- [ ] Phase 0 sign-off obtained

**Phase 0 Exit Criteria:**
- ✅ ABACUS authentication validated
- ✅ Data structure understood
- ✅ 15+ user queries mapped to tools
- ✅ Success criteria agreed upon
- ✅ Ready to proceed to Phase 1

---

## **PHASE 1: INFRASTRUCTURE SETUP**
**Duration:** 5-7 days  
**Status:** ⏸️ NOT STARTED  
**Dependencies:** Phase 0 complete  
**Blocking:** Phase 2

### **Objectives:**
- Set up authentication service
- Create base API client
- Implement OData query builder
- Establish testing framework

---

### **Task 1.1: Project Structure Setup**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 1 hour

**Commands:**
```bash
# Create directory structure
mkdir -p src/services/abacus
mkdir -p src/app/tools/abacus
mkdir -p src/types/abacus
mkdir -p tests/unit/abacus
mkdir -p tests/integration/abacus
mkdir -p docs/abacus
```

**Files to Create:**
```
src/
  services/
    abacus/
      auth.ts          (Token management)
      client.ts        (API client)
      odataBuilder.ts  (Query builder)
      types.ts         (TypeScript types)
  app/
    tools/
      abacus/
        index.ts       (Tool exports)
        toolDefs.ts    (Tool implementations)
        schemas.ts     (Zod schemas)
  types/
    abacus/
      index.ts         (Shared types)
tests/
  unit/
    abacus/
      auth.test.ts
      client.test.ts
      odataBuilder.test.ts
  integration/
    abacus/
      tools.test.ts
docs/
  abacus/
    ARCHITECTURE.md
    API_REFERENCE.md
```

**Acceptance Criteria:**
- ✅ All directories created
- ✅ Dependencies installed
- ✅ TypeScript compiles without errors
- ✅ Git structure committed

---

### **Task 1.2: Environment Configuration**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 30 minutes

**File: `.env.local`**
```bash
# ============================================
# ABACUS API Configuration
# ============================================
ABACUS_TOKEN_URL=https://arqitek-ae.avolutionsoftware.com/api/Token
ABACUS_API_BASE_URL=https://arqitek-ae.avolutionsoftware.com/api
ABACUS_USERNAME=user.02
ABACUS_PASSWORD=dq@engineering

# ============================================
# Thesys AI Configuration (KEEP)
# ============================================
THESYS_API_KEY=your_thesys_api_key_here

# ============================================
# REMOVED: Old Financial Data Sources
# ============================================
# FINANCIAL_DATASETS_API_KEY=...
# EXA_API_KEY=...
# ANTHROPIC_KEY=... (Not needed - Thesys handles Claude)
```

**File: `.env.example`**
```bash
# ABACUS API
ABACUS_TOKEN_URL=https://arqitek-ae.avolutionsoftware.com/api/Token
ABACUS_API_BASE_URL=https://arqitek-ae.avolutionsoftware.com/api
ABACUS_USERNAME=your_username
ABACUS_PASSWORD=your_password

# Thesys AI
THESYS_API_KEY=your_thesys_key
```

**Acceptance Criteria:**
- ✅ `.env.local` configured with real credentials
- ✅ `.env.example` updated for team
- ✅ TypeScript recognizes new env vars
- ✅ Old env vars removed/commented
- ✅ README updated with new setup instructions

---

### **Task 1.3: Authentication Service Implementation**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 4 hours

**File: `src/services/abacus/auth.ts`**

**Implementation Checklist:**
- [ ] Create TokenManager class
- [ ] Implement singleton pattern
- [ ] Implement token caching
- [ ] Implement token refresh logic
- [ ] Add error handling
- [ ] Add logging
- [ ] Export getAbacusToken function

**Error Scenarios to Handle:**
1. Network error during token fetch
2. Invalid credentials (401)
3. ABACUS server down (5xx)
4. Token expired mid-request
5. Missing environment variables

**Acceptance Criteria:**
- ✅ Token fetched successfully on first call
- ✅ Subsequent calls return cached token
- ✅ Token refreshes when expired
- ✅ Errors are thrown with clear messages
- ✅ Logs token fetch events

**Testing: `tests/unit/abacus/auth.test.ts`**
```typescript
describe('AbacusTokenManager', () => {
  test('fetches token on first call');
  test('returns cached token on second call');
  test('refreshes expired token');
  test('throws error on invalid credentials');
  test('throws error on network failure');
});
```

---

### **Task 1.4: Base API Client Implementation**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 4 hours

**File: `src/services/abacus/client.ts`**

**Implementation Checklist:**
- [ ] Create AbacusClient class
- [ ] Implement GET method with auth
- [ ] Implement POST method (for future use)
- [ ] Implement PATCH method (for future use)
- [ ] Add retry logic for 401 errors
- [ ] Add error handling
- [ ] Add request/response logging
- [ ] Export singleton instance

**Acceptance Criteria:**
- ✅ GET requests work with authentication
- ✅ 401 errors trigger token refresh and retry
- ✅ Other errors throw AbacusApiError
- ✅ Responses are properly typed
- ✅ Requests are logged

**Testing: `tests/unit/abacus/client.test.ts`**
```typescript
describe('AbacusClient', () => {
  test('makes GET request with auth header');
  test('retries on 401 error');
  test('throws AbacusApiError on 404');
  test('includes query parameters');
});
```

**Integration Testing: `tests/integration/abacus/client.test.ts`**
```typescript
describe('AbacusClient (integration)', () => {
  test('fetches real data from ABACUS');
  test('handles invalid endpoint gracefully');
});
```

---

### **Task 1.5: OData Query Builder Implementation**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 6 hours

**File: `src/services/abacus/odataBuilder.ts`**

**Implementation Checklist:**
- [ ] Create ODataQueryBuilder class
- [ ] Implement filter() method
- [ ] Implement expand() method
- [ ] Implement select() method
- [ ] Implement top() method
- [ ] Implement skip() method
- [ ] Implement orderBy() method
- [ ] Implement build() method
- [ ] Add type safety
- [ ] Add validation

**Usage Examples:**
```typescript
// Example 1: Simple filter
const query1 = buildODataQuery()
  .filterEq('ComponentTypeName', 'Application')
  .expand('Properties')
  .top(10)
  .build();

// Example 2: Complex filter with property
const query2 = buildODataQuery()
  .filterEq('ArchitectureName', 'Production')
  .filterAny('Properties', "Type eq 'Lifecycle' and Value eq 'Retire'")
  .expand('Properties', 'ComponentType')
  .build();

// Example 3: Pagination
const query3 = buildODataQuery()
  .filterEq('ComponentTypeName', 'Database')
  .orderBy('Name', 'asc')
  .skip(20)
  .top(10)
  .build();
```

**Acceptance Criteria:**
- ✅ Generates valid OData V4 query strings
- ✅ Handles string escaping correctly
- ✅ Supports method chaining
- ✅ Validates input parameters
- ✅ Provides type safety

**Testing: `tests/unit/abacus/odataBuilder.test.ts`**
```typescript
describe('ODataQueryBuilder', () => {
  test('builds simple filter');
  test('builds multiple filters with AND');
  test('builds expand with multiple relations');
  test('builds complex query with all options');
  test('escapes single quotes in string values');
  test('handles property filter with any()');
});
```

---

### **Task 1.6: TypeScript Type Definitions**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 2 hours

**File: `src/types/abacus/index.ts`**

**Type Definitions to Create:**
```typescript
export interface AbacusComponent {
  EEID: number;
  Name: string;
  Description?: string;
  ComponentTypeName?: string;
  ArchitectureName?: string;
  Properties?: AbacusProperty[];
  // ... more fields
}

export interface AbacusConnection {
  EEID: number;
  Name: string;
  SourceComponentEEID?: number;
  SinkComponentEEID?: number;
  // ... more fields
}

export interface AbacusArchitecture {
  EEID: number;
  Name: string;
  Components?: AbacusComponent[];
  // ... more fields
}

export interface AbacusProperty {
  Type: string;
  Name: string;
  Value: string;
  // ... more fields
}

export interface ODataResponse<T> {
  value: T[];
  '@odata.count'?: number;
  '@odata.nextLink'?: string;
}

export interface AbacusTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}
```

**Acceptance Criteria:**
- ✅ All types match ABACUS API documentation
- ✅ Optional fields marked with `?`
- ✅ Types are exported
- ✅ TypeScript compiles without errors

---

### **Phase 1 Completion Checklist:**
- [ ] Task 1.1: Project structure created
- [ ] Task 1.2: Environment configured
- [ ] Task 1.3: Authentication service implemented and tested
- [ ] Task 1.4: API client implemented and tested
- [ ] Task 1.5: OData builder implemented and tested
- [ ] Task 1.6: TypeScript types defined
- [ ] All unit tests passing
- [ ] Integration tests passing
- [ ] Code reviewed
- [ ] Documentation updated

**Phase 1 Exit Criteria:**
- ✅ Authentication works end-to-end
- ✅ API client can fetch data from ABACUS
- ✅ OData queries generate correctly
- ✅ All tests passing (>80% coverage)
- ✅ Ready to build tools in Phase 2

---

## **PHASE 2: TOOL DEVELOPMENT**
**Duration:** 7-10 days  
**Status:** ✅ COMPLETE  
**Dependencies:** Phase 1 complete  
**Blocking:** Phase 3

### **Objectives:**
- Implement 8-10 ABACUS tools
- Create Zod schemas for each tool
- Test each tool individually
- Document tool usage

---

### **Tool Architecture Decision**

**Recommended: Hybrid Approach**

**Tier 1: Discovery Tools (AI uses first)**
- `get_all_architectures()` - List architecture names
- `get_component_types()` - List available types
- `get_architecture_summary(name)` - Component counts

**Tier 2: Query Tools (AI uses after discovery)**
- `query_components(filters, expansions)` - Flexible OData query
- `get_component_details(eeid)` - Deep dive into one component

**Tier 3: Relationship Tools (AI uses for analysis)**
- `get_component_connections(eeid)` - Connected components
- `get_component_hierarchy(eeid)` - Parent-child tree

---

### **Task 2.1: Tool 1 - get_all_architectures**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 2 hours

**File: `src/app/tools/abacus/toolDefs.ts`**

**Implementation:**
```typescript
export const getAllArchitecturesSchema = z.object({});

export async function get_all_architectures() {
  const data = await abacusClient.get<ODataResponse<AbacusArchitecture>>(
    '/AllArchitectures'
  );
  
  return data.value.map(arch => ({
    EEID: arch.EEID,
    Name: arch.Name,
    Description: arch.Description,
  }));
}
```

**Acceptance Criteria:**
- ✅ Returns list of architectures
- ✅ Includes EEID, Name, Description
- ✅ Handles empty results
- ✅ Error handling works

**Testing:**
```typescript
describe('get_all_architectures', () => {
  test('returns array of architectures');
  test('includes required fields');
  test('handles API errors gracefully');
});
```

---

### **Task 2.2: Tool 2 - get_component_types**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 2 hours

**Implementation:**
```typescript
export const getComponentTypesSchema = z.object({});

export async function get_component_types() {
  const data = await abacusClient.get<ODataResponse<AbacusComponentType>>(
    '/ComponentTypes'
  );
  
  return data.value.map(type => ({
    EEID: type.EEID,
    Name: type.Name,
    Description: type.Description,
  }));
}
```

**Acceptance Criteria:**
- ✅ Returns list of component types
- ✅ Includes EEID, Name, Description
- ✅ Handles empty results
- ✅ Error handling works

---

### **Task 2.3: Tool 3 - query_components**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 6 hours

**Implementation:**
```typescript
export const queryComponentsSchema = z.object({
  component_type: z.string().optional(),
  architecture_name: z.string().optional(),
  property_filters: z.array(z.object({
    type: z.string(),
    name: z.string(),
    value: z.string(),
  })).optional(),
  include_properties: z.boolean().default(true),
  include_connections: z.boolean().default(false),
  limit: z.number().default(50),
});

export async function query_components({
  component_type,
  architecture_name,
  property_filters,
  include_properties,
  include_connections,
  limit,
}: z.infer<typeof queryComponentsSchema>) {
  const query = buildODataQuery();
  
  if (component_type) {
    query.filterEq('ComponentTypeName', component_type);
  }
  
  if (architecture_name) {
    query.filterEq('ArchitectureName', architecture_name);
  }
  
  if (property_filters) {
    property_filters.forEach(pf => {
      query.filterAny('Properties', 
        `Type eq '${pf.type}' and Name eq '${pf.name}' and Value eq '${pf.value}'`
      );
    });
  }
  
  if (include_properties) {
    query.expand('Properties');
  }
  
  if (include_connections) {
    query.expand('IncomingConnections', 'OutgoingConnections');
  }
  
  query.top(limit);
  
  const endpoint = `/Components${query.build()}`;
  const data = await abacusClient.get<ODataResponse<AbacusComponent>>(endpoint);
  
  return data.value;
}
```

**Acceptance Criteria:**
- ✅ Filters by component type
- ✅ Filters by architecture
- ✅ Filters by property values
- ✅ Expands properties when requested
- ✅ Expands connections when requested
- ✅ Respects limit parameter
- ✅ Returns properly typed data

---

### **Task 2.4: Tool 4 - get_component_details**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 3 hours

**Implementation:**
```typescript
export const getComponentDetailsSchema = z.object({
  eeid: z.number().describe("EEID of the component to retrieve"),
});

export async function get_component_details({
  eeid,
}: z.infer<typeof getComponentDetailsSchema>) {
  const query = buildODataQuery()
    .expand('Properties', 'ComponentType', 'IncomingConnections', 'OutgoingConnections')
    .build();
  
  const endpoint = `/Components(${eeid})${query}`;
  const data = await abacusClient.get<AbacusComponent>(endpoint);
  
  return data;
}
```

**Acceptance Criteria:**
- ✅ Returns full component details
- ✅ Includes all properties
- ✅ Includes component type
- ✅ Includes connections
- ✅ Handles EEID not found (404)

---

### **Task 2.5: Tool 5 - get_component_connections**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 4 hours

**Implementation:**
```typescript
export const getComponentConnectionsSchema = z.object({
  eeid: z.number(),
  direction: z.enum(['incoming', 'outgoing', 'both']).default('both'),
  include_details: z.boolean().default(true),
});

export async function get_component_connections({
  eeid,
  direction,
  include_details,
}: z.infer<typeof getComponentConnectionsSchema>) {
  let endpoint = '';
  
  if (direction === 'incoming') {
    endpoint = `/Components(${eeid})/IncomingConnections`;
  } else if (direction === 'outgoing') {
    endpoint = `/Components(${eeid})/OutgoingConnections`;
  } else {
    endpoint = `/Components(${eeid})/AllConnections`;
  }
  
  if (include_details) {
    endpoint += '?$expand=SourceComponent,SinkComponent,Properties';
  }
  
  const data = await abacusClient.get<ODataResponse<AbacusConnection>>(endpoint);
  
  return data.value;
}
```

**Acceptance Criteria:**
- ✅ Returns incoming connections
- ✅ Returns outgoing connections
- ✅ Returns both when requested
- ✅ Expands related components
- ✅ Handles components with no connections

---

### **Task 2.6: Tool 6 - get_architecture_components**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 3 hours

**Implementation:**
```typescript
export const getArchitectureComponentsSchema = z.object({
  architecture_name: z.string(),
  component_type: z.string().optional(),
  include_properties: z.boolean().default(true),
});

export async function get_architecture_components({
  architecture_name,
  component_type,
  include_properties,
}: z.infer<typeof getArchitectureComponentsSchema>) {
  const query = buildODataQuery()
    .filterEq('ArchitectureName', architecture_name);
  
  if (component_type) {
    query.filterEq('ComponentTypeName', component_type);
  }
  
  if (include_properties) {
    query.expand('Properties');
  }
  
  const endpoint = `/Components${query.build()}`;
  const data = await abacusClient.get<ODataResponse<AbacusComponent>>(endpoint);
  
  return data.value;
}
```

**Acceptance Criteria:**
- ✅ Returns components in architecture
- ✅ Filters by component type if provided
- ✅ Includes properties when requested
- ✅ Handles architecture not found

---

### **Task 2.7: Tool 7 - get_components_by_property**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 4 hours

**Implementation:**
```typescript
export const getComponentsByPropertySchema = z.object({
  property_type: z.string(),
  property_name: z.string(),
  property_value: z.string(),
  component_type: z.string().optional(),
  architecture_name: z.string().optional(),
});

export async function get_components_by_property({
  property_type,
  property_name,
  property_value,
  component_type,
  architecture_name,
}: z.infer<typeof getComponentsByPropertySchema>) {
  const query = buildODataQuery()
    .filterAny('Properties', 
      `Type eq '${property_type}' and Name eq '${property_name}' and Value eq '${property_value}'`
    );
  
  if (component_type) {
    query.filterEq('ComponentTypeName', component_type);
  }
  
  if (architecture_name) {
    query.filterEq('ArchitectureName', architecture_name);
  }
  
  query.expand('Properties');
  
  const endpoint = `/Components${query.build()}`;
  const data = await abacusClient.get<ODataResponse<AbacusComponent>>(endpoint);
  
  return data.value;
}
```

**Acceptance Criteria:**
- ✅ Filters by property values
- ✅ Optionally filters by component type
- ✅ Optionally filters by architecture
- ✅ Returns components with matching properties

---

### **Task 2.8: Tool 8 - get_component_hierarchy**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 4 hours

**Implementation:**
```typescript
export const getComponentHierarchySchema = z.object({
  eeid: z.number(),
  include_children: z.boolean().default(true),
  include_parent: z.boolean().default(true),
});

export async function get_component_hierarchy({
  eeid,
  include_children,
  include_parent,
}: z.infer<typeof getComponentHierarchySchema>) {
  const expansions = [];
  
  if (include_children) {
    expansions.push('Children');
  }
  
  if (include_parent) {
    expansions.push('Architecture');
  }
  
  const query = buildODataQuery()
    .expand(...expansions)
    .build();
  
  const endpoint = `/Components(${eeid})${query}`;
  const data = await abacusClient.get<AbacusComponent>(endpoint);
  
  return data;
}
```

**Acceptance Criteria:**
- ✅ Returns component with children
- ✅ Returns component with parent
- ✅ Handles components with no children
- ✅ Handles root components

---

### **Task 2.9: Tool Registration**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 2 hours

**File: `src/app/tools/abacus/index.ts`**

**Implementation:**
```typescript
import { Tool } from '@thesysai/genui-sdk';
import * as toolDefs from './toolDefs';
import * as schemas from './schemas';

export const abacusTools: Tool[] = [
  {
    name: 'get_all_architectures',
    description: 'Get a list of all architectures in the ABACUS model',
    schema: schemas.getAllArchitecturesSchema,
    function: toolDefs.get_all_architectures,
  },
  {
    name: 'get_component_types',
    description: 'Get a list of all component types available',
    schema: schemas.getComponentTypesSchema,
    function: toolDefs.get_component_types,
  },
  {
    name: 'query_components',
    description: 'Query components with flexible filters',
    schema: schemas.queryComponentsSchema,
    function: toolDefs.query_components,
  },
  {
    name: 'get_component_details',
    description: 'Get detailed information about a specific component by EEID',
    schema: schemas.getComponentDetailsSchema,
    function: toolDefs.get_component_details,
  },
  {
    name: 'get_component_connections',
    description: 'Get connections for a component',
    schema: schemas.getComponentConnectionsSchema,
    function: toolDefs.get_component_connections,
  },
  {
    name: 'get_architecture_components',
    description: 'Get all components in a specific architecture',
    schema: schemas.getArchitectureComponentsSchema,
    function: toolDefs.get_architecture_components,
  },
  {
    name: 'get_components_by_property',
    description: 'Find components by property values',
    schema: schemas.getComponentsByPropertySchema,
    function: toolDefs.get_components_by_property,
  },
  {
    name: 'get_component_hierarchy',
    description: 'Get component hierarchy (parent and children)',
    schema: schemas.getComponentHierarchySchema,
    function: toolDefs.get_component_hierarchy,
  },
];
```

**Acceptance Criteria:**
- ✅ All tools registered
- ✅ Schemas properly linked
- ✅ Functions properly linked
- ✅ Descriptions are clear

---

### **Task 2.10: Tool Testing Suite**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 6 hours

**File: `tests/integration/abacus/tools.test.ts`**

**Test each tool:**
```typescript
describe('ABACUS Tools Integration', () => {
  describe('get_all_architectures', () => {
    test('returns architectures from real API');
    test('handles empty results');
  });
  
  describe('query_components', () => {
    test('filters by component type');
    test('filters by architecture');
    test('filters by property');
    test('includes properties when requested');
    test('respects limit');
  });
  
  describe('get_component_details', () => {
    test('returns full component details');
    test('throws error for invalid EEID');
  });
  
  // ... test all tools
});
```

**Acceptance Criteria:**
- ✅ All tools have integration tests
- ✅ Tests use real ABACUS instance
- ✅ Tests cover success and error cases
- ✅ All tests passing

---

### **Phase 2 Completion Checklist:**
- [ ] Task 2.1-2.8: All 8 tools implemented
- [ ] Task 2.9: Tools registered
- [ ] Task 2.10: Integration tests written and passing
- [ ] Each tool tested individually
- [ ] Error handling verified
- [ ] Documentation updated
- [ ] Code reviewed

**Phase 2 Exit Criteria:**
- ✅ 8+ tools implemented and working
- ✅ All tools tested with real ABACUS data
- ✅ Integration tests passing 100%
- ✅ Tools properly registered
- ✅ Ready for AI integration in Phase 3

---

## **PHASE 3: AI INTEGRATION**
**Duration:** 5-7 days  
**Status:** ✅ COMPLETE  
**Dependencies:** Phase 2 complete  
**Blocking:** Phase 4

### **Objectives:**
- Rewrite system prompt for enterprise architecture
- Register ABACUS tools with Thesys C1
- Test AI tool selection
- Refine based on results

---

### **Task 3.1: System Prompt Rewrite**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 4 hours

**File: `src/config.server.ts` or similar**

**New System Prompt:**
```
You are an Enterprise Architecture Assistant powered by ABACUS data.

## Your Role:
- Help users understand their IT landscape
- Analyze component relationships and dependencies
- Identify technical debt and optimization opportunities
- Provide insights on system complexity and architecture patterns

## Data Structure:
- **Architectures**: Views of the system (e.g., "Production", "Future State")
- **Components**: Building blocks (Applications, Servers, Databases, etc.)
- **Connections**: Relationships between components (Interfaces, Data Flows, etc.)
- **Properties**: Metadata on components (Lifecycle, Owner, Criticality, etc.)
- **Types**: Categories of components/connections
- **EEID**: Unique numeric identifier for every entity

## Query Strategy:
1. **Discovery Phase**: Start by listing available architectures and component types
2. **Filter Phase**: Query specific components based on user intent
3. **Analysis Phase**: Examine relationships and properties
4. **Visualization Phase**: Choose appropriate charts/diagrams

## Available Tools:
- get_all_architectures: List all architecture views
- get_component_types: List all component types
- query_components: Flexible component search with filters
- get_component_details: Deep dive into one component
- get_component_connections: Analyze relationships
- get_architecture_components: Get all components in an architecture
- get_components_by_property: Find by property values
- get_component_hierarchy: Explore parent-child relationships

## Visualization Guidelines:
- Use **network graphs** for component connections and dependencies
- Use **bar charts** for component counts by type/property
- Use **tables** for detailed property listings
- Use **tree diagrams** for hierarchies
- Use **heatmaps** for property value distributions

## Important Notes:
- All entities have an EEID (numeric ID) - use this for lookups
- Properties are dynamic - explore what exists before filtering
- Connections have direction (source → sink)
- Components can have parent-child relationships
- Always provide context about what you're analyzing

## Example Queries:
- "Show me all Applications in Production" → query_components
- "What depends on Database XYZ?" → get_component_connections
- "Which components are marked for retirement?" → get_components_by_property
- "List components without owners" → query_components with property filter
```

**Acceptance Criteria:**
- ✅ Prompt explains ABACUS data model
- ✅ Prompt describes all available tools
- ✅ Prompt provides query strategy
- ✅ Prompt includes visualization guidelines
- ✅ Prompt includes example queries

---

### **Task 3.2: Remove Financial Tools**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 1 hour

**Files to Update:**
- `src/app/tools/financial/` - Delete or archive
- `src/config.server.ts` - Remove financial tool imports
- Tool registration - Replace with ABACUS tools

**Steps:**
1. Archive financial tools to `archive/tools/financial/`
2. Remove imports from config
3. Replace tool array with ABACUS tools
4. Update any references

**Acceptance Criteria:**
- ✅ Financial tools removed from active codebase
- ✅ No import errors
- ✅ Only ABACUS tools registered
- ✅ App compiles successfully

---

### **Task 3.3: Register ABACUS Tools with Thesys**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 2 hours

**File: `src/config.server.ts`**

**Implementation:**
```typescript
import { abacusTools } from '@/app/tools/abacus';

export const serverConfig = {
  systemPrompt: ABACUS_SYSTEM_PROMPT,
  
  async fetchTools(writeThinkItem?: Function) {
    if (writeThinkItem) {
      writeThinkItem({
        title: "Loading ABACUS Tools",
        description: "Preparing enterprise architecture analysis tools",
      });
    }
    
    return abacusTools;
  },
};
```

**Acceptance Criteria:**
- ✅ ABACUS tools imported
- ✅ Tools registered with Thesys
- ✅ System prompt updated
- ✅ No compilation errors

---

### **Task 3.4: Update Example Suggestions**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 30 minutes

**File: `src/config.ts`**

**New Suggestions:**
```typescript
export const config: Config = {
  prefilledSuggestions: [
    {
      text: "Show me all Applications in the Production architecture",
      type: "explore",
    },
    {
      text: "Which components are marked for retirement?",
      type: "analyze",
    },
    {
      text: "What systems depend on our main database?",
      type: "investigate",
    },
    {
      text: "List all components without an assigned owner",
      type: "audit",
    },
    {
      text: "Show me the most connected components",
      type: "analyze",
    },
  ],
};
```

**Acceptance Criteria:**
- ✅ Suggestions reflect ABACUS capabilities
- ✅ Suggestions are realistic user queries
- ✅ Suggestions cover different query types
- ✅ UI displays new suggestions

---

### **Task 3.5: AI Tool Selection Testing**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 4 hours

**Test Queries:**
```typescript
const testQueries = [
  {
    query: "Show me all Applications in Production",
    expectedTools: ['query_components'],
    expectedParams: { component_type: 'Application', architecture_name: 'Production' },
  },
  {
    query: "What depends on component 12345?",
    expectedTools: ['get_component_connections'],
    expectedParams: { eeid: 12345, direction: 'incoming' },
  },
  {
    query: "Which components are being retired?",
    expectedTools: ['get_components_by_property'],
    expectedParams: { property_type: 'Lifecycle', property_value: 'Retire' },
  },
  {
    query: "List all architectures",
    expectedTools: ['get_all_architectures'],
    expectedParams: {},
  },
  {
    query: "Show me details of component 67890",
    expectedTools: ['get_component_details'],
    expectedParams: { eeid: 67890 },
  },
];
```

**Testing Process:**
1. Send each query to AI
2. Verify correct tool(s) called
3. Verify parameters are correct
4. Verify response makes sense
5. Document any issues

**Acceptance Criteria:**
- ✅ AI selects correct tools for each query type
- ✅ AI constructs correct parameters
- ✅ AI handles ambiguous queries appropriately
- ✅ AI provides helpful responses

---

### **Task 3.6: Prompt Refinement**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 3 hours

**Based on testing results, refine:**
1. Tool descriptions
2. Parameter descriptions
3. System prompt instructions
4. Example queries

**Iterative Process:**
```
1. Test query → 2. Observe AI behavior → 3. Identify issues → 4. Refine prompt → 5. Repeat
```

**Common Issues to Address:**
- AI not exploring data structure first
- AI using wrong tool for query type
- AI not expanding properties when needed
- AI not handling EEIDs correctly

**Acceptance Criteria:**
- ✅ AI consistently selects correct tools
- ✅ AI provides helpful responses
- ✅ AI handles edge cases gracefully
- ✅ User testing shows good results

---

### **Phase 3 Completion Checklist:**
- [x] Task 3.1: System prompt rewritten
- [x] Task 3.2: Financial tools removed
- [x] Task 3.3: ABACUS tools registered
- [x] Task 3.4: Example suggestions updated
- [x] Task 3.5: AI tool selection testing framework created
- [x] Task 3.6: Prompt refinement guide created
- [ ] All test queries working (requires manual testing)
- [x] Code reviewed
- [x] Documentation updated

**Phase 3 Exit Criteria:**
- ✅ AI understands ABACUS data model
- ✅ AI selects correct tools for queries
- ✅ AI generates helpful responses
- ✅ System prompt optimized
- ✅ Ready for UI updates in Phase 4

---

## **PHASE 4: UI/UX ADAPTATION**
**Duration:** 5-7 days  
**Status:** ✅ COMPLETE  
**Dependencies:** Phase 3 complete  
**Blocking:** Phase 5

### **Objectives:**
- Update branding and theme
- Add/update visualization components
- Improve error messages
- Update documentation

---

### **Task 4.1: Branding Update**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 2 hours

**Files to Update:**
- `src/app/page.tsx` - Page title and description
- `public/page-title.svg` - Logo/title graphic
- `public/background.svg` - Background image
- `public/background-dark.svg` - Dark mode background
- `README.md` - Project description

**Changes:**
```typescript
// src/app/page.tsx
// OLD: "Analytics with C1"
// NEW: "Enterprise Architecture with C1" or "ABACUS Intelligence"

// Update meta tags
<title>Enterprise Architecture Analytics | Powered by ABACUS</title>
<meta name="description" content="AI-powered enterprise architecture analysis" />
```

**Acceptance Criteria:**
- ✅ Page title updated
- ✅ Background images updated (if needed)
- ✅ README reflects new purpose
- ✅ Meta tags updated
- ✅ Branding consistent throughout

---

### **Task 4.2: Visualization Component Assessment**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 3 hours

**Evaluate Thesys GenUI SDK capabilities:**

**Existing Components (Reuse):**
- Tables - For property listings ✅
- Bar charts - For component counts ✅
- Line charts - Less relevant, but keep ✅

**New Components Needed:**
- Network graphs - For component connections ❓
- Tree diagrams - For hierarchies ❓
- Architecture diagrams - For visual layouts ❓

**Research Questions:**
1. Does Thesys GenUI support network graphs?
2. Does Thesys GenUI support tree diagrams?
3. Can we create custom components?

**Document in:** `docs/VISUALIZATION_ASSESSMENT.md`

**Acceptance Criteria:**
- ✅ Documented available GenUI components
- ✅ Identified gaps
- ✅ Defined implementation approach
- ✅ Created plan for custom components if needed

---

### **Task 4.3: Network Graph Component (if needed)**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 8 hours

**If Thesys doesn't provide network graphs:**

**File: `src/app/components/NetworkGraph.tsx`**

**Implementation:**
```typescript
'use client';

import { useEffect, useRef } from 'react';
import ForceGraph2D from 'react-force-graph-2d';

interface Node {
  id: number;
  name: string;
  type: string;
}

interface Link {
  source: number;
  target: number;
  type: string;
}

interface NetworkGraphProps {
  nodes: Node[];
  links: Link[];
}

export function NetworkGraph({ nodes, links }: NetworkGraphProps) {
  const graphRef = useRef();
  
  const graphData = {
    nodes: nodes.map(n => ({
      id: n.id,
      name: n.name,
      val: 10,
      color: getColorByType(n.type),
    })),
    links: links.map(l => ({
      source: l.source,
      target: l.target,
      label: l.type,
    })),
  };
  
  return (
    <div className="network-graph-container">
      <ForceGraph2D
        ref={graphRef}
        graphData={graphData}
        nodeLabel="name"
        nodeAutoColorBy="type"
        linkLabel="label"
        linkDirectionalArrowLength={6}
        linkDirectionalArrowRelPos={1}
        width={800}
        height={600}
      />
    </div>
  );
}

function getColorByType(type: string): string {
  const colors: Record<string, string> = {
    'Application': '#4F46E5',
    'Database': '#7F56D9',
    'Server': '#1882FF',
    'Service': '#10B981',
  };
  return colors[type] || '#6B7280';
}
```

**Register with GenUI:**
```typescript
// In AI response generation
c1Response.writeContent({
  type: 'component',
  component: 'NetworkGraph',
  props: {
    nodes: components.map(c => ({
      id: c.EEID,
      name: c.Name,
      type: c.ComponentTypeName,
    })),
    links: connections.map(conn => ({
      source: conn.SourceComponentEEID,
      target: conn.SinkComponentEEID,
      type: conn.ConnectionTypeName,
    })),
  },
});
```

**Acceptance Criteria:**
- ✅ Network graph renders correctly
- ✅ Nodes are colored by type
- ✅ Links show direction
- ✅ Interactive (zoom, pan, drag)
- ✅ Responsive design

---

### **Task 4.4: Error Message Improvements**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 3 hours

**Create user-friendly error messages:**

**File: `src/services/abacus/errors.ts`**

```typescript
export class AbacusApiError extends Error {
  constructor(
    public statusCode: number,
    public endpoint: string,
    public abacusMessage: string
  ) {
    super(getUserFriendlyMessage(statusCode, endpoint, abacusMessage));
  }
}

function getUserFriendlyMessage(
  statusCode: number,
  endpoint: string,
  abacusMessage: string
): string {
  if (statusCode === 404) {
    if (endpoint.includes('Components')) {
      return 'Component not found. Please check the EEID and try again.';
    }
    if (endpoint.includes('Architectures')) {
      return 'Architecture not found. Use get_all_architectures to see available options.';
    }
    return 'Resource not found.';
  }
  
  if (statusCode === 401) {
    return 'Authentication failed. Please check your ABACUS credentials.';
  }
  
  if (statusCode === 400) {
    if (abacusMessage.includes('OData')) {
      return 'Invalid query syntax. Please simplify your search criteria.';
    }
    return 'Invalid request. Please check your parameters.';
  }
  
  if (statusCode >= 500) {
    return 'ABACUS server error. Please try again later.';
  }
  
  return `Error: ${abacusMessage}`;
}
```

**Acceptance Criteria:**
- ✅ 404 errors have helpful messages
- ✅ 401 errors explain auth issues
- ✅ 400 errors suggest fixes
- ✅ 5xx errors are user-friendly
- ✅ Messages provide actionable guidance

---

### **Task 4.5: Loading States**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 2 hours

**Improve loading indicators:**

**Update think items:**
```typescript
// In tool functions
c1Response.writeThinkItem({
  title: "Querying ABACUS",
  description: `Searching for ${component_type} components in ${architecture_name}...`,
});

c1Response.writeThinkItem({
  title: "Analyzing Connections",
  description: `Examining dependencies for component ${eeid}...`,
});

c1Response.writeThinkItem({
  title: "Building Visualization",
  description: "Creating network graph of component relationships...",
});
```

**Acceptance Criteria:**
- ✅ Loading states are descriptive
- ✅ Users understand what's happening
- ✅ Progress is communicated clearly
- ✅ No silent loading periods

---

### **Task 4.6: Update README and Documentation**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 3 hours

**File: `README.md`**

**Update sections:**
1. Project title and description
2. Features list
3. Tech stack
4. Environment variables
5. Example queries
6. Screenshots (if applicable)

**New README structure:**
```markdown
# Enterprise Architecture Analytics with C1

AI-powered enterprise architecture analysis using ABACUS data and Thesys GenUI.

## Features
- Query components by type, architecture, and properties
- Analyze component dependencies and connections
- Visualize architecture with network graphs
- Identify technical debt and optimization opportunities
- Interactive dashboards powered by AI

## Tech Stack
- Next.js 15 with App Router
- Thesys C1 SDK for AI and GenUI
- ABACUS REST API for enterprise architecture data
- TypeScript, Tailwind CSS

## Environment Variables
ABACUS_TOKEN_URL=...
ABACUS_API_BASE_URL=...
ABACUS_USERNAME=...
ABACUS_PASSWORD=...
THESYS_API_KEY=...

## Example Queries
- "Show me all Applications in Production"
- "What systems depend on Database XYZ?"
- "Which components are marked for retirement?"
- "List components without owners"
```

**Acceptance Criteria:**
- ✅ README reflects new purpose
- ✅ Setup instructions updated
- ✅ Example queries updated
- ✅ Tech stack accurate
- ✅ Screenshots updated (if applicable)

---

### **Phase 4 Completion Checklist:**
- [ ] Task 4.1: Branding updated
- [ ] Task 4.2: Visualization assessment complete
- [ ] Task 4.3: Network graph implemented (if needed)
- [ ] Task 4.4: Error messages improved
- [ ] Task 4.5: Loading states enhanced
- [ ] Task 4.6: Documentation updated
- [ ] UI tested with real queries
- [ ] Code reviewed
- [ ] User feedback collected

**Phase 4 Exit Criteria:**
- ✅ UI reflects enterprise architecture theme
- ✅ Visualizations work correctly
- ✅ Error messages are helpful
- ✅ Loading states are clear
- ✅ Documentation is accurate
- ✅ Ready for comprehensive testing in Phase 5

---

## **PHASE 5: TESTING & VALIDATION**
**Duration:** 5-7 days  
**Status:** ⏸️ NOT STARTED  
**Dependencies:** Phase 4 complete  
**Blocking:** Phase 6

### **Objectives:**
- Comprehensive testing at all levels
- Performance benchmarking
- Data validation
- Bug fixing

---

### **Task 5.1: Unit Test Coverage**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 4 hours

**Target: >80% coverage**

**Run coverage report:**
```bash
npm run test:coverage

# Review report
open coverage/index.html
```

**Focus areas:**
- Authentication service
- API client
- OData query builder
- Tool functions
- Error handling

**Acceptance Criteria:**
- ✅ Overall coverage >80%
- ✅ Critical paths have 100% coverage
- ✅ All edge cases tested
- ✅ All tests passing

---

### **Task 5.2: Integration Testing**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 6 hours

**Test suites:**

**1. Authentication Flow**
```typescript
describe('Authentication Integration', () => {
  test('obtains token successfully');
  test('caches token correctly');
  test('refreshes expired token');
  test('handles invalid credentials');
});
```

**2. API Client**
```typescript
describe('API Client Integration', () => {
  test('fetches data with authentication');
  test('retries on 401');
  test('handles network errors');
  test('parses responses correctly');
});
```

**3. Tools**
```typescript
describe('Tools Integration', () => {
  test('get_all_architectures returns real data');
  test('query_components filters correctly');
  test('get_component_details expands properly');
  test('get_component_connections works both directions');
  // ... test all tools
});
```

**Acceptance Criteria:**
- ✅ All integration tests passing
- ✅ Tests use real ABACUS instance
- ✅ Tests cover success and error paths
- ✅ Tests are reliable (not flaky)

---

### **Task 5.3: End-to-End Testing**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 8 hours

**Setup E2E framework:**
```bash
npm install --save-dev @playwright/test
npx playwright install
```

**Test scenarios:**

**File: `tests/e2e/abacus-queries.spec.ts`**

```typescript
import { test, expect } from '@playwright/test';

test.describe('ABACUS Query Flows', () => {
  test('user can list all architectures', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.fill('[data-testid="chat-input"]', 'List all architectures');
    await page.click('[data-testid="send-button"]');
    
    // Wait for response
    await page.waitForSelector('[data-testid="response"]');
    
    // Verify response contains architecture names
    const response = await page.textContent('[data-testid="response"]');
    expect(response).toContain('Architecture');
  });
  
  test('user can query components by type', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.fill('[data-testid="chat-input"]', 'Show me all Applications');
    await page.click('[data-testid="send-button"]');
    
    await page.waitForSelector('[data-testid="response"]');
    
    // Verify table or list is displayed
    const table = await page.locator('table');
    expect(await table.count()).toBeGreaterThan(0);
  });
  
  test('user can view component connections', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.fill('[data-testid="chat-input"]', 'What depends on component 12345?');
    await page.click('[data-testid="send-button"]');
    
    await page.waitForSelector('[data-testid="response"]');
    
    // Verify network graph or connection list
    const response = await page.textContent('[data-testid="response"]');
    expect(response).toContain('connection');
  });
  
  test('user receives helpful error for invalid EEID', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.fill('[data-testid="chat-input"]', 'Show me component 999999999');
    await page.click('[data-testid="send-button"]');
    
    await page.waitForSelector('[data-testid="response"]');
    
    const response = await page.textContent('[data-testid="response"]');
    expect(response).toContain('not found');
  });
  
  test('user can filter by property values', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.fill('[data-testid="chat-input"]', 'Which components are being retired?');
    await page.click('[data-testid="send-button"]');
    
    await page.waitForSelector('[data-testid="response"]');
    
    const response = await page.textContent('[data-testid="response"]');
    expect(response).toContain('Lifecycle');
  });
});
```

**Acceptance Criteria:**
- ✅ 5+ E2E test scenarios passing
- ✅ Tests cover critical user flows
- ✅ Tests run reliably
- ✅ Screenshots captured on failure

---

### **Task 5.4: Performance Benchmarking**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 4 hours

**Metrics to measure:**

**File: `tests/performance/benchmarks.ts`**

```typescript
import { performance } from 'perf_hooks';

async function benchmarkTokenFetch() {
  const start = performance.now();
  await getAbacusToken();
  const end = performance.now();
  return end - start;
}

async function benchmarkComponentQuery() {
  const start = performance.now();
  await query_components({ component_type: 'Application' });
  const end = performance.now();
  return end - start;
}

async function benchmarkFullFlow() {
  const start = performance.now();
  
  // Simulate full user query
  await getAbacusToken();
  await query_components({ component_type: 'Application' });
  // ... AI processing time
  // ... UI rendering time
  
  const end = performance.now();
  return end - start;
}

// Run benchmarks
console.log('Token fetch:', await benchmarkTokenFetch(), 'ms');
console.log('Component query:', await benchmarkComponentQuery(), 'ms');
console.log('Full flow:', await benchmarkFullFlow(), 'ms');
```

**Target Metrics:**
- Token fetch: <500ms
- Component query: <2s
- Full response: <5s
- Token cache hit rate: >95%

**Acceptance Criteria:**
- ✅ All metrics meet targets
- ✅ Performance documented
- ✅ Bottlenecks identified
- ✅ Optimization plan created (if needed)

---

### **Task 5.5: Data Validation**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 3 hours

**Validation checks:**

**File: `tests/validation/data-integrity.test.ts`**

```typescript
describe('ABACUS Data Validation', () => {
  test('EEIDs resolve correctly', async () => {
    const components = await query_components({ limit: 10 });
    
    for (const comp of components) {
      const detail = await get_component_details({ eeid: comp.EEID });
      expect(detail.Name).toBe(comp.Name);
    }
  });
  
  test('expansions populate correctly', async () => {
    const components = await query_components({
      component_type: 'Application',
      include_properties: true,
      limit: 5,
    });
    
    for (const comp of components) {
      expect(comp.Properties).toBeDefined();
      expect(Array.isArray(comp.Properties)).toBe(true);
    }
  });
  
  test('filters work correctly', async () => {
    const apps = await query_components({
      component_type: 'Application',
    });
    
    for (const app of apps) {
      expect(app.ComponentTypeName).toBe('Application');
    }
  });
  
  test('connections have valid EEIDs', async () => {
    const connections = await get_component_connections({
      eeid: 12345,
      direction: 'both',
    });
    
    for (const conn of connections) {
      expect(conn.SourceComponentEEID).toBeGreaterThan(0);
      expect(conn.SinkComponentEEID).toBeGreaterThan(0);
    }
  });
});
```

**Acceptance Criteria:**
- ✅ EEIDs resolve correctly
- ✅ Expansions work as expected
- ✅ Filters return correct data
- ✅ Connections are valid
- ✅ No data integrity issues

---

### **Task 5.6: User Acceptance Testing**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 6 hours

**Test with real users:**

**Test Plan:**
1. Recruit 3-5 users familiar with enterprise architecture
2. Provide test environment
3. Give them realistic scenarios
4. Observe and collect feedback

**Test Scenarios:**
```
Scenario 1: Explore the architecture
- Task: Find all applications in Production
- Task: Identify which are marked for retirement
- Success: User completes tasks without confusion

Scenario 2: Analyze dependencies
- Task: Find what depends on a specific database
- Task: Assess impact of retiring it
- Success: User understands the relationships

Scenario 3: Audit compliance
- Task: Find components without owners
- Task: Find components missing required properties
- Success: User can generate audit report

Scenario 4: Error handling
- Task: Query non-existent component
- Task: Use invalid architecture name
- Success: User understands errors and can recover
```

**Collect feedback on:**
- Ease of use
- Query understanding
- Visualization clarity
- Error message helpfulness
- Overall satisfaction

**Acceptance Criteria:**
- ✅ 3+ users tested
- ✅ Feedback documented
- ✅ Critical issues identified
- ✅ Improvement plan created

---

### **Task 5.7: Bug Fixing**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** Variable (8-16 hours)

**Process:**
1. Collect all bugs from testing phases
2. Prioritize by severity
3. Fix critical bugs first
4. Retest after fixes
5. Document resolutions

**Bug Tracking:**
```markdown
# Bug Log

## Critical (Must fix before deployment)
- [ ] Bug #1: Token refresh fails after 1 hour
- [ ] Bug #2: Network graph crashes with >100 nodes

## High (Should fix before deployment)
- [ ] Bug #3: Property filters don't work with special characters
- [ ] Bug #4: Error messages not showing in UI

## Medium (Can fix post-deployment)
- [ ] Bug #5: Loading indicator doesn't show for quick queries
- [ ] Bug #6: Table sorting doesn't work on some columns

## Low (Nice to have)
- [ ] Bug #7: Dark mode colors need adjustment
- [ ] Bug #8: Mobile layout could be improved
```

**Acceptance Criteria:**
- ✅ All critical bugs fixed
- ✅ All high priority bugs fixed
- ✅ Fixes tested and verified
- ✅ Regression tests passing

---

### **Phase 5 Completion Checklist:**
- [ ] Task 5.1: Unit test coverage >80%
- [ ] Task 5.2: Integration tests passing
- [ ] Task 5.3: E2E tests passing
- [ ] Task 5.4: Performance benchmarks met
- [ ] Task 5.5: Data validation complete
- [ ] Task 5.6: User acceptance testing done
- [ ] Task 5.7: Critical bugs fixed
- [ ] All tests passing
- [ ] Performance acceptable
- [ ] User feedback positive

**Phase 5 Exit Criteria:**
- ✅ All tests passing (unit, integration, E2E)
- ✅ Performance meets targets
- ✅ Data integrity validated
- ✅ User acceptance achieved
- ✅ Critical bugs resolved
- ✅ Ready for production deployment in Phase 6

---

## **PHASE 6: DEPLOYMENT & MONITORING**
**Duration:** 3-5 days  
**Status:** ⏸️ NOT STARTED  
**Dependencies:** Phase 5 complete  
**Blocking:** Phase 7

### **Objectives:**
- Deploy to staging environment
- Deploy to production (gradual rollout)
- Set up monitoring and alerting
- Create rollback plan

---

### **Task 6.1: Staging Deployment**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 3 hours

**Steps:**
1. Set up staging environment variables
2. Deploy to staging (Vercel/AWS/etc.)
3. Run smoke tests
4. Verify all features work

**Staging Environment:**
```bash
# .env.staging
ABACUS_TOKEN_URL=https://arqitek-ae.avolutionsoftware.com/api/Token
ABACUS_API_BASE_URL=https://arqitek-ae.avolutionsoftware.com/api
ABACUS_USERNAME=staging_user
ABACUS_PASSWORD=staging_password
THESYS_API_KEY=staging_thesys_key

NODE_ENV=staging
```

**Smoke Tests:**
```bash
# Test critical paths
1. Visit staging URL
2. Send test query: "List all architectures"
3. Verify response
4. Send test query: "Show me Applications"
5. Verify visualization
6. Test error handling: "Show me component 999999"
7. Verify error message
```

**Acceptance Criteria:**
- ✅ Staging environment deployed
- ✅ All smoke tests passing
- ✅ No console errors
- ✅ Performance acceptable
- ✅ Ready for production

---

### **Task 6.2: Production Environment Setup**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 2 hours

**Security checklist:**
- [ ] Use service account (not personal credentials)
- [ ] Store secrets in secure vault (AWS Secrets Manager, Vercel Env Vars, etc.)
- [ ] Enable HTTPS only
- [ ] Set up CORS properly
- [ ] Configure rate limiting
- [ ] Enable logging

**Production Environment:**
```bash
# .env.production (stored in secure vault)
ABACUS_TOKEN_URL=https://production.abacus.company.com/api/Token
ABACUS_API_BASE_URL=https://production.abacus.company.com/api
ABACUS_USERNAME=prod_service_account
ABACUS_PASSWORD=<secure_password_from_vault>
THESYS_API_KEY=<production_thesys_key>

NODE_ENV=production
```

**Acceptance Criteria:**
- ✅ Production environment configured
- ✅ Secrets stored securely
- ✅ Security checklist complete
- ✅ Access controls in place

---

### **Task 6.3: Gradual Rollout Strategy**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 1 hour

**Rollout Plan:**

**Phase 1: Internal (Day 1)**
- Deploy to production
- Enable for internal team only (10 users)
- Monitor for 24 hours
- Collect feedback

**Phase 2: Beta (Day 2-3)**
- Enable for beta users (50 users)
- Monitor for 48 hours
- Address any issues

**Phase 3: Gradual (Day 4-5)**
- 25% of users
- Monitor for 24 hours
- 50% of users
- Monitor for 24 hours
- 100% of users

**Feature Flag Implementation:**
```typescript
// src/config.ts
export const USE_ABACUS = process.env.FEATURE_ABACUS === 'true';

// In tool registration
const tools = USE_ABACUS ? abacusTools : financialTools;
```

**Acceptance Criteria:**
- ✅ Rollout plan documented
- ✅ Feature flag implemented
- ✅ Monitoring in place
- ✅ Rollback plan ready

---

### **Task 6.4: Monitoring Setup**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 4 hours

**Metrics to track:**

**1. API Health**
```typescript
// Log every ABACUS API call
logger.info('abacus.api.request', {
  endpoint,
  method,
  timestamp: Date.now(),
});

logger.info('abacus.api.response', {
  endpoint,
  statusCode,
  duration: Date.now() - startTime,
});
```

**2. Token Management**
```typescript
logger.info('abacus.token.fetch', {
  timestamp: Date.now(),
});

logger.info('abacus.token.cache_hit', {
  timestamp: Date.now(),
});

logger.info('abacus.token.refresh', {
  reason: 'expired',
  timestamp: Date.now(),
});
```

**3. Tool Usage**
```typescript
logger.info('abacus.tool.called', {
  toolName,
  parameters,
  timestamp: Date.now(),
});

logger.info('abacus.tool.success', {
  toolName,
  duration: Date.now() - startTime,
});

logger.error('abacus.tool.error', {
  toolName,
  error: error.message,
  timestamp: Date.now(),
});
```

**4. User Queries**
```typescript
logger.info('user.query', {
  query: userInput,
  toolsUsed: ['query_components', 'get_component_details'],
  duration: totalDuration,
  success: true,
});
```

**Dashboard Metrics:**
- API success rate (target: >99%)
- Average response time (target: <2s)
- Token refresh frequency (target: <10/hour)
- Error rate by type
- Most used tools
- User query patterns

**Acceptance Criteria:**
- ✅ Logging implemented
- ✅ Metrics dashboard created
- ✅ Alerts configured
- ✅ On-call rotation defined

---

### **Task 6.5: Alerting Configuration**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 2 hours

**Alerts to configure:**

**Critical (Page immediately)**
- API success rate <95% for 5 minutes
- Token authentication failing
- ABACUS server unreachable
- Application crash/restart

**High (Notify within 15 minutes)**
- API success rate <98% for 15 minutes
- Average response time >5s for 10 minutes
- Error rate >5% for 10 minutes
- Token refresh rate >20/hour

**Medium (Notify within 1 hour)**
- API success rate <99% for 1 hour
- Unusual query patterns
- High memory usage
- Slow queries (>10s)

**Alert Channels:**
- PagerDuty / Opsgenie for critical
- Slack for high/medium
- Email for daily summaries

**Acceptance Criteria:**
- ✅ Alerts configured
- ✅ Alert thresholds tested
- ✅ On-call team notified
- ✅ Runbook linked to alerts

---

### **Task 6.6: Rollback Plan**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 2 hours

**Rollback Triggers:**
- API success rate <90% for 10 minutes
- Critical bug discovered
- ABACUS authentication fails
- User complaints exceed threshold

**Rollback Process:**

**Option A: Feature Flag Rollback (Fast)**
```bash
# Disable ABACUS, revert to financial tools
vercel env add FEATURE_ABACUS false --production
# Or update environment variable in your platform
```

**Option B: Code Rollback (Slower)**
```bash
# Revert to previous deployment
vercel rollback
# Or redeploy previous version
git revert <commit>
git push origin main
```

**Option C: Hybrid Rollback**
```bash
# Keep ABACUS for some users, revert others
# Use percentage-based feature flag
FEATURE_ABACUS_PERCENTAGE=10  # Only 10% of users
```

**Rollback Checklist:**
- [ ] Identify issue
- [ ] Assess severity
- [ ] Decide rollback method
- [ ] Execute rollback
- [ ] Verify rollback successful
- [ ] Notify stakeholders
- [ ] Post-mortem scheduled

**Acceptance Criteria:**
- ✅ Rollback plan documented
- ✅ Rollback tested in staging
- ✅ Team trained on rollback process
- ✅ Rollback can be executed in <5 minutes

---

### **Task 6.7: Production Deployment**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 2 hours

**Deployment Checklist:**
- [ ] All Phase 5 tests passing
- [ ] Staging deployment successful
- [ ] Production environment configured
- [ ] Monitoring and alerts active
- [ ] Rollback plan ready
- [ ] Team notified
- [ ] Stakeholders informed

**Deployment Steps:**
```bash
# 1. Final checks
npm run test
npm run build

# 2. Deploy to production
vercel --prod
# Or your deployment command

# 3. Verify deployment
curl https://your-app.com/api/health

# 4. Run smoke tests
npm run test:smoke:production

# 5. Monitor for 1 hour
# Watch dashboard, logs, alerts

# 6. Gradual rollout
# Enable for 10% → 25% → 50% → 100%
```

**Post-Deployment:**
- Monitor for 24 hours
- Collect user feedback
- Address any issues
- Document lessons learned

**Acceptance Criteria:**
- ✅ Deployed to production
- ✅ Smoke tests passing
- ✅ Monitoring shows healthy metrics
- ✅ No critical issues
- ✅ Users can access the app

---

### **Phase 6 Completion Checklist:**
- [ ] Task 6.1: Staging deployment successful
- [ ] Task 6.2: Production environment configured
- [ ] Task 6.3: Rollout strategy defined
- [ ] Task 6.4: Monitoring set up
- [ ] Task 6.5: Alerts configured
- [ ] Task 6.6: Rollback plan ready
- [ ] Task 6.7: Production deployment complete
- [ ] Monitoring dashboard active
- [ ] Team trained on operations
- [ ] Stakeholders notified

**Phase 6 Exit Criteria:**
- ✅ Application deployed to production
- ✅ Monitoring and alerts active
- ✅ Rollback plan tested
- ✅ No critical issues
- ✅ Users successfully using the app
- ✅ Ready for documentation handoff in Phase 7

---

## **PHASE 7: DOCUMENTATION & HANDOFF**
**Duration:** 3-5 days  
**Status:** ⏸️ NOT STARTED  
**Dependencies:** Phase 6 complete  
**Blocking:** None (Final phase)

### **Objectives:**
- Create comprehensive documentation
- Train team members
- Conduct knowledge transfer
- Archive project artifacts

---

### **Task 7.1: Developer Documentation**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 6 hours

**File: `docs/DEVELOPER_GUIDE.md`**

**Contents:**
```markdown
# ABACUS Integration Developer Guide

## Architecture Overview
[Diagram showing: User → Next.js → Thesys C1 → ABACUS API]

## Authentication Flow
1. App requests token from ABACUS
2. Token cached in memory
3. Token included in all API requests
4. Token refreshed when expired

## Tool Development
### Adding a New Tool
1. Define Zod schema in `src/app/tools/abacus/schemas.ts`
2. Implement function in `src/app/tools/abacus/toolDefs.ts`
3. Register in `src/app/tools/abacus/index.ts`
4. Write tests in `tests/integration/abacus/`
5. Update system prompt if needed

### Tool Template
[Code example]

## OData Query Patterns
### Simple Filter
[Example]

### Complex Filter with Properties
[Example]

### Expansion
[Example]

## Common Issues & Solutions
### Token Expired
[Solution]

### OData Syntax Error
[Solution]

### Component Not Found
[Solution]

## Testing
### Running Tests
[Commands]

### Writing Tests
[Guidelines]

## Deployment
### Environment Variables
[List]

### Deployment Process
[Steps]
```

**Acceptance Criteria:**
- ✅ Architecture documented
- ✅ Authentication flow explained
- ✅ Tool development guide complete
- ✅ Common issues documented
- ✅ Testing guide included
- ✅ Deployment process documented

---

### **Task 7.2: User Documentation**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 4 hours

**File: `docs/USER_GUIDE.md`**

**Contents:**
```markdown
# Enterprise Architecture Analytics User Guide

## Getting Started
### What Can I Ask?
- Component queries: "Show me all Applications"
- Dependency analysis: "What depends on Database XYZ?"
- Property searches: "Which components are being retired?"
- Architecture exploration: "List all architectures"

### Understanding the Interface
[Screenshots with annotations]

## Query Examples

### Basic Queries
1. **List all architectures**
   - Query: "Show me all architectures"
   - Result: Table of architecture names

2. **Find components by type**
   - Query: "Show me all Applications in Production"
   - Result: Table with component details

### Advanced Queries
1. **Analyze dependencies**
   - Query: "What systems depend on our payment database?"
   - Result: Network graph showing connections

2. **Audit compliance**
   - Query: "Find all components without owners"
   - Result: List of components missing owner property

### Property Searches
1. **Lifecycle analysis**
   - Query: "Which components are marked for retirement?"
   - Result: Components with Lifecycle=Retire

2. **Criticality assessment**
   - Query: "Show me high criticality components"
   - Result: Components with Criticality=High

## Understanding Visualizations

### Tables
[Explanation with screenshot]

### Network Graphs
[Explanation with screenshot]

### Bar Charts
[Explanation with screenshot]

## Glossary
- **EEID**: Unique identifier for every entity
- **Component**: Building block (Application, Server, Database, etc.)
- **Connection**: Relationship between components
- **Architecture**: View of the system
- **Property**: Metadata on components

## Troubleshooting
### "Component not found"
[Solution]

### "No results"
[Solution]

### Slow responses
[Explanation]
```

**Acceptance Criteria:**
- ✅ Query examples provided
- ✅ Visualizations explained
- ✅ Glossary included
- ✅ Troubleshooting guide complete
- ✅ Screenshots included

---

### **Task 7.3: API Reference Documentation**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 4 hours

**File: `docs/API_REFERENCE.md`**

**Contents:**
```markdown
# ABACUS Integration API Reference

## Tools

### get_all_architectures
**Description:** Get a list of all architectures in the ABACUS model

**Parameters:** None

**Returns:**
```json
[
  {
    "EEID": 123,
    "Name": "Production (As-Is)",
    "Description": "Current production environment"
  }
]
```

**Example:**
```typescript
const architectures = await get_all_architectures();
```

---

### query_components
**Description:** Query components with flexible filters

**Parameters:**
- `component_type` (string, optional): Filter by component type
- `architecture_name` (string, optional): Filter by architecture
- `property_filters` (array, optional): Filter by property values
- `include_properties` (boolean, default: true): Include properties
- `include_connections` (boolean, default: false): Include connections
- `limit` (number, default: 50): Maximum results

**Returns:**
```json
[
  {
    "EEID": 456,
    "Name": "Payment Service",
    "ComponentTypeName": "Application",
    "Properties": [...]
  }
]
```

**Example:**
```typescript
const apps = await query_components({
  component_type: 'Application',
  architecture_name: 'Production',
  limit: 10
});
```

---

[Document all 8 tools...]

## Types

### AbacusComponent
[TypeScript interface]

### AbacusConnection
[TypeScript interface]

### AbacusProperty
[TypeScript interface]

## Error Codes

### 401 Unauthorized
**Cause:** Invalid credentials or expired token
**Solution:** Check ABACUS_USERNAME and ABACUS_PASSWORD

### 404 Not Found
**Cause:** Component/Architecture EEID doesn't exist
**Solution:** Verify EEID is correct

### 400 Bad Request
**Cause:** Invalid OData syntax
**Solution:** Simplify query or check filter syntax
```

**Acceptance Criteria:**
- ✅ All tools documented
- ✅ Parameters explained
- ✅ Return types shown
- ✅ Examples provided
- ✅ Error codes documented

---

### **Task 7.4: Runbook Creation**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 4 hours

**File: `docs/RUNBOOK.md`**

**Contents:**
```markdown
# ABACUS Integration Runbook

## Emergency Contacts
- On-call engineer: [Name] - [Phone]
- ABACUS admin: [Name] - [Email]
- Thesys support: support@thesys.dev

## Common Issues

### Issue: Token Authentication Failing
**Symptoms:**
- 401 errors in logs
- "Authentication failed" messages
- Users can't query data

**Diagnosis:**
```bash
# Check token fetch
curl -X POST https://arqitek-ae.avolutionsoftware.com/api/Token \
  -d "grant_type=password&username=$ABACUS_USERNAME&password=$ABACUS_PASSWORD"
```

**Resolution:**
1. Verify credentials in environment variables
2. Check if ABACUS account is locked
3. Rotate credentials if compromised
4. Restart application to clear cache

---

### Issue: Slow Query Performance
**Symptoms:**
- Response times >5s
- Timeout errors
- User complaints

**Diagnosis:**
```bash
# Check ABACUS API health
curl https://arqitek-ae.avolutionsoftware.com/api/Components?$top=1

# Check application logs
grep "abacus.api.response" logs.txt | grep "duration"
```

**Resolution:**
1. Check ABACUS server status
2. Reduce query complexity (fewer expansions)
3. Add pagination (use $top and $skip)
4. Contact ABACUS admin if server issue

---

### Issue: High Error Rate
**Symptoms:**
- Error rate >5%
- Multiple 404/400 errors
- Dashboard shows red

**Diagnosis:**
```bash
# Check error distribution
grep "abacus.tool.error" logs.txt | jq '.toolName' | sort | uniq -c
```

**Resolution:**
1. Identify which tool is failing
2. Check if specific EEIDs are invalid
3. Verify OData query syntax
4. Roll back if widespread issue

---

## Maintenance Tasks

### Rotating ABACUS Credentials
1. Generate new credentials in ABACUS admin panel
2. Update environment variables in deployment platform
3. Restart application
4. Verify authentication works
5. Deactivate old credentials

### Updating System Prompt
1. Edit `src/config.server.ts`
2. Test with sample queries
3. Deploy to staging
4. Verify AI behavior
5. Deploy to production

### Adding New Tool
1. Follow developer guide
2. Write tests
3. Deploy to staging
4. Test thoroughly
5. Deploy to production
6. Update documentation

## Monitoring

### Dashboard URL
[Link to monitoring dashboard]

### Key Metrics
- API success rate: Should be >99%
- Average response time: Should be <2s
- Token refresh rate: Should be <10/hour
- Error rate: Should be <1%

### Alert Response

**Critical Alert:**
1. Acknowledge alert
2. Check dashboard for details
3. Follow runbook for specific issue
4. Escalate if needed
5. Post-mortem after resolution

**High Alert:**
1. Investigate within 15 minutes
2. Follow runbook
3. Update stakeholders
4. Document resolution

## Rollback Procedure
[Detailed steps from Phase 6]

## Post-Incident

### Post-Mortem Template
1. What happened?
2. What was the impact?
3. What was the root cause?
4. How was it resolved?
5. How can we prevent it?
6. Action items
```

**Acceptance Criteria:**
- ✅ Common issues documented
- ✅ Resolution steps clear
- ✅ Maintenance tasks explained
- ✅ Monitoring guide included
- ✅ Rollback procedure detailed

---

### **Task 7.5: Team Training**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 4 hours

**Training Sessions:**

**Session 1: Overview (1 hour)**
- Project goals and outcomes
- Architecture overview
- Demo of key features
- Q&A

**Session 2: Development (1.5 hours)**
- Code walkthrough
- Tool development process
- Testing approach
- Common patterns
- Hands-on: Add a simple tool

**Session 3: Operations (1.5 hours)**
- Deployment process
- Monitoring and alerts
- Troubleshooting common issues
- Runbook walkthrough
- Hands-on: Respond to simulated alert

**Training Materials:**
- Slide deck
- Code examples
- Runbook
- Cheat sheet

**Acceptance Criteria:**
- ✅ All team members trained
- ✅ Training materials created
- ✅ Hands-on exercises completed
- ✅ Team can operate independently

---

### **Task 7.6: Knowledge Transfer**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 2 hours

**Knowledge Transfer Checklist:**
- [ ] Architecture documented
- [ ] Code reviewed with team
- [ ] Deployment process demonstrated
- [ ] Monitoring explained
- [ ] Runbook reviewed
- [ ] Q&A session held
- [ ] Contact information shared
- [ ] Handoff complete

**Handoff Meeting Agenda:**
1. Project overview (10 min)
2. Architecture walkthrough (15 min)
3. Code review (20 min)
4. Operations review (20 min)
5. Documentation review (10 min)
6. Q&A (15 min)
7. Next steps (10 min)

**Acceptance Criteria:**
- ✅ Team understands architecture
- ✅ Team can modify code
- ✅ Team can deploy
- ✅ Team can troubleshoot
- ✅ Handoff signed off

---

### **Task 7.7: Project Retrospective**
**Owner:** [Assign]  
**Status:** ⏸️ NOT STARTED  
**Estimated Time:** 2 hours

**Retrospective Questions:**
1. What went well?
2. What could be improved?
3. What did we learn?
4. What would we do differently?
5. What should we continue doing?

**Document in:** `docs/RETROSPECTIVE.md`

**Topics to cover:**
- Planning and estimation
- Technical decisions
- Testing approach
- Deployment process
- Team collaboration
- Communication
- Documentation

**Action Items:**
- Identify improvements for next project
- Update processes and templates
- Share learnings with broader team

**Acceptance Criteria:**
- ✅ Retrospective held
- ✅ Learnings documented
- ✅ Action items identified
- ✅ Improvements planned

---

### **Phase 7 Completion Checklist:**
- [ ] Task 7.1: Developer documentation complete
- [ ] Task 7.2: User documentation complete
- [ ] Task 7.3: API reference complete
- [ ] Task 7.4: Runbook created
- [ ] Task 7.5: Team trained
- [ ] Task 7.6: Knowledge transfer complete
- [ ] Task 7.7: Retrospective held
- [ ] All documentation reviewed
- [ ] Team can operate independently
- [ ] Project officially closed

**Phase 7 Exit Criteria:**
- ✅ Comprehensive documentation exists
- ✅ Team is trained and confident
- ✅ Knowledge transfer complete
- ✅ Retrospective learnings captured
- ✅ Project successfully handed off

---

## **PROJECT COMPLETION**

### **Final Checklist:**
- [ ] Phase 0: Pre-Implementation Analysis ✅
- [ ] Phase 1: Infrastructure Setup ✅
- [ ] Phase 2: Tool Development ✅
- [ ] Phase 3: AI Integration ✅
- [ ] Phase 4: UI/UX Adaptation ✅
- [ ] Phase 5: Testing & Validation ✅
- [ ] Phase 6: Deployment & Monitoring ✅
- [ ] Phase 7: Documentation & Handoff ✅

### **Success Metrics:**
- ✅ All functional requirements met
- ✅ Performance targets achieved
- ✅ Quality standards met
- ✅ User acceptance achieved
- ✅ Production deployment successful
- ✅ Team trained and ready

### **Project Status:** 🎉 COMPLETE

**Completion Date:** [To be filled]  
**Total Duration:** [To be filled]  
**Team:** [List team members]

---

## **APPENDIX**

### **A. Reference Links**
- ABACUS API Documentation: https://arqitek-ae.avolutionsoftware.com/api/docs/
- Thesys Documentation: https://docs.thesys.dev/
- OData V4 Specification: https://www.odata.org/
- Project Repository: [GitHub URL]
- Monitoring Dashboard: [Dashboard URL]

### **B. Glossary**
- **ABACUS**: Enterprise architecture management platform
- **EEID**: Entity Extended ID - unique identifier in ABACUS
- **OData**: Open Data Protocol for querying and updating data
- **Thesys C1**: AI model with GenUI capabilities
- **GenUI**: Generative User Interface
- **Component**: Building block in enterprise architecture
- **Connection**: Relationship between components
- **Architecture**: View or snapshot of the system

### **C. Version History**
- v1.0.0 - Initial ABACUS integration
- [Future versions]

### **D. Contact Information**
- Project Lead: [Name] - [Email]
- Technical Lead: [Name] - [Email]
- ABACUS Admin: [Name] - [Email]
- Thesys Support: support@thesys.dev

---

**END OF IMPLEMENTATION PLAN**
