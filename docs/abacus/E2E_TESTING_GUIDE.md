# E2E Testing Guide with Playwright & Chrome DevTools MCP

## Overview

This guide covers end-to-end testing for the ABACUS integration using Playwright and Chrome DevTools MCP for advanced performance analysis.

---

## Setup

### Prerequisites
- Node.js installed
- Chrome browser
- Development server running

### Installation
```bash
# Already installed
npm install --save-dev @playwright/test

# Install browsers
npx playwright install chromium
```

---

## Running Tests

### Basic E2E Tests
```bash
# Run all E2E tests
npm run test:e2e

# Run with UI mode (interactive)
npm run test:e2e:ui

# Run in headed mode (see browser)
npm run test:e2e:headed

# Debug mode
npm run test:e2e:debug
```

### Performance Tests
```bash
# Run performance tests only
npm run test:perf

# Run specific test file
npx playwright test tests/e2e/abacus-queries.spec.ts

# Run specific test
npx playwright test -g "E2E-1"
```

### All Tests
```bash
# Run unit, integration, and E2E tests
npm run test:all
```

---

## Test Suites

### 1. ABACUS Query Flows (`abacus-queries.spec.ts`)

#### E2E-1: List All Architectures
- **Purpose:** Verify user can query architectures
- **Steps:** Type query → Submit → Verify response
- **Expected:** Architecture list displayed

#### E2E-2: Query Components by Type
- **Purpose:** Verify component type filtering
- **Steps:** Query applications → Verify results
- **Expected:** Application list displayed

#### E2E-3: View Component Connections
- **Purpose:** Verify connection visualization
- **Steps:** Request pie chart → Verify chart renders
- **Expected:** SVG/Canvas chart visible

#### E2E-4: Filter by Property Values
- **Purpose:** Verify property-based filtering
- **Steps:** Query retirement status → Verify results
- **Expected:** Filtered components displayed

#### E2E-5: Error Handling
- **Purpose:** Verify graceful error handling
- **Steps:** Query invalid EEID → Verify error message
- **Expected:** User-friendly error displayed

#### E2E-6: Preview Image
- **Purpose:** Verify ABACUS image displays
- **Steps:** Load page → Check image
- **Expected:** Preview image visible

#### E2E-7: Multiple Queries
- **Purpose:** Verify session persistence
- **Steps:** Multiple queries in sequence
- **Expected:** All responses visible

---

### 2. Performance Tests (`performance-mcp.spec.ts`)

#### MCP-PERF-1: Core Web Vitals
- **Metrics:**
  - TTFB (Time to First Byte) < 1s
  - DOM Content Loaded < 2s
  - Total Load Time < 5s
  - First Contentful Paint measured

#### MCP-PERF-2: Network Performance
- **Analysis:**
  - Total requests/responses
  - API call tracking
  - Failed request detection
  - Response timing analysis

#### MCP-PERF-3: Memory Usage
- **Metrics:**
  - JS Heap Size
  - Memory usage percentage
  - Memory leak detection
  - Target: <80% of limit

#### MCP-PERF-4: Query Performance Benchmark
- **Tests:**
  - Multiple query types
  - Response time measurement
  - Average duration calculation
  - Target: <20s per query

#### MCP-PERF-5: Resource Loading
- **Analysis:**
  - Resource timing breakdown
  - DNS, TCP, Request, Response times
  - Resource size analysis
  - Slow resource detection (>3s)

#### MCP-PERF-6: Console Error Detection
- **Checks:**
  - Console message tracking
  - Error detection
  - Critical error filtering
  - Target: 0 critical errors

---

### 3. Stress Tests

#### STRESS-1: Rapid Consecutive Queries
- **Purpose:** Test system under rapid load
- **Method:** 5 queries with minimal delay
- **Expected:** System remains responsive

#### STRESS-2: Long Session Simulation
- **Purpose:** Test memory management
- **Method:** 10 queries in sequence
- **Expected:** Memory usage <90%

---

### 4. UI/UX Tests

#### UI-1: Desktop Responsive Design
- **Viewport:** 1920x1080
- **Check:** Preview image visible
- **Expected:** Full desktop layout

#### UI-2: Mobile Responsive Design
- **Viewport:** 375x667
- **Check:** Preview image hidden
- **Expected:** Mobile-optimized layout

#### UI-3: Theme Consistency
- **Check:** Theme applied correctly
- **Expected:** Consistent styling

---

## Test Results

### Screenshots
All tests capture screenshots on failure and for documentation:
- `test-results/e2e-1-architectures.png`
- `test-results/e2e-2-applications.png`
- `test-results/e2e-3-connections.png`
- `test-results/e2e-4-retirement.png`
- `test-results/e2e-5-error.png`
- `test-results/e2e-6-preview.png`
- `test-results/e2e-7-multiple.png`
- `test-results/ui-1-desktop.png`
- `test-results/ui-2-mobile.png`
- `test-results/ui-3-theme.png`

### Reports
- **HTML Report:** `playwright-report/index.html`
- **JSON Report:** `test-results/results.json`
- **Console Output:** Real-time during test execution

---

## Chrome DevTools MCP Integration

### What is MCP?
Model Context Protocol (MCP) provides advanced Chrome DevTools integration for:
- Performance profiling
- Network analysis
- Memory monitoring
- Console tracking
- Resource timing

### MCP Features Used

#### 1. Performance API
```typescript
const metrics = await page.evaluate(() => {
  const navigation = performance.getEntriesByType('navigation')[0];
  return {
    ttfb: navigation.responseStart - navigation.requestStart,
    domContentLoaded: navigation.domContentLoadedEventEnd,
    loadComplete: navigation.loadEventEnd,
  };
});
```

#### 2. Network Monitoring
```typescript
page.on('request', request => {
  // Track all requests
});

page.on('response', response => {
  // Analyze responses
});
```

#### 3. Memory Profiling
```typescript
const memoryUsage = await page.evaluate(() => {
  return (performance as any).memory;
});
```

#### 4. Console Tracking
```typescript
page.on('console', msg => {
  // Track console messages
});

page.on('pageerror', error => {
  // Track page errors
});
```

---

## Performance Targets

### Load Performance
- ✅ TTFB < 1 second
- ✅ DOM Content Loaded < 2 seconds
- ✅ Total Load Time < 5 seconds
- ✅ First Contentful Paint < 2 seconds

### Query Performance
- ✅ Simple queries < 10 seconds
- ✅ Complex queries < 20 seconds
- ✅ Average query time < 15 seconds

### Resource Performance
- ✅ No resources > 3 seconds
- ✅ Total page size < 5MB
- ✅ API calls < 2 seconds

### Memory Performance
- ✅ Memory usage < 80% of limit
- ✅ No memory leaks after 10 queries
- ✅ Memory usage < 90% after stress test

---

## Debugging Tests

### Interactive Mode
```bash
# Open Playwright UI
npm run test:e2e:ui
```

### Debug Mode
```bash
# Step through tests
npm run test:e2e:debug
```

### Headed Mode
```bash
# See browser while testing
npm run test:e2e:headed
```

### Specific Test
```bash
# Run one test
npx playwright test -g "E2E-1"
```

### With Trace
```bash
# Generate trace for debugging
npx playwright test --trace on
```

---

## CI/CD Integration

### GitHub Actions Example
```yaml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npm run test:e2e
      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

---

## Best Practices

### 1. Test Isolation
- Each test should be independent
- Use `beforeEach` for setup
- Clean up after tests

### 2. Timeouts
- Set appropriate timeouts for AI processing
- Default: 30 seconds for queries
- Adjust based on query complexity

### 3. Selectors
- Use semantic selectors when possible
- Avoid brittle selectors (IDs, classes)
- Use text content for verification

### 4. Screenshots
- Capture on failure automatically
- Take screenshots for documentation
- Use full-page screenshots

### 5. Performance
- Run performance tests separately
- Monitor trends over time
- Set realistic targets

---

## Troubleshooting

### Tests Timing Out
- Increase timeout in test
- Check if dev server is running
- Verify network connectivity

### Screenshots Not Captured
- Check `test-results/` directory exists
- Verify write permissions
- Check Playwright configuration

### Performance Tests Failing
- Check system resources
- Close other applications
- Run tests individually

### Browser Not Found
- Run `npx playwright install`
- Check Playwright version
- Verify browser installation

---

## Next Steps

### Immediate
1. Run initial E2E test suite
2. Review performance metrics
3. Fix any failing tests

### Short-term
4. Add more test scenarios
5. Integrate with CI/CD
6. Set up automated reporting

### Long-term
7. Add visual regression testing
8. Implement load testing
9. Create performance dashboard

---

## Resources

- [Playwright Documentation](https://playwright.dev/)
- [Chrome DevTools Protocol](https://chromedevtools.github.io/devtools-protocol/)
- [Web Vitals](https://web.dev/vitals/)
- [Performance API](https://developer.mozilla.org/en-US/docs/Web/API/Performance)
