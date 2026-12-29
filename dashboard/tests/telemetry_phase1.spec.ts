import { test, expect } from '@playwright/test';

test.describe('Jack Dashboard & Phase 1 Telemetry Verification', () => {
  test('core dashboard routes render cleanly without uncaught runtime errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page.locator('body')).toBeVisible();

    await page.goto('/telemetry');
    await expect(page.getByRole('heading', { name: 'Execution Intelligence' })).toBeVisible();

    await page.goto('/diagnostics');
    await expect(page.locator('body')).toBeVisible();

    await page.goto('/logs');
    await expect(page.locator('body')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('Phase 1 canonical /api/telemetry/* endpoints return structured envelopes', async ({ request }) => {
    const endpoints = [
      '/api/telemetry/overview',
      '/api/telemetry/tokens',
      '/api/telemetry/executions',
      '/api/telemetry/resources',
      '/api/telemetry/quality',
      '/api/telemetry/health',
    ];

    for (const ep of endpoints) {
      const res = await request.get(ep);
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body).toHaveProperty('data');
      expect(body).toHaveProperty('source');
      expect(body).toHaveProperty('lastUpdated');
      expect(['available', 'empty', 'partial', 'unavailable']).toContain(body.availability);
    }

    // Verify legacy seeded_mock rows in tokens.db are excluded from live telemetry totals
    const tokensRes = await request.get('/api/telemetry/tokens?range=all');
    const tokensJson = await tokensRes.json();
    expect(tokensJson.data.summary.legacy_mock_records_excluded).toBeGreaterThanOrEqual(150);
    expect(tokensJson.data.summary.total_records).toBeGreaterThanOrEqual(0);
    expect(tokensJson.data.summary.total_records).toBeLessThan(
      tokensJson.data.summary.legacy_mock_records_excluded
    );

    // Verify real psutil hardware telemetry returns non-negative CPU and positive memory
    const resRes = await request.get('/api/telemetry/resources');
    const resJson = await resRes.json();
    expect(resJson.data.cpu.percent).toBeGreaterThanOrEqual(0);
    expect(resJson.data.memory.total_bytes).toBeGreaterThan(0);
  });
});
