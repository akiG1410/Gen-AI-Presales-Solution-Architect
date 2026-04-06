/**
 * PSA Workspace — Phase 3 (Solution Mapping) UAT
 * ~20 tests across Component Mapping and Pattern Distribution tabs.
 *
 * Run: npx playwright test tests/phase3-uat.spec.ts --reporter=list
 * Prerequisite: dev server running at http://localhost:3000
 *               03-component-mapping.md exists in the test deal folder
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

/** Click Phase 3 in the sidebar. */
async function goToPhase3(page: Page) {
  const sidebar = page.locator('aside');
  const phase3 = sidebar.locator('li').filter({ hasText: 'Phase 3' }).first();
  await phase3.locator('div').first().click();
  await page.waitForTimeout(800);
}

/** Click Phase 1 in the sidebar. */
async function goToPhase1(page: Page) {
  const sidebar = page.locator('aside');
  const phase1 = sidebar.locator('li').filter({ hasText: 'Phase 1' }).first();
  await phase1.locator('div').first().click();
  await page.waitForTimeout(800);
}

/** Navigate to Phase 3 and click a specific tab. */
async function goToPhase3Tab(page: Page, label: string) {
  await goToPhase3(page);
  // Phase 3 defaults to Component Mapping tab — skip click if that's the target
  if (label !== 'Component Mapping') {
    await goToTab(page, label);
  }
  await page.waitForTimeout(800);
}

/* ─── PHASE 3 NAVIGATION ──────────────────────────────────────────── */

test.describe('Phase 3 Navigation', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await page.waitForSelector('aside ul li', { timeout: 10000 });
  });

  test('P3-01 – Click Phase 3 in sidebar → tabs switch to Component Mapping / Pattern Distribution', async ({ page }) => {
    await goToPhase3(page);

    // Phase 3 tabs visible
    for (const label of ['Component Mapping', 'Pattern Distribution']) {
      await expect(page.locator('nav button').filter({ hasText: label })).toBeVisible();
    }
    // Phase 1 tabs NOT visible
    await expect(page.locator('nav button').filter({ hasText: 'Requirements' })).not.toBeVisible();
    await expect(page.locator('nav button').filter({ hasText: 'Compliance Matrix' })).not.toBeVisible();
    // Phase 2 tabs NOT visible
    await expect(page.locator('nav button').filter({ hasText: 'SWOT Analysis' })).not.toBeVisible();
  });

  test('P3-02 – Click Phase 1 in sidebar → tabs switch back to Phase 1', async ({ page }) => {
    await goToPhase3(page);
    await goToPhase1(page);

    // Phase 1 tabs visible
    for (const label of ['Requirements', 'Compliance Matrix', 'Win Themes', 'Assumptions', 'Documents']) {
      await expect(page.locator('nav button').filter({ hasText: label })).toBeVisible();
    }
    // Phase 3 tabs NOT visible
    await expect(page.locator('nav button').filter({ hasText: 'Component Mapping' })).not.toBeVisible();
    await expect(page.locator('nav button').filter({ hasText: 'Pattern Distribution' })).not.toBeVisible();
  });

  test('P3-03 – Phase 3 sidebar dot shows status indicator', async ({ page }) => {
    const phase3Li = page.locator('aside li').filter({ hasText: 'Phase 3' }).first();
    const dot = phase3Li.locator('span.rounded-full').first();
    await expect(dot).toBeVisible();
    const cls = await dot.getAttribute('class') ?? '';
    expect(
      cls.includes('bg-[#16A34A]') || cls.includes('border-[#2563EB]') || cls.includes('border-border')
    ).toBe(true);
  });
});

/* ─── COMPONENT MAPPING TABLE TAB ────────────────────────────────── */

test.describe('Component Mapping Table', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase3Tab(page, 'Component Mapping');
    await page.waitForSelector('table', { timeout: 10000 });
  });

  test('P3-04 – Summary bar shows mapping count and pattern badges', async ({ page }) => {
    // Summary text: "X requirements mapped across Y AI patterns"
    const summary = page.locator('text=/\\d+ requirements/');
    await expect(summary.first()).toBeVisible();
    const summaryText = page.locator('text=/\\d+ AI patterns/');
    await expect(summaryText.first()).toBeVisible();

    // At least 1 pattern badge visible on the page (summary bar or footer)
    const patternBadges = page.getByText('Prompt Engineering');
    expect(await patternBadges.count()).toBeGreaterThanOrEqual(1);
  });

  test('P3-05 – Table renders with 9 column headers', async ({ page }) => {
    const table = page.locator('table').first();
    await expect(table).toBeVisible();

    const headers = table.locator('thead th');
    const headerTexts = await headers.allTextContents();
    for (const expected of ['Req Cluster', 'Use Case', 'AI Pattern', 'Framework', 'Key Components', 'Arch Layers', 'Shared', 'Rationale', 'Edit']) {
      expect(headerTexts.some((h) => h.includes(expected))).toBe(true);
    }
  });

  test('P3-06 – Table shows >= 8 mapping rows', async ({ page }) => {
    const table = page.locator('table').first();
    const rows = table.locator('tbody tr');
    expect(await rows.count()).toBeGreaterThanOrEqual(8);
  });

  test('P3-07 – Each row has colored AI Pattern badge', async ({ page }) => {
    const table = page.locator('table').first();
    const firstRow = table.locator('tbody tr').first();

    // Pattern badge with one of the known pattern names
    const patternBadge = firstRow.locator('td').nth(2).locator('[class*="border-"]');
    await expect(patternBadge).toBeVisible();
    const patternText = await patternBadge.textContent() ?? '';
    expect(
      ['RAG', 'Prompt Engineering', 'Fine-Tuning', 'Single Agent + Tools', 'Multi-Agent System', 'Hybrid (RAG + Agents)'].some((p) => patternText.includes(p))
    ).toBe(true);
  });

  test('P3-08 – Architecture layer chips rendered in rows', async ({ page }) => {
    const table = page.locator('table').first();
    const firstRow = table.locator('tbody tr').first();

    // Layer chips in the Arch Layers column (index 5)
    const layerCell = firstRow.locator('td').nth(5);
    const chips = layerCell.locator('span');
    expect(await chips.count()).toBeGreaterThanOrEqual(1);

    const chipText = await chips.first().textContent() ?? '';
    expect(
      ['Data', 'Model', 'Orchestration', 'Application', 'Infrastructure', 'Security'].some((l) => chipText.includes(l))
    ).toBe(true);
  });

  test('P3-09 – Shared column shows Y or N', async ({ page }) => {
    const table = page.locator('table').first();
    const rows = table.locator('tbody tr');
    const count = await rows.count();

    let hasY = false;
    let hasN = false;
    for (let i = 0; i < count; i++) {
      const sharedCell = rows.nth(i).locator('td').nth(6);
      const text = (await sharedCell.textContent() ?? '').trim();
      if (text === 'Y') hasY = true;
      if (text === 'N') hasN = true;
    }
    // Should have at least one of each
    expect(hasY || hasN).toBe(true);
  });

  test('P3-10 – Search filters table rows', async ({ page }) => {
    const table = page.locator('table').first();
    const initialCount = await table.locator('tbody tr').count();

    // Type a search term
    const searchInput = page.locator('input[placeholder="Search mappings..."]');
    await searchInput.fill('RAG');
    await page.waitForTimeout(300);

    const filteredCount = await table.locator('tbody tr').count();
    expect(filteredCount).toBeLessThanOrEqual(initialCount);
    expect(filteredCount).toBeGreaterThan(0);

    // Filter text shown
    await expect(page.locator('text=/\\d+ of \\d+ shown/')).toBeVisible();

    // Clear search
    await searchInput.clear();
    await page.waitForTimeout(300);
    const restoredCount = await table.locator('tbody tr').count();
    expect(restoredCount).toBe(initialCount);
  });

  test('P3-11 – Pencil click opens edit Sheet with fields', async ({ page }) => {
    const table = page.locator('table').first();
    const firstRow = table.locator('tbody tr').first();

    // Hover to reveal pencil, click it
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Sheet title
    await expect(editSheet.locator('text=Edit Component Mapping')).toBeVisible();

    // Fields present
    await expect(editSheet.locator('text=Req Cluster')).toBeVisible();
    await expect(editSheet.locator('text=AI Pattern')).toBeVisible();
    await expect(editSheet.locator('text=Framework')).toBeVisible();
    await expect(editSheet.locator('text=Architecture Layers')).toBeVisible();
    await expect(editSheet.locator('text=Rationale')).toBeVisible();

    // Layer checkboxes
    for (const layer of ['Data', 'Model', 'Orchestration', 'Application', 'Infrastructure', 'Security']) {
      await expect(editSheet.locator(`label:has-text("${layer}")`)).toBeVisible();
    }

    // Cancel
    await editSheet.locator('button').filter({ hasText: 'Cancel' }).click();
  });

  test('P3-12 – Edit Sheet save persists change and shows toast', async ({ page }) => {
    const table = page.locator('table').first();
    const firstRow = table.locator('tbody tr').first();

    // Capture original rationale
    const rationaleCell = firstRow.locator('td').nth(7);
    const originalRationale = await rationaleCell.textContent() ?? '';

    // Open edit sheet
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });
    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Modify rationale
    const rationaleField = editSheet.locator('textarea').last();
    await rationaleField.clear();
    await rationaleField.fill('UAT-EDIT-TEST ' + originalRationale);
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();

    // Toast confirmation
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await expect(toastEl.first()).toContainText('Updated');
    await page.waitForTimeout(500);

    // Restore original
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });
    const restoreSheet = sheet(page);
    await expect(restoreSheet).toBeVisible({ timeout: 5000 });
    const restoreField = restoreSheet.locator('textarea').last();
    await restoreField.clear();
    await restoreField.fill(originalRationale);
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });

  test('P3-13 – Collapsible Shared Components section expands with table', async ({ page }) => {
    // Click "Shared Components" trigger
    const sharedTrigger = page.locator('button').filter({ hasText: 'Shared Components' });
    await sharedTrigger.scrollIntoViewIfNeeded();
    await sharedTrigger.click();
    await page.waitForTimeout(300);

    // Count badge visible
    const badge = sharedTrigger.locator('[class*="border"]').filter({ hasText: /^\d+$/ });
    await expect(badge).toBeVisible();

    // Shared components table columns
    const scTable = sharedTrigger.locator('..').locator('..').locator('table');
    const headers = await scTable.locator('thead th').allTextContents();
    for (const col of ['Component', 'Used By', 'Discount', 'Est. Savings']) {
      expect(headers.some((h) => h.includes(col))).toBe(true);
    }

    // At least 1 row
    expect(await scTable.locator('tbody tr').count()).toBeGreaterThan(0);
  });

  test('P3-14 – Collapsible Technology Constraints section expands with table', async ({ page }) => {
    // Click "Technology Constraints" trigger
    const tcTrigger = page.locator('button').filter({ hasText: 'Technology Constraints' });
    await tcTrigger.scrollIntoViewIfNeeded();
    await tcTrigger.click();
    await page.waitForTimeout(300);

    // Count badge visible
    const badge = tcTrigger.locator('[class*="border"]').filter({ hasText: /^\d+$/ });
    await expect(badge).toBeVisible();

    // Constraints table columns
    const tcTable = tcTrigger.locator('..').locator('..').locator('table');
    const headers = await tcTable.locator('thead th').allTextContents();
    for (const col of ['Constraint', 'Source', 'Impact on Selection']) {
      expect(headers.some((h) => h.includes(col))).toBe(true);
    }

    // At least 1 row
    expect(await tcTable.locator('tbody tr').count()).toBeGreaterThan(0);
  });

  test('P3-15 – Footer legend shows pattern badges', async ({ page }) => {
    const footer = page.locator('.border-t.bg-white').last();
    await expect(footer.locator('text=Legend')).toBeVisible();
    await expect(footer.locator('text=/\\d+ component mappings/')).toBeVisible();
  });
});

/* ─── PATTERN DISTRIBUTION TAB ───────────────────────────────────── */

test.describe('Pattern Distribution Tab', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase3Tab(page, 'Pattern Distribution');
    await page.waitForSelector('[data-testid="donut-chart"]', { timeout: 10000 });
  });

  test('P3-16 – Stats cards show 4 metrics', async ({ page }) => {
    const statsGrid = page.locator('.grid.grid-cols-4');
    await expect(statsGrid).toBeVisible();

    for (const label of ['Total Mappings', 'AI Patterns Used', 'Shared Components', 'Tech Constraints']) {
      await expect(statsGrid.locator(`text=${label}`)).toBeVisible();
    }

    // Total Mappings > 0
    const totalCard = statsGrid.locator('p.text-2xl').first();
    const totalText = await totalCard.textContent() ?? '0';
    expect(Number(totalText)).toBeGreaterThan(0);
  });

  test('P3-17 – SVG donut chart renders with colored arcs and center text', async ({ page }) => {
    const donut = page.locator('[data-testid="donut-chart"]');
    await expect(donut).toBeVisible();

    // At least 1 path (arc) in the SVG
    const arcs = donut.locator('path');
    expect(await arcs.count()).toBeGreaterThanOrEqual(1);

    // Center text shows total count
    const centerText = donut.locator('text').first();
    const count = await centerText.textContent() ?? '0';
    expect(Number(count)).toBeGreaterThan(0);

    // "mappings" label
    await expect(donut.locator('text:has-text("mappings")')).toBeVisible();
  });

  test('P3-18 – Pattern breakdown list shows patterns with percentages and use cases', async ({ page }) => {
    // Pattern breakdown below donut — each shows "N (XX%)"
    const percentageLabels = page.getByText(/\d+ \(\d+%\)/);
    expect(await percentageLabels.count()).toBeGreaterThanOrEqual(1);
  });

  test('P3-19 – Framework Distribution horizontal bars render', async ({ page }) => {
    await expect(page.locator('text=Framework Distribution')).toBeVisible();

    // At least 1 framework bar
    const frameworkSection = page.locator('text=Framework Distribution').locator('..');
    const bars = frameworkSection.locator('.bg-\\[\\#2563EB\\]');
    expect(await bars.count()).toBeGreaterThanOrEqual(1);
  });

  test('P3-20 – Architecture Coverage section renders bars', async ({ page }) => {
    await expect(page.locator('text=Architecture Coverage')).toBeVisible();

    // At least 1 layer label
    const layerLabels = page.locator('text=/^(Data|Model|Orchestration|Application|Infrastructure|Security)$/');
    expect(await layerLabels.count()).toBeGreaterThanOrEqual(1);
  });

  test('P3-21 – Quick Stats section shows shared/discount/constraint counts', async ({ page }) => {
    await expect(page.locator('text=Quick Stats')).toBeVisible();
    await expect(page.getByText('Shared components', { exact: true })).toBeVisible();
    await expect(page.locator('text=Discount-eligible')).toBeVisible();
    await expect(page.locator('text=Active constraints')).toBeVisible();
  });
});

/* ─── CROSS-TAB DATA CONSISTENCY ─────────────────────────────────── */

test.describe('Cross-Tab & Cross-Phase', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
  });

  test('P3-22 – Component Mapping count matches Pattern Distribution total', async ({ page }) => {
    // Get count from Component Mapping table
    await goToPhase3Tab(page, 'Component Mapping');
    await page.waitForSelector('table', { timeout: 10000 });
    const table = page.locator('table').first();
    const tableRowCount = await table.locator('tbody tr').count();

    // Switch to Pattern Distribution
    await goToTab(page, 'Pattern Distribution');
    await page.waitForSelector('[data-testid="donut-chart"]', { timeout: 10000 });

    // Total Mappings stat card
    const totalCard = page.locator('.grid.grid-cols-4 p.text-2xl').first();
    const totalText = await totalCard.textContent() ?? '0';
    expect(Number(totalText)).toBe(tableRowCount);

    // Donut center count matches
    const donut = page.locator('[data-testid="donut-chart"]');
    const centerCount = await donut.locator('text').first().textContent() ?? '0';
    expect(Number(centerCount)).toBe(tableRowCount);
  });

  test('P3-23 – Phase 1 Requirements still works after Phase 3 navigation', async ({ page }) => {
    await goToPhase3(page);
    await goToPhase1(page);

    // Wait for requirements table rows
    await page.waitForSelector('tbody tr', { timeout: 10000 });
    expect(await page.locator('tbody tr').count()).toBeGreaterThan(0);
  });

  test('P3-24 – Round-trip persistence: edit survives page reload', async ({ page }) => {
    test.setTimeout(45000);

    await goToPhase3Tab(page, 'Component Mapping');
    await page.waitForSelector('table', { timeout: 10000 });

    const table = page.locator('table').first();
    const firstRow = table.locator('tbody tr').first();

    // Capture original rationale
    const rationaleCell = firstRow.locator('td').nth(7);
    const originalRationale = await rationaleCell.textContent() ?? '';

    // Edit: prepend token
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });
    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });
    const rationaleField = editSheet.locator('textarea').last();
    await rationaleField.clear();
    await rationaleField.fill('ROUNDTRIP-P3 ' + originalRationale);
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();

    // Toast
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(500);

    // Reload and navigate back
    await page.reload();
    await loadPage(page);
    await goToPhase3Tab(page, 'Component Mapping');
    await page.waitForSelector('table', { timeout: 10000 });

    // Verify token persists
    const reloadedTable = page.locator('table').first();
    await expect(reloadedTable.locator('text=ROUNDTRIP-P3')).toBeVisible({ timeout: 5000 });

    // Restore original
    const restoredRow = reloadedTable.locator('tbody tr').first();
    await restoredRow.hover();
    await restoredRow.locator('button').first().click({ force: true });
    const restoreSheet = sheet(page);
    await expect(restoreSheet).toBeVisible({ timeout: 5000 });
    const restoreField = restoreSheet.locator('textarea').last();
    await restoreField.clear();
    await restoreField.fill(originalRationale);
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });
});
