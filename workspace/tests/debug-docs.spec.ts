import { test } from '@playwright/test';

test('debug documents tab error', async ({ page }) => {
  const errors: string[] = [];
  const consoleLogs: string[] = [];
  
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleLogs.push(msg.text());
  });
  
  await page.goto('/');
  await page.waitForSelector('header', { timeout: 10000 });
  await page.waitForTimeout(1000);
  
  await page.locator('nav button').filter({ hasText: 'Documents' }).click();
  await page.waitForTimeout(4000);
  
  console.log('Page errors:', JSON.stringify(errors, null, 2));
  console.log('Console errors:', JSON.stringify(consoleLogs, null, 2));
  
  const content = await page.content();
  const hasError = content.includes("This page couldn't load");
  console.log('Has error page:', hasError);
  console.log('Has Browse Files:', content.includes('Browse Files'));
});
