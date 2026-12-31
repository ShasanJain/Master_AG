import { test, expect } from "@playwright/test";

test.describe("AEO-Pulse E2E", () => {
  test("health endpoint, home auditor, SSRF guard, compare, and history work", async ({ page, request }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    const health = await request.get("/api/health");
    expect(health.status()).toBe(200);
    const hJson = await health.json();
    expect(hJson.status).toBe("ok");

    // SSRF check must reject localhost/private IPv4
    const badAudit = await request.post("/api/audit", { data: { url: "http://127.0.0.1:3000" } });
    expect(badAudit.status()).toBe(400);

    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Audit any page for AI search citations/i })).toBeVisible();

    await page.goto("/compare");
    await expect(page.getByRole("heading", { name: /Competitor AEO\/GEO benchmark/i })).toBeVisible();

    await page.goto("/history");
    await expect(page.getByRole("heading", { name: "Audit history" })).toBeVisible();

    expect(errors).toEqual([]);
  });
});
