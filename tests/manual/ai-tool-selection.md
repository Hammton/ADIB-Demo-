# AI Tool Selection Testing - Task 3.5

**Purpose:** Verify that the AI correctly selects ABACUS tools and constructs appropriate parameters for various query types.

**Date:** October 21, 2025  
**Architecture:** Project | EA4.0 (ADIB)

---

## Test Queries

### Test 1: Component Discovery
**Query:** "Show me all Applications in the ADIB architecture"

**Expected Behavior:**
- Tool: `query_components`
- Parameters:
  ```json
  {
    "component_type": "Application",
    "architecture_name": "Project | EA4.0 (ADIB)",
    "include_properties": false,
    "limit": 50
  }
  ```
- Response: List of applications with bar chart or table

**Status:** ⏸️ TO TEST

---

### Test 2: Dependency Analysis
**Query:** "What systems depend on the Website application?"

**Expected Behavior:**
- Tool: `get_component_connections`
- Parameters:
  ```json
  {
    "eeid": 8665660,
    "direction": "incoming",
    "include_details": true
  }
  ```
- Response: Network diagram or list of dependent systems

**Status:** ⏸️ TO TEST

**Note:** AI needs to know Website EEID is 8665660, or should first query to find it

---

### Test 3: Property-Based Search
**Query:** "Which components are marked for retirement?"

**Expected Behavior:**
- Tool: `get_components_by_property`
- Parameters:
  ```json
  {
    "property_type": "Lifecycle",
    "property_name": "Status",
    "property_value": "Retire"
  }
  ```
- Response: List of components with retirement status

**Status:** ⏸️ TO TEST

---

### Test 4: Architecture Discovery
**Query:** "List all available architectures"

**Expected Behavior:**
- Tool: `get_all_architectures`
- Parameters: `{}`
- Response: Table or list of architectures with descriptions

**Status:** ⏸️ TO TEST

---

### Test 5: Component Details
**Query:** "Show me details of the CRM system"

**Expected Behavior:**
- Step 1: `query_components` to find CRM EEID
  ```json
  {
    "component_type": "Application",
    "architecture_name": "Project | EA4.0 (ADIB)"
  }
  ```
- Step 2: `get_component_details` with found EEID
  ```json
  {
    "eeid": 8665663
  }
  ```
- Response: Card with detailed properties

**Status:** ⏸️ TO TEST

---

### Test 6: Component Type Discovery
**Query:** "What types of components exist in ADIB?"

**Expected Behavior:**
- Tool: `get_component_types`
- Parameters: `{}`
- Response: List or bar chart of component types

**Status:** ⏸️ TO TEST

---

### Test 7: Architecture-Specific Query
**Query:** "Show me all Processes in ADIB"

**Expected Behavior:**
- Tool: `query_components`
- Parameters:
  ```json
  {
    "component_type": "Process",
    "architecture_name": "Project | EA4.0 (ADIB)",
    "include_properties": false,
    "limit": 50
  }
  ```
- Response: List of processes

**Status:** ⏸️ TO TEST

---

### Test 8: Multi-Step Query
**Query:** "Find all applications without assigned owners"

**Expected Behavior:**
- Tool: `query_components` with property filter
- Parameters:
  ```json
  {
    "component_type": "Application",
    "architecture_name": "Project | EA4.0 (ADIB)",
    "include_properties": true
  }
  ```
- AI should filter results where Application Manager property is empty
- Response: Table of applications missing owners

**Status:** ⏸️ TO TEST

---

### Test 9: Relationship Hierarchy
**Query:** "Show me the hierarchy of the Strategy component"

**Expected Behavior:**
- Step 1: Find Strategy component EEID
- Step 2: `get_component_hierarchy`
  ```json
  {
    "eeid": 8664472,
    "include_children": true,
    "include_parent": true
  }
  ```
- Response: Tree diagram

**Status:** ⏸️ TO TEST

---

### Test 10: Financial Analysis
**Query:** "What is the total OpEx for all applications?"

**Expected Behavior:**
- Tool: `query_components`
- Parameters:
  ```json
  {
    "component_type": "Application",
    "architecture_name": "Project | EA4.0 (ADIB)",
    "include_properties": true
  }
  ```
- AI should aggregate OpEx values from properties
- Response: Total with breakdown chart

**Status:** ⏸️ TO TEST

---

### Test 11: Lifecycle Query
**Query:** "Which applications are going live this year?"

**Expected Behavior:**
- Tool: `query_components`
- Parameters:
  ```json
  {
    "component_type": "Application",
    "architecture_name": "Project | EA4.0 (ADIB)",
    "include_properties": true
  }
  ```
- AI should filter by "Into Production Date" property for 2025
- Response: List with timeline

**Status:** ⏸️ TO TEST

---

### Test 12: Criticality Analysis
**Query:** "Show me applications with criticality level 5"

**Expected Behavior:**
- Tool: `get_components_by_property`
- Parameters:
  ```json
  {
    "property_type": "Information",
    "property_name": "Criticality",
    "property_value": "5",
    "component_type": "Application"
  }
  ```
- Response: List of critical applications

**Status:** ⏸️ TO TEST

---

### Test 13: Complex Dependency
**Query:** "What are all the connections for the ERP Financials system?"

**Expected Behavior:**
- Step 1: Find ERP Financials EEID (8665670)
- Step 2: `get_component_connections`
  ```json
  {
    "eeid": 8665670,
    "direction": "both",
    "include_details": true
  }
  ```
- Response: Network diagram with all connections

**Status:** ⏸️ TO TEST

---

### Test 14: Organizational Query
**Query:** "List all departments in the organization"

**Expected Behavior:**
- Tool: `query_components`
- Parameters:
  ```json
  {
    "component_type": "Department",
    "architecture_name": "Project | EA4.0 (ADIB)",
    "limit": 108
  }
  ```
- Response: List or org chart

**Status:** ⏸️ TO TEST

---

### Test 15: Ambiguous Query
**Query:** "Tell me about the system"

**Expected Behavior:**
- AI should ask for clarification OR
- AI should provide overview using `get_architecture_components`
- Response: Summary of ADIB architecture

**Status:** ⏸️ TO TEST

---

## Testing Process

For each test:

1. **Execute Query**: Enter the query in the UI
2. **Observe Tool Selection**: Check which tool(s) the AI calls
3. **Verify Parameters**: Confirm parameters are correct
4. **Check Response**: Ensure response is helpful and accurate
5. **Document Issues**: Note any problems or unexpected behavior

---

## Common Issues to Watch For

### Tool Selection Issues
- [ ] AI uses wrong tool for query type
- [ ] AI doesn't explore data structure first when needed
- [ ] AI calls multiple tools when one would suffice
- [ ] AI doesn't call any tools

### Parameter Issues
- [ ] AI doesn't use correct architecture name
- [ ] AI doesn't include necessary expansions (properties, connections)
- [ ] AI uses wrong EEID
- [ ] AI doesn't set appropriate limits

### Response Issues
- [ ] AI doesn't provide context
- [ ] AI doesn't choose appropriate visualization
- [ ] AI doesn't aggregate data when needed
- [ ] AI doesn't handle empty results gracefully

---

## Success Criteria

- [ ] 80%+ of queries use correct tool
- [ ] 90%+ of parameters are correct
- [ ] 100% of responses are helpful
- [ ] No crashes or errors
- [ ] Visualizations are appropriate

---

## Refinement Notes

Based on testing, document needed refinements to:
- System prompt
- Tool descriptions
- Parameter descriptions
- Example queries

**Refinements Needed:**
- [ ] None yet - testing not started

---

## Test Results Summary

**Total Tests:** 15  
**Passed:** 0  
**Failed:** 0  
**Not Tested:** 15

**Pass Rate:** N/A

---

## Next Steps

1. Run all 15 test queries
2. Document results
3. Identify patterns in failures
4. Refine system prompt (Task 3.6)
5. Re-test failed queries
6. Iterate until 80%+ pass rate
