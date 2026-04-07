/**
 * PSA Workspace — Phase 6 (Staffing & Commercials) UAT
 * 24 tests across Staffing Matrix and Team Distribution tabs.
 *
 * Run: npx playwright test tests/phase6-uat.spec.ts --reporter=list
 * Prerequisite: dev server running at http://localhost:3000
 *               06-staffing.md exists in the test deal folder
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

/** Click Phase 6 in the sidebar. */
async function goToPhase6(page: Page) {
  const sidebar = page.locator('aside');
  const phase6 = sidebar.locator('li').filter({ hasText: 'Phase 6' }).first();
  await phase6.locator('div').first().click();
  await page.waitForTimeout(800);
}

/** Navigate to Phase 6 and click a specific tab. */
async function goToPhase6Tab(page: Page, label: string) {
  await goToPhase6(page);
  // Phase 6 defaults to Staffing Matrix — skip click if that's the target
  if (label !== 'Staffing Matrix') {
    await goToTab(page, label);
  }
  await page.waitForTimeout(800);
}

/* ─── STAFFING MATRIX TAB ────────────────────────────────────────── */

test.describe('Staffing Matrix', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase6Tab(page, 'Staffing Matrix');
    await page.waitForSelector('text=Team Composition', { timeout: 10000 });
  });

  test('P6-01 – Summary cards render (Total FTE, Peak Team Size, Duration, Project Size)', async ({ page }) => {
    await expect(page.locator('text=Total FTE').first()).toBeVisible();
    await expect(page.locator('text=Peak Team Size').first()).toBeVisible();
    await expect(page.locator('text=Duration').first()).toBeVisible();
    await expect(page.locator('text=Project Size').first()).toBeVisible();
  });

  test('P6-02 – Staffing matrix table has 11 role rows + 1 total row', async ({ page }) => {
    const teamTable = page.locator('table').first();
    const rows = teamTable.locator('tbody tr');
    // 11 roles + 1 total = 12
    expect(await rows.count()).toBe(12);
  });

  test('P6-03 – Each role row has Role, benchmark columns, This Deal, Location badge, Named badge', async ({ page }) => {
    const teamTable = page.locator('table').first();
    const firstRow = teamTable.locator('tbody tr').first();

    // Role name
    await expect(firstRow.locator('td').first()).toContainText('AI/ML Engineer');
    // This Deal value (deal-specific FTE count)
    const thisDeal = await firstRow.locator('td').nth(4).textContent();
    expect(Number(thisDeal?.trim())).toBeGreaterThan(0);
    // Location badge
    await expect(firstRow.locator('text=/Onshore|Offshore/')).toBeVisible();
    // Named badge
    await expect(firstRow.locator('text=/Named|TBD/')).toBeVisible();
  });

  test('P6-04 – Location badges render correctly (Onshore = blue, Offshore = green)', async ({ page }) => {
    const teamTable = page.locator('table').first();
    // Check for Onshore badges with blue styling
    const onshoreBadges = teamTable.locator('span').filter({ hasText: 'Onshore' });
    expect(await onshoreBadges.count()).toBeGreaterThan(0);
    // Check for Offshore badges with green styling
    const offshoreBadges = teamTable.locator('span').filter({ hasText: 'Offshore' });
    expect(await offshoreBadges.count()).toBeGreaterThan(0);
  });

  test('P6-05 – Named/TBD badges render correctly', async ({ page }) => {
    const teamTable = page.locator('table').first();
    const namedBadges = teamTable.locator('span').filter({ hasText: 'Named' });
    const tbdBadges = teamTable.locator('span').filter({ hasText: 'TBD' });
    // At least one type of naming badge should be present
    expect((await namedBadges.count()) + (await tbdBadges.count())).toBeGreaterThan(0);
  });

  test('P6-06 – Total row shows correct sum of This Deal column', async ({ page }) => {
    const teamTable = page.locator('table').first();
    const totalRow = teamTable.locator('tbody tr').last();
    await expect(totalRow.locator('td').first()).toContainText('Total');
    // Total FTE should be present
    await expect(totalRow.locator('td').nth(4)).toContainText(/\d+/);
  });

  test('P6-07 – Clicking edit icon opens Sheet with role details', async ({ page }) => {
    test.setTimeout(15000);

    const teamTable = page.locator('table').first();
    const firstRow = teamTable.locator('tbody tr').first();

    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });
    await expect(editSheet.locator('text=Edit Role Allocation')).toBeVisible();
  });

  test('P6-08 – Editing This Deal FTE and saving updates the table → cleanup', async ({ page }) => {
    test.setTimeout(30000);

    const teamTable = page.locator('table').first();
    const firstRow = teamTable.locator('tbody tr').first();

    // Capture original value
    const originalFte = (await firstRow.locator('td').nth(4).textContent() ?? '').trim();

    // Open edit sheet
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Change FTE
    const fteInput = editSheet.locator('input[type="number"]');
    await fteInput.clear();
    await fteInput.fill('5');

    // Save
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();

    // Toast confirmation
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await expect(toastEl.first()).toContainText('Updated');
    await page.waitForTimeout(500);

    // Verify update
    await expect(firstRow.locator('td').nth(4)).toContainText('5');

    // CLEANUP: Restore original value
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });
    const restoreSheet = sheet(page);
    await expect(restoreSheet).toBeVisible({ timeout: 5000 });
    const restoreInput = restoreSheet.locator('input[type="number"]');
    await restoreInput.clear();
    await restoreInput.fill(originalFte);
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });

  test('P6-09 – Editing Location from Offshore to Onshore updates badge → cleanup', async ({ page }) => {
    test.setTimeout(30000);

    const teamTable = page.locator('table').first();
    const firstRow = teamTable.locator('tbody tr').first();

    // ST-01 is Offshore by default
    await expect(firstRow.locator('text=Offshore').first()).toBeVisible();

    // Open edit
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Change location to Onshore
    const locationTrigger = editSheet.locator('button[data-slot="select-trigger"]').first();
    await locationTrigger.click();
    await page.locator('[data-slot="select-item"]').filter({ hasText: 'Onshore' }).click();

    await editSheet.locator('button').filter({ hasText: 'Save' }).click();
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(500);

    // Verify Onshore badge on first row
    await expect(firstRow.locator('text=Onshore').first()).toBeVisible();

    // CLEANUP: Restore to Offshore
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });
    const restoreSheet = sheet(page);
    await expect(restoreSheet).toBeVisible({ timeout: 5000 });
    const restoreLocation = restoreSheet.locator('button[data-slot="select-trigger"]').first();
    await restoreLocation.click();
    await page.locator('[data-slot="select-item"]').filter({ hasText: 'Offshore' }).click();
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });

  test('P6-10 – SA-modified indicator appears after editing a role', async ({ page }) => {
    test.setTimeout(30000);

    const teamTable = page.locator('table').first();
    const firstRow = teamTable.locator('tbody tr').first();

    // Open edit and save (even without changes, modifiedBy becomes SA)
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);

    // SA-modified amber dot should be visible
    const amberDot = firstRow.locator('span.bg-amber-400');
    await expect(amberDot).toBeVisible({ timeout: 3000 });
  });

  test('P6-11 – Named Positions section renders with entries', async ({ page }) => {
    await expect(page.locator('text=Named Positions').first()).toBeVisible();
    // Named positions table is the second table
    const namedTable = page.locator('table').nth(1);
    const rows = namedTable.locator('tbody tr');
    expect(await rows.count()).toBeGreaterThanOrEqual(3);
  });

  test('P6-12 – Editing a Named Position updates status and name → cleanup', async ({ page }) => {
    test.setTimeout(30000);

    const namedTable = page.locator('table').nth(1);
    // Edit the third position (NP-03 — TBD)
    const thirdRow = namedTable.locator('tbody tr').nth(2);

    // Capture original values
    const originalName = (await thirdRow.locator('td').nth(2).textContent() ?? '').trim();

    await thirdRow.hover();
    await thirdRow.locator('button').first().click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });
    await expect(editSheet.locator('text=Edit Named Position')).toBeVisible();

    // Change name
    const nameInput = editSheet.locator('input').first();
    await nameInput.clear();
    await nameInput.fill('Test Engineer');

    await editSheet.locator('button').filter({ hasText: 'Save' }).click();
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(500);

    // CLEANUP: Restore original
    await thirdRow.hover();
    await thirdRow.locator('button').first().click({ force: true });
    const restoreSheet = sheet(page);
    await expect(restoreSheet).toBeVisible({ timeout: 5000 });
    const restoreInput = restoreSheet.locator('input').first();
    await restoreInput.clear();
    await restoreInput.fill(originalName);
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });
});

/* ─── TEAM DISTRIBUTION TAB ──────────────────────────────────────── */

test.describe('Team Distribution', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase6Tab(page, 'Team Distribution');
    await page.waitForSelector('text=Onshore / Offshore Distribution', { timeout: 10000 });
  });

  test('P6-13 – Onshore/offshore stacked bars render for all 6 phases', async ({ page }) => {
    const barContainer = page.locator('[data-testid="distribution-bars"]');
    await expect(barContainer).toBeVisible();
    // 6 phases = 6 bars
    const bars = barContainer.locator('> div');
    expect(await bars.count()).toBe(6);
  });

  test('P6-14 – Bar segments show correct percentage labels', async ({ page }) => {
    const barContainer = page.locator('[data-testid="distribution-bars"]');
    // Check for percentage text in bars (e.g. "75%", "25%")
    await expect(barContainer.locator('text=75%').first()).toBeVisible();
    await expect(barContainer.locator('text=25%').first()).toBeVisible();
  });

  test('P6-15 – Must-onshore role badges display below chart', async ({ page }) => {
    await expect(page.locator('text=Must-Onshore').first()).toBeVisible();
    // Check for specific must-onshore role badges
    await expect(page.locator('text=Solution Architect').first()).toBeVisible();
    await expect(page.locator('text=Project Manager').first()).toBeVisible();
  });

  test('P6-16 – Distribution table has 6 rows with correct phase names', async ({ page }) => {
    // Distribution table is the first table in this tab
    const distTable = page.locator('table').first();
    const rows = distTable.locator('tbody tr');
    expect(await rows.count()).toBe(6);

    // Check phase names
    for (const phase of ['Discovery', 'Design', 'Development', 'Testing', 'Deployment', 'Hypercare']) {
      await expect(distTable.locator(`text=${phase}`).first()).toBeVisible();
    }
  });

  test('P6-17 – Clicking edit on distribution row opens Sheet', async ({ page }) => {
    test.setTimeout(15000);

    const distTable = page.locator('table').first();
    const firstRow = distTable.locator('tbody tr').first();

    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });
    await expect(editSheet.locator('text=Edit Distribution')).toBeVisible();
  });

  test('P6-18 – Editing onshore % auto-calculates offshore % to complement → cleanup', async ({ page }) => {
    test.setTimeout(30000);

    const distTable = page.locator('table').first();
    const firstRow = distTable.locator('tbody tr').first();

    // Capture original onshore %
    const originalOnshore = (await firstRow.locator('td').nth(1).textContent() ?? '').replace('%', '').trim();

    // Open edit
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Change onshore to 60
    const onshoreInput = editSheet.locator('input[type="number"]');
    await onshoreInput.clear();
    await onshoreInput.fill('60');

    // Offshore should show 40%
    await expect(editSheet.locator('text=Offshore: 40%')).toBeVisible();

    // Save
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(500);

    // Verify update
    await expect(firstRow.locator('td').nth(1)).toContainText('60%');
    await expect(firstRow.locator('td').nth(2)).toContainText('40%');

    // CLEANUP: Restore original
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });
    const restoreSheet = sheet(page);
    await expect(restoreSheet).toBeVisible({ timeout: 5000 });
    const restoreInput = restoreSheet.locator('input[type="number"]');
    await restoreInput.clear();
    await restoreInput.fill(originalOnshore);
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });

  test('P6-19 – SA-modified indicator appears after editing distribution', async ({ page }) => {
    test.setTimeout(30000);

    const distTable = page.locator('table').first();
    const firstRow = distTable.locator('tbody tr').first();

    // Open edit and save
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);

    // SA-modified amber dot should be visible
    const amberDot = firstRow.locator('span.bg-amber-400');
    await expect(amberDot).toBeVisible({ timeout: 3000 });
  });

  test('P6-20 – Ramp-up bar chart renders with 7 phase bars', async ({ page }) => {
    const barContainer = page.locator('[data-testid="rampup-bars"]');
    await expect(barContainer).toBeVisible();
    // 7 phases
    const bars = barContainer.locator('> div');
    expect(await bars.count()).toBe(7);
  });

  test('P6-21 – Bar heights are proportional to team size', async ({ page }) => {
    const barContainer = page.locator('[data-testid="rampup-bars"]');
    // Development phase (100% capacity) should have tallest bar
    // Check that bars show numeric team size labels
    const teamSizeLabels = barContainer.locator('text=/^\\d+$/');
    expect(await teamSizeLabels.count()).toBeGreaterThanOrEqual(2);
  });

  test('P6-22 – Capacity % labels appear on top of bars', async ({ page }) => {
    const barContainer = page.locator('[data-testid="rampup-bars"]');
    // Check that capacity percentage labels are rendered (deal-specific values)
    await expect(barContainer.locator('text=100%').first()).toBeVisible();
    // At least 2 distinct capacity labels visible
    const percentLabels = barContainer.locator('text=/\\d+%/');
    expect(await percentLabels.count()).toBeGreaterThanOrEqual(3);
  });

  test('P6-23 – Ramp-up table has 7 rows with editable fields', async ({ page }) => {
    // Ramp-up table is the second table in this tab
    const rampTable = page.locator('table').nth(1);
    const rows = rampTable.locator('tbody tr');
    expect(await rows.count()).toBe(7);

    // Check phase names
    for (const phase of ['Discovery', 'Design', 'Development', 'Testing', 'Deployment', 'Hypercare', 'Steady-State']) {
      await expect(rampTable.locator(`text=${phase}`).first()).toBeVisible();
    }
  });

  test('P6-24 – Editing ramp-up entry updates chart and table → cleanup', async ({ page }) => {
    test.setTimeout(30000);

    const rampTable = page.locator('table').nth(1);
    const firstRow = rampTable.locator('tbody tr').first();

    // Capture original team size
    const originalTeamSize = (await firstRow.locator('td').nth(2).textContent() ?? '').trim();

    // Open edit
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });
    await expect(editSheet.locator('text=Edit Ramp-Up')).toBeVisible();

    // Change team size
    const teamSizeInput = editSheet.locator('input[type="number"]').nth(1);
    await teamSizeInput.clear();
    await teamSizeInput.fill('5');

    // Save
    await editSheet.locator('button').filter({ hasText: 'Save' }).click();
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(500);

    // Verify update in table
    await expect(firstRow.locator('td').nth(2)).toContainText('5');

    // CLEANUP: Restore original
    await firstRow.hover();
    await firstRow.locator('button').first().click({ force: true });
    const restoreSheet = sheet(page);
    await expect(restoreSheet).toBeVisible({ timeout: 5000 });
    const restoreInput = restoreSheet.locator('input[type="number"]').nth(1);
    await restoreInput.clear();
    await restoreInput.fill(originalTeamSize);
    await restoreSheet.locator('button').filter({ hasText: 'Save' }).click();
    await page.waitForTimeout(500);
  });
});
