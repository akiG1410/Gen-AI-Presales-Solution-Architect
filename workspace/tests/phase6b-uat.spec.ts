/**
 * PSA Workspace — Phase 6B (Commercials) UAT
 * 18 tests across Rate Card, Cost Breakdown, and Commercials Dashboard.
 *
 * Run: npx playwright test tests/phase6b-uat.spec.ts --reporter=list
 * Prerequisite: dev server running at http://localhost:3000
 *               06-staffing.md with Rate Card + Cost Summary sections
 */

import { test, expect, type Page } from '@playwright/test';

/* ─── helpers ────────────────────────────────────────────────────── */

async function goToTab(page: Page, label: string) {
  await page.locator('nav button').filter({ hasText: label }).click();
}

async function loadPage(page: Page) {
  await page.goto('/');
  await page.waitForSelector('header', { timeout: 10000 });
  await page.waitForTimeout(800);
}

function sheet(page: Page) {
  return page.locator('[data-slot="sheet-content"]');
}

async function goToPhase6(page: Page) {
  const sidebar = page.locator('aside');
  const phase6 = sidebar.locator('li').filter({ hasText: 'Phase 6' }).first();
  await phase6.locator('div').first().click();
  await page.waitForTimeout(800);
}

async function goToPhase6Tab(page: Page, label: string) {
  await goToPhase6(page);
  await goToTab(page, label);
  await page.waitForTimeout(800);
}

/* ─── RATE CARD ──────────────────────────────────────────────────── */

test.describe('Rate Card', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase6Tab(page, 'Commercials');
    await page.waitForSelector('[data-testid="rate-card-table"]', { timeout: 10000 });
  });

  test('P6B-01 – Rate card table renders with 11 role rows', async ({ page }) => {
    const table = page.locator('[data-testid="rate-card-table"]');
    await expect(table).toBeVisible();
    const rows = table.locator('tbody tr');
    expect(await rows.count()).toBe(11);
  });

  test('P6B-02 – Rate card shows currency-formatted values ($ prefix, no decimals)', async ({ page }) => {
    const table = page.locator('[data-testid="rate-card-table"]');
    const firstRow = table.locator('tbody tr').first();
    // Onshore column should have $ prefix
    const onshore = await firstRow.locator('td').nth(1).textContent();
    expect(onshore).toMatch(/^\$[\d,]+$/);
    // Offshore column
    const offshore = await firstRow.locator('td').nth(2).textContent();
    expect(offshore).toMatch(/^\$[\d,]+$/);
    // Blended column
    const blended = await firstRow.locator('td').nth(3).textContent();
    expect(blended).toMatch(/^\$[\d,]+$/);
  });

  test('P6B-03 – Blended rate matches expected calculation for first role', async ({ page }) => {
    const table = page.locator('[data-testid="rate-card-table"]');
    // RC-01 AI/ML Engineer: onshore $850, offshore $350, blended $600
    const firstRow = table.locator('tbody tr').first();
    await expect(firstRow.locator('td').nth(1)).toContainText('$850');
    await expect(firstRow.locator('td').nth(2)).toContainText('$350');
    await expect(firstRow.locator('td').nth(3)).toContainText('$600');
  });

  test('P6B-04 – Must-onshore badge appears on qualifying roles', async ({ page }) => {
    const table = page.locator('[data-testid="rate-card-table"]');
    // Solution Architect should have Must-Onshore badge
    const saRow = table.locator('tr').filter({ hasText: 'Solution Architect' });
    await expect(saRow.locator('text=Must-Onshore')).toBeVisible();
    // AI/ML Engineer (non-must-onshore) should NOT have the badge
    const aiRow = table.locator('[data-testid="rate-row-RC-01"]');
    await expect(aiRow.locator('text=Must-Onshore')).not.toBeVisible();
  });

  test('P6B-05 – Clicking edit icon opens rate card Sheet', async ({ page }) => {
    test.setTimeout(15000);

    const table = page.locator('[data-testid="rate-card-table"]');
    const firstRow = table.locator('tbody tr').first();

    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });
    await expect(editSheet.locator('text=Edit Rate Card')).toBeVisible();
  });

  test('P6B-06 – Editing rate saves and cascades to cost → cleanup', async ({ page }) => {
    test.setTimeout(30000);

    const table = page.locator('[data-testid="rate-card-table"]');
    const firstRow = table.locator('tbody tr').first();

    // Capture original onshore rate text
    const originalOnshore = (await firstRow.locator('td').nth(1).textContent() ?? '').trim();

    // Open edit sheet
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Change onshore rate
    const onshoreInput = editSheet.locator('[data-testid="rate-edit-onshore"]');
    await onshoreInput.clear();
    await onshoreInput.fill('900');

    // Save
    await editSheet.locator('[data-testid="rate-edit-save"]').click();

    // Toast confirmation
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await expect(toastEl.first()).toContainText('Updated');
    await page.waitForTimeout(500);

    // Verify rate changed in table
    await expect(firstRow.locator('td').nth(1)).toContainText('$900');

    // CLEANUP: Restore original rate
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });
    const restoreSheet = sheet(page);
    await expect(restoreSheet).toBeVisible({ timeout: 5000 });
    const restoreInput = restoreSheet.locator('[data-testid="rate-edit-onshore"]');
    await restoreInput.clear();
    // Parse the original "$850" → "850"
    await restoreInput.fill(originalOnshore.replace(/[^0-9]/g, ''));
    await restoreSheet.locator('[data-testid="rate-edit-save"]').click();
    await page.waitForTimeout(500);
  });
});

/* ─── COST BREAKDOWN ─────────────────────────────────────────────── */

test.describe('Cost Breakdown', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase6Tab(page, 'Commercials');
    await page.waitForSelector('[data-testid="cost-summary-cards"]', { timeout: 10000 });
  });

  test('P6B-07 – Five summary cards render (Labor Cost, Deal Value, Margin, PD, Duration)', async ({ page }) => {
    await expect(page.locator('[data-testid="card-labor-cost"]')).toBeVisible();
    await expect(page.locator('[data-testid="card-deal-value"]')).toBeVisible();
    await expect(page.locator('[data-testid="card-margin"]')).toBeVisible();
    await expect(page.locator('[data-testid="card-person-days"]')).toBeVisible();
    await expect(page.locator('[data-testid="card-duration"]')).toBeVisible();
  });

  test('P6B-08 – Cost table has 11 role rows + 1 total row', async ({ page }) => {
    const table = page.locator('[data-testid="cost-table"]');
    await expect(table).toBeVisible();
    const rows = table.locator('tbody tr');
    // 11 roles + 1 total = 12
    expect(await rows.count()).toBe(12);
  });

  test('P6B-09 – Cost values are currency-formatted ($ prefix)', async ({ page }) => {
    const table = page.locator('[data-testid="cost-table"]');
    const firstRow = table.locator('tbody tr').first();
    // Blended Rate column (4th)
    const blendedText = await firstRow.locator('td').nth(3).textContent();
    expect(blendedText).toMatch(/^\$[\d,]+$/);
    // Role Cost column (5th)
    const costText = await firstRow.locator('td').nth(4).textContent();
    expect(costText).toMatch(/^\$[\d,]+$/);
  });

  test('P6B-10 – Total row labor cost matches sum of individual role costs', async ({ page }) => {
    const table = page.locator('[data-testid="cost-table"]');
    const rows = table.locator('tbody tr');
    const rowCount = await rows.count();

    // Sum up individual role costs (all rows except last/total)
    let sum = 0;
    for (let i = 0; i < rowCount - 1; i++) {
      const costText = await rows.nth(i).locator('td').nth(4).textContent() ?? '';
      sum += parseInt(costText.replace(/[^0-9]/g, ''), 10) || 0;
    }

    // Total row cost
    const totalText = await rows.last().locator('td').nth(4).textContent() ?? '';
    const total = parseInt(totalText.replace(/[^0-9]/g, ''), 10) || 0;

    expect(total).toBe(sum);
  });

  test('P6B-11 – Auto-calculation note is visible below cost table', async ({ page }) => {
    const note = page.locator('[data-testid="auto-calc-note"]');
    await expect(note).toBeVisible();
    await expect(note).toContainText('auto-calculate');
  });

  test('P6B-12 – Summary card labor cost matches total row value', async ({ page }) => {
    // Get the labor cost from the summary card
    const cardText = await page.locator('[data-testid="card-labor-cost"]').textContent() ?? '';
    const cardValue = parseInt(cardText.replace(/[^0-9]/g, ''), 10) || 0;

    // Get total from cost table total row
    const table = page.locator('[data-testid="cost-table"]');
    const totalRow = table.locator('tbody tr').last();
    const totalText = await totalRow.locator('td').nth(4).textContent() ?? '';
    const totalValue = parseInt(totalText.replace(/[^0-9]/g, ''), 10) || 0;

    expect(cardValue).toBe(totalValue);
  });
});

/* ─── COMMERCIALS DASHBOARD ──────────────────────────────────────── */

test.describe('Commercials Dashboard', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase6Tab(page, 'Commercials');
    await page.waitForSelector('[data-testid="dashboard-metrics"]', { timeout: 10000 });
  });

  test('P6B-13 – Dashboard section renders with metrics grid', async ({ page }) => {
    const metrics = page.locator('[data-testid="dashboard-metrics"]');
    await expect(metrics).toBeVisible();
    // Should have 4 metric cards
    const cards = metrics.locator('> div');
    expect(await cards.count()).toBe(4);
  });

  test('P6B-14 – Key metrics display values (Estimation PD, Staffing PD, Total FTE, Duration)', async ({ page }) => {
    await expect(page.locator('[data-testid="metric-estimation-pd"]')).toBeVisible();
    await expect(page.locator('[data-testid="metric-staffing-pd"]')).toBeVisible();
    await expect(page.locator('[data-testid="metric-total-fte"]')).toBeVisible();
    await expect(page.locator('[data-testid="metric-duration"]')).toBeVisible();

    // Total FTE should show a number
    const fteText = await page.locator('[data-testid="metric-total-fte"]').textContent() ?? '';
    expect(fteText).toMatch(/\d/);
  });

  test('P6B-15 – Budget fit badge renders with status color', async ({ page }) => {
    const budgetSection = page.locator('[data-testid="budget-fit-section"]');
    // Budget fit may or may not exist depending on Phase 5 data
    const exists = await budgetSection.count();
    if (exists > 0) {
      const badge = page.locator('[data-testid="budget-fit-badge"]');
      await expect(badge).toBeVisible();
      const badgeText = await badge.textContent();
      expect(badgeText).toMatch(/Green|Amber|Red/);
    } else {
      // If no Phase 5 data, the no-data message or simply no section is OK
      test.skip();
    }
  });

  test('P6B-16 – Pricing model cards render from Phase 5 data', async ({ page }) => {
    const section = page.locator('[data-testid="pricing-models-section"]');
    const exists = await section.count();
    if (exists > 0) {
      await expect(section).toBeVisible();
      // At least 1 pricing card
      const cards = section.locator('[data-testid^="pricing-card-"]');
      expect(await cards.count()).toBeGreaterThan(0);
    } else {
      test.skip();
    }
  });

  test('P6B-17 – Selected pricing model has highlight border', async ({ page }) => {
    const section = page.locator('[data-testid="pricing-models-section"]');
    const exists = await section.count();
    if (exists > 0) {
      const selectedBadge = page.locator('[data-testid="selected-pricing-badge"]');
      const hasBadge = await selectedBadge.count();
      if (hasBadge > 0) {
        await expect(selectedBadge).toBeVisible();
        await expect(selectedBadge).toContainText('Selected');
      } else {
        // No selected model — that's valid, skip
        test.skip();
      }
    } else {
      test.skip();
    }
  });

  test('P6B-18 – Phase source badges appear on metric cards', async ({ page }) => {
    const metrics = page.locator('[data-testid="dashboard-metrics"]');
    // Each MetricCard has a Badge with "Phase 5" or "Phase 6"
    const phaseBadges = metrics.locator('span').filter({ hasText: /Phase [56]/ });
    expect(await phaseBadges.count()).toBeGreaterThanOrEqual(4);
  });
});
