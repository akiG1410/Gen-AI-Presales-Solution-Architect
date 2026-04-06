/**
 * PSA Workspace — Phase 5B (Complexity Radar + Budget & Pricing) UAT
 * ~18 tests across Radar Chart, Budget Fit, Pricing Models, and Navigation.
 *
 * Run: npx playwright test tests/phase5b-uat.spec.ts --reporter=list
 * Prerequisite: dev server running at http://localhost:3000
 *               05-estimation.md exists in the test deal folder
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

async function goToPhase5(page: Page) {
  const sidebar = page.locator('aside');
  const phase5 = sidebar.locator('li').filter({ hasText: 'Phase 5' }).first();
  await phase5.locator('div').first().click();
  await page.waitForTimeout(800);
}

async function goToPhase5Tab(page: Page, label: string) {
  await goToPhase5(page);
  if (label !== 'Estimation Overview') {
    await goToTab(page, label);
  }
  await page.waitForTimeout(800);
}

/* ─── COMPLEXITY RADAR CHART ─────────────────────────────────────── */

test.describe('Complexity Radar Chart', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase5Tab(page, 'Estimation Overview');
    await page.waitForSelector('text=Quick Reference', { timeout: 10000 });
  });

  test('P5B-01 – Radar chart SVG renders on Estimation Overview', async ({ page }) => {
    const radar = page.locator('svg[aria-label="Complexity radar chart"]');
    await expect(radar).toBeVisible({ timeout: 5000 });
  });

  test('P5B-02 – Radar chart has 7 axis labels for all dimensions', async ({ page }) => {
    const radar = page.locator('svg[aria-label="Complexity radar chart"]');
    // 7 axis labels rendered as <text> elements with data-testid
    for (let i = 0; i < 7; i++) {
      await expect(radar.locator(`[data-testid="radar-label-${i}"]`)).toBeVisible();
    }
  });

  test('P5B-03 – Radar chart renders data polygon', async ({ page }) => {
    const radar = page.locator('svg[aria-label="Complexity radar chart"]');
    const polygon = radar.locator('[data-testid="radar-polygon"]');
    await expect(polygon).toBeVisible();
    // Polygon should have a points attribute with coordinates
    const points = await polygon.getAttribute('points');
    expect(points).toBeTruthy();
    expect(points!.split(',').length).toBeGreaterThanOrEqual(7);
  });

  test('P5B-04 – Radar chart has 7 score dots', async ({ page }) => {
    const radar = page.locator('svg[aria-label="Complexity radar chart"]');
    for (let i = 0; i < 7; i++) {
      await expect(radar.locator(`[data-testid="radar-dot-${i}"]`)).toBeVisible();
    }
  });
});

/* ─── BUDGET FIT ANALYSIS ────────────────────────────────────────── */

test.describe('Budget & Pricing — Budget Fit', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase5Tab(page, 'Budget & Pricing');
    await page.waitForSelector('[data-testid="budget-pricing-tab"]', { timeout: 10000 });
  });

  test('P5B-05 – Budget input row renders with input, Analyze, and Clear buttons', async ({ page }) => {
    await expect(page.locator('[data-testid="budget-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="budget-analyze-btn"]')).toBeVisible();
    await expect(page.locator('[data-testid="budget-clear-btn"]')).toBeVisible();
  });

  test('P5B-06 – Analyze budget → gauge + stats appear', async ({ page }) => {
    test.setTimeout(20000);

    const input = page.locator('[data-testid="budget-input"]');
    await input.clear();
    await input.fill('350000');
    await page.locator('[data-testid="budget-analyze-btn"]').click();
    await page.waitForTimeout(1500);

    // Gauge should appear
    await expect(page.locator('[data-testid="budget-gauge"]')).toBeVisible({ timeout: 5000 });

    // Stats should appear
    await expect(page.locator('[data-testid="stat-client-budget"]')).toBeVisible();
    await expect(page.locator('[data-testid="stat-estimated-cost"]')).toBeVisible();
    await expect(page.locator('[data-testid="stat-fit-ratio"]')).toBeVisible();
    await expect(page.locator('[data-testid="stat-budget-status"]')).toBeVisible();
  });

  test('P5B-07 – Budget gauge shows colored fill bar', async ({ page }) => {
    // Budget should already be set from test data (350K)
    const gauge = page.locator('[data-testid="budget-gauge"]');
    if (await gauge.isVisible()) {
      const fill = page.locator('[data-testid="budget-gauge-fill"]');
      await expect(fill).toBeVisible();
    } else {
      // Set budget first
      const input = page.locator('[data-testid="budget-input"]');
      await input.clear();
      await input.fill('350000');
      await page.locator('[data-testid="budget-analyze-btn"]').click();
      await page.waitForTimeout(1500);
      await expect(page.locator('[data-testid="budget-gauge-fill"]')).toBeVisible({ timeout: 5000 });
    }
  });

  test('P5B-08 – Clear budget removes gauge and stats', async ({ page }) => {
    test.setTimeout(20000);

    // Ensure budget is set first
    const gauge = page.locator('[data-testid="budget-gauge"]');
    if (!(await gauge.isVisible())) {
      const input = page.locator('[data-testid="budget-input"]');
      await input.clear();
      await input.fill('350000');
      await page.locator('[data-testid="budget-analyze-btn"]').click();
      await page.waitForTimeout(1500);
      await expect(gauge).toBeVisible({ timeout: 5000 });
    }

    // Clear
    await page.locator('[data-testid="budget-clear-btn"]').click();
    await page.waitForTimeout(1500);

    // Gauge should be gone
    await expect(page.locator('[data-testid="budget-gauge"]')).not.toBeVisible({ timeout: 5000 });

    // CLEANUP: Restore budget
    const input = page.locator('[data-testid="budget-input"]');
    await input.clear();
    await input.fill('350000');
    await page.locator('[data-testid="budget-analyze-btn"]').click();
    await page.waitForTimeout(1500);
  });

  test('P5B-09 – Budget stats show correct labels', async ({ page }) => {
    test.setTimeout(15000);

    // Ensure budget is analyzed
    const statBudget = page.locator('[data-testid="stat-client-budget"]');
    if (!(await statBudget.isVisible())) {
      const input = page.locator('[data-testid="budget-input"]');
      await input.clear();
      await input.fill('350000');
      await page.locator('[data-testid="budget-analyze-btn"]').click();
      await page.waitForTimeout(1500);
    }

    await expect(page.locator('[data-testid="stat-client-budget"]')).toContainText(/budget/i);
    await expect(page.locator('[data-testid="stat-estimated-cost"]')).toContainText(/cost/i);
    await expect(page.locator('[data-testid="stat-fit-ratio"]')).toContainText(/ratio/i);
    await expect(page.locator('[data-testid="stat-budget-status"]')).toContainText(/Green|Amber|Red/);
  });

  test('P5B-10 – Budget notes textarea is present', async ({ page }) => {
    await expect(page.locator('[data-testid="budget-notes"]')).toBeVisible();
  });
});

/* ─── PRICING MODELS ─────────────────────────────────────────────── */

test.describe('Budget & Pricing — Pricing Models', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase5Tab(page, 'Budget & Pricing');
    await page.waitForSelector('[data-testid="budget-pricing-tab"]', { timeout: 10000 });
  });

  test('P5B-11 – 4 pricing model cards render', async ({ page }) => {
    const cards = page.locator('[data-testid="pricing-cards"]');
    await expect(cards).toBeVisible({ timeout: 5000 });

    for (const model of ['t&m', 'fixed', 'outcome', 'hybrid']) {
      await expect(page.locator(`[data-testid="pricing-card-${model}"]`)).toBeVisible();
    }
  });

  test('P5B-12 – Each pricing card shows a total price', async ({ page }) => {
    for (const model of ['t&m', 'fixed', 'outcome', 'hybrid']) {
      const card = page.locator(`[data-testid="pricing-card-${model}"]`);
      const total = card.locator('[data-testid="pricing-card-total"]');
      await expect(total).toBeVisible();
      // Should contain a $ amount
      await expect(total).toContainText('$');
    }
  });

  test('P5B-13 – Select a pricing model → shows Selected badge', async ({ page }) => {
    test.setTimeout(20000);

    // Click select on T&M
    await page.locator('[data-testid="select-t&m-btn"]').click();
    await page.waitForTimeout(1500);

    // T&M card should show selected badge
    const tmCard = page.locator('[data-testid="pricing-card-t&m"]');
    await expect(tmCard.locator('[data-testid="selected-badge"]')).toBeVisible({ timeout: 5000 });

    // CLEANUP: Restore Hybrid as selected
    await page.locator('[data-testid="select-hybrid-btn"]').click();
    await page.waitForTimeout(1500);
  });

  test('P5B-14 – Only one model can be selected at a time', async ({ page }) => {
    test.setTimeout(20000);

    // Select Fixed
    await page.locator('[data-testid="select-fixed-btn"]').click();
    await page.waitForTimeout(1500);

    // Fixed should be selected
    await expect(page.locator('[data-testid="pricing-card-fixed"]').locator('[data-testid="selected-badge"]')).toBeVisible({ timeout: 5000 });

    // Others should NOT have selected badge
    for (const model of ['t&m', 'outcome', 'hybrid']) {
      await expect(page.locator(`[data-testid="pricing-card-${model}"]`).locator('[data-testid="selected-badge"]')).not.toBeVisible();
    }

    // CLEANUP: Restore Hybrid
    await page.locator('[data-testid="select-hybrid-btn"]').click();
    await page.waitForTimeout(1500);
  });

  test('P5B-15 – Pricing comparison table renders with 4 rows', async ({ page }) => {
    const table = page.locator('[data-testid="pricing-comparison"]');
    await expect(table).toBeVisible({ timeout: 5000 });

    for (const model of ['t&m', 'fixed', 'outcome', 'hybrid']) {
      await expect(page.locator(`[data-testid="comparison-row-${model}"]`)).toBeVisible();
    }
  });

  test('P5B-16 – Recalculate button triggers recalculation', async ({ page }) => {
    test.setTimeout(20000);

    const recalcBtn = page.locator('[data-testid="pricing-recalculate-btn"]');
    await expect(recalcBtn).toBeVisible();

    // Click recalculate
    await recalcBtn.click();
    await page.waitForTimeout(2000);

    // Toast should appear
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });

    // Cards should still show prices after recalculation
    for (const model of ['t&m', 'fixed', 'outcome', 'hybrid']) {
      const total = page.locator(`[data-testid="pricing-card-${model}"]`).locator('[data-testid="pricing-card-total"]');
      await expect(total).toContainText('$');
    }
  });
});

/* ─── TAB NAVIGATION ─────────────────────────────────────────────── */

test.describe('Budget & Pricing — Navigation', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await page.waitForSelector('aside ul li', { timeout: 10000 });
  });

  test('P5B-17 – Budget & Pricing appears as 4th tab in Phase 5', async ({ page }) => {
    await goToPhase5(page);

    const tabs = page.locator('nav button');
    const tabTexts: string[] = [];
    const count = await tabs.count();
    for (let i = 0; i < count; i++) {
      tabTexts.push((await tabs.nth(i).textContent() ?? '').trim());
    }

    expect(tabTexts).toContain('Budget & Pricing');
    expect(tabTexts.indexOf('Budget & Pricing')).toBe(3); // 0-indexed = 4th tab
  });

  test('P5B-18 – All 4 Phase 5 tabs navigate correctly', async ({ page }) => {
    await goToPhase5(page);

    // Estimation Overview (default)
    await expect(page.locator('text=Quick Reference').first()).toBeVisible({ timeout: 5000 });

    // Effort Breakdown
    await goToTab(page, 'Effort Breakdown');
    await page.waitForTimeout(500);
    await expect(page.locator('text=Adjustment Multipliers').first()).toBeVisible({ timeout: 5000 });

    // WBS View
    await goToTab(page, 'WBS View');
    await page.waitForTimeout(500);
    await expect(page.locator('text=Allocation Overview').first()).toBeVisible({ timeout: 5000 });

    // Budget & Pricing
    await goToTab(page, 'Budget & Pricing');
    await page.waitForTimeout(500);
    await expect(page.locator('[data-testid="budget-pricing-tab"]')).toBeVisible({ timeout: 5000 });
  });
});
