import { test, expect } from '@playwright/test';

/**
 * Performance Testing with Chrome DevTools MCP Integration
 * Advanced performance analysis using Chrome DevTools Protocol
 */

test.describe('Advanced Performance Analysis', () => {

    test('MCP-PERF-1: Measure Core Web Vitals', async ({ page }) => {
        await page.goto('/');

        // Wait for page to be fully loaded
        await page.waitForLoadState('networkidle');

        // Measure Core Web Vitals using Performance API
        const metrics = await page.evaluate(() => {
            return new Promise((resolve) => {
                // Wait for all metrics to be available
                setTimeout(() => {
                    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
                    const paint = performance.getEntriesByType('paint');

                    const fcp = paint.find(entry => entry.name === 'first-contentful-paint');
                    const lcp = paint.find(entry => entry.name === 'largest-contentful-paint');

                    resolve({
                        // Time to First Byte
                        ttfb: navigation.responseStart - navigation.requestStart,

                        // DOM Content Loaded
                        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,

                        // Load Complete
                        loadComplete: navigation.loadEventEnd - navigation.loadEventStart,

                        // First Contentful Paint
                        fcp: fcp ? fcp.startTime : null,

                        // Total Load Time
                        totalLoadTime: navigation.loadEventEnd - navigation.fetchStart,
                    });
                }, 3000);
            });
        }) as any;

        console.log('Core Web Vitals:', JSON.stringify(metrics, null, 2));

        // Assertions
        expect(metrics.ttfb).toBeLessThan(1000); // TTFB < 1s
        expect(metrics.domContentLoaded).toBeLessThan(2000); // DOM ready < 2s
        expect(metrics.totalLoadTime).toBeLessThan(5000); // Total load < 5s
    });

    test('MCP-PERF-2: Network Performance Analysis', async ({ page }) => {
        // Start collecting network metrics
        const requests: any[] = [];

        page.on('request', request => {
            requests.push({
                url: request.url(),
                method: request.method(),
                resourceType: request.resourceType(),
                timestamp: Date.now(),
            });
        });

        const responses: any[] = [];
        page.on('response', response => {
            responses.push({
                url: response.url(),
                status: response.status(),
                timestamp: Date.now(),
            });
        });

        await page.goto('/');
        await page.waitForLoadState('networkidle');

        console.log(`Total Requests: ${requests.length}`);
        console.log(`Total Responses: ${responses.length}`);

        // Analyze API calls
        const apiCalls = responses.filter(r => r.url.includes('/api/'));
        console.log(`API Calls: ${apiCalls.length}`);

        apiCalls.forEach(call => {
            console.log(`API: ${call.url} - Status: ${call.status}`);
        });

        // Check for failed requests
        const failedRequests = responses.filter(r => r.status >= 400);
        expect(failedRequests.length).toBe(0);
    });

    test('MCP-PERF-3: Memory Usage Analysis', async ({ page }) => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        // Get memory usage
        const memoryUsage = await page.evaluate(() => {
            if ('memory' in performance) {
                const mem = (performance as any).memory;
                return {
                    usedJSHeapSize: mem.usedJSHeapSize,
                    totalJSHeapSize: mem.totalJSHeapSize,
                    jsHeapSizeLimit: mem.jsHeapSizeLimit,
                    usedPercentage: (mem.usedJSHeapSize / mem.jsHeapSizeLimit) * 100,
                };
            }
            return null;
        });

        if (memoryUsage) {
            console.log('Memory Usage:', JSON.stringify(memoryUsage, null, 2));

            // Memory should not exceed 80% of limit
            expect(memoryUsage.usedPercentage).toBeLessThan(80);
        }
    });

    test('MCP-PERF-4: Query Performance Benchmark', async ({ page }) => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        const queries = [
            'List all architectures',
            'Show me all Applications',
            'Which components are marked for retirement?',
            'Show me the most connected components',
        ];

        const results: any[] = [];

        for (const query of queries) {
            const startTime = Date.now();

            await page.fill('textarea[placeholder*="Type"]', query);
            await page.keyboard.press('Enter');

            // Wait for response
            await page.waitForTimeout(1000); // Wait for query to start
            await page.waitForSelector('text=/component|architecture|application/i', {
                timeout: 30000
            });

            const endTime = Date.now();
            const duration = endTime - startTime;

            results.push({
                query,
                duration,
            });

            console.log(`Query: "${query}" - Duration: ${duration}ms`);

            // Wait before next query
            await page.waitForTimeout(2000);
        }

        // Calculate average
        const avgDuration = results.reduce((sum, r) => sum + r.duration, 0) / results.length;
        console.log(`Average Query Duration: ${avgDuration}ms`);

        // All queries should complete within 20 seconds
        results.forEach(result => {
            expect(result.duration).toBeLessThan(20000);
        });
    });

    test('MCP-PERF-5: Resource Loading Analysis', async ({ page }) => {
        const resourceTimings: any[] = [];

        page.on('response', async (response) => {
            const request = response.request();

            resourceTimings.push({
                url: response.url(),
                type: request.resourceType(),
                status: response.status(),
                size: (await response.body().catch(() => Buffer.from(''))).length,
            });
        });

        await page.goto('/');
        await page.waitForLoadState('networkidle');

        // Get resource timing from Performance API
        const performanceTimings = await page.evaluate(() => {
            const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
            return resources.map(r => ({
                url: r.name,
                duration: r.duration,
                transferSize: (r as any).transferSize || 0,
            }));
        }) as any;

        // Analyze resource timings
        console.log(`Total Resources Loaded: ${resourceTimings.length}`);

        // Group by resource type
        const byType = resourceTimings.reduce((acc, r) => {
            acc[r.type] = acc[r.type] || [];
            acc[r.type].push(r);
            return acc;
        }, {} as Record<string, any[]>);

        (Object.entries(byType) as [string, any[]][]).forEach(([type, resources]) => {
            const totalSize = resources.reduce((sum, r) => sum + r.size, 0);

            console.log(`${type}: ${resources.length} resources, ${(totalSize / 1024).toFixed(2)}KB`);
        });

        // Check for slow resources (>3s) using Performance API
        const slowResources = performanceTimings.filter((r: any) => r.duration > 3000);
        if (slowResources.length > 0) {
            console.warn('Slow Resources:', slowResources.map((r: any) => r.url));
        }
    });

    test('MCP-PERF-6: Console Error Detection', async ({ page }) => {
        const consoleMessages: any[] = [];
        const errors: any[] = [];

        page.on('console', msg => {
            consoleMessages.push({
                type: msg.type(),
                text: msg.text(),
            });

            if (msg.type() === 'error') {
                errors.push(msg.text());
            }
        });

        page.on('pageerror', error => {
            errors.push(error.message);
        });

        await page.goto('/');
        await page.waitForLoadState('networkidle');

        // Make a query to trigger full app flow
        await page.fill('textarea[placeholder*="Type"]', 'List all architectures');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(5000);

        console.log(`Total Console Messages: ${consoleMessages.length}`);
        console.log(`Errors: ${errors.length}`);

        if (errors.length > 0) {
            console.error('Console Errors:', errors);
        }

        // Should have no critical errors
        const criticalErrors = errors.filter(e =>
            !e.includes('Hydration') && // Ignore hydration warnings
            !e.includes('DevTools') // Ignore DevTools messages
        );

        expect(criticalErrors.length).toBe(0);
    });
});

test.describe('Stress Testing', () => {

    test('STRESS-1: Rapid consecutive queries', async ({ page }) => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        const queries = [
            'List architectures',
            'Show applications',
            'Component types',
            'Show connections',
            'List databases',
        ];

        // Fire queries rapidly
        for (const query of queries) {
            await page.fill('textarea[placeholder*="Type"]', query);
            await page.keyboard.press('Enter');
            await page.waitForTimeout(500); // Minimal wait
        }

        // Wait for all to complete
        await page.waitForTimeout(30000);

        // Check page is still responsive
        await page.fill('textarea[placeholder*="Type"]', 'Final test query');
        await page.keyboard.press('Enter');

        // Should still respond
        await page.waitForSelector('text=/component|architecture/i', { timeout: 30000 });
    });

    test('STRESS-2: Long session simulation', async ({ page }) => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        // Simulate 10 queries in a session
        for (let i = 0; i < 10; i++) {
            await page.fill('textarea[placeholder*="Type"]', `Query ${i + 1}: List architectures`);
            await page.keyboard.press('Enter');
            await page.waitForTimeout(3000);
        }

        // Check memory hasn't leaked
        const memoryUsage = await page.evaluate(() => {
            if ('memory' in performance) {
                const mem = (performance as any).memory;
                return (mem.usedJSHeapSize / mem.jsHeapSizeLimit) * 100;
            }
            return 0;
        });

        console.log(`Memory usage after 10 queries: ${memoryUsage.toFixed(2)}%`);
        expect(memoryUsage).toBeLessThan(90);
    });
});
