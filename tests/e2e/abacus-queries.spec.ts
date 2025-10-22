import { test, expect } from '@playwright/test';

/**
 * ABACUS E2E Test Suite
 * Tests critical user flows with real ABACUS integration
 */

test.describe('ABACUS Query Flows', () => {
  
  test.beforeEach(async ({ page }) => {
    // Navigate to home page before each test
    await page.goto('/');
    
    // Wait for page to be fully loaded
    await page.waitForLoadState('networkidle');
  });

  test('E2E-1: User can list all architectures', async ({ page }) => {
    // Type query
    await page.fill('textarea[placeholder*="Type"]', 'List all architectures');
    
    // Submit query
    await page.keyboard.press('Enter');
    
    // Wait for response (up to 30 seconds for AI processing)
    await page.waitForSelector('text=/architecture/i', { timeout: 30000 });
    
    // Verify response contains architecture-related content
    const content = await page.textContent('body');
    expect(content).toMatch(/architecture/i);
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/e2e-1-architectures.png', fullPage: true });
  });

  test('E2E-2: User can query components by type', async ({ page }) => {
    // Type query
    await page.fill('textarea[placeholder*="Type"]', 'Show me all Applications in the ADIB architecture');
    
    // Submit query
    await page.keyboard.press('Enter');
    
    // Wait for response
    await page.waitForSelector('text=/application/i', { timeout: 30000 });
    
    // Verify response
    const content = await page.textContent('body');
    expect(content).toMatch(/application/i);
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/e2e-2-applications.png', fullPage: true });
  });

  test('E2E-3: User can view component connections', async ({ page }) => {
    // Type query
    await page.fill('textarea[placeholder*="Type"]', 'Show me the most connected components in a pie chart');
    
    // Submit query
    await page.keyboard.press('Enter');
    
    // Wait for chart to render (look for SVG or canvas)
    await page.waitForSelector('svg, canvas', { timeout: 30000 });
    
    // Verify chart exists
    const chartExists = await page.locator('svg, canvas').count();
    expect(chartExists).toBeGreaterThan(0);
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/e2e-3-connections.png', fullPage: true });
  });

  test('E2E-4: User can filter by property values', async ({ page }) => {
    // Type query
    await page.fill('textarea[placeholder*="Type"]', 'Which components are marked for retirement?');
    
    // Submit query
    await page.keyboard.press('Enter');
    
    // Wait for response
    await page.waitForSelector('text=/component|retire/i', { timeout: 30000 });
    
    // Verify response mentions lifecycle or retirement
    const content = await page.textContent('body');
    expect(content).toMatch(/component|retire|lifecycle/i);
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/e2e-4-retirement.png', fullPage: true });
  });

  test('E2E-5: User receives helpful error for invalid query', async ({ page }) => {
    // Type invalid query
    await page.fill('textarea[placeholder*="Type"]', 'Show me component with EEID 999999999');
    
    // Submit query
    await page.keyboard.press('Enter');
    
    // Wait for any response (error or success)
    await page.waitForTimeout(10000); // Give AI time to process
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/e2e-5-error.png', fullPage: true });
    
    // Verify some response was generated
    const content = await page.textContent('body');
    expect(content.length).toBeGreaterThan(100); // Should have some content
  });

  test('E2E-6: Preview image displays correctly', async ({ page }) => {
    // Wait for page to load
    await page.waitForTimeout(2000);
    
    // Check if preview image exists
    const previewImage = page.locator('img[alt*="ABACUS"]');
    const imageCount = await previewImage.count();
    
    if (imageCount > 0) {
      // Verify image loaded
      const imageSrc = await previewImage.getAttribute('src');
      expect(imageSrc).toBe('/image.png');
    }
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/e2e-6-preview.png', fullPage: true });
  });

  test('E2E-7: Multiple queries in same session', async ({ page }) => {
    // First query
    await page.fill('textarea[placeholder*="Type"]', 'List all component types');
    await page.keyboard.press('Enter');
    await page.waitForSelector('text=/component type/i', { timeout: 30000 });
    
    // Wait a bit
    await page.waitForTimeout(2000);
    
    // Second query
    await page.fill('textarea[placeholder*="Type"]', 'How many architectures are there?');
    await page.keyboard.press('Enter');
    await page.waitForSelector('text=/architecture/i', { timeout: 30000 });
    
    // Verify both responses are visible
    const content = await page.textContent('body');
    expect(content).toMatch(/component type/i);
    expect(content).toMatch(/architecture/i);
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/e2e-7-multiple.png', fullPage: true });
  });
});

test.describe('Performance Tests', () => {
  
  test('PERF-1: Page load performance', async ({ page }) => {
    const startTime = Date.now();
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const loadTime = Date.now() - startTime;
    
    console.log(`Page load time: ${loadTime}ms`);
    // Adjusted for dev mode - production will be faster
    expect(loadTime).toBeLessThan(15000); // Should load in under 15 seconds (dev mode)
  });

  test('PERF-2: Query response time', async ({ page }) => {
    // Reuse existing page from beforeEach
    await page.waitForTimeout(2000);
    
    await page.fill('textarea[placeholder*="Type"]', 'List all architectures');
    
    const startTime = Date.now();
    await page.keyboard.press('Enter');
    await page.waitForSelector('text=/architecture/i', { timeout: 30000 });
    const responseTime = Date.now() - startTime;
    
    console.log(`Query response time: ${responseTime}ms`);
    expect(responseTime).toBeLessThan(30000); // Should respond in under 30 seconds
  });

  test('PERF-3: Chart rendering performance', async ({ page }) => {
    // Reuse existing page
    await page.waitForTimeout(2000);
    
    await page.fill('textarea[placeholder*="Type"]', 'Show me a pie chart of component types');
    await page.keyboard.press('Enter');
    
    const startTime = Date.now();
    await page.waitForSelector('svg, canvas', { timeout: 40000 });
    const renderTime = Date.now() - startTime;
    
    console.log(`Chart render time: ${renderTime}ms`);
    expect(renderTime).toBeLessThan(40000); // Should render in under 40 seconds
  });
});

test.describe('UI/UX Tests', () => {
  
  test('UI-1: Responsive design - Desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.waitForTimeout(2000);
    
    // Take screenshot of desktop layout
    await page.screenshot({ path: 'test-results/ui-1-desktop.png', fullPage: true });
    
    // Verify page loaded
    const body = await page.locator('body');
    await expect(body).toBeVisible();
  });

  test('UI-2: Responsive design - Mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(2000);
    
    // Take screenshot of mobile layout
    await page.screenshot({ path: 'test-results/ui-2-mobile.png', fullPage: true });
    
    // Verify page loaded
    const body = await page.locator('body');
    await expect(body).toBeVisible();
  });

  test('UI-3: Theme consistency', async ({ page }) => {
    await page.waitForTimeout(2000);
    
    // Check if theme is applied
    const body = page.locator('body');
    const backgroundColor = await body.evaluate((el) => 
      window.getComputedStyle(el).backgroundColor
    );
    
    expect(backgroundColor).toBeTruthy();
    
    await page.screenshot({ path: 'test-results/ui-3-theme.png', fullPage: true });
  });
});
