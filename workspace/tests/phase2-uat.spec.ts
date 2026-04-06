/**
 * PSA Workspace — Phase 2 (Win Strategy) UAT
 * 30 tests across SWOT, Competitive Matrix, Deal Strategy, Challenger Narrative.
 *
 * Run: npx playwright test tests/phase2-uat.spec.ts --reporter=list
 * Prerequisite: dev server running at http://localhost:3000
 *               02b-win-strategy.md exists in the test deal folder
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

/** Dismiss Next.js dev error overlay if it appears. */
async function dismissNextjsError(page: Page) {
  await page.waitForTimeout(1500);
  const overlay = page.locator('[data-nextjs-dialog]');
  const isVisible = await overlay.first().isVisible().catch(() => false);
  if (isVisible) {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(600);
  }
}

/** Get the Sheet panel (Radix UI). */
function sheet(page: Page) {
  return page.locator('[data-slot="sheet-content"]');
}

/** Click Phase 2 in the sidebar. */
async function goToPhase2(page: Page) {
  const sidebar = page.locator('aside');
  const phase2 = sidebar.locator('li').filter({ hasText: 'Phase 2' }).first();
  await phase2.locator('div').first().click();
  await page.waitForTimeout(800);
}

/** Click Phase 1 in the sidebar. */
async function goToPhase1(page: Page) {
  const sidebar = page.locator('aside');
  const phase1 = sidebar.locator('li').filter({ hasText: 'Phase 1' }).first();
  await phase1.locator('div').first().click();
  await page.waitForTimeout(800);
}

/** Navigate to Phase 2 and click a specific tab. */
async function goToPhase2Tab(page: Page, label: string) {
  await goToPhase2(page);
  // Phase 2 defaults to SWOT Analysis tab — skip click if that's the target
  if (label !== 'SWOT Analysis') {
    await goToTab(page, label);
  }
  await page.waitForTimeout(800);
}

/* ─── PHASE 2 NAVIGATION ──────────────────────────────────────────── */

test.describe('Phase 2 Navigation', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await page.waitForSelector('aside ul li', { timeout: 10000 });
  });

  test('P2-01 – Click Phase 2 in sidebar → tabs switch to SWOT/Competitive/Deal Strategy/Challenger', async ({ page }) => {
    await goToPhase2(page);

    // Phase 2 tabs visible
    for (const label of ['SWOT Analysis', 'Competitive Matrix', 'Deal Strategy', 'Challenger Narrative']) {
      await expect(page.locator('nav button').filter({ hasText: label })).toBeVisible();
    }
    // Phase 1 tabs NOT visible
    await expect(page.locator('nav button').filter({ hasText: 'Requirements' })).not.toBeVisible();
    await expect(page.locator('nav button').filter({ hasText: 'Compliance Matrix' })).not.toBeVisible();
  });

  test('P2-02 – Click Phase 1 in sidebar → tabs switch back to Phase 1', async ({ page }) => {
    await goToPhase2(page);
    await goToPhase1(page);

    // Phase 1 tabs visible
    for (const label of ['Requirements', 'Compliance Matrix', 'Win Themes', 'Assumptions', 'Documents']) {
      await expect(page.locator('nav button').filter({ hasText: label })).toBeVisible();
    }
    // Phase 2 tabs NOT visible
    await expect(page.locator('nav button').filter({ hasText: 'SWOT Analysis' })).not.toBeVisible();
    await expect(page.locator('nav button').filter({ hasText: 'Competitive Matrix' })).not.toBeVisible();
  });

  test('P2-03 – Phase 2 sidebar dot shows status (not-started or complete)', async ({ page }) => {
    const phase2Li = page.locator('aside li').filter({ hasText: 'Phase 2' }).first();
    const dot = phase2Li.locator('span.rounded-full').first();
    await expect(dot).toBeVisible();
    const cls = await dot.getAttribute('class') ?? '';
    // Dot should have one of the status classes
    expect(
      cls.includes('bg-[#16A34A]') || cls.includes('border-[#2563EB]') || cls.includes('border-border')
    ).toBe(true);
  });
});

/* ─── SWOT ANALYSIS TAB ───────────────────────────────────────────── */

test.describe('SWOT Analysis Tab', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase2Tab(page, 'SWOT Analysis');
    await page.waitForSelector('h3:has-text("Strengths")', { timeout: 10000 });
  });

  test('P2-04 – SWOT grid renders 4 quadrants with items', async ({ page }) => {
    const grid = page.locator('.grid.grid-cols-2').first();
    await expect(grid).toBeVisible();

    for (const label of ['Strengths', 'Weaknesses', 'Opportunities', 'Threats']) {
      await expect(grid.locator('h3').filter({ hasText: label })).toBeVisible();
    }

    // At least one SWOT item total
    const items = grid.locator('div.group');
    expect(await items.count()).toBeGreaterThan(0);
  });

  test('P2-05 – SWOT items show Impact badge and Priority score', async ({ page }) => {
    const firstItem = page.locator('.grid.grid-cols-2').first().locator('div.group').first();
    await expect(firstItem).toBeVisible();

    // Priority badge: rounded-full circle with a number
    const priorityBadge = firstItem.locator('span.rounded-full').first();
    await expect(priorityBadge).toBeVisible();
    const priorityText = await priorityBadge.textContent();
    expect(Number(priorityText)).toBeGreaterThan(0);

    // Impact badge: High, Medium, or Low
    const impactBadge = firstItem.locator('text=/^(High|Medium|Low)$/').first();
    await expect(impactBadge).toBeVisible();
  });

  test('P2-06 – Strengths/Weaknesses show Architecture Layer tag', async ({ page }) => {
    const grid = page.locator('.grid.grid-cols-2').first();
    const strengthsCard = grid.locator('.border-l-4').filter({
      has: page.locator('h3', { hasText: 'Strengths' })
    });

    // Layer badges rendered as Badge elements with layer text
    const layerBadges = strengthsCard.getByText(/^(Infrastructure|Data|Model|Orchestration|Application|Security\/Governance)$/);
    expect(await layerBadges.count()).toBeGreaterThanOrEqual(1);
  });

  test('P2-07 – Opportunities/Threats show Dimension tag', async ({ page }) => {
    const grid = page.locator('.grid.grid-cols-2').first();
    const opportunitiesCard = grid.locator('.border-l-4').filter({
      has: page.locator('h3', { hasText: 'Opportunities' })
    });

    const dimBadges = opportunitiesCard.getByText(/^(Market|Technology|Client-Specific|Competitive)$/);
    expect(await dimBadges.count()).toBeGreaterThanOrEqual(1);
  });

  test('P2-08 – Edit SWOT item: pencil opens sheet with Impact/Relevance/Evidence fields', async ({ page }) => {
    // Target first item in the Strengths quadrant
    const grid = page.locator('.grid.grid-cols-2').first();
    const strengthsCard = grid.locator('.border-l-4').filter({
      has: page.locator('h3:has-text("Strengths")')
    });
    const firstItem = strengthsCard.locator('div.group').first();

    await firstItem.hover();
    // Pencil is the first button in the opacity-0 action container
    await firstItem.locator('button').first().click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });
    await expect(editSheet.locator('#swot-desc')).toBeVisible();
    await expect(editSheet.locator('#swot-impact')).toBeVisible();
    await expect(editSheet.locator('#swot-relevance')).toBeVisible();
    await expect(editSheet.locator('#swot-evidence')).toBeVisible();
    await expect(editSheet.locator('#swot-reqs')).toBeVisible();

    await editSheet.locator('button').filter({ hasText: /Cancel/ }).click();
  });

  test('P2-09 – Edit SWOT item: save persists change', async ({ page }) => {
    const grid = page.locator('.grid.grid-cols-2').first();
    const strengthsCard = grid.locator('.border-l-4').filter({
      has: page.locator('h3:has-text("Strengths")')
    });
    const firstItem = strengthsCard.locator('div.group').first();

    // Capture original description
    const originalDesc = await firstItem.locator('p.text-sm').first().textContent() ?? '';

    // Open edit sheet
    await firstItem.hover();
    await firstItem.locator('button').first().click({ force: true });
    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Modify description
    const descField = editSheet.locator('#swot-desc');
    await descField.clear();
    await descField.fill('UAT SWOT Edit Test');
    await editSheet.locator('button').filter({ hasText: 'Save Changes' }).click();

    // Toast confirmation
    const toast = page.locator('[data-sonner-toast]');
    await expect(toast.first()).toBeVisible({ timeout: 5000 });
    await expect(toast.first()).toContainText('saved');
    await page.waitForTimeout(500);

    // Verify text updated in quadrant
    await expect(strengthsCard.locator('text=UAT SWOT Edit Test')).toBeVisible({ timeout: 3000 });

    // Restore original description
    const restoredItem = strengthsCard.locator('div.group').first();
    await restoredItem.hover();
    await restoredItem.locator('button').first().click({ force: true });
    const restoreSheet = sheet(page);
    await expect(restoreSheet).toBeVisible({ timeout: 5000 });
    const restoreField = restoreSheet.locator('#swot-desc');
    await restoreField.clear();
    await restoreField.fill(originalDesc);
    await restoreSheet.locator('button').filter({ hasText: 'Save Changes' }).click();
    await page.waitForTimeout(500);
  });

  test('P2-10 – Add SWOT item: dashed button opens form, save adds item', async ({ page }) => {
    const grid = page.locator('.grid.grid-cols-2').first();
    const strengthsCard = grid.locator('.border-l-4').filter({
      has: page.locator('h3:has-text("Strengths")')
    });

    const beforeCount = await strengthsCard.locator('div.group').count();

    // Click dashed "Add Strength" button
    await strengthsCard.locator('button').filter({ hasText: 'Add Strength' }).click();

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Fill in required description
    await editSheet.locator('#swot-desc').fill('UAT New Strength');
    await editSheet.locator('button').filter({ hasText: 'Add Item' }).click();

    // Toast confirmation
    const toast = page.locator('[data-sonner-toast]');
    await expect(toast.first()).toBeVisible({ timeout: 5000 });
    await expect(toast.first()).toContainText('added');
    await page.waitForTimeout(700);

    // Count incremented
    const afterCount = await strengthsCard.locator('div.group').count();
    expect(afterCount).toBe(beforeCount + 1);

    // New item visible
    await expect(strengthsCard.locator('text=UAT New Strength')).toBeVisible();
  });

  test('P2-11 – Delete SWOT item: confirmation dialog, item removed', async ({ page }) => {
    const grid = page.locator('.grid.grid-cols-2').first();
    const strengthsCard = grid.locator('.border-l-4').filter({
      has: page.locator('h3:has-text("Strengths")')
    });

    // Find the UAT-added item (from P2-10)
    const uatItem = strengthsCard.locator('div.group').filter({ hasText: 'UAT New Strength' });
    // Fallback to last item if UAT item not found
    const targetItem = (await uatItem.count()) > 0
      ? uatItem.first()
      : strengthsCard.locator('div.group').last();

    await targetItem.hover();
    // Trash is the 2nd button in the action container
    await targetItem.locator('button').nth(1).click({ force: true });

    // AlertDialog confirmation
    const dialog = page.locator('[role="alertdialog"]');
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await dialog.locator('button').filter({ hasText: /^Delete$/ }).click();
    await page.waitForTimeout(600);

    // Toast confirmation
    const toast = page.locator('[data-sonner-toast]');
    await expect(toast.first()).toBeVisible({ timeout: 5000 });
    await expect(toast.first()).toContainText('deleted');

    // Item removed
    await expect(strengthsCard.locator('text=UAT New Strength')).not.toBeVisible({ timeout: 3000 });
  });

  test('P2-12 – SWOT Strategy Implications section visible with SO/WO/ST/WT cards', async ({ page }) => {
    const heading = page.locator('h3').filter({ hasText: 'Strategy Implications' });
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeVisible();

    for (const strategy of ['SO', 'WO', 'ST', 'WT']) {
      await expect(page.locator(`text="${strategy}"`).first()).toBeVisible();
    }
  });
});

/* ─── COMPETITIVE MATRIX TAB ────────────────────────────────────── */

test.describe('Competitive Matrix Tab', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase2Tab(page, 'Competitive Matrix');
    await page.waitForSelector('table', { timeout: 10000 });
  });

  test('P2-13 – Competitive table renders with competitors and criteria rows', async ({ page }) => {
    const table = page.locator('table').first();
    await expect(table).toBeVisible();

    // First header = "Evaluation Criteria", second = "Weight"
    const headers = table.locator('thead th');
    await expect(headers.first()).toContainText('Evaluation Criteria');
    await expect(headers.nth(1)).toContainText('Weight');

    // At least 4 columns: Criteria + Weight + 2+ competitors
    expect(await headers.count()).toBeGreaterThanOrEqual(4);

    // At least 1 criteria row
    expect(await table.locator('tbody tr').count()).toBeGreaterThan(0);
  });

  test('P2-14 – Scoring cells show score badge, status badge, and rationale', async ({ page }) => {
    const table = page.locator('table').first();
    // First data cell for a competitor (3rd column, index 2)
    const firstScoreCell = table.locator('tbody tr').first().locator('td').nth(2);
    await expect(firstScoreCell).toBeVisible();

    // Score badge: "N/5" format
    const scoreBadge = firstScoreCell.getByText(/\d\/5/);
    await expect(scoreBadge.first()).toBeVisible();

    // Status badge: Advantage, Parity, or Disadvantage
    const statusBadge = firstScoreCell.getByText(/^(Advantage|Parity|Disadvantage)$/);
    await expect(statusBadge.first()).toBeVisible();

    // Rationale text
    const rationale = firstScoreCell.locator('p');
    expect((await rationale.first().textContent())?.length).toBeGreaterThan(0);
  });

  test('P2-15 – Click scoring cell opens edit sheet with Score/Status/Rationale fields', async ({ page }) => {
    const table = page.locator('table').first();
    const firstScoreCell = table.locator('tbody tr').first().locator('td').nth(2);
    await firstScoreCell.click();

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });
    await expect(editSheet.locator('#score-val')).toBeVisible();
    await expect(editSheet.locator('#score-status')).toBeVisible();
    await expect(editSheet.locator('#score-rationale')).toBeVisible();

    await editSheet.locator('button').filter({ hasText: /Cancel/ }).click();
  });

  test('P2-16 – Summary cards show weighted scores and "Us" badge', async ({ page }) => {
    const summaryGrid = page.locator('.grid.grid-cols-3');
    await expect(summaryGrid).toBeVisible();

    // At least 2 competitor cards with h3 names
    const competitorNames = summaryGrid.locator('h3');
    expect(await competitorNames.count()).toBeGreaterThanOrEqual(2);

    // Weighted score displayed as text-2xl font-bold
    const weightedScore = summaryGrid.locator('span.text-2xl.font-bold').first();
    await expect(weightedScore).toBeVisible();
    const scoreText = await weightedScore.textContent() ?? '';
    expect(parseFloat(scoreText)).toBeGreaterThan(0);

    // "Us" badge present in the grid
    await expect(summaryGrid.getByText('Us').first()).toBeVisible();
  });

  test('P2-17 – Add Competitor and Add Criterion buttons are disabled', async ({ page }) => {
    const addCriterion = page.locator('button').filter({ hasText: 'Add Criterion' });
    await expect(addCriterion).toBeDisabled();

    const addCompetitor = page.locator('button').filter({ hasText: 'Add Competitor' });
    await expect(addCompetitor).toBeDisabled();
  });
});

/* ─── DEAL STRATEGY TAB ─────────────────────────────────────────── */

test.describe('Deal Strategy Tab', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase2Tab(page, 'Deal Strategy');
    await page.waitForSelector('.max-w-5xl', { timeout: 10000 });
    await page.waitForTimeout(500);
  });

  test('P2-18 – Deal Strategy renders >= 6 section cards with numbered circles', async ({ page }) => {
    const container = page.locator('.max-w-5xl');
    await expect(container).toBeVisible();

    // Section number circles: div.w-8.h-8.rounded-full containing digits
    const sectionCircles = container.locator('div.w-8.h-8.rounded-full');
    expect(await sectionCircles.count()).toBeGreaterThanOrEqual(6);

    // Verify numbers 1–6 are present
    for (let n = 1; n <= 6; n++) {
      await expect(sectionCircles.filter({ hasText: String(n) }).first()).toBeVisible();
    }
  });

  test('P2-19 – Risk table (Section 6) has P/I/Score/Level columns with rows', async ({ page }) => {
    // Risk table is the last table on the page (inside Section 6 card)
    const riskTable = page.locator('table').last();
    await riskTable.scrollIntoViewIfNeeded();
    await expect(riskTable).toBeVisible();

    // Verify column headers
    const headers = riskTable.locator('thead th');
    const headerTexts = await headers.allTextContents();
    for (const expected of ['Risk', 'P', 'I', 'Score', 'Level', 'Response Strategy', 'Owner']) {
      expect(headerTexts.some((h) => h.includes(expected))).toBe(true);
    }

    // At least 1 risk row
    expect(await riskTable.locator('tbody tr').count()).toBeGreaterThan(0);
  });

  test('P2-20 – Risk level badges are color-coded (Critical/High/Medium/Low)', async ({ page }) => {
    const riskTable = page.locator('table').last();
    await riskTable.scrollIntoViewIfNeeded();

    // At least 1 risk level badge in the table
    const levelBadges = riskTable.locator('tbody').getByText(/^(Critical|High|Medium|Low)$/);
    expect(await levelBadges.count()).toBeGreaterThanOrEqual(1);
  });

  test('P2-21 – Edit strategy section: pencil opens sheet, save persists', async ({ page }) => {
    const container = page.locator('.max-w-5xl');
    // First section Card (has .group class for hover effects)
    const firstCard = container.locator('.group').first();
    await expect(firstCard).toBeVisible();

    // Capture original title
    const originalTitle = await firstCard.locator('h3').first().textContent() ?? '';

    // Hover to reveal pencil, click it
    await firstCard.hover();
    await firstCard.locator('button').first().click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });
    await expect(editSheet.locator('#section-title')).toBeVisible();
    await expect(editSheet.locator('#section-content')).toBeVisible();

    // Modify title
    const titleField = editSheet.locator('#section-title');
    await titleField.clear();
    await titleField.fill('UAT-' + originalTitle);
    await editSheet.locator('button').filter({ hasText: 'Save Changes' }).click();

    // Toast confirmation
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await expect(toastEl.first()).toContainText('saved');
    await page.waitForTimeout(500);

    // Verify title updated
    await expect(container.locator('text=UAT-' + originalTitle)).toBeVisible({ timeout: 3000 });

    // Restore original title
    const restoredCard = container.locator('.group').first();
    await restoredCard.hover();
    await restoredCard.locator('button').first().click({ force: true });
    const restoreSheet = sheet(page);
    await expect(restoreSheet).toBeVisible({ timeout: 5000 });
    const restoreField = restoreSheet.locator('#section-title');
    await restoreField.clear();
    await restoreField.fill(originalTitle);
    await restoreSheet.locator('button').filter({ hasText: 'Save Changes' }).click();
    await page.waitForTimeout(500);
  });

  test('P2-22 – Win Themes section with maturity badges and R/D/S labels', async ({ page }) => {
    // Win Themes heading (exact match to avoid "Win Themes (Refined from Phase 2)")
    const heading = page.getByRole('heading', { name: 'Win Themes', exact: true });
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeVisible();

    // R/D/S badge
    await expect(page.getByText('Resonate / Differentiate / Substantiate')).toBeVisible();

    // At least 1 maturity badge (L1–L4)
    const maturityBadges = page.getByText(/^L[1-4]\s—/);
    expect(await maturityBadges.count()).toBeGreaterThanOrEqual(1);

    // R/D/S section labels in theme cards (uppercase)
    await expect(page.getByText('RESONATE').first()).toBeVisible();
    await expect(page.getByText('DIFFERENTIATE').first()).toBeVisible();
    await expect(page.getByText('SUBSTANTIATE').first()).toBeVisible();
  });
});

/* ─── CHALLENGER NARRATIVE TAB ────────────────────────────────────── */

test.describe('Challenger Narrative Tab', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToPhase2Tab(page, 'Challenger Narrative');
    await page.waitForSelector('h3:has-text("The Reframe")', { timeout: 10000 });
  });

  test('P2-23 – Challenger reframe card with Belief Shift badge and belief boxes', async ({ page }) => {
    await expect(page.locator('h3').filter({ hasText: 'The Reframe' })).toBeVisible();

    // "Belief Shift" badge
    await expect(page.getByText('Belief Shift')).toBeVisible();

    // "Client believes..." and "Should believe..." labels
    await expect(page.getByText('Client believes...')).toBeVisible();
    await expect(page.getByText('Should believe...')).toBeVisible();

    // Quoted content has meaningful text
    const reframeCard = page.locator('.border-l-purple-400');
    const quotedTexts = reframeCard.locator('p.text-sm.leading-relaxed');
    expect(await quotedTexts.count()).toBeGreaterThanOrEqual(2);
    expect((await quotedTexts.first().textContent() ?? '').length).toBeGreaterThan(5);
  });

  test('P2-24 – 5-step narrative timeline with numbered circles and step labels', async ({ page }) => {
    await expect(page.locator('h3').filter({ hasText: '5-Step Narrative' })).toBeVisible();

    // 5 numbered circles (w-8 h-8 rounded-full) with numbers 1–5
    const circles = page.locator('div.w-8.h-8.rounded-full');
    for (let n = 1; n <= 5; n++) {
      await expect(circles.filter({ hasText: String(n) }).first()).toBeVisible();
    }

    // Step labels
    for (const label of ['Warmer', 'Reframe', 'Rational Drowning', 'Emotional Impact', 'New Way']) {
      await expect(page.getByText(label, { exact: true }).first()).toBeVisible();
    }
  });

  test('P2-25 – Stakeholder Tailoring table with columns and >= 5 rows', async ({ page }) => {
    const heading = page.locator('h3').filter({ hasText: 'Stakeholder Tailoring' });
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeVisible();

    const table = page.locator('table');
    const headerTexts = await table.locator('thead th').allTextContents();
    for (const col of ['Stakeholder', 'Primary Concern', 'How to Frame', 'What to Avoid']) {
      expect(headerTexts.some((h) => h.includes(col))).toBe(true);
    }

    expect(await table.locator('tbody tr').count()).toBeGreaterThanOrEqual(5);
  });

  test('P2-26 – Objection Counters: accordion triggers, expand shows counter + evidence, Edit opens sheet', async ({ page }) => {
    const heading = page.locator('h3').filter({ hasText: 'Objection Counters' });
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeVisible();

    // At least 3 objection items — each trigger has a font-mono badge with the ID
    const objBadges = page.locator('.font-mono');
    expect(await objBadges.count()).toBeGreaterThanOrEqual(3);

    // Expand first accordion item by clicking its trigger
    await objBadges.first().click();
    await page.waitForTimeout(300);

    // "Counter-Argument" and "Supporting Evidence" labels visible
    await expect(page.getByText('Counter-Argument')).toBeVisible();
    await expect(page.getByText('Supporting Evidence')).toBeVisible();

    // Edit button inside expanded content
    const editBtn = page.locator('button').filter({ hasText: 'Edit' }).first();
    await expect(editBtn).toBeVisible();
    await editBtn.click();

    // Sheet with objection fields
    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });
    await expect(editSheet.locator('#obj-objection')).toBeVisible();
    await expect(editSheet.locator('#obj-counter')).toBeVisible();
    await expect(editSheet.locator('#obj-evidence')).toBeVisible();

    await editSheet.locator('button').filter({ hasText: /Cancel/ }).click();
  });

  test('P2-27 – Edit stakeholder: pencil opens sheet, save persists, restore', async ({ page }) => {
    const table = page.locator('table');
    await table.scrollIntoViewIfNeeded();

    const firstRow = table.locator('tbody tr').first();

    // Capture original "How to Frame" text
    const originalFrame = await firstRow.locator('td').nth(2).textContent() ?? '';

    // Hover row to reveal pencil, click it in last td
    await firstRow.hover();
    await firstRow.locator('td').last().locator('button').click({ force: true });

    // Sheet with stakeholder fields
    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });
    await expect(editSheet.locator('#sh-name')).toBeVisible();
    await expect(editSheet.locator('#sh-concern')).toBeVisible();
    await expect(editSheet.locator('#sh-frame')).toBeVisible();
    await expect(editSheet.locator('#sh-avoid')).toBeVisible();

    // Modify "How to Frame"
    const frameField = editSheet.locator('#sh-frame');
    await frameField.clear();
    await frameField.fill('UAT-' + originalFrame);
    await editSheet.locator('button').filter({ hasText: 'Save Changes' }).click();

    // Toast confirmation
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await expect(toastEl.first()).toContainText('saved');
    await page.waitForTimeout(500);

    // Verify updated in table
    await expect(firstRow.locator('td').nth(2)).toContainText('UAT-');

    // Restore original
    await firstRow.hover();
    await firstRow.locator('td').last().locator('button').click({ force: true });
    const restoreSheet = sheet(page);
    await expect(restoreSheet).toBeVisible({ timeout: 5000 });
    const restoreField = restoreSheet.locator('#sh-frame');
    await restoreField.clear();
    await restoreField.fill(originalFrame);
    await restoreSheet.locator('button').filter({ hasText: 'Save Changes' }).click();
    await page.waitForTimeout(500);
  });
});

/* ─── CROSS-PHASE REGRESSION ─────────────────────────────────────── */

test.describe('Cross-Phase Regression', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await loadPage(page);
  });

  test('P2-28 – Phase 1 Requirements still works after Phase 2 navigation', async ({ page }) => {
    await goToPhase2(page);
    await goToPhase1(page);

    // Wait for requirements table rows
    await page.waitForSelector('tbody tr', { timeout: 10000 });
    expect(await page.locator('tbody tr').count()).toBeGreaterThan(0);
  });

  test('P2-29 – Phase 1 Win Themes still works after Phase 2 navigation', async ({ page }) => {
    await goToPhase2(page);
    await goToPhase1(page);
    await goToTab(page, 'Win Themes');
    await page.waitForTimeout(1200);

    // At least 1 win theme card with a heading
    const container = page.locator('.max-w-5xl');
    await expect(container).toBeVisible({ timeout: 10000 });
    const headings = container.locator('h3');
    expect(await headings.count()).toBeGreaterThanOrEqual(1);
  });

  test('P2-30 – Round-trip persistence: SWOT edit survives page reload', async ({ page }) => {
    test.setTimeout(45000);

    await goToPhase2Tab(page, 'SWOT Analysis');
    await page.waitForSelector('h3:has-text("Strengths")', { timeout: 10000 });

    // Target first Strength item
    const grid = page.locator('.grid.grid-cols-2').first();
    const strengthsCard = grid.locator('.border-l-4').filter({
      has: page.locator('h3:has-text("Strengths")')
    });
    const firstItem = strengthsCard.locator('div.group').first();

    // Capture original description
    const originalDesc = await firstItem.locator('p.text-sm').first().textContent() ?? '';

    // Edit: prepend token
    await firstItem.hover();
    await firstItem.locator('button').first().click({ force: true });
    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });
    const descField = editSheet.locator('#swot-desc');
    await descField.clear();
    await descField.fill('ROUNDTRIP-TEST-TOKEN ' + originalDesc);
    await editSheet.locator('button').filter({ hasText: 'Save Changes' }).click();

    // Toast
    const toastEl = page.locator('[data-sonner-toast]');
    await expect(toastEl.first()).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(500);

    // Reload and navigate back
    await page.reload();
    await loadPage(page);
    await goToPhase2Tab(page, 'SWOT Analysis');
    await page.waitForSelector('h3:has-text("Strengths")', { timeout: 10000 });

    // Verify token persists after reload
    const reloadedGrid = page.locator('.grid.grid-cols-2').first();
    const reloadedStrengths = reloadedGrid.locator('.border-l-4').filter({
      has: page.locator('h3:has-text("Strengths")')
    });
    await expect(reloadedStrengths.locator('text=ROUNDTRIP-TEST-TOKEN')).toBeVisible({ timeout: 5000 });

    // Restore original description
    const restoredItem = reloadedStrengths.locator('div.group').first();
    await restoredItem.hover();
    await restoredItem.locator('button').first().click({ force: true });
    const restoreSheet = sheet(page);
    await expect(restoreSheet).toBeVisible({ timeout: 5000 });
    const restoreField = restoreSheet.locator('#swot-desc');
    await restoreField.clear();
    await restoreField.fill(originalDesc);
    await restoreSheet.locator('button').filter({ hasText: 'Save Changes' }).click();
    await page.waitForTimeout(500);
  });
});
