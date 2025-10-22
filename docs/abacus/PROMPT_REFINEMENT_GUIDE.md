# Prompt Refinement Guide - Task 3.6

**Purpose:** Guide for iteratively refining the system prompt based on AI tool selection testing results.

**Date:** October 21, 2025

---

## Refinement Process

```
1. Test Query
   ↓
2. Observe AI Behavior
   ↓
3. Identify Issues
   ↓
4. Refine Prompt/Descriptions
   ↓
5. Re-test
   ↓
6. Repeat until success
```

---

## Common Issues & Solutions

### Issue 1: AI Not Exploring Data Structure First

**Symptom:**
- AI tries to use specific EEIDs without discovering them first
- AI assumes component names without verification

**Solution:**
Update system prompt to emphasize discovery phase:
```
## QUERY STRATEGY
1. **Discovery Phase**: 
   - If user mentions a component by name (not EEID), first use query_components to find its EEID
   - If user asks about "all X", first check what types exist with get_component_types
   - Always verify architecture name with get_all_architectures if uncertain
```

**Example Addition:**
```
IMPORTANT: When user mentions a component by name (e.g., "Website", "CRM"), 
you MUST first query to find its EEID before using tools that require EEID.
```

---

### Issue 2: AI Using Wrong Tool for Query Type

**Symptom:**
- Using `get_component_details` when `query_components` is more appropriate
- Using `query_components` when `get_components_by_property` is better

**Solution:**
Add decision tree to system prompt:
```
## TOOL SELECTION DECISION TREE

User wants to...
├─ List/explore multiple components → query_components
├─ Find by specific property value → get_components_by_property
├─ See details of ONE component → get_component_details
├─ Analyze dependencies → get_component_connections
├─ Explore hierarchy → get_component_hierarchy
├─ List architectures → get_all_architectures
└─ List component types → get_component_types
```

---

### Issue 3: AI Not Expanding Properties When Needed

**Symptom:**
- AI queries components but doesn't include properties when needed for filtering
- AI can't answer property-based questions

**Solution:**
Update tool descriptions:
```
query_components:
  - Set include_properties=true when user asks about:
    * Lifecycle status, dates
    * Financial data (costs, OpEx, CapEx)
    * Owners, managers, stakeholders
    * Technical details
    * Any property-based filtering
  - Set include_properties=false for simple listings
```

---

### Issue 4: AI Not Handling EEIDs Correctly

**Symptom:**
- AI invents EEIDs
- AI doesn't use EEIDs when available

**Solution:**
Add EEID handling rules:
```
## EEID HANDLING RULES
1. NEVER invent or guess EEIDs
2. If you know an EEID from context, use it directly
3. If user provides an EEID, use it directly
4. If user provides a name, query to find the EEID first
5. Always include EEID in responses for user reference

Known EEIDs (for reference):
- Website: 8665660
- CRM: 8665663
- CMDB: 8665665
- IVR: 8665661
- ABACUS: 8665662
```

---

### Issue 5: AI Not Using Default Architecture

**Symptom:**
- AI asks which architecture when ADIB should be default
- AI doesn't filter by architecture

**Solution:**
Emphasize default architecture:
```
## DEFAULT ARCHITECTURE
ALWAYS use "Project | EA4.0 (ADIB)" as the architecture_name parameter
unless the user explicitly specifies a different architecture.

DO NOT ask the user which architecture - assume ADIB by default.
```

---

### Issue 6: AI Not Aggregating Data

**Symptom:**
- AI returns raw data without aggregation
- AI doesn't calculate totals, averages, etc.

**Solution:**
Add aggregation guidance:
```
## DATA AGGREGATION
When user asks for totals, averages, or summaries:
1. Query components with include_properties=true
2. Extract relevant property values
3. Calculate aggregations (sum, average, count, etc.)
4. Present results with appropriate visualization

Example: "Total OpEx" → Sum all OpEx (Monetary - fixed) properties
```

---

### Issue 7: AI Not Choosing Appropriate Visualizations

**Symptom:**
- Using tables when charts would be better
- Using wrong chart type

**Solution:**
Expand visualization guidelines:
```
## VISUALIZATION SELECTION GUIDE

Query Type → Visualization
├─ "Show me all X" → Table (if <20 items) or Bar Chart (if >20)
├─ "What depends on X" → Network Graph
├─ "Total/Sum of X" → Single metric card + Bar chart breakdown
├─ "Compare X and Y" → Side-by-side bar chart
├─ "Trend over time" → Timeline or Line chart
├─ "Hierarchy of X" → Tree diagram
├─ "Distribution of X" → Heatmap or Histogram
└─ "Details of X" → Card with key metrics
```

---

### Issue 8: AI Not Providing Context

**Symptom:**
- AI returns data without explanation
- AI doesn't explain what the data means

**Solution:**
Add context requirements:
```
## RESPONSE REQUIREMENTS
Every response MUST include:
1. What you're analyzing (e.g., "Analyzing 33 applications in ADIB")
2. Key findings (e.g., "Found 5 applications marked for retirement")
3. Context (e.g., "This represents 15% of total applications")
4. Visualization with clear labels
5. Optional: Recommendations or insights
```

---

### Issue 9: AI Not Handling Empty Results

**Symptom:**
- AI crashes or gives unhelpful response when no results found
- AI doesn't suggest alternatives

**Solution:**
Add empty result handling:
```
## EMPTY RESULT HANDLING
If a query returns no results:
1. Confirm the query was understood correctly
2. Suggest why no results might exist
3. Offer alternative queries
4. Provide context about what does exist

Example: "No components found with Status='Retire'. 
This could mean:
- No components are currently marked for retirement
- The property name might be different (try 'Retired' or 'End of Life')
- Would you like to see all lifecycle statuses instead?"
```

---

### Issue 10: AI Making Too Many Tool Calls

**Symptom:**
- AI calls multiple tools when one would suffice
- AI re-queries data unnecessarily

**Solution:**
Add efficiency guidance:
```
## EFFICIENCY RULES
1. Use query_components with filters instead of multiple calls
2. Cache component lists - don't re-query if you just got the data
3. Use include_properties=true once instead of calling get_component_details multiple times
4. Combine filters in one query instead of filtering results manually
```

---

## Refinement Checklist

After each testing iteration, check:

### Tool Descriptions
- [ ] Are tool descriptions clear and unambiguous?
- [ ] Do descriptions explain when to use each tool?
- [ ] Are parameter descriptions helpful?
- [ ] Are examples provided?

### System Prompt
- [ ] Does prompt explain ABACUS data model clearly?
- [ ] Is query strategy well-defined?
- [ ] Are visualization guidelines comprehensive?
- [ ] Are example queries representative?
- [ ] Are important notes prominent?

### Parameter Descriptions
- [ ] Are required vs optional parameters clear?
- [ ] Are default values documented?
- [ ] Are valid values specified?
- [ ] Are examples provided?

### Example Queries
- [ ] Do examples cover all tool types?
- [ ] Are examples realistic?
- [ ] Do examples show correct tool selection?
- [ ] Do examples show correct parameters?

---

## Testing Metrics to Track

### Tool Selection Accuracy
- **Target:** 80%+ correct tool selection
- **Current:** TBD after testing
- **Trend:** N/A

### Parameter Accuracy
- **Target:** 90%+ correct parameters
- **Current:** TBD after testing
- **Trend:** N/A

### Response Quality
- **Target:** 100% helpful responses
- **Current:** TBD after testing
- **Trend:** N/A

### User Satisfaction
- **Target:** 4.5/5 average rating
- **Current:** TBD after user testing
- **Trend:** N/A

---

## Iteration Log

### Iteration 1 - Initial Prompt
**Date:** October 21, 2025  
**Changes:** Initial system prompt created  
**Test Results:** Not yet tested  
**Issues Found:** N/A  
**Refinements Made:** N/A

### Iteration 2 - TBD
**Date:** TBD  
**Changes:** TBD  
**Test Results:** TBD  
**Issues Found:** TBD  
**Refinements Made:** TBD

---

## Best Practices for Prompt Refinement

1. **Test Before Refining**: Always test current prompt before making changes
2. **One Change at a Time**: Make incremental changes to isolate impact
3. **Document Everything**: Record what changed and why
4. **Re-test After Changes**: Verify refinements improved behavior
5. **Keep Examples Updated**: Update example queries to match refinements
6. **Monitor Regressions**: Ensure fixes don't break previously working queries
7. **Get User Feedback**: Real user testing is invaluable
8. **Iterate Quickly**: Small, frequent refinements beat large, infrequent ones

---

## Success Criteria for Task 3.6

- [ ] 80%+ of test queries use correct tool
- [ ] 90%+ of parameters are correct
- [ ] 100% of responses are helpful
- [ ] AI handles edge cases gracefully
- [ ] AI provides context and insights
- [ ] Visualizations are appropriate
- [ ] No crashes or errors
- [ ] User feedback is positive

---

## Next Steps

1. Complete Task 3.5 (AI Tool Selection Testing)
2. Document all issues found
3. Apply refinements from this guide
4. Re-test all queries
5. Iterate until success criteria met
6. Document final prompt version
7. Move to Phase 4 (UI/UX Adaptation)

---

**Status:** ✅ Guide Created - Ready for Testing & Refinement
