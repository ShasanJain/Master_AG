import { test, expect } from '@playwright/test';

test.describe('Phase 7 Resource Usage & Provider Cost Panel (/billing)', () => {
  test('replaces simulated checkout/cards with genuine resource-usage and cost telemetry', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/billing');
    await expect(page.getByRole('heading', { name: 'Resource Usage & Cost Overview' })).toBeVisible({
      timeout: 15000,
    });
    await expect(page.getByText('Internal Workstation Mode — No Simulated Checkout')).toBeVisible();
    await expect(page.getByText('Token & Provider Consumption Ledger (30d)')).toBeVisible();

    // Ensure fake Stripe/checkout/card inputs are completely gone
    await expect(page.getByText('Stripe Checkout')).toHaveCount(0);
    await expect(page.getByText('Pay $49 Securely')).toHaveCount(0);
    await expect(page.getByLabel('Card Number')).toHaveCount(0);

    expect(errors).toEqual([]);
  });
});
