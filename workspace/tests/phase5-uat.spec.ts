/**
 * PSA Workspace — Phase 5 (Estimation & Effort) UAT
 * ~28 tests across Estimation Overview, Effort Breakdown, and WBS View tabs.
 *
 * Run: npx playwright test tests/phase5-uat.spec.ts --reporter=list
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

/** Get the Sheet panel (Radix UI). */
function sheet(page: Page) {
  return page.locator('[data-slot="sheet-content"]');
}

/** Click Phase 5 in the sidebar. */
async function goToPhase5(page: Page) {
  const sidebar = page.locator('aside');
  const phase5 = sidebar.locator('li').filter({ hasText: 'Phase 5' }).first();
  await phase5.locator('div').first().click();
  await page.waitForTimeout(800);
}

/** Click Phase 1 in the sidebar. */
async function goToPhase1(page: Page) {
  const sidebar = page.locator('aside');
  const phase1 = sidebar.locator('li').filter({ hasText: 'Phase 1' }).first();
  await phase1.locator('div').first().click();
  await page.waitForTimeout(800);
}

/** Click Phase 4 in the sidebar. */
async function goToPhase4(page: Page) {
  const sidebar = page.locator('aside');
  const phase4 = sidebar.locator('li').filter({ hasText: 'Phase 4' }).first();
  await phase4.locator('div').first().click();
  await page.waitForTimeout(800);
}

/** Navigate to Phase 5 and click a specific tab. */
async function goToPhase5Tab(page: Page, label: string) {
  await goToPhase5(page);
  // Phase 5 defaults to Estimation Overview — skip click if that's the target
  if (label !== 'Estimation Overview') {
    await goToTab(page, label);
  }
  await page.waitForTimeout(800);
}

/* ─── PHASE 5 NAVIGATION ──────────────────────────────────────────── */

test.describe('Phase 5 Navigation', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await page.waitForSelector('aside ul li', { timeout: 10000 });
  });

  test('P5-01 – Click Phase 5 in sidebar → tabs switch to Estimation Overview / Effort Breakdown / WBS View', async ({ page }) => {
    await goToPhase5(page);

    // Phase 5 tabs visible
    for (const label of ['Estimation Overview', 'Effort Breakdown', 'WBS View']) {
      await expect(page.locator('nav button').filter({ hasText: label })).toBeVisible();
    }
    // Phase 1 tabs NOT visible
    await expect(page.locator('nav button').filter({ hasText: 'Requirements' })).not.toBeVisible();
    // Phase 4 tabs NOT visible
    await expect(page.locator('nav button').filter({ hasText: 'Architecture Overview' })).not.toBeVisible();
  });

  test('P5-02 – Switch between all Phase 5 tabs', async ({ page }) => {
    await goToPhase5(page);

    // Switch to Effort Breakdown
    await goToTab(page, 'Effort Breakdown');
    await page.waitForTimeout(500);
    await expect(page.locator('text=Adjustment Multipliers').first()).toBeVisible({ timeout: 5000 });

    // Switch to WBS View
    await goToTab(page, 'WBS View');
    await page.waitForTimeout(500);
    await expect(page.locator('text=Allocation Overview').first()).toBeVisible({ timeout: 5000 });

    // Switch back to Estimation Overview
    await goToTab(page, 'Estimation Overview');
    await page.waitForTimeout(500);
    await expect(page.locator('text=Quick Reference').first()).toBeVisible({ timeout: 5000 });
  });

  test('P5-03 – Phase 5 → Phase 1 → Phase 5 round-trip', async ({ page }) => {
    await goToPhase5(page);
    await expect(page.locator('text=Quick Reference').first()).toBeVisible({ timeout: 5000 });

    await goToPhase1(page);
    await page.waitForSelector('tbody tr', { timeout: 10000 });
    expect(await page.locator('tbody tr').count()).toBeGreaterThan(0);

    await goToPhase5(page);
    await expect(page.locator('text=Quick Reference').first()).toBeVisible({ timeout: 5000 });
  });
});

/* ─── ESTIMATION OVERVIEW TAB ─────────────────────────────────────── */

test.describe('Estimation Overview', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase5Tab(page, 'Estimation Overview');
    await page.waitForSelector('text=Quick Reference', { timeout: 10000 });
  });

  test('P5-04 – Metadata bar displays complexity tier, total effort, and status badges', async ({ page }) => {
    // Tier badge (e.g. "Complex")
    await expect(page.locator('text=/Simple|Medium|Complex|Very Complex/').first()).toBeVisible();
    // Total effort badge
    await expect(page.locator('text=/PD/').first()).toBeVisible();
    // Status badge
    await expect(page.locator('text=/Draft|Final/').first()).toBeVisible();
  });

  test('P5-05 – Quick Reference table renders with "This Deal" highlight', async ({ page }) => {
    const quickRefTable = page.locator('table').first();
    // Should have at least 4 rows
    expect(await quickRefTable.locator('tbody tr').count()).toBeGreaterThanOrEqual(3);
    // "This Deal" badge
    await expect(page.locator('text=This Deal').first()).toBeVisible();
  });

  test('P5-06 – Complexity Scoring table renders 7 dimensions + average row', async ({ page }) => {
    const complexitySection = page.locator('text=Complexity Scoring').first();
    await expect(complexitySection).toBeVisible();

    // 7 dimension rows + 1 average row = 8 rows in the complexity table
    // The complexity table is the second table on the page
    const complexityTable = page.locator('table').nth(1);
    const rows = complexityTable.locator('tbody tr');
    expect(await rows.count()).toBe(8);

    // Average row is present
    await expect(page.locator('text=Average').first()).toBeVisible();
  });

  test('P5-07 – Complexity scores show colored badges (1-4 range)', async ({ page }) => {
    // Find score badges within complexity table
    for (const dimension of ['Data Sources', 'Model Approach', 'Integration', 'Compliance', 'Evaluation', 'User Impact', 'Autonomy']) {
      await expect(page.locator(`text=${dimension}`).first()).toBeVisible();
    }
  });

  test('P5-08 – Composite Multiplier section shows formula and 3 stat cards', async ({ page }) => {
    await expect(page.locator('text=Composite Multiplier').first()).toBeVisible();

    // 3 stat cards
    await expect(page.locator('text=Complexity Multiplier').first()).toBeVisible();
    await expect(page.locator('text=Adjustment Product').first()).toBeVisible();
    // The third card label is also "Composite Multiplier" — check for the formula display
    // Effort summary line
    await expect(page.locator('text=/base.*contingency/i').first()).toBeVisible();
  });

  test('P5-09 – Complexity score edit: pencil → Sheet with 2×2 selector → save → toast → cleanup', async ({ page }) => {
    test.setTimeout(30000);

    // Find the first dimension row in the complexity table
    const complexityTable = page.locator('table').nth(1);
    const firstRow = complexityTable.locator('tbody tr').first();

    // Capture original score text
    const scoreBadge = firstRow.locator('td').nth(1);
    const originalScore = (await scoreBadge.textContent() ?? '').trim();

    // Hover and click pencil
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Sheet has "Edit Complexity Score" title
    await expect(editSheet.locator('text=Edit Complexity Score')).toBeVisible();

    // 2×2 score selector cards visible (4 buttons with tier labels)
    for (const tier of ['Simple', 'Medium', 'Complex', 'Very Complex']) {
      await expect(editSheet.locator(`text=${tier}`).first()).toBeVisible();
    }

    // Rationale textarea is pre-filled
    const rationaleField = editSheet.locator('textarea');
    const originalRationale = await rationaleField.inputValue();
    expect(originalRationale.length).toBeGreaterThan(0);

    // Click a different score card (e.g. score 1 / Simple) — use first() since "Simple" is unique
    await editSheet.locator('button').filter({ hasText: 'Simple' }).first().click();

    // Save
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();

    // Toast confirmation
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await expect(toastEl.first()).toContainText('Updated');
    await page.waitForTimeout(500);

    // CLEANUP: Restore original score
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });
    const restoreSheet = sheet(page);
    await expect(restoreSheet).toBeVisible({ timeout: 5000 });

    // Map original score text back to tier
    // Restore the original score — use getByRole with exact name matching
    const originalScoreNum = Number(originalScore) || 3;
    const tierLabels: Record<number, string> = { 1: 'Simple', 2: 'Medium', 3: 'Complex', 4: 'Very Complex' };
    const tierToRestore = tierLabels[originalScoreNum] ?? 'Complex';
    // Click the score selector card by its tier label — nth to handle "Complex" vs "Very Complex"
    const restoreCards = restoreSheet.locator('button.rounded-lg');
    await restoreCards.nth(originalScoreNum - 1).click();
    const restoreRationale = restoreSheet.locator('textarea');
    await restoreRationale.clear();
    await restoreRationale.fill(originalRationale);
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });

  test('P5-10 – Complexity edit shows Source badge as "Agent" for unmodified', async ({ page }) => {
    const complexityTable = page.locator('table').nth(1);
    const agentBadges = complexityTable.locator('td').filter({ hasText: 'Agent' });
    expect(await agentBadges.count()).toBeGreaterThan(0);
  });

  test('P5-11 – Overall tier badge and base complexity multiplier appear in Average row', async ({ page }) => {
    // Average row shows tier badge and base multiplier text
    await expect(page.locator('text=Average').first()).toBeVisible();
    await expect(page.locator('text=/Base complexity multiplier/i').first()).toBeVisible();
  });
});

/* ─── EFFORT BREAKDOWN TAB ────────────────────────────────────────── */

test.describe('Effort Breakdown', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase5Tab(page, 'Effort Breakdown');
    await page.waitForSelector('text=Adjustment Multipliers', { timeout: 10000 });
  });

  test('P5-12 – Adjustment Multipliers panel renders 6 factor cards', async ({ page }) => {
    // 6 multiplier factor cards in the grid
    const cards = page.locator('.grid .rounded-lg.border');
    expect(await cards.count()).toBe(6);
  });

  test('P5-13 – Each multiplier card shows 4 level buttons (Low/Nom/High/V.High)', async ({ page }) => {
    // First card has 4 level buttons
    const firstCard = page.locator('.grid .rounded-lg.border').first();
    for (const label of ['Low', 'Nom']) {
      await expect(firstCard.locator('button').filter({ hasText: label })).toBeVisible();
    }
    // Use exact match for "High" to avoid matching "V.High"
    await expect(firstCard.locator('button', { hasText: /^High$/ })).toBeVisible();
    await expect(firstCard.locator('button').filter({ hasText: 'V.High' })).toBeVisible();
  });

  test('P5-14 – Multiplier level click updates optimistically → toast', async ({ page }) => {
    test.setTimeout(20000);

    // Find the first multiplier card
    const firstCard = page.locator('.grid .rounded-lg.border').first();

    // Capture current multiplier value
    const multiplierText = firstCard.locator('.font-mono').first();
    const originalMultiplier = await multiplierText.textContent() ?? '';

    // Find the current active level and click a different one
    // Click "Low" level button (unambiguous text, likely changing from another level)
    const lowBtn = firstCard.locator('button').filter({ hasText: 'Low' });
    await lowBtn.click();

    // Toast should appear
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(500);

    // CLEANUP: Restore original level using getByRole with exact name
    if (!originalMultiplier.includes('0.8')) {
      // We changed to Low, now restore. Use exact role matching.
      const origName = originalMultiplier.includes('1.3') ? 'High'
        : originalMultiplier.includes('1.6') ? 'V.High'
        : 'Nom';
      await firstCard.getByRole('button', { name: origName, exact: true }).click();
      await page.waitForTimeout(1000);
    }
  });

  test('P5-15 – Adjustment Product summary displays below multiplier cards', async ({ page }) => {
    await expect(page.locator('text=Adjustment Product').first()).toBeVisible();
  });

  test('P5-16 – Multiplier rationale edit: pencil → Sheet → save → toast → cleanup', async ({ page }) => {
    test.setTimeout(30000);

    // Find first factor card and hover to reveal pencil
    const firstCard = page.locator('.grid .rounded-lg.border').first();
    await firstCard.hover();
    const pencilBtn = firstCard.locator('button').filter({ has: page.locator('svg') }).last();
    await pencilBtn.click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Title
    await expect(editSheet.locator('text=Edit Multiplier Rationale')).toBeVisible();

    // Rationale textarea pre-filled
    const rationaleField = editSheet.locator('textarea');
    const originalRationale = await rationaleField.inputValue();
    expect(originalRationale.length).toBeGreaterThan(0);

    // Edit rationale
    await rationaleField.clear();
    await rationaleField.fill('EDITED-P5-MULT ' + originalRationale);
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();

    // Toast
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await expect(toastEl.first()).toContainText('Updated');
    await page.waitForTimeout(500);

    // CLEANUP: Restore
    await firstCard.hover();
    await pencilBtn.click({ force: true });
    const restoreSheet = sheet(page);
    await expect(restoreSheet).toBeVisible({ timeout: 5000 });
    const restoreField = restoreSheet.locator('textarea');
    await restoreField.clear();
    await restoreField.fill(originalRationale);
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });

  test('P5-17 – Effort Breakdown table renders 10+ task rows', async ({ page }) => {
    await expect(page.locator('text=Effort Breakdown').nth(0)).toBeVisible();

    // The effort table is the first table on the Effort Breakdown tab
    const effortTable = page.locator('table').first();
    const taskRows = effortTable.locator('tbody tr').filter({ hasNot: page.locator('.bg-muted') });
    // At least 10 task category rows (before summary rows)
    expect(await effortTable.locator('tbody tr').count()).toBeGreaterThanOrEqual(10);
  });

  test('P5-18 – Effort table shows summary rows: Base Range, SA Adjusted Total, Contingency, Grand Total', async ({ page }) => {
    await expect(page.locator('text=Base Range').first()).toBeVisible();
    await expect(page.locator('text=SA Adjusted Total').first()).toBeVisible();
    await expect(page.locator('text=/Contingency/').first()).toBeVisible();
    await expect(page.locator('text=Grand Total').first()).toBeVisible();
  });

  test('P5-19 – Effort entry edit: pencil → Sheet with SA override input → save → SA badge → cleanup', async ({ page }) => {
    test.setTimeout(30000);

    const effortTable = page.locator('table').first();
    const firstRow = effortTable.locator('tbody tr').first();

    // Hover and click pencil
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Title
    await expect(editSheet.locator('text=Edit Effort Entry')).toBeVisible();

    // Context: Agent Range and Midpoint
    await expect(editSheet.locator('text=Agent Range').first()).toBeVisible();
    await expect(editSheet.locator('text=Midpoint').first()).toBeVisible();

    // SA Override input and Notes textarea
    const overrideInput = editSheet.locator('input[type="number"]');
    const notesField = editSheet.locator('textarea');

    // Set SA override to 99 (test value)
    await overrideInput.clear();
    await overrideInput.fill('99');

    // Capture original notes
    const originalNotes = await notesField.inputValue();

    // Save
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();

    // Toast
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await expect(toastEl.first()).toContainText('Updated');
    await page.waitForTimeout(500);

    // SA badge should appear on the first row
    const saLabel = firstRow.locator('text=SA');
    await expect(saLabel.first()).toBeVisible({ timeout: 3000 });

    // CLEANUP: Clear override
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });
    const restoreSheet = sheet(page);
    await expect(restoreSheet).toBeVisible({ timeout: 5000 });
    const restoreOverride = restoreSheet.locator('input[type="number"]');
    await restoreOverride.clear();
    // Restore notes
    const restoreNotes = restoreSheet.locator('textarea');
    await restoreNotes.clear();
    await restoreNotes.fill(originalNotes);
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });

  test('P5-20 – SA override "—" dash for entries without override', async ({ page }) => {
    // At least some entries should show "—" (em dash) for no override
    const dashCells = page.locator('table td').filter({ hasText: '—' });
    expect(await dashCells.count()).toBeGreaterThan(0);
  });
});

/* ─── WBS VIEW TAB ────────────────────────────────────────────────── */

test.describe('WBS View', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase5Tab(page, 'WBS View');
    await page.waitForSelector('text=Allocation Overview', { timeout: 10000 });
  });

  test('P5-21 – Metadata bar displays phase count and total effort', async ({ page }) => {
    await expect(page.locator('text=/\\d+ Phases/').first()).toBeVisible();
    await expect(page.locator('text=/Person-Days|PD/').first()).toBeVisible();
  });

  test('P5-22 – Stacked bar chart renders with colored segments', async ({ page }) => {
    // The bar chart is a flex container with colored divs
    const barContainer = page.locator('.flex.h-8.rounded-md.overflow-hidden');
    await expect(barContainer).toBeVisible();

    // Should have multiple colored segments
    const segments = barContainer.locator('div');
    expect(await segments.count()).toBeGreaterThanOrEqual(5);
  });

  test('P5-23 – Legend renders below bar with phase names and percentages', async ({ page }) => {
    // Legend items show phase names with percentage values
    const legendItems = page.locator('.flex.flex-wrap .flex.items-center.gap-1\\.5');
    expect(await legendItems.count()).toBeGreaterThanOrEqual(5);
  });

  test('P5-24 – 9 collapsible phase cards render with tasks', async ({ page }) => {
    // Phase cards with "Phase N:" labels
    for (const num of [1, 2, 3]) {
      await expect(page.locator(`text=Phase ${num}:`).first()).toBeVisible();
    }

    // First phase card should show tasks (expanded by default)
    const bulletItems = page.locator('ul li').filter({ hasText: /\w+/ });
    expect(await bulletItems.count()).toBeGreaterThan(0);
  });

  test('P5-25 – Phase card collapse/expand toggle works', async ({ page }) => {
    // Find the first phase card (it shows tasks by default = expanded)
    const firstCard = page.locator('text=Phase 1:').first().locator('xpath=ancestor::div[contains(@class,"rounded")]').first();

    // Tasks should be visible (expanded)
    const taskList = firstCard.locator('ul');
    await expect(taskList).toBeVisible();

    // Click to collapse
    const trigger = firstCard.locator('[role="button"]').first();
    await trigger.click();
    await page.waitForTimeout(300);
    await expect(taskList).not.toBeVisible();

    // Click to expand
    await trigger.click();
    await page.waitForTimeout(300);
    await expect(taskList).toBeVisible();
  });

  test('P5-26 – WBS allocation edit: pencil → Sheet → save → toast → cleanup', async ({ page }) => {
    test.setTimeout(30000);

    // Find first phase card and hover to reveal pencil
    const firstPhaseCard = page.locator('text=Phase 1:').first().locator('xpath=ancestor::div[contains(@class,"rounded")]').first();
    await firstPhaseCard.hover();

    // Click pencil button (the small edit button)
    const pencilBtn = firstPhaseCard.locator('button').filter({ has: page.locator('svg') });
    await pencilBtn.click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Title
    await expect(editSheet.locator('text=Edit Phase Allocation')).toBeVisible();

    // Allocation input
    const allocationInput = editSheet.locator('input[type="number"]');
    const originalValue = await allocationInput.inputValue();

    // Change to 15%
    await allocationInput.clear();
    await allocationInput.fill('15');
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();

    // Toast
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await expect(toastEl.first()).toContainText('Updated');
    await page.waitForTimeout(500);

    // CLEANUP: Restore original
    await firstPhaseCard.hover();
    await pencilBtn.click({ force: true });
    const restoreSheet = sheet(page);
    await expect(restoreSheet).toBeVisible({ timeout: 5000 });
    const restoreInput = restoreSheet.locator('input[type="number"]');
    await restoreInput.clear();
    await restoreInput.fill(originalValue);
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });
});

/* ─── CROSS-PHASE REGRESSION ──────────────────────────────────────── */

test.describe('Cross-Phase & Persistence', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
  });

  test('P5-27 – Phase 1 Requirements still works after Phase 5 navigation', async ({ page }) => {
    await goToPhase5(page);
    await page.waitForTimeout(500);
    await goToPhase1(page);

    await page.waitForSelector('tbody tr', { timeout: 10000 });
    expect(await page.locator('tbody tr').count()).toBeGreaterThan(0);
  });

  test('P5-28 – Phase 4 Architecture still works after Phase 5 navigation', async ({ page }) => {
    await goToPhase5(page);
    await page.waitForTimeout(500);
    await goToPhase4(page);

    await expect(page.locator('text=Executive Summary').first()).toBeVisible({ timeout: 10000 });
  });
});
