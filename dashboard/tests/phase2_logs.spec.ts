import { test, expect } from '@playwright/test';

test.describe('Phase 2 Unified Execution History (/logs)', () => {
  test('renders canonical execution records, filters cleanly, and expands lifecycle details', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/logs');
    await expect(page.getByRole('heading', { name: 'Mission Logs' })).toBeVisible();

    // Ensure hardcoded 94% optimization banner is gone when analytics toggled
    await page.getByRole('button', { name: 'Engine Analytics' }).click();
    await expect(page.getByText('Filtered Executions')).toBeVisible();
    await expect(page.getByText('System Optimization')).toHaveCount(0);

    // Search and expand a legacy imported mission row
    await page.getByPlaceholder('Mission, command, ID, model, error...').fill('Semantic Skill Retrieval');
    await expect(page.getByText('Semantic Skill Retrieval Protocol')).toBeVisible();

    await page.getByText('Semantic Skill Retrieval Protocol').click();
    await expect(page.getByText('Execution Identity')).toBeVisible();
    await expect(page.getByText('Output Artifact')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('logs API preserves separation between execution status and validation status', async ({ request }) => {
    const res = await request.get('/api/logs');
    expect(res.status()).toBe(200);
    const rows = await res.json();
    expect(Array.isArray(rows)).toBeTruthy();
    expect(rows.length).toBeGreaterThan(0);
    expect(rows[0]).toHaveProperty('execution_id');
    expect(rows[0]).toHaveProperty('status');
    expect(rows[0]).toHaveProperty('validation_status');
  });
});
