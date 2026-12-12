import { test, expect } from '@playwright/test';

test.describe('Phase 4 Quality Assurance Dashboard Integration', () => {
  test('displays structured QA reports, expands check details, and reads /api/telemetry/quality', async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    const apiRes = await request.get('/api/telemetry/quality');
    expect(apiRes.status()).toBe(200);
    const apiJson = await apiRes.json();
    expect(apiJson.data.summary.structured_reports).toBeGreaterThanOrEqual(3);

    await page.goto('/telemetry?tab=qa');
    await expect(page.getByText('Total QA Reviews')).toBeVisible();
    await expect(page.getByText('Production Piece QA Matrix')).toBeVisible();
    await expect(page.getByText('big_ben_creation', { exact: true })).toBeVisible();

    // Expand big_ben_creation row and confirm detailed check cards render
    await page.getByText('big_ben_creation', { exact: true }).click();
    await expect(page.getByText('Cuts & Pacing')).toBeVisible();
    await expect(page.getByText('Text, Dead Beats & Frames')).toBeVisible();
    await expect(page.getByText('Audio & Render Perf')).toBeVisible();

    expect(errors).toEqual([]);
  });
});
