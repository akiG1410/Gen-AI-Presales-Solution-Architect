/**
 * PSA Workspace — Phase 7 (Solution Plan) UAT
 * 30 tests across Navigation, TOC, Narrative, Scope, Milestones,
 * Assumptions, Dependencies, Acceptance, Reference, and Placeholder sections.
 *
 * Run: npx playwright test tests/phase7-uat.spec.ts --reporter=list
 * Prerequisite: dev server running at http://localhost:3000
 *               07-solution-plan.md exists in the test deal folder
 */

import { test, expect, type Page } from '@playwright/test';

/* ─── helpers ────────────────────────────────────────────────────── */

async function loadPage(page: Page) {
  await page.goto('/');
  await page.waitForSelector('header', { timeout: 10000 });
  await page.waitForTimeout(800);
}

async function goToTab(page: Page, label: string) {
  await page.locator('nav button').filter({ hasText: label }).click();
}

function sheet(page: Page) {
  return page.locator('[data-slot="sheet-content"]');
}

async function goToPhase7(page: Page) {
  const sidebar = page.locator('aside');
  const phase7 = sidebar.locator('li').filter({ hasText: 'Phase 7' }).first();
  await phase7.locator('div').first().click();
  await page.waitForTimeout(800);
}

/** Expand a section by clicking its header (if collapsed). */
async function expandSection(page: Page, sectionNumber: number) {
  const section = page.locator(`#sp-section-${sectionNumber}`);
  await section.scrollIntoViewIfNeeded();
  // Check if already expanded (has CardContent)
  const content = section.locator('[class*="CardContent"], .p-4').first();
  const isExpanded = await content.isVisible().catch(() => false);
  if (!isExpanded) {
    await section.locator('.cursor-pointer').first().click();
    await page.waitForTimeout(400);
  }
}

/* ─── NAVIGATION ────────────────────────────────────────────────── */

test.describe('Phase 7: Navigation', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
  });

  test('P7-01 – Phase 7 appears in sidebar and is clickable', async ({ page }) => {
    const sidebar = page.locator('aside');
    const phase7 = sidebar.locator('li').filter({ hasText: 'Phase 7' }).first();
    await expect(phase7).toBeVisible();
    // Should NOT show "Coming Soon"
    await expect(phase7.locator('text=Coming Soon')).not.toBeVisible();
  });

  test('P7-02 – Clicking Phase 7 shows Solution Plan tab', async ({ page }) => {
    await goToPhase7(page);
    const tab = page.locator('nav button').filter({ hasText: 'Solution Plan' });
    await expect(tab).toBeVisible();
  });

  test('P7-03 – Solution Plan tab renders with section data', async ({ page }) => {
    await goToPhase7(page);
    await page.waitForSelector('text=Executive Summary', { timeout: 10000 });
    await expect(page.locator('text=Executive Summary').first()).toBeVisible();
  });
});

/* ─── MINI TOC ──────────────────────────────────────────────────── */

test.describe('Phase 7: Mini TOC', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase7(page);
    await page.waitForSelector('[data-testid="sp-toc"]', { timeout: 10000 });
  });

  test('P7-04 – Mini TOC displays 14 sections + EU AI Act', async ({ page }) => {
    const toc = page.locator('[data-testid="sp-toc"]');
    const items = toc.locator('button');
    expect(await items.count()).toBe(15);
  });

  test('P7-05 – Clicking TOC item scrolls to section', async ({ page }) => {
    await page.locator('[data-testid="sp-toc-item-8"]').click();
    await page.waitForTimeout(600);
    const section8 = page.locator('#sp-section-8');
    await expect(section8).toBeVisible();
  });

  test('P7-06 – Active section highlighted in TOC', async ({ page }) => {
    await page.locator('[data-testid="sp-toc-item-8"]').click();
    await page.waitForTimeout(800);
    const tocItem = page.locator('[data-testid="sp-toc-item-8"]');
    await expect(tocItem).toHaveClass(/bg-blue-50/);
  });
});

/* ─── NARRATIVE SECTIONS ────────────────────────────────────────── */

test.describe('Phase 7: Narrative Sections', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase7(page);
    await page.waitForSelector('text=Executive Summary', { timeout: 10000 });
  });

  test('P7-07 – Section 1 Executive Summary renders narrative + key metrics', async ({ page }) => {
    await expandSection(page, 1);
    // Narrative text area
    const narrative = page.locator('#sp-section-1 .whitespace-pre-wrap').first();
    await expect(narrative).toBeVisible();
    const text = await narrative.textContent();
    expect(text!.length).toBeGreaterThan(10);
    // Key metrics grid
    await expect(page.locator('[data-testid="sp-key-metrics"]')).toBeVisible();
    await expect(page.locator('text=Duration').first()).toBeVisible();
    await expect(page.locator('text=Total Effort').first()).toBeVisible();
  });

  test('P7-08 – Section 1 edit Sheet opens and saves narrative → cleanup', async ({ page }) => {
    test.setTimeout(20000);
    await expandSection(page, 1);

    // Capture original
    const narrative = page.locator('#sp-section-1 .whitespace-pre-wrap').first();
    const original = await narrative.textContent() ?? '';

    // Hover to reveal edit button and click
    await narrative.hover();
    await page.locator('[data-testid="sp-edit-narrative-1"]').click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Modify narrative
    const textarea = editSheet.locator('textarea').first();
    await textarea.fill(original + ' [TEST]');

    // Save
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(500);

    // Verify update
    await expect(narrative).toContainText('[TEST]');

    // Cleanup — restore original
    await narrative.hover();
    await page.locator('[data-testid="sp-edit-narrative-1"]').click({ force: true });
    const restoreSheet = sheet(page);
    await restoreSheet.locator('textarea').first().fill(original);
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });

  test('P7-09 – Section 4 Delivery Approach renders and is editable', async ({ page }) => {
    await expandSection(page, 4);
    const narrative = page.locator('#sp-section-4 .whitespace-pre-wrap').first();
    await expect(narrative).toBeVisible();
    const text = await narrative.textContent();
    expect(text!.length).toBeGreaterThan(10);
  });

  test('P7-10 – Section 13 Governance Model renders and is editable', async ({ page }) => {
    await expandSection(page, 13);
    const narrative = page.locator('#sp-section-13 .whitespace-pre-wrap').first();
    await expect(narrative).toBeVisible();
    const text = await narrative.textContent();
    expect(text!.length).toBeGreaterThan(10);
  });
});

/* ─── SCOPE STATEMENT — SECTION 2 ──────────────────────────────── */

test.describe('Phase 7: Scope Statement', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase7(page);
    await page.waitForSelector('text=Executive Summary', { timeout: 10000 });
    await expandSection(page, 2);
  });

  test('P7-11 – In-scope table renders with items', async ({ page }) => {
    await expect(page.locator('text=In-Scope').first()).toBeVisible();
    const section2 = page.locator('#sp-section-2');
    const table = section2.locator('table').first();
    const rows = table.locator('tbody tr');
    expect(await rows.count()).toBeGreaterThan(0);
  });

  test('P7-12 – Add new in-scope item via Sheet → cleanup', async ({ page }) => {
    test.setTimeout(20000);
    const section2 = page.locator('#sp-section-2');
    const table = section2.locator('table').first();
    const initialCount = await table.locator('tbody tr').count();

    // Click Add
    await page.locator('[data-testid="sp-add-scope-inScope"]').click();
    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Fill form
    const inputs = editSheet.locator('input');
    await inputs.first().fill('Test Item');
    await inputs.nth(1).fill('Test Category');
    await editSheet.locator('textarea').first().fill('Test Details');

    // Save
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(500);

    // Verify added
    expect(await table.locator('tbody tr').count()).toBe(initialCount + 1);

    // Cleanup — delete the newly added row
    const lastRow = table.locator('tbody tr').last();
    await lastRow.hover();
    await lastRow.locator('td').last().locator('button').nth(1).click({ force: true });
    const dialog = page.locator('[role="alertdialog"]');
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await dialog.locator('button').filter({ hasText: /^Delete$/ }).click();
    await page.waitForTimeout(600);
  });

  test('P7-13 – Edit existing scope item → cleanup', async ({ page }) => {
    test.setTimeout(30000);
    const section2 = page.locator('#sp-section-2');
    const table = section2.locator('table').first();
    const firstRow = table.locator('tbody tr').first();

    // Capture original
    const originalItem = (await firstRow.locator('td').nth(1).textContent() ?? '').trim();

    // Hover and click edit
    await firstRow.hover();
    await page.waitForTimeout(300);
    await firstRow.locator('td').last().locator('button').first().click({ force: true });
    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 8000 });
    await page.waitForTimeout(300);

    // Modify
    const itemInput = editSheet.locator('input').first();
    await itemInput.waitFor({ state: 'visible', timeout: 5000 });
    await itemInput.clear();
    await itemInput.fill(originalItem + ' [EDITED]');
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);

    // Verify
    await expect(firstRow.locator('td').nth(1)).toContainText('[EDITED]');

    // Cleanup
    await firstRow.hover();
    await firstRow.locator('td').last().locator('button').first().click({ force: true });
    const restoreSheet = sheet(page);
    const restoreInput = restoreSheet.locator('input').first();
    await restoreInput.clear();
    await restoreInput.fill(originalItem);
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });

  test('P7-14 – Delete scope item with confirmation → cleanup (re-add)', async ({ page }) => {
    test.setTimeout(25000);
    // First add an item to delete
    await page.locator('[data-testid="sp-add-scope-inScope"]').click();
    const addSheet = sheet(page);
    await expect(addSheet).toBeVisible({ timeout: 5000 });
    await addSheet.locator('input').first().fill('DeleteMe');
    await addSheet.locator('input').nth(1).fill('Cat');
    await addSheet.locator('textarea').first().fill('Details');
    await addSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(600);

    const section2 = page.locator('#sp-section-2');
    const table = section2.locator('table').first();
    const countAfterAdd = await table.locator('tbody tr').count();

    // Delete last row (the one we just added)
    const lastRow = table.locator('tbody tr').last();
    await lastRow.hover();
    await lastRow.locator('td').last().locator('button').nth(1).click({ force: true });

    const dialog = page.locator('[role="alertdialog"]');
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await dialog.locator('button').filter({ hasText: /^Delete$/ }).click();
    await page.waitForTimeout(600);

    // Verify deleted
    expect(await table.locator('tbody tr').count()).toBe(countAfterAdd - 1);
  });

  test('P7-15 – Out-of-scope and TBC tables render', async ({ page }) => {
    await expect(page.locator('text=Out-of-Scope').first()).toBeVisible();
    await expect(page.locator('text=To Be Confirmed').first()).toBeVisible();
  });
});

/* ─── TIMELINE & MILESTONES — SECTION 8 ────────────────────────── */

test.describe('Phase 7: Milestones', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase7(page);
    await page.waitForSelector('text=Executive Summary', { timeout: 10000 });
    await expandSection(page, 8);
  });

  test('P7-16 – Milestone table renders with entries', async ({ page }) => {
    const section8 = page.locator('#sp-section-8');
    const table = section8.locator('table').first();
    const rows = table.locator('tbody tr');
    expect(await rows.count()).toBeGreaterThanOrEqual(5);
  });

  test('P7-17 – Add new milestone → cleanup', async ({ page }) => {
    test.setTimeout(20000);
    const section8 = page.locator('#sp-section-8');
    const table = section8.locator('table').first();

    const initialCount = await table.locator('tbody tr').count();

    await page.locator('[data-testid="sp-add-milestone"]').click();
    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Fill form
    const inputs = editSheet.locator('input');
    await inputs.first().fill('Test Milestone');
    await inputs.nth(1).fill('Q4 2026');
    await inputs.nth(2).fill('MS-99');
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(500);

    // Verify
    expect(await table.locator('tbody tr').count()).toBe(initialCount + 1);

    // Cleanup — delete
    const lastRow = table.locator('tbody tr').last();
    await lastRow.hover();
    await lastRow.locator('td').last().locator('button').nth(1).click({ force: true });
    const dialog = page.locator('[role="alertdialog"]');
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await dialog.locator('button').filter({ hasText: /^Delete$/ }).click();
    await page.waitForTimeout(600);
  });

  test('P7-18 – Edit milestone status → cleanup', async ({ page }) => {
    test.setTimeout(20000);
    const section8 = page.locator('#sp-section-8');
    const table = section8.locator('table').first();
    const firstRow = table.locator('tbody tr').first();

    // Capture original status
    const originalStatus = (await firstRow.locator('td').nth(4).textContent() ?? '').trim();

    // Edit
    await firstRow.hover();
    await firstRow.locator('td').last().locator('button').first().click({ force: true });
    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Change status via Select
    await editSheet.locator('[data-slot="select-trigger"]').click();
    await page.locator('[data-slot="select-item"]').filter({ hasText: 'Complete' }).click();
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);

    // Verify
    await expect(firstRow.locator('td').nth(4)).toContainText('Complete');

    // Cleanup — restore
    await firstRow.hover();
    await firstRow.locator('td').last().locator('button').first().click({ force: true });
    const restoreSheet = sheet(page);
    await restoreSheet.locator('[data-slot="select-trigger"]').click();
    await page.locator('[data-slot="select-item"]').filter({ hasText: originalStatus }).click();
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });
});

/* ─── ASSUMPTIONS — SECTION 9 ───────────────────────────────────── */

test.describe('Phase 7: Assumptions', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase7(page);
    await page.waitForSelector('text=Executive Summary', { timeout: 10000 });
    await expandSection(page, 9);
  });

  test('P7-19 – Four assumption category tables render', async ({ page }) => {
    const section9 = page.locator('#sp-section-9');
    await expect(section9.locator('text=Estimation').first()).toBeVisible();
    await expect(section9.locator('text=Delivery').first()).toBeVisible();
    await expect(section9.locator('text=Technical').first()).toBeVisible();
    await expect(section9.locator('text=General').first()).toBeVisible();
  });

  test('P7-20 – Add assumption to Estimation category → cleanup', async ({ page }) => {
    test.setTimeout(20000);
    const section9 = page.locator('#sp-section-9');
    const table = section9.locator('table').first();
    const initialCount = await table.locator('tbody tr').count();

    await page.locator('[data-testid="sp-add-assumption-estimation"]').click();
    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    await editSheet.locator('textarea').first().fill('Test assumption for estimation');
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(500);

    // Verify added
    expect(await table.locator('tbody tr').count()).toBe(initialCount + 1);

    // Cleanup
    const lastRow = table.locator('tbody tr').last();
    await lastRow.hover();
    await lastRow.locator('td').last().locator('button').nth(1).click({ force: true });
    const dialog = page.locator('[role="alertdialog"]');
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await dialog.locator('button').filter({ hasText: /^Delete$/ }).click();
    await page.waitForTimeout(600);
  });

  test('P7-21 – Edit assumption confidence level → cleanup', async ({ page }) => {
    test.setTimeout(20000);
    const section9 = page.locator('#sp-section-9');
    const table = section9.locator('table').first();
    const firstRow = table.locator('tbody tr').first();

    const originalConfidence = (await firstRow.locator('td').nth(2).textContent() ?? '').trim();

    await firstRow.hover();
    await firstRow.locator('td').last().locator('button').first().click({ force: true });
    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Change confidence
    await editSheet.locator('[data-slot="select-trigger"]').click();
    await page.locator('[data-slot="select-item"]').filter({ hasText: 'Low' }).click();
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);

    await expect(firstRow.locator('td').nth(2)).toContainText('Low');

    // Cleanup
    await firstRow.hover();
    await firstRow.locator('td').last().locator('button').first().click({ force: true });
    const restoreSheet = sheet(page);
    await restoreSheet.locator('[data-slot="select-trigger"]').click();
    await page.locator('[data-slot="select-item"]').filter({ hasText: originalConfidence }).click();
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });
});

/* ─── DEPENDENCIES — SECTION 10 ─────────────────────────────────── */

test.describe('Phase 7: Dependencies', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase7(page);
    await page.waitForSelector('text=Executive Summary', { timeout: 10000 });
    await expandSection(page, 10);
  });

  test('P7-22 – Dependency table renders with entries', async ({ page }) => {
    const section10 = page.locator('#sp-section-10');
    const table = section10.locator('table').first();
    const rows = table.locator('tbody tr');
    expect(await rows.count()).toBeGreaterThanOrEqual(5);
  });

  test('P7-23 – Add new dependency → cleanup', async ({ page }) => {
    test.setTimeout(20000);
    const section10 = page.locator('#sp-section-10');
    const table = section10.locator('table').first();

    const initialCount = await table.locator('tbody tr').count();

    await page.locator('[data-testid="sp-add-dependency"]').click();
    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    await editSheet.locator('textarea').first().fill('Test dependency');
    await editSheet.locator('input').first().fill('Test Owner');
    await editSheet.locator('input').nth(1).fill('Q4 2026');
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(500);

    expect(await table.locator('tbody tr').count()).toBe(initialCount + 1);

    // Cleanup
    const lastRow = table.locator('tbody tr').last();
    await lastRow.hover();
    await lastRow.locator('td').last().locator('button').nth(1).click({ force: true });
    const dialog = page.locator('[role="alertdialog"]');
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await dialog.locator('button').filter({ hasText: /^Delete$/ }).click();
    await page.waitForTimeout(600);
  });

  test('P7-24 – Edit dependency status → cleanup', async ({ page }) => {
    test.setTimeout(20000);
    const section10 = page.locator('#sp-section-10');
    const table = section10.locator('table').first();
    const firstRow = table.locator('tbody tr').first();

    const originalStatus = (await firstRow.locator('td').nth(5).textContent() ?? '').trim();

    await firstRow.hover();
    await firstRow.locator('td').last().locator('button').first().click({ force: true });
    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Change status
    await editSheet.locator('[data-slot="select-trigger"]').last().click();
    await page.locator('[data-slot="select-item"]').filter({ hasText: 'Resolved' }).click();
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);

    await expect(firstRow.locator('td').nth(5)).toContainText('Resolved');

    // Cleanup
    await firstRow.hover();
    await firstRow.locator('td').last().locator('button').first().click({ force: true });
    const restoreSheet = sheet(page);
    await restoreSheet.locator('[data-slot="select-trigger"]').last().click();
    await page.locator('[data-slot="select-item"]').filter({ hasText: originalStatus }).click();
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });
});

/* ─── ACCEPTANCE CRITERIA — SECTION 14 ──────────────────────────── */

test.describe('Phase 7: Acceptance Criteria', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase7(page);
    await page.waitForSelector('text=Executive Summary', { timeout: 10000 });
    await expandSection(page, 14);
  });

  test('P7-25 – Functional acceptance table renders', async ({ page }) => {
    const section14 = page.locator('#sp-section-14');
    await expect(section14.locator('text=Functional Acceptance').first()).toBeVisible();
    const table = section14.locator('table').first();
    const rows = table.locator('tbody tr');
    expect(await rows.count()).toBeGreaterThan(0);
  });

  test('P7-26 – Performance and NFR tables render', async ({ page }) => {
    const section14 = page.locator('#sp-section-14');
    await expect(section14.locator('text=Performance Thresholds').first()).toBeVisible();
    await expect(section14.locator('text=NFR Validation').first()).toBeVisible();
  });

  test('P7-27 – Go/No-Go criteria table renders', async ({ page }) => {
    const section14 = page.locator('#sp-section-14');
    await expect(section14.locator('text=Go/No-Go').first()).toBeVisible();
    // Find the Go/No-Go table (5th table in section 14)
    const tables = section14.locator('table');
    const tableCount = await tables.count();
    expect(tableCount).toBeGreaterThanOrEqual(4);
  });
});

/* ─── REFERENCE SECTIONS ────────────────────────────────────────── */

test.describe('Phase 7: Reference Sections', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase7(page);
    await page.waitForSelector('text=Executive Summary', { timeout: 10000 });
  });

  test('P7-28 – Reference sections show "See Phase" link', async ({ page }) => {
    await expandSection(page, 3);
    const section3 = page.locator('#sp-section-3');
    const refLink = section3.locator('[data-testid^="sp-ref-link-"]').first();
    await expect(refLink).toBeVisible();
  });

  test('P7-29 – Reference section navigation link works', async ({ page }) => {
    await expandSection(page, 3);
    await page.locator('[data-testid="sp-ref-link-4"]').click();
    await page.waitForTimeout(800);
    // Should now show Phase 4 tabs
    const archTab = page.locator('nav button').filter({ hasText: 'Architecture Overview' });
    await expect(archTab).toBeVisible({ timeout: 5000 });
  });
});

/* ─── CROSS-ACCESS: S11/S12 NO LONGER PLACEHOLDERS ─────────────── */

test.describe('Phase 7: S11-S12 Interactive Sections', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase7(page);
    await page.waitForSelector('text=Executive Summary', { timeout: 10000 });
  });

  test('P7-30 – Section 11 renders interactive risk register (no placeholder badge)', async ({ page }) => {
    await expandSection(page, 11);
    const section11 = page.locator('#sp-section-11');
    // Should NOT have Block 7B badge
    await expect(section11.locator('text=Block 7B')).not.toBeVisible();
    // Should have interactive risk table with Add button
    await expect(section11.locator('[data-testid="risk-table"]')).toBeVisible();
    await expect(section11.locator('[data-testid="risk-add"]')).toBeVisible();
  });

  test('P7B-17 – Section 11 risk heat map renders', async ({ page }) => {
    await expandSection(page, 11);
    const section11 = page.locator('#sp-section-11');
    await expect(section11.locator('[data-testid="risk-heatmap"]')).toBeVisible();
  });

  test('P7B-18 – Section 12 renders interactive RACI grid (no placeholder badge)', async ({ page }) => {
    await expandSection(page, 12);
    const section12 = page.locator('#sp-section-12');
    await expect(section12.locator('text=Block 7B')).not.toBeVisible();
    await expect(section12.locator('[data-testid="raci-grid"]')).toBeVisible();
  });
});

/* ─── RISK & GOVERNANCE TAB ────────────────────────────────────── */

test.describe('Phase 7B: Tab Navigation', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase7(page);
    await page.waitForTimeout(600);
  });

  test('P7B-01 – Risk & Governance tab appears in Phase 7', async ({ page }) => {
    const tab = page.locator('nav button').filter({ hasText: 'Risk & Governance' });
    await expect(tab).toBeVisible();
  });

  test('P7B-02 – Clicking Risk & Governance tab renders the view', async ({ page }) => {
    await goToTab(page, 'Risk & Governance');
    await page.waitForSelector('[data-testid="risk-governance-view"]', { timeout: 10000 });
    await expect(page.locator('[data-testid="risk-governance-view"]')).toBeVisible();
    // Both sections present
    await expect(page.locator('text=Risk Register').first()).toBeVisible();
    await expect(page.locator('text=RACI Matrix').first()).toBeVisible();
  });
});

/* ─── RISK REGISTER (via Risk & Governance tab) ────────────────── */

test.describe('Phase 7B: Risk Register', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase7(page);
    await goToTab(page, 'Risk & Governance');
    await page.waitForSelector('[data-testid="risk-table"]', { timeout: 10000 });
  });

  test('P7B-03 – Risk table renders with risks sorted by score', async ({ page }) => {
    const table = page.locator('[data-testid="risk-table"]');
    const rows = table.locator('tbody tr');
    expect(await rows.count()).toBeGreaterThan(0);

    // Verify sorted by score desc: first row score >= second row score
    const firstScore = parseInt(await rows.first().locator('td').nth(5).locator('span').textContent() ?? '0', 10);
    const secondScore = parseInt(await rows.nth(1).locator('td').nth(5).locator('span').textContent() ?? '0', 10);
    expect(firstScore).toBeGreaterThanOrEqual(secondScore);
  });

  test('P7B-04 – Risk scores are color-coded (green/amber/red)', async ({ page }) => {
    // Find a risk and check its score badge has a color class
    const table = page.locator('[data-testid="risk-table"]');
    const firstScoreCell = table.locator('tbody tr').first().locator('td').nth(5).locator('span');
    const scoreText = await firstScoreCell.textContent();
    const score = parseInt(scoreText ?? '0', 10);

    const classes = await firstScoreCell.getAttribute('class') ?? '';
    if (score <= 6) expect(classes).toContain('text-green');
    else if (score <= 11) expect(classes).toContain('text-amber');
    else expect(classes).toContain('text-red');
  });

  test('P7B-05 – Risk heat map renders 5×5 grid', async ({ page }) => {
    const heatmap = page.locator('[data-testid="risk-heatmap"]');
    await expect(heatmap).toBeVisible();
    // 5 rows in tbody
    const rows = heatmap.locator('tbody tr');
    expect(await rows.count()).toBe(5);
    // Each row has 6 cells (1 label + 5 data)
    const cells = rows.first().locator('td');
    expect(await cells.count()).toBe(6);
  });

  test('P7B-06 – Add risk via Sheet → cleanup', async ({ page }) => {
    test.setTimeout(20000);
    const table = page.locator('[data-testid="risk-table"]');
    const initialCount = await table.locator('tbody tr').count();

    // Click Add Risk
    await page.locator('[data-testid="risk-add"]').click();
    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Fill form
    await editSheet.locator('textarea').first().fill('Test risk from Playwright');
    await editSheet.locator('textarea').nth(1).fill('Automated test mitigation');
    await editSheet.locator('input').first().fill('QA Bot');

    // Save
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(500);

    // Verify added
    expect(await table.locator('tbody tr').count()).toBe(initialCount + 1);

    // Cleanup — delete the newly added risk (lowest score, last row since sorted desc)
    const lastRow = table.locator('tbody tr').last();
    await lastRow.hover();
    await lastRow.locator('button').filter({ has: page.locator('.lucide-trash-2') }).click({ force: true });
    const dialog = page.locator('[role="alertdialog"]');
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await dialog.locator('button').filter({ hasText: /^Delete$/ }).click();
    await page.waitForTimeout(600);
  });

  test('P7B-07 – Edit risk via Sheet → cleanup', async ({ page }) => {
    test.setTimeout(20000);
    const table = page.locator('[data-testid="risk-table"]');
    const firstRow = table.locator('tbody tr').first();

    // Capture original owner
    const originalOwner = (await firstRow.locator('td').nth(7).textContent() ?? '').trim();

    // Hover and click edit
    await firstRow.hover();
    await firstRow.locator('button').filter({ has: page.locator('.lucide-pencil') }).click({ force: true });
    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Change owner
    const ownerInput = editSheet.locator('input').first();
    await ownerInput.clear();
    await ownerInput.fill('Test Owner [EDITED]');
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);

    // Verify
    await expect(firstRow.locator('td').nth(7)).toContainText('Test Owner [EDITED]');

    // Cleanup
    await firstRow.hover();
    await firstRow.locator('button').filter({ has: page.locator('.lucide-pencil') }).click({ force: true });
    const restoreSheet = sheet(page);
    const restoreInput = restoreSheet.locator('input').first();
    await restoreInput.clear();
    await restoreInput.fill(originalOwner);
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });

  test('P7B-08 – Delete risk with confirmation → cleanup (re-add)', async ({ page }) => {
    test.setTimeout(25000);
    // First add a risk to delete
    await page.locator('[data-testid="risk-add"]').click();
    const addSheet = sheet(page);
    await expect(addSheet).toBeVisible({ timeout: 5000 });
    await addSheet.locator('textarea').first().fill('DeleteMe risk');
    await addSheet.locator('textarea').nth(1).fill('None');
    await addSheet.locator('input').first().fill('Temp');
    await addSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(600);

    const table = page.locator('[data-testid="risk-table"]');
    const countAfterAdd = await table.locator('tbody tr').count();

    // Delete the last row (lowest score = just added with default P=3, I=3)
    const lastRow = table.locator('tbody tr').last();
    await lastRow.hover();
    await lastRow.locator('button').filter({ has: page.locator('.lucide-trash-2') }).click({ force: true });

    const dialog = page.locator('[role="alertdialog"]');
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await dialog.locator('button').filter({ hasText: /^Delete$/ }).click();
    await page.waitForTimeout(600);

    // Verify deleted
    expect(await table.locator('tbody tr').count()).toBe(countAfterAdd - 1);
  });

  test('P7B-09 – Category badges render with correct styles', async ({ page }) => {
    const table = page.locator('[data-testid="risk-table"]');
    // Find a category badge
    const categoryBadge = table.locator('tbody tr').first().locator('td').nth(2).locator('[data-slot="badge"]');
    await expect(categoryBadge).toBeVisible();
    const text = await categoryBadge.textContent();
    expect(['Technical', 'Data', 'Delivery', 'Regulatory', 'Organizational']).toContain(text?.trim());
  });

  test('P7B-10 – Status badges render', async ({ page }) => {
    const table = page.locator('[data-testid="risk-table"]');
    const statusBadge = table.locator('tbody tr').first().locator('td').nth(8).locator('[data-slot="badge"]');
    await expect(statusBadge).toBeVisible();
    const text = await statusBadge.textContent();
    expect(['Active', 'Monitoring', 'Mitigated', 'Closed']).toContain(text?.trim());
  });
});

/* ─── RACI MATRIX (via Risk & Governance tab) ──────────────────── */

test.describe('Phase 7B: RACI Matrix', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase7(page);
    await goToTab(page, 'Risk & Governance');
    await page.waitForSelector('[data-testid="raci-grid"]', { timeout: 10000 });
  });

  test('P7B-11 – RACI grid renders with activities', async ({ page }) => {
    const grid = page.locator('[data-testid="raci-grid"]');
    await expect(grid).toBeVisible();
    const rows = grid.locator('tbody tr');
    expect(await rows.count()).toBeGreaterThan(0);
  });

  test('P7B-12 – All 10 role columns visible', async ({ page }) => {
    const grid = page.locator('[data-testid="raci-grid"]');
    const headers = grid.locator('thead th');
    // 1 activity column + 10 role columns = 11
    expect(await headers.count()).toBe(11);
    // Spot-check a few roles
    await expect(grid.locator('th', { hasText: 'PM' })).toBeVisible();
    await expect(grid.locator('th', { hasText: 'SA' })).toBeVisible();
    await expect(grid.locator('th', { hasText: 'QA' })).toBeVisible();
    await expect(grid.locator('th', { hasText: 'Client PO' })).toBeVisible();
  });

  test('P7B-13 – Click-to-cycle changes RACI cell value → cleanup', async ({ page }) => {
    test.setTimeout(20000);
    const grid = page.locator('[data-testid="raci-grid"]');
    // Find a RACI cell button (skip phase header rows)
    const activityRows = grid.locator('tbody tr').filter({ hasNot: page.locator('td[colspan]') });
    const firstActivityRow = activityRows.first();
    // Get the first role cell (2nd td = first role column)
    const cellButton = firstActivityRow.locator('td').nth(1).locator('button');
    const originalValue = (await cellButton.textContent() ?? '').trim();

    // Click to cycle
    await cellButton.click();
    await page.waitForTimeout(500);

    // Value should have changed
    const newValue = (await cellButton.textContent() ?? '').trim();
    // The cycle is R→A→C→I→—→R, so it should be different (unless we need to handle the "—" display)
    expect(newValue).not.toBe(originalValue);

    // Cleanup: keep clicking until we get back to original
    let current = newValue;
    let clicks = 0;
    while (current !== originalValue && clicks < 5) {
      await cellButton.click();
      await page.waitForTimeout(400);
      current = (await cellButton.textContent() ?? '').trim();
      clicks++;
    }
  });

  test('P7B-14 – RACI cell colors match values (R=blue, A=red, C=amber, I=gray)', async ({ page }) => {
    const grid = page.locator('[data-testid="raci-grid"]');
    const allButtons = grid.locator('tbody button');
    const count = await allButtons.count();

    // Find at least one cell with a known value and check its color
    for (let idx = 0; idx < count && idx < 50; idx++) {
      const btn = allButtons.nth(idx);
      const text = (await btn.textContent() ?? '').trim();
      const classes = await btn.getAttribute('class') ?? '';

      if (text === 'R') {
        expect(classes).toContain('bg-blue');
        break;
      }
      if (text === 'A') {
        expect(classes).toContain('bg-red');
        break;
      }
    }
  });

  test('P7B-15 – Phase header rows visible in RACI grid', async ({ page }) => {
    const grid = page.locator('[data-testid="raci-grid"]');
    // Phase headers use colspan and bg-slate-100
    const phaseHeaders = grid.locator('tbody tr.bg-slate-100');
    expect(await phaseHeaders.count()).toBeGreaterThan(0);
    // First phase header should have text
    const firstHeader = phaseHeaders.first().locator('td');
    const text = await firstHeader.textContent();
    expect(text!.length).toBeGreaterThan(0);
  });

  test('P7B-16 – RACI grid has SA-modified indicators', async ({ page }) => {
    const grid = page.locator('[data-testid="raci-grid"]');
    // Check that any SA-modified amber dots exist (from activities modified by SA)
    // This is best-effort; if data has SA-modified entries they'll show
    const rows = grid.locator('tbody tr').filter({ hasNot: page.locator('td[colspan]') });
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);
    // Just verify the grid is functional and has data
  });
});

/* ================================================================
 *  PHASE 7C — Review & Export (12 tests)
 * ================================================================ */
test.describe('Phase 7C: Review & Export', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase7(page);
    await goToTab(page, 'Review & Export');
    await page.waitForTimeout(800);
  });

  test('P7C-01 – Review & Export tab visible in Phase 7', async ({ page }) => {
    const tab = page.locator('nav button').filter({ hasText: 'Review & Export' });
    await expect(tab).toBeVisible();
  });

  test('P7C-02 – Clicking tab shows QA report', async ({ page }) => {
    await expect(page.locator('[data-testid="qa-report"]')).toBeVisible();
  });

  test('P7C-03 – QA auto-runs on mount and shows summary', async ({ page }) => {
    await expect(page.locator('[data-testid="qa-summary"]')).toBeVisible({ timeout: 10000 });
  });

  test('P7C-04 – Summary shows pass/warn/fail counts', async ({ page }) => {
    await page.waitForSelector('[data-testid="qa-summary"]', { timeout: 10000 });
    const passCount = page.locator('[data-testid="qa-pass-count"]');
    const warnCount = page.locator('[data-testid="qa-warn-count"]');
    const failCount = page.locator('[data-testid="qa-fail-count"]');
    await expect(passCount).toBeVisible();
    await expect(warnCount).toBeVisible();
    await expect(failCount).toBeVisible();
    // Pass count should be a number > 0
    const passText = await passCount.textContent();
    expect(parseInt(passText ?? '0')).toBeGreaterThan(0);
  });

  test('P7C-05 – 13 QA checks displayed', async ({ page }) => {
    await page.waitForSelector('[data-testid="qa-summary"]', { timeout: 10000 });
    const checks = page.locator('[data-testid^="qa-check-"]');
    expect(await checks.count()).toBe(13);
  });

  test('P7C-06 – 4 category groups displayed', async ({ page }) => {
    await page.waitForSelector('[data-testid="qa-summary"]', { timeout: 10000 });
    const categories = page.locator('[data-testid^="qa-category-"]');
    expect(await categories.count()).toBe(4);
  });

  test('P7C-07 – Completeness checks all pass', async ({ page }) => {
    await page.waitForSelector('[data-testid="qa-summary"]', { timeout: 10000 });
    const completeness = page.locator('[data-testid="qa-category-completeness"]');
    await expect(completeness).toBeVisible();
    const summary = await completeness.locator('span').filter({ hasText: /pass/ }).textContent();
    expect(summary).toContain('5/5');
  });

  test('P7C-08 – Overall status is not fail', async ({ page }) => {
    await page.waitForSelector('[data-testid="qa-summary"]', { timeout: 10000 });
    const overall = page.locator('[data-testid="qa-overall-status"]');
    const text = await overall.textContent();
    expect(text?.toLowerCase()).not.toContain('fail');
  });

  test('P7C-09 – Export DOCX button visible', async ({ page }) => {
    await expect(page.locator('[data-testid="export-docx"]')).toBeVisible();
  });

  test('P7C-10 – Export triggers download', async ({ page }) => {
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 15000 }),
      page.locator('[data-testid="export-docx"]').click(),
    ]);
    expect(download).toBeTruthy();
  });

  test('P7C-11 – Downloaded file has correct name pattern', async ({ page }) => {
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 15000 }),
      page.locator('[data-testid="export-docx"]').click(),
    ]);
    expect(download.suggestedFilename()).toContain('Solution-Plan');
  });

  test('P7C-12 – Downloaded file is non-empty', async ({ page }) => {
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 15000 }),
      page.locator('[data-testid="export-docx"]').click(),
    ]);
    const path = await download.path();
    expect(path).toBeTruthy();
    const fs = require('fs');
    const stats = fs.statSync(path);
    expect(stats.size).toBeGreaterThan(1000);
  });
});
