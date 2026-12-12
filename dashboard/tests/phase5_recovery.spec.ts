import { test, expect } from '@playwright/test';

test.describe('Phase 5 Recovery & Improvement Intelligence', () => {
  test('renders failure analysis, causation disclaimer, and enforces human approval on /telemetry?tab=recovery', async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    const apiRes = await request.get('/api/telemetry/recovery');
    expect(apiRes.status()).toBe(200);
    const json = await apiRes.json();
    expect(json.data).toHaveProperty('failure_analysis');
    expect(json.data).toHaveProperty('retry_chains');
    expect(json.data).toHaveProperty('improvement_log');

    // Reject automated self-approval via API
    const badApprove = await request.post('/api/telemetry/recovery', {
      data: { action: 'approve_improvement', proposal_id: 'imp_nonexistent', approved_by: 'auto' },
    });
    expect(badApprove.status()).toBe(400);

    await page.goto('/telemetry?tab=recovery');
    await expect(page.getByText('Recorded Failures')).toBeVisible();
    await expect(page.getByText('Retry & Correction Chains')).toBeVisible();
    await expect(page.getByText('Structured Improvement Log (Human-Approved Gate)')).toBeVisible();
    await expect(page.getByText(/does not establish model or skill causation/i)).toBeVisible();

    expect(errors).toEqual([]);
  });
});
