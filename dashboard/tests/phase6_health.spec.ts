import { test, expect } from '@playwright/test';

test.describe('Phase 6 System Health & Integrity', () => {
  test('/api/telemetry/health, /telemetry?tab=health, and /diagnostics render verified checks without synthetic OPTIMAL labels', async ({
    page,
    request,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    const res = await request.get('/api/telemetry/health');
    expect(res.status()).toBe(200);
    const json = await res.json();
    expect(json.data).toHaveProperty('checks');
    expect(Array.isArray(json.data.checks)).toBeTruthy();
    expect(json.data.overall_status).not.toBe('OPTIMAL');

    await page.goto('/telemetry?tab=health');
    await expect(page.getByText('Verified System Integrity & Environment Checks')).toBeVisible({ timeout: 25000 });
    await expect(page.getByText('SQLite Integrity (openmemory.db)')).toBeVisible();
    await expect(page.getByText('SHA-256 Lock Verification')).toBeVisible();
    await expect(page.getByText(/Last checked:/).first()).toBeVisible();

    await page.goto('/diagnostics');
    await expect(page.getByRole('heading', { name: 'System Health & Capabilities' })).toBeVisible();
    await expect(page.getByText('Generalized Skill Capabilities')).toBeVisible({ timeout: 25000 });

    expect(errors).toEqual([]);
  });
});
