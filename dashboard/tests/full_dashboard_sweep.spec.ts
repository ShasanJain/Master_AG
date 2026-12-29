import { test, expect } from '@playwright/test';

const ALL_STATIC_ROUTES = [
  '/',
  '/academic',
  '/audio-studio',
  '/billing',
  '/browser-bot',
  '/chat',
  '/diagnostics',
  '/fincept',
  '/incubator',
  '/incubator/council',
  '/incubator/sandbox',
  '/journalist',
  '/logs',
  '/memory',
  '/neural',
  '/open-design',
  '/openwiki',
  '/reel-studio',
  '/scheduler',
  '/seo-analyzer',
  '/settings',
  '/skill-studio',
  '/skills',
  '/telemetry',
  '/trading-agents',
  '/ui-master',
  '/video-generator',
];

test.describe('Full Dashboard Route Sweep & Health Verification', () => {
  test('every static dashboard page loads with status < 400 and zero uncaught runtime errors', async ({ page }) => {
    test.setTimeout(180000);
    const pageErrors: { route: string; error: string }[] = [];
    const failedResponses: { route: string; status: number }[] = [];

    for (const route of ALL_STATIC_ROUTES) {
      const routeErrors: string[] = [];
      const handler = (err: Error) => routeErrors.push(err.message);
      page.on('pageerror', handler);

      const response = await page.goto(route, { waitUntil: 'load', timeout: 30000 });
      await page.waitForTimeout(200);
      const status = response ? response.status() : 0;
      if (!response || status >= 400) {
        failedResponses.push({ route, status });
      }

      await expect(page.locator('body')).not.toBeEmpty();
      const bodyText = await page.locator('body').innerText();
      expect(bodyText.trim().length, `Empty body on ${route}`).toBeGreaterThan(20);
      expect(bodyText, `Next.js error on ${route}`).not.toContain('Application error: a client-side exception has occurred');

      for (const err of routeErrors) {
        pageErrors.push({ route, error: err });
      }
      page.off('pageerror', handler);
    }

    expect(failedResponses, `Routes returning HTTP >= 400: ${JSON.stringify(failedResponses)}`).toEqual([]);
    expect(pageErrors, `Uncaught page errors: ${JSON.stringify(pageErrors)}`).toEqual([]);
  });

  test('animate SHA-256 skill lock verifies 100% OK in telemetry health', async ({ request }) => {
    const res = await request.get('/api/telemetry/health');
    expect(res.status()).toBe(200);
    const json = await res.json();
    expect(json.data.skills_lock.status).toBe('ok');
    expect(json.data.skills_lock.summary.total).toBeGreaterThanOrEqual(12);
    expect(json.data.skills_lock.summary.ok).toBe(json.data.skills_lock.summary.total);
    expect(json.data.skills_lock.summary.tampered).toBe(0);
  });
});
