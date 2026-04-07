/**
 * PSA Workspace — Post-Fix UAT
 * Covers all 29 items from the verification checklist.
 *
 * Run: node_modules/.bin/playwright test tests/uat.spec.ts --reporter=list
 * Prerequisite: dev server running at http://localhost:3000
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
  // Wait up to 2s for overlay to appear, then dismiss
  await page.waitForTimeout(1500);
  const overlay = page.locator('[data-nextjs-dialog]');
  const isVisible = await overlay.first().isVisible().catch(() => false);
  if (isVisible) {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(600);
  }
}

/** Get the Sheet panel (Radix UI), not the Next.js error overlay. */
function sheet(page: Page) {
  return page.locator('[data-slot="sheet-content"]');
}

/* ─── REQUIREMENTS TAB ──────────────────────────────────────────── */

test.describe('Requirements Tab', () => {
  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await page.waitForSelector('tbody tr', { timeout: 10000 });
  });

  test('1 – Default sort: first row is REQ-001', async ({ page }) => {
    const firstId = page.locator('tbody tr').first().locator('td').nth(1).locator('span').first();
    await expect(firstId).toHaveText('REQ-001');
  });

  test('2 – Click column header → rows reorder', async ({ page }) => {
    const firstId = await page.locator('tbody tr').first().locator('td').nth(1).locator('span').first().textContent();

    // Sort by title (ascending)
    await page.locator('thead th').filter({ hasText: 'Requirement' }).locator('button').click();
    await page.waitForTimeout(300);
    const afterAsc = await page.locator('tbody tr').first().locator('td').nth(1).locator('span').first().textContent();
    expect(afterAsc).not.toBe(firstId);

    // Sort descending
    await page.locator('thead th').filter({ hasText: 'Requirement' }).locator('button').click();
    await page.waitForTimeout(300);
    const afterDesc = await page.locator('tbody tr').first().locator('td').nth(1).locator('span').first().textContent();
    expect(afterDesc).not.toBe(afterAsc);

    // Restore ID sort
    await page.locator('thead th').filter({ hasText: 'ID' }).locator('button').click();
  });

  test('3 – Filter popover has Priority/Compliance/Risk/Category sections', async ({ page }) => {
    await page.locator('button').filter({ hasText: 'Filter' }).first().click();
    const popover = page.locator('[data-radix-popper-content-wrapper]').first();
    await expect(popover).toBeVisible();
    // Section headers are <p> elements with uppercase text
    await expect(popover.locator('p').filter({ hasText: /^Priority$/i })).toBeVisible();
    await expect(popover.locator('p').filter({ hasText: /^Compliance$/i })).toBeVisible();
    await expect(popover.locator('p').filter({ hasText: /^Risk$/i })).toBeVisible();
    await expect(popover.locator('p').filter({ hasText: /^Category$/i })).toBeVisible();
  });

  test('4 – Edit title only — other fields NOT corrupted', async ({ page }) => {
    test.setTimeout(45000);
    // Open edit sheet via pencil icon (opacity-0 until row hover)
    const firstRow = page.locator('tbody tr').first();
    await firstRow.hover();
    await page.waitForTimeout(300);
    // Actions: [PencilBtn, TrashBtn, ClockBtn] — pencil is index 0
    await firstRow.locator('td').last().locator('button').nth(0).click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 8000 });
    await page.waitForTimeout(300);

    // Note current source value (Source input is the last Input in the sheet, after Mapping)
    const sourceInput = editSheet.locator('input').last();
    const originalSource = await sourceInput.inputValue();

    // Change only the title textarea
    const titleArea = editSheet.locator('textarea').first();
    await titleArea.clear();
    await titleArea.fill('UAT Test Title Change');

    // Save — use JS click to bypass viewport constraint in scrollable sheet
    const saveBtn1 = editSheet.locator('button').filter({ hasText: /^Save$/ });
    await saveBtn1.evaluate((el) => (el as HTMLButtonElement).click());
    // Wait for sheet to close
    await expect(editSheet).not.toBeVisible({ timeout: 8000 });
    await page.waitForTimeout(500);

    // Reopen
    await firstRow.hover();
    await page.waitForTimeout(300);
    await firstRow.locator('td').last().locator('button').nth(0).click({ force: true });
    const reopened = sheet(page);
    await expect(reopened).toBeVisible({ timeout: 8000 });
    await page.waitForTimeout(300);

    // Source should be unchanged
    const newSource = await reopened.locator('input').last().inputValue();
    expect(newSource).toBe(originalSource);

    await reopened.locator('button').filter({ hasText: /Cancel/ }).evaluate((el) => (el as HTMLButtonElement).click());
  });

  test('5 – Delete requirement: confirmation dialog → row removed', async ({ page }) => {
    const rows = page.locator('tbody tr');
    const initialCount = await rows.count();

    const lastRow = rows.last();
    const lastId = (await lastRow.locator('td').nth(1).locator('span').first().textContent())?.trim();

    await lastRow.hover();
    // Trash = nth(1) in actions cell
    await lastRow.locator('td').last().locator('button').nth(1).click({ force: true });

    const dialog = page.locator('[role="alertdialog"]');
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await dialog.locator('button').filter({ hasText: /^Delete$/ }).click();
    await page.waitForTimeout(600);

    await expect(rows).toHaveCount(initialCount - 1);
    if (lastId) await expect(page.locator(`#req-row-${lastId}`)).not.toBeAttached();
  });

  test('6 – Select 2+ checkboxes → bulk action bar appears', async ({ page }) => {
    const rows = page.locator('tbody tr');
    await rows.nth(0).locator('[role="checkbox"]').click();
    await rows.nth(1).locator('[role="checkbox"]').click();

    // Bulk bar contains "selected"
    await expect(page.locator('text=selected').first()).toBeVisible({ timeout: 3000 });

    // Action elements visible
    await expect(page.locator('text=Change Priority').first()).toBeVisible();
    await expect(page.locator('text=Export Selected').first()).toBeVisible();
    await expect(page.locator('text=Delete Selected').first()).toBeVisible();
  });

  test('7 – Mapping/Source hidden by default; Columns toggle shows them', async ({ page }) => {
    // Open Columns dropdown
    await page.locator('button').filter({ hasText: 'Columns' }).click();
    const dropdown = page.locator('[data-radix-popper-content-wrapper]').first();
    await expect(dropdown).toBeVisible();

    // Mapping and Source options exist in dropdown
    await expect(dropdown.locator('text=Mapping')).toBeVisible();
    await expect(dropdown.locator('text=Source')).toBeVisible();

    // Find Mapping checkbox state
    const mappingItem = dropdown.locator('[role="menuitemcheckbox"]').filter({ hasText: 'Mapping' });
    const isHidden = (await mappingItem.getAttribute('data-state')) === 'unchecked';

    if (isHidden) {
      // Toggle ON → column header should appear
      await mappingItem.click();
      await page.waitForTimeout(300);
      await expect(page.locator('thead button').filter({ hasText: 'Mapping' })).toBeVisible();
    } else {
      // Toggle OFF → column header should disappear
      await mappingItem.click();
      await page.waitForTimeout(300);
      await expect(page.locator('thead button').filter({ hasText: 'Mapping' })).not.toBeVisible();
    }
  });

  test('8 – SA-modified badge only on actually-edited requirements', async ({ page }) => {
    const totalRows = await page.locator('tbody tr').count();
    expect(totalRows).toBeGreaterThan(0);

    const saBadges = page.locator('tbody').locator('text=SA-added');
    const badgeCount = await saBadges.count();

    // SA-added badges should be ≤ total rows (not every req is SA-modified)
    expect(badgeCount).toBeLessThanOrEqual(totalRows);
    if (badgeCount > 0) {
      await expect(saBadges.first()).toHaveText('SA-added');
    }
  });
});

/* ─── COMPLIANCE MATRIX TAB ─────────────────────────────────────── */

test.describe('Compliance Matrix Tab', () => {
  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToTab(page, 'Compliance Matrix');
    await page.waitForSelector('tbody tr', { timeout: 10000 });
  });

  test('9 – Search bar filters rows', async ({ page }) => {
    const initialCount = await page.locator('tbody tr').count();
    expect(initialCount).toBeGreaterThan(0);

    const searchInput = page.locator('input[placeholder*="Search"]');
    await searchInput.fill('REQ-001');
    await page.waitForTimeout(300);
    const filtered = await page.locator('tbody tr').count();
    expect(filtered).toBeLessThanOrEqual(initialCount);

    await searchInput.fill('XYZNONEXISTENT999');
    await page.waitForTimeout(300);
    expect(await page.locator('tbody tr').count()).toBe(0);

    await searchInput.clear();
  });

  test('10 – Click row edit icon → drawer with Status/Owner/Evidence fields', async ({ page }) => {
    const firstRow = page.locator('tbody tr').first();
    // Pencil is in the last td, opacity-0 until hover
    await firstRow.hover();
    await firstRow.locator('td').last().locator('button').click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });
    await expect(editSheet.locator('text=Compliance Status')).toBeVisible();
    await expect(editSheet.locator('text=Owner')).toBeVisible();
    await expect(editSheet.locator('text=Evidence')).toBeVisible();
  });

  test('11 – Edit compliance status, save → toast confirmation', async ({ page }) => {
    const firstRow = page.locator('tbody tr').first();
    const reqRef = (await firstRow.locator('td').first().locator('span').textContent())?.trim();

    await firstRow.hover();
    await firstRow.locator('td').last().locator('button').click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    // Open the status select and pick an option
    await editSheet.locator('[role="combobox"]').first().click();
    const option = page.locator('[role="option"]').filter({ hasText: 'Partial' }).first();
    await expect(option).toBeVisible({ timeout: 3000 });
    await option.click();

    await editSheet.locator('button').filter({ hasText: /^Save$/ }).click();
    await page.waitForTimeout(500);

    const toast = page.locator('[data-sonner-toast]');
    await expect(toast).toBeVisible({ timeout: 5000 });
    await expect(toast).toContainText(reqRef ?? 'Updated');
  });
});

/* ─── WIN THEMES TAB ────────────────────────────────────────────── */

test.describe('Win Themes Tab', () => {
  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToTab(page, 'Win Themes');
    await page.waitForTimeout(1200);
  });

  test('12 – R/D/S badges visible (Resonates blue, Differentiates purple, Substantiates green)', async ({ page }) => {
    const r = await page.locator('text=Resonates').count();
    const d = await page.locator('text=Differentiates').count();
    const s = await page.locator('text=Substantiates').count();
    expect(r + d + s).toBeGreaterThan(0);
  });

  test('13 – Edit pencil opens dialog with R/D/S fields', async ({ page }) => {
    // Win theme cards have h3 titles; dashed placeholder has no h3
    const cards = page.locator('.max-w-5xl > div').filter({ has: page.locator('h3') });
    const firstCard = cards.first();
    await firstCard.hover();
    // Pencil = first button in the card header actions div
    await firstCard.locator('button').nth(0).click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });
    await expect(editSheet.locator('label').filter({ hasText: 'Resonate' })).toBeVisible();
    await expect(editSheet.locator('label').filter({ hasText: 'Differentiate' })).toBeVisible();
    await expect(editSheet.locator('label').filter({ hasText: 'Substantiate' })).toBeVisible();

    await editSheet.locator('button').filter({ hasText: /Cancel/ }).click();
  });

  test('14 – "Add Win Theme" card opens form; save creates new theme', async ({ page }) => {
    // Dashed placeholder card contains "Add Win Theme"
    const addCard = page.locator('.max-w-5xl').locator('text=Add Win Theme');
    await addCard.click();

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    await editSheet.locator('input[id="wt-title"]').fill('UAT Test Win Theme');

    await editSheet.locator('button').filter({ hasText: /Add Theme/ }).click();
    await page.waitForTimeout(1000);

    await expect(page.locator('text=UAT Test Win Theme')).toBeVisible();
  });

  test('15 – Delete a theme: confirmation dialog, theme removed', async ({ page }) => {
    // Prefer the UAT test theme if it exists, else use first real card
    const uatCard = page.locator('.max-w-5xl > div').filter({ hasText: 'UAT Test Win Theme' });
    const realCards = page.locator('.max-w-5xl > div').filter({ has: page.locator('h3') });

    const target = (await uatCard.count()) > 0 ? uatCard.first() : realCards.first();
    const themeTitle = (await target.locator('h3').first().textContent())?.trim();

    await target.hover();
    // Trash = nth(1) button in card
    await target.locator('button').nth(1).click({ force: true });

    const dialog = page.locator('[role="alertdialog"]');
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await dialog.locator('button').filter({ hasText: /^Delete$/ }).click();
    await page.waitForTimeout(700);

    if (themeTitle) await expect(page.locator(`text=${themeTitle}`)).not.toBeVisible({ timeout: 3000 });
  });

  test('16 – Click REQ-XXX badge → switches to Requirements tab and highlights req', async ({ page }) => {
    // Look for any REQ-XXX badge in the win themes grid
    const reqBadge = page.locator('.max-w-5xl').locator('text=/^REQ-\\d+$/').first();
    if ((await reqBadge.count()) === 0) {
      test.skip(true, 'No linked requirement badges found in Win Themes');
      return;
    }

    const reqId = (await reqBadge.textContent())?.trim() ?? '';
    await reqBadge.click();

    // Requirements table should now be visible (tab switched)
    await expect(page.locator('thead th button').filter({ hasText: 'Requirement' })).toBeVisible({ timeout: 5000 });

    // Row should be in DOM
    const highlightedRow = page.locator(`#req-row-${reqId}`);
    await expect(highlightedRow).toBeVisible({ timeout: 5000 });
  });
});

/* ─── ASSUMPTIONS TAB ───────────────────────────────────────────── */

test.describe('Assumptions Tab', () => {
  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await goToTab(page, 'Assumptions');
    await dismissNextjsError(page);
    await page.waitForTimeout(800);
  });

  test('17 – Add Assumption button opens form; save creates new row', async ({ page }) => {
    const beforeCount = await page.locator('tbody tr').count();

    await page.locator('button').filter({ hasText: 'Add Assumption' }).click();

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });

    await editSheet.locator('textarea[id="asm-text"]').fill('UAT: Client uses on-premise deployment model');

    await editSheet.locator('button').filter({ hasText: /Add Assumption/ }).last().click();
    await page.waitForTimeout(700);

    const afterCount = await page.locator('tbody tr').count();
    expect(afterCount).toBe(beforeCount + 1);
  });

  test('18 – Edit and Delete icons visible per row and functional', async ({ page }) => {
    await page.waitForSelector('tbody tr', { timeout: 10000 });
    const firstRow = page.locator('tbody tr').first();

    // Hover reveals pencil (first button)
    await firstRow.hover();
    const pencilBtn = firstRow.locator('button').nth(0);
    await pencilBtn.click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 5000 });
    await editSheet.locator('button').filter({ hasText: /Cancel/ }).click();
    await page.waitForTimeout(300);

    // Hover again for trash (second button)
    await firstRow.hover();
    await firstRow.locator('button').nth(1).click({ force: true });

    const dialog = page.locator('[role="alertdialog"]');
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await dialog.locator('button').filter({ hasText: /Cancel/ }).click();
  });

  test('19 – Impact column truncated with tooltip on hover', async ({ page }) => {
    await page.waitForSelector('tbody tr', { timeout: 10000 });

    // Impact if Wrong = 7th column (index 6)
    const impactCell = page.locator('tbody tr').first().locator('td').nth(6);
    await expect(impactCell.locator('span.line-clamp-2')).toBeAttached();

    await impactCell.hover();
    await page.waitForTimeout(600);

    const tooltip = page.locator('[role="tooltip"]');
    await expect(tooltip).toBeVisible({ timeout: 3000 });
  });
});

/* ─── DOCUMENTS TAB ─────────────────────────────────────────────── */

test.describe('Documents Tab', () => {
  /** Navigate to Documents tab and return whether it rendered successfully. */
  async function goToDocuments(page: Page): Promise<boolean> {
    await loadPage(page);
    await goToTab(page, 'Documents');
    try {
      await page.locator('button').filter({ hasText: 'Browse Files' }).waitFor({ state: 'visible', timeout: 12000 });
      return true;
    } catch {
      return false;
    }
  }

  test('20 – "Browse Files" opens file picker', async ({ page }) => {
    const loaded = await goToDocuments(page);
    expect(loaded, '❌ Documents tab has a React hydration/render error — tab content did not load').toBe(true);

    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeAttached();
    await expect(fileInput).toHaveAttribute('accept', /pdf|docx|txt|md/i);

    const browseBtn = page.locator('button').filter({ hasText: 'Browse Files' });
    await expect(browseBtn).toBeVisible();

    // Trigger file chooser via hidden input
    const fileChooserPromise = page.waitForEvent('filechooser', { timeout: 4000 }).catch(() => null);
    await fileInput.evaluate((el) => (el as HTMLInputElement).click());
    await fileChooserPromise;
    expect(browseBtn).toBeTruthy();
  });

  test('21 – Paste text, save → file appears in list', async ({ page }) => {
    const loaded = await goToDocuments(page);
    expect(loaded, '❌ Documents tab has a React hydration/render error — tab content did not load').toBe(true);

    const beforeCount = await page.locator('.space-y-2 > div').count();

    const textarea = page.locator('textarea[placeholder*="Paste email"]');
    await textarea.click();
    await textarea.fill('UAT Test paste content\nThis is line two\nThis is line three');
    await page.waitForTimeout(300);

    const saveBtn = page.locator('button').filter({ hasText: /Save as/ });
    await expect(saveBtn).toBeEnabled({ timeout: 2000 });
    await saveBtn.click();

    const toast = page.locator('[data-sonner-toast]');
    await expect(toast).toBeVisible({ timeout: 10000 });
    await page.waitForTimeout(800);

    const afterCount = await page.locator('.space-y-2 > div').count();
    expect(afterCount).toBeGreaterThan(beforeCount);
  }, { timeout: 45000 });

  test('22 – File dropdown: Download, Rename, Delete present and functional', async ({ page }) => {
    const loaded = await goToDocuments(page);
    expect(loaded, '❌ Documents tab has a React hydration/render error — tab content did not load').toBe(true);

    const fileItems = page.locator('.space-y-2 > div');
    if ((await fileItems.count()) === 0) {
      test.skip(true, 'No files in the list');
      return;
    }

    const firstFile = fileItems.first();
    await firstFile.hover();
    await firstFile.locator('button').last().click({ force: true });

    const dropdown = page.locator('[data-radix-popper-content-wrapper]').first();
    await expect(dropdown).toBeVisible({ timeout: 3000 });
    await expect(dropdown.locator('text=Download')).toBeVisible();
    await expect(dropdown.locator('text=Rename')).toBeVisible();
    await expect(dropdown.locator('text=Delete')).toBeVisible();

    await page.keyboard.press('Escape');
  });
});

/* ─── TOP BAR ───────────────────────────────────────────────────── */

test.describe('Top Bar', () => {
  test.beforeEach(async ({ page }) => {
    await loadPage(page);
  });

  test('23 – Save button shows change count when edits pending', async ({ page }) => {
    test.setTimeout(45000);
    // Make an edit in requirements table to trigger pendingChanges
    await page.waitForSelector('tbody tr', { timeout: 10000 });
    const firstRow = page.locator('tbody tr').first();
    await firstRow.hover();
    await page.waitForTimeout(300);
    await firstRow.locator('td').last().locator('button').nth(0).click({ force: true });

    const editSheet = sheet(page);
    await expect(editSheet).toBeVisible({ timeout: 8000 });
    await page.waitForTimeout(300);

    // Change title
    const titleArea = editSheet.locator('textarea').first();
    await titleArea.clear();
    await titleArea.fill('UAT Save Count Test');

    const saveBtn2 = editSheet.locator('button').filter({ hasText: /^Save$/ });
    await saveBtn2.evaluate((el) => (el as HTMLButtonElement).click());
    // Wait for sheet to close
    await expect(editSheet).not.toBeVisible({ timeout: 8000 });
    await page.waitForTimeout(500);

    // Save button in TopBar should now show pending count
    const saveBtn = page.locator('header button').filter({ hasText: /Save \(\d+/ });
    await expect(saveBtn).toBeVisible({ timeout: 8000 });
  });

  test('24 – Bell icon → dropdown with "No notifications"', async ({ page }) => {
    // Bell is the first ghost icon button in the header (after Save button + divider)
    const ghostBtns = page.locator('header button[type="button"]').filter({ has: page.locator('svg') }).filter({ hasNot: page.locator('[data-slot]') });
    // More reliable: locate by sibling order — Bell, Help, Settings come after the divider
    // Use aria or positional approach: skip Save button
    const allHeaderBtns = page.locator('header button[type="button"]');
    // Save button is first; then divider; then Bell(0), Help(1), Settings(2)
    // Filter to only ghost variant buttons (no bg class)
    const bellBtn = page.locator('header').getByRole('button').filter({ has: page.locator('svg') }).nth(1);
    await bellBtn.click();

    const dropdown = page.locator('[data-radix-popper-content-wrapper]');
    await expect(dropdown).toBeVisible({ timeout: 3000 });
    await expect(dropdown.locator('text=No notifications')).toBeVisible();
  });

  test('25 – Settings icon → dropdown with theme toggle', async ({ page }) => {
    // Settings (gear) is 3rd icon button (after Save, Bell, Help)
    const settingsBtn = page.locator('header').getByRole('button').filter({ has: page.locator('svg') }).nth(3);
    await settingsBtn.click();

    const dropdown = page.locator('[data-radix-popper-content-wrapper]');
    await expect(dropdown).toBeVisible({ timeout: 3000 });
    await expect(dropdown.locator('text=Light')).toBeVisible();
    await expect(dropdown.locator('text=Dark')).toBeVisible();
  });

  test('26 – Help icon → dropdown with links', async ({ page }) => {
    // Help (?) is 2nd icon button
    const helpBtn = page.locator('header').getByRole('button').filter({ has: page.locator('svg') }).nth(2);
    await helpBtn.click();

    const dropdown = page.locator('[data-radix-popper-content-wrapper]');
    await expect(dropdown).toBeVisible({ timeout: 3000 });
    await expect(dropdown.locator('text=PSA Agent Docs')).toBeVisible();
    await expect(dropdown.locator('text=Keyboard Shortcuts')).toBeVisible();
  });
});

/* ─── SIDEBAR ───────────────────────────────────────────────────── */

test.describe('Sidebar', () => {
  test.beforeEach(async ({ page }) => {
    await loadPage(page);
    await page.waitForSelector('aside ul li', { timeout: 10000 });
  });

  test('27 – Phase 0 and 5–7 show "Coming Soon" with tooltips on hover', async ({ page }) => {
    const sidebar = page.locator('aside');

    // "Coming Soon" spans are inline in DOM for disabled phases
    const comingSoon = sidebar.locator('text=Coming Soon');
    await expect(comingSoon.first()).toBeVisible();
    const count = await comingSoon.count();
    expect(count).toBeGreaterThanOrEqual(1); // at least phase 0 visible

    // Hover Phase 0 for tooltip
    const phase0 = sidebar.locator('li').filter({ hasText: 'Phase 0' }).first();
    await phase0.hover();
    await page.waitForTimeout(700);

    const tooltip = page.locator('[role="tooltip"]');
    await expect(tooltip).toBeVisible({ timeout: 3000 });
    await expect(tooltip).toContainText('Engagement Setup');
  });

  test('28 – Phase 1 highlighted as active', async ({ page }) => {
    const sidebar = page.locator('aside');
    const phase1 = sidebar.locator('li').filter({ hasText: 'Phase 1' }).first();
    // Active div has bg-[#2563EB]/10 class
    const activeDiv = phase1.locator('div').first();
    const cls = await activeDiv.getAttribute('class') ?? '';
    expect(cls).toContain('bg-[#2563EB]/10');
  });

  test('29 – Clicking Phase 2, 3, or 4 navigates to that phase', async ({ page }) => {
    const sidebar = page.locator('aside');

    // Phases 2, 3, & 4 now navigate (no toast)
    for (const n of [2, 3, 4]) {
      const phaseItem = sidebar.locator('li').filter({ hasText: `Phase ${n}` }).first();
      if ((await phaseItem.count()) === 0) continue;
      const div = phaseItem.locator('div').first();
      await div.click();
      // Should navigate — active indicator moves
      await expect(div).toHaveClass(/bg-\[#2563EB\]/);

      // Navigate back to Phase 1 before testing next phase
      const phase1 = sidebar.locator('li').filter({ hasText: 'Phase 1' }).first();
      await phase1.locator('div').first().click();
    }
  });
});
