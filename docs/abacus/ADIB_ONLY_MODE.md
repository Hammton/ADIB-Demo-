# ADIB-Only Mode Configuration

## Overview
The system has been configured to focus **exclusively** on the ADIB (Abu Dhabi Islamic Bank) architecture. All other architectures are filtered out automatically.

## What Changed

### 1. System Prompt (src/config.server.ts)
**Updated to emphasize ADIB-only focus:**
- Changed from "Enterprise Architecture Assistant" to "ADIB-focused Assistant"
- Added explicit note: "You ONLY work with the ADIB architecture"
- All queries automatically filtered to "Project | EA4.0 (ADIB)"

### 2. Tool Implementations (src/app/tools/abacus/toolDefs.ts)

#### get_all_architectures
- **Before:** Returned all architectures from ABACUS
- **After:** Filters to only show ADIB architecture (Name contains "ADIB" or "EA4.0")
- **Benefit:** Faster responses, focused results

#### query_components
- **Before:** Required explicit architecture_name parameter
- **After:** Defaults to "Project | EA4.0 (ADIB)" if not specified
- **Benefit:** All component queries automatically scoped to ADIB

#### get_architecture_components
- **Before:** Required architecture_name parameter
- **After:** Defaults to "Project | EA4.0 (ADIB)" if not specified
- **Benefit:** Simplified queries, always ADIB-focused

#### get_components_by_property
- **Before:** Optional architecture filtering
- **After:** Always filters to "Project | EA4.0 (ADIB)"
- **Benefit:** Property searches always scoped to ADIB

## Benefits

### 1. Performance
- **Faster queries:** Less data to process
- **Reduced API calls:** No need to fetch other architectures
- **Smaller responses:** Only ADIB components returned

### 2. User Experience
- **Simplified queries:** No need to specify architecture every time
- **Focused results:** Only relevant ADIB data shown
- **Less confusion:** Users can't accidentally query wrong architecture

### 3. Accuracy
- **Consistent scope:** All queries automatically ADIB-focused
- **No cross-architecture errors:** Can't mix data from different architectures
- **Clear context:** AI always knows it's working with ADIB

## ADIB Architecture Details

**Architecture Name:** "Project | EA4.0 (ADIB)"  
**EEID:** 8664343  
**Total Components:** 512

### Component Breakdown:
- **Applications:** 100+ (Website, IVR, CRM, CMDB, ERP, etc.)
- **Processes:** 120 business processes
- **Departments:** 108 organizational units
- **Services:** 16 services
- **Capabilities:** 13 capabilities
- **Strategic Elements:** Objectives, Strategies, Goals, Risks
- **Other:** Gateways, Events, Actors, Suppliers, Databases

## Example Queries

All these queries now automatically work with ADIB architecture:

```
"List all applications"
→ Automatically filtered to ADIB applications

"Show me components marked for retirement"
→ Only ADIB components returned

"What are the most connected systems?"
→ Analysis limited to ADIB architecture

"Show me all databases"
→ Only ADIB databases shown
```

## Technical Implementation

### Default Architecture Constant
```typescript
const ADIB_ARCHITECTURE = 'Project | EA4.0 (ADIB)';
```

### Automatic Filtering Pattern
```typescript
// Before
if (params.architecture_name) {
  query.filterEq('ArchitectureName', params.architecture_name);
}

// After
const architectureName = params.architecture_name || 'Project | EA4.0 (ADIB)';
query.filterEq('ArchitectureName', architectureName);
console.log('[ABACUS Tool] Filtering for ADIB architecture:', architectureName);
```

### Architecture List Filtering
```typescript
// Filter to ONLY ADIB architecture
const result = data.value
  .filter(arch => arch.Name.includes('ADIB') || arch.Name.includes('EA4.0'))
  .map(arch => ({
    EEID: arch.EEID,
    Name: arch.Name,
    Description: arch.Description || '',
  }));
```

## Console Logging

All tools now log ADIB-specific messages:
```
[ABACUS Tool] get_all_architectures called - ADIB ONLY MODE
[ABACUS Tool] ✅ Returning cached ADIB architecture
[ABACUS Tool] Filtering for ADIB architecture: Project | EA4.0 (ADIB)
[ABACUS Tool] Architecture name (ADIB ONLY): Project | EA4.0 (ADIB)
```

## Future Considerations

### To Add Other Architectures Later:
1. Update system prompt to remove ADIB-only restriction
2. Remove default architecture assignments in tools
3. Update architecture filtering in get_all_architectures
4. Add architecture selection UI component

### To Switch to Different Architecture:
1. Change the default constant from "Project | EA4.0 (ADIB)" to new architecture name
2. Update system prompt with new architecture details
3. Update filtering logic in get_all_architectures

## Testing

### Verify ADIB-Only Mode:
1. Query: "Show me all architectures"
   - Should only return ADIB architecture
2. Query: "List all applications"
   - Should only show ADIB applications
3. Check console logs
   - Should see "ADIB ONLY" messages

### Expected Behavior:
- ✅ All queries scoped to ADIB
- ✅ No other architectures visible
- ✅ Faster query responses
- ✅ Consistent results

## Summary

The system is now **exclusively focused on ADIB architecture**. All tools automatically filter to "Project | EA4.0 (ADIB)", providing:
- Faster performance
- Simplified user experience
- Focused, relevant results
- No confusion with other architectures

**Status:** ✅ ADIB-Only Mode Active
