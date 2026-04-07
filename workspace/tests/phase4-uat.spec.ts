/**
 * PSA Workspace — Phase 4 (Architecture Design) UAT
 * 24 tests across Architecture Overview and Technology Selections tabs.
 *
 * Run: npx playwright test tests/phase4-uat.spec.ts --reporter=list
 * Prerequisite: dev server running at http://localhost:3000
 *               04-architecture.md exists in the test deal folder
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

/** Click Phase 4 in the sidebar. */
async function goToPhase4(page: Page) {
  const sidebar = page.locator('aside');
  const phase4 = sidebar.locator('li').filter({ hasText: 'Phase 4' }).first();
  await phase4.locator('div').first().click();
  await page.waitForTimeout(800);
}

/** Click Phase 1 in the sidebar. */
async function goToPhase1(page: Page) {
  const sidebar = page.locator('aside');
  const phase1 = sidebar.locator('li').filter({ hasText: 'Phase 1' }).first();
  await phase1.locator('div').first().click();
  await page.waitForTimeout(800);
}

/** Click Phase 3 in the sidebar. */
async function goToPhase3(page: Page) {
  const sidebar = page.locator('aside');
  const phase3 = sidebar.locator('li').filter({ hasText: 'Phase 3' }).first();
  await phase3.locator('div').first().click();
  await page.waitForTimeout(800);
}

/** Navigate to Phase 4 and click a specific tab. */
async function goToPhase4Tab(page: Page, label: string) {
  await goToPhase4(page);
  // Phase 4 defaults to Architecture Overview tab — skip click if that's the target
  if (label !== 'Architecture Overview') {
    await goToTab(page, label);
  }
  await page.waitForTimeout(800);
}

/* ─── PHASE 4 NAVIGATION ──────────────────────────────────────────── */

test.describe('Phase 4 Navigation', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await page.waitForSelector('aside ul li', { timeout: 10000 });
  });

  test('P4-01 – Click Phase 4 in sidebar → tabs switch to Architecture Overview / Technology Selections', async ({ page }) => {
    await goToPhase4(page);

    // Phase 4 tabs visible
    for (const label of ['Architecture Overview', 'Technology Selections']) {
      await expect(page.locator('nav button').filter({ hasText: label })).toBeVisible();
    }
    // Phase 1 tabs NOT visible
    await expect(page.locator('nav button').filter({ hasText: 'Requirements' })).not.toBeVisible();
    await expect(page.locator('nav button').filter({ hasText: 'Compliance Matrix' })).not.toBeVisible();
    // Phase 3 tabs NOT visible
    await expect(page.locator('nav button').filter({ hasText: 'Component Mapping' })).not.toBeVisible();
  });

  test('P4-02 – Switch between Phase 4 tabs', async ({ page }) => {
    await goToPhase4(page);

    // Switch to Technology Selections
    await goToTab(page, 'Technology Selections');
    await page.waitForTimeout(500);
    await expect(page.locator('text=/technology selections/').first()).toBeVisible({ timeout: 5000 });

    // Switch back to Architecture Overview
    await goToTab(page, 'Architecture Overview');
    await page.waitForTimeout(500);
    await expect(page.locator('text=Executive Summary')).toBeVisible({ timeout: 5000 });
  });

  test('P4-03 – Phase 4 → Phase 1 → Phase 4 round-trip', async ({ page }) => {
    await goToPhase4(page);
    await expect(page.locator('text=Executive Summary')).toBeVisible({ timeout: 5000 });

    await goToPhase1(page);
    await page.waitForSelector('tbody tr', { timeout: 10000 });
    expect(await page.locator('tbody tr').count()).toBeGreaterThan(0);

    await goToPhase4(page);
    await expect(page.locator('text=Executive Summary')).toBeVisible({ timeout: 5000 });
  });
});

/* ─── ARCHITECTURE OVERVIEW TAB ─────────────────────────────────── */

test.describe('Architecture Overview', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase4Tab(page, 'Architecture Overview');
    await page.waitForSelector('text=Executive Summary', { timeout: 10000 });
  });

  test('P4-04 – Metadata bar displays cloud platform, pattern, and status badges', async ({ page }) => {
    await expect(page.locator('text=/AWS|Azure|GCP/').first()).toBeVisible();
    await expect(page.locator('text=/RAG|Agent|Fine-Tuning|Hybrid/').first()).toBeVisible();
    await expect(page.locator('text=Draft').first()).toBeVisible();
  });

  test('P4-05 – Executive Summary card renders and is collapsible', async ({ page }) => {
    const summaryHeading = page.locator('text=Executive Summary');
    await expect(summaryHeading).toBeVisible();

    // Scope to Executive Summary card — find the button trigger, then its parent card
    const trigger = page.locator('button').filter({ hasText: 'Executive Summary' });
    await expect(trigger).toBeVisible();

    // The collapsible content is a sibling of the trigger within the same Card
    // Use the card container: trigger's ancestor that is the Card element
    const summaryCardContainer = trigger.locator('xpath=ancestor::div[contains(@class,"rounded")]').first();
    const summaryParagraph = summaryCardContainer.locator('p.whitespace-pre-wrap');

    // Summary text is visible and contains engagement-specific content
    await expect(summaryParagraph).toBeVisible();
    const summaryText = await summaryParagraph.textContent() ?? '';
    expect(summaryText.toLowerCase()).toMatch(/architecture|platform|design|solution/i);

    // Collapse
    await trigger.click();
    await page.waitForTimeout(300);
    await expect(summaryParagraph).not.toBeVisible();

    // Expand
    await trigger.click();
    await page.waitForTimeout(300);
    await expect(summaryParagraph).toBeVisible();
  });

  test('P4-06 – All 6 layer cards render with correct headings', async ({ page }) => {
    for (const layer of ['Infrastructure', 'Data', 'Model', 'Orchestration', 'Application', 'Security & Governance']) {
      await expect(page.locator(`text=${layer}`).first()).toBeVisible();
    }
  });

  test('P4-07 – Layer cards display narrative text', async ({ page }) => {
    // Layer 1 (Infrastructure) narrative should contain cloud infra content
    const narrativeText = page.locator('text=/EKS|AKS|GKE|infrastructure|VPC|cluster/i');
    await expect(narrativeText.first()).toBeVisible();
  });

  test('P4-08 – Mermaid diagrams render as SVG or show fallback', async ({ page }) => {
    test.setTimeout(30000);

    // Mermaid diagrams are CDN-loaded and async. Check for either:
    // 1. Rendered SVG elements, OR
    // 2. Fallback pre blocks with raw mermaid code
    await page.waitForTimeout(5000); // Give Mermaid CDN time to load and render

    const svgCount = await page.locator('.overflow-x-auto svg').count();
    const fallbackCount = await page.locator('pre').filter({ hasText: /graph|flowchart|sequenceDiagram/ }).count();

    // We expect 3 diagrams (Layers 1, 2, 4) — at least 2 should render in some form
    expect(svgCount + fallbackCount).toBeGreaterThanOrEqual(2);
  });

  test('P4-09 – Tech selection badges display on layer cards', async ({ page }) => {
    // Layer 1 should show tech badges like "Cloud Platform" or "Container Orchestration"
    const techBadges = page.locator('text=/Cloud Platform|Container Orchestration/');
    await expect(techBadges.first()).toBeVisible();
  });

  test('P4-10 – Layer card collapse/expand works', async ({ page }) => {
    // Find Layer 2 (Data) card trigger
    const layer2Trigger = page.locator('button').filter({ hasText: 'Data' }).filter({ hasText: 'Layer 2' });
    await expect(layer2Trigger).toBeVisible();

    // Scope narrative to the Layer 2 card container
    const layer2Card = layer2Trigger.locator('xpath=ancestor::div[contains(@class,"border-l-4")]');
    const layer2Narrative = layer2Card.locator('p.whitespace-pre-wrap');

    // Layer 2 narrative should be visible initially
    await expect(layer2Narrative).toBeVisible();

    // Collapse
    await layer2Trigger.click();
    await page.waitForTimeout(300);
    await expect(layer2Narrative).not.toBeVisible();

    // Expand
    await layer2Trigger.click();
    await page.waitForTimeout(300);
    await expect(layer2Narrative).toBeVisible();
  });

  test('P4-11 – Deployment Notes section renders with subsections', async ({ page }) => {
    // Scroll down to find Deployment Notes
    const deployTrigger = page.locator('button').filter({ hasText: 'Deployment Notes' });
    await deployTrigger.scrollIntoViewIfNeeded();
    await expect(deployTrigger).toBeVisible();

    // Click to expand (starts collapsed)
    await deployTrigger.click();
    await page.waitForTimeout(300);

    // Verify subsections (use heading role to avoid matching paragraph text)
    await expect(page.getByRole('heading', { name: 'Environments' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Scaling Considerations' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Cost Optimization' })).toBeVisible();
  });

  test('P4-12 – Narrative edit: pencil → Sheet → save → toast → cleanup', async ({ page }) => {
    test.setTimeout(30000);

    // Find Layer 1 card group trigger area
    const layer1Card = page.locator('button').filter({ hasText: 'Infrastructure' }).filter({ hasText: 'Layer 1' });
    await expect(layer1Card).toBeVisible();

    // Hover to reveal pencil icon, click it
    await layer1Card.hover();
    const pencilBtn = layer1Card.locator('button');
    await pencilBtn.click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Sheet title should mention layer
    await expect(editSheet.locator('text=Edit Layer Narrative')).toBeVisible();

    // Capture original narrative
    const narrativeField = editSheet.locator('textarea');
    const originalNarrative = await narrativeField.inputValue();

    // Prepend test token
    await narrativeField.clear();
    await narrativeField.fill('EDITED-P4 ' + originalNarrative);
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();

    // Toast confirmation
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await expect(toastEl.first()).toContainText('Updated');
    await page.waitForTimeout(500);

    // Verify text appears in the card
    await expect(page.locator('text=EDITED-P4').first()).toBeVisible({ timeout: 5000 });

    // CLEANUP: Restore original
    await layer1Card.hover();
    await pencilBtn.click({ force: true });
    const restoreSheet = sheet(page);
    await expect(restoreSheet).toBeVisible({ timeout: 5000 });
    const restoreField = restoreSheet.locator('textarea');
    await restoreField.clear();
    await restoreField.fill(originalNarrative);
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });

  test('P4-13 – Edit Sheet shows layer info as read-only', async ({ page }) => {
    // Open edit for Layer 2 (Data)
    const layer2Card = page.locator('button').filter({ hasText: 'Data' }).filter({ hasText: 'Layer 2' });
    await layer2Card.hover();
    const pencilBtn = layer2Card.locator('button');
    await pencilBtn.click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Verify layer info is shown
    await expect(editSheet.locator('text=/Layer 2/').first()).toBeVisible();
    await expect(editSheet.locator('text=/Data/').first()).toBeVisible();

    // Cancel
    await editSheet.locator('button').filter({ hasText: 'Cancel' }).click();
  });
});

/* ─── TECHNOLOGY SELECTIONS TAB ─────────────────────────────────── */

test.describe('Technology Selections', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase4Tab(page, 'Technology Selections');
    await page.waitForSelector('table', { timeout: 10000 });
  });

  test('P4-14 – Table loads with technology selection entries', async ({ page }) => {
    // Count all rows across all grouped tables (20 expected)
    const allRows = page.locator('table tbody tr');
    expect(await allRows.count()).toBeGreaterThanOrEqual(18);
  });

  test('P4-15 – Selections grouped by architecture layer', async ({ page }) => {
    for (const layer of ['Infrastructure', 'Data', 'Model', 'Orchestration', 'Application', 'Security & Governance']) {
      await expect(page.locator('button').filter({ hasText: layer }).first()).toBeVisible();
    }
  });

  test('P4-16 – Search filters technology selections', async ({ page }) => {
    const initialCount = await page.locator('table tbody tr').count();

    // Search for "vector"
    const searchInput = page.locator('input[placeholder*="Search"]');
    await searchInput.fill('vector');
    await page.waitForTimeout(300);

    const filteredCount = await page.locator('table tbody tr').count();
    expect(filteredCount).toBeLessThan(initialCount);
    expect(filteredCount).toBeGreaterThan(0);

    // Filter text shown
    await expect(page.locator('text=/\\d+ of \\d+ shown/')).toBeVisible();

    // Clear search
    await searchInput.clear();
    await page.waitForTimeout(300);
    const restoredCount = await page.locator('table tbody tr').count();
    expect(restoredCount).toBe(initialCount);
  });

  test('P4-17 – Modified By column shows "Agent" for unmodified entries', async ({ page }) => {
    // All entries are agent-generated initially
    const agentLabels = page.locator('table tbody td').filter({ hasText: 'Agent' });
    expect(await agentLabels.count()).toBeGreaterThan(0);
  });

  test('P4-18 – Edit tech selection: pencil → Sheet → save → SA badge → cleanup', async ({ page }) => {
    test.setTimeout(30000);

    const table = page.locator('table').first();
    const firstRow = table.locator('tbody tr').first();

    // Capture original technology text
    const techCell = firstRow.locator('td').nth(2);
    const originalTech = (await techCell.textContent() ?? '').trim();

    // Open edit sheet
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });
    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Modify selected technology
    const techField = editSheet.locator('input').nth(3); // 4th input (after ID, Component, Layer which are disabled)
    await techField.clear();
    await techField.fill('TEST-' + originalTech);
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();

    // Toast confirmation
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await expect(toastEl.first()).toContainText('Updated');
    await page.waitForTimeout(500);

    // SA badge should appear on the edited row
    const saLabel = firstRow.locator('text=SA');
    await expect(saLabel).toBeVisible({ timeout: 3000 });

    // CLEANUP: Restore original
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });
    const restoreSheet = sheet(page);
    await expect(restoreSheet).toBeVisible({ timeout: 5000 });
    const restoreField = restoreSheet.locator('input').nth(3);
    await restoreField.clear();
    await restoreField.fill(originalTech);
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });

  test('P4-19 – Edit Sheet shows rationale and alternatives fields', async ({ page }) => {
    const table = page.locator('table').first();
    const firstRow = table.locator('tbody tr').first();

    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });
    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Read-only fields (use exact label matching)
    await expect(editSheet.locator('label').filter({ hasText: /^ID$/ })).toBeVisible();
    await expect(editSheet.locator('label').filter({ hasText: /^Component$/ })).toBeVisible();
    await expect(editSheet.locator('label').filter({ hasText: /^Layer$/ })).toBeVisible();

    // Editable fields
    await expect(editSheet.locator('text=Selected Technology')).toBeVisible();
    await expect(editSheet.locator('text=Rationale')).toBeVisible();
    await expect(editSheet.locator('text=Alternatives Considered')).toBeVisible();

    // Rationale textarea should be pre-filled
    const rationaleField = editSheet.locator('textarea').first();
    const rationaleVal = await rationaleField.inputValue();
    expect(rationaleVal.length).toBeGreaterThan(0);

    // Cancel
    await editSheet.locator('button').filter({ hasText: 'Cancel' }).click();
  });

  test('P4-20 – Layer group collapse/expand works', async ({ page }) => {
    // Find "Data" group trigger
    const dataTrigger = page.locator('button').filter({ hasText: 'Data' }).first();
    await expect(dataTrigger).toBeVisible();

    // Initially expanded — should have table rows visible
    const dataTable = dataTrigger.locator('..').locator('..').locator('table');
    await expect(dataTable).toBeVisible();

    // Collapse
    await dataTrigger.click();
    await page.waitForTimeout(300);
    await expect(dataTable).not.toBeVisible();

    // Expand
    await dataTrigger.click();
    await page.waitForTimeout(300);
    await expect(dataTable).toBeVisible();
  });
});

/* ─── CROSS-PHASE REGRESSION ────────────────────────────────────── */

test.describe('Cross-Phase & Persistence', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
  });

  test('P4-21 – Phase 1 Requirements still works after Phase 4 navigation', async ({ page }) => {
    await goToPhase4(page);
    await page.waitForTimeout(500);
    await goToPhase1(page);

    await page.waitForSelector('tbody tr', { timeout: 10000 });
    expect(await page.locator('tbody tr').count()).toBeGreaterThan(0);
  });

  test('P4-22 – Phase 3 Component Mapping still works after Phase 4 navigation', async ({ page }) => {
    await goToPhase4(page);
    await page.waitForTimeout(500);
    await goToPhase3(page);

    await page.waitForSelector('table', { timeout: 10000 });
    expect(await page.locator('table tbody tr').count()).toBeGreaterThan(0);
  });

  test('P4-23 – Round-trip persistence: tech selection edit survives page reload', async ({ page }) => {
    test.setTimeout(45000);

    await goToPhase4Tab(page, 'Technology Selections');
    await page.waitForSelector('table', { timeout: 10000 });

    const table = page.locator('table').first();
    const firstRow = table.locator('tbody tr').first();

    // Capture original technology
    const techCell = firstRow.locator('td').nth(2);
    const originalTech = (await techCell.textContent() ?? '').trim();

    // Edit: prepend token
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });
    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });
    const techField = editSheet.locator('input').nth(3);
    await techField.clear();
    await techField.fill('ROUNDTRIP-P4 ' + originalTech);
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();

    // Toast
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(500);

    // Reload and navigate back
    await page.reload();
    await loadPage(page);
    await goToPhase4Tab(page, 'Technology Selections');
    await page.waitForSelector('table', { timeout: 10000 });

    // Verify token persists
    await expect(page.locator('text=ROUNDTRIP-P4').first()).toBeVisible({ timeout: 5000 });

    // CLEANUP: Restore original
    const restoredTable = page.locator('table').first();
    const restoredRow = restoredTable.locator('tbody tr').first();
    await restoredRow.hover();
    await restoredRow.locator('button').first().click({ force: true });
    const restoreSheet = sheet(page);
    await expect(restoreSheet).toBeVisible({ timeout: 5000 });
    const restoreField = restoreSheet.locator('input').nth(3);
    await restoreField.clear();
    await restoreField.fill(originalTech);
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });

  test('P4-24 – Round-trip persistence: narrative edit survives page reload', async ({ page }) => {
    test.setTimeout(45000);

    await goToPhase4Tab(page, 'Architecture Overview');
    await page.waitForSelector('text=Executive Summary', { timeout: 10000 });

    // Open Layer 1 edit
    const layer1Card = page.locator('button').filter({ hasText: 'Infrastructure' }).filter({ hasText: 'Layer 1' });
    await layer1Card.hover();
    const pencilBtn = layer1Card.locator('button');
    await pencilBtn.click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Capture and modify
    const narrativeField = editSheet.locator('textarea');
    const originalNarrative = await narrativeField.inputValue();
    await narrativeField.clear();
    await narrativeField.fill('PERSIST-P4 ' + originalNarrative);
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();

    // Toast
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(500);

    // Reload and navigate back
    await page.reload();
    await loadPage(page);
    await goToPhase4Tab(page, 'Architecture Overview');
    await page.waitForSelector('text=Executive Summary', { timeout: 10000 });

    // Verify token persists in Layer 1 card
    await expect(page.locator('text=PERSIST-P4').first()).toBeVisible({ timeout: 5000 });

    // CLEANUP: Restore original
    const layer1CardReload = page.locator('button').filter({ hasText: 'Infrastructure' }).filter({ hasText: 'Layer 1' });
    await layer1CardReload.hover();
    const pencilBtnReload = layer1CardReload.locator('button');
    await pencilBtnReload.click({ force: true });
    const restoreSheet = sheet(page);
    await expect(restoreSheet).toBeVisible({ timeout: 5000 });
    const restoreField = restoreSheet.locator('textarea');
    await restoreField.clear();
    await restoreField.fill(originalNarrative);
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });
});
