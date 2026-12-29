import { test, expect } from '@playwright/test';

test.describe('Phase 3 Execution Intelligence & Home Crash Regression', () => {
  test('home page renders live psutil hardware metrics and Token Ledger with zero runtime crash', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Command Center' })).toBeVisible();
    await expect(page.getByText('Hardware Metrics (psutil)')).toBeVisible();
    await expect(page.getByText('Token Ledger (7d)')).toBeVisible();

    // Switch to Data Matrix tab and confirm Recharts / execution ledger loads
    await page.getByRole('button', { name: 'Data Matrix' }).click();
    await expect(page.getByText('Execution Data Matrix')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('/telemetry date filters, chart switcher, mobile layout, and backend error states work', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/telemetry');
    await expect(page.getByRole('heading', { name: 'Execution Intelligence' })).toBeVisible();
    await expect(page.getByText('Estimated API Cost')).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(/Configured rate cards|Rate cards not configured/)).toBeVisible({ timeout: 15000 });

    // Date filter to ALL and verify historical imported executions render
    await page.getByRole('button', { name: 'all', exact: true }).click();
    await expect(page.getByText('Semantic Skill Retrieval Protocol')).toBeVisible();

    // Chart metric toggles work cleanly
    await page.getByRole('button', { name: 'Tokens', exact: true }).click();
    await page.getByRole('button', { name: 'Avg Duration', exact: true }).click();
    await page.getByRole('button', { name: 'Total Execs', exact: true }).click();

    // Mobile layout renders cleanly without uncaught errors
    await page.setViewportSize({ width: 375, height: 812 });
    await expect(page.getByRole('heading', { name: 'Execution Intelligence' })).toBeVisible();

    // Verify backend failure renders explicit error banner (not fake zeros)
    await page.route('**/api/telemetry/overview*', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Simulated telemetry failure', availability: 'error', data: null }),
      });
    });
    await page.getByRole('button', { name: 'Refresh' }).click();
    await expect(page.getByText(/Simulated telemetry failure/)).toBeVisible();

    expect(errors).toEqual([]);
  });
});
