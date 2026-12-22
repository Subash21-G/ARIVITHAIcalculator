import { test, expect, Page } from '@playwright/test';
async function section(page: Page, name: string) {
  const select = page.getByRole('combobox', { name: 'Mobile section' });
  if (await select.isVisible()) await select.selectOption({ label: name });
  else await page.getByRole('button', { name, exact: true }).click();
}
async function panel(page: Page, name: string) {
  const button = page.locator('.mobile-panels').getByRole('button', { name, exact: true });
  if (await button.isVisible()) await button.click();
}
test('nutrition workflow and offline library', async ({ page, context, browserName }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Dashboard', exact: true })).toBeVisible({
    timeout: 20000,
  });
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await section(page, 'Food calculator');
  await panel(page, 'Quantity');
  const q = page.getByRole('spinbutton', { name: 'Quantity' });
  await expect(q).toBeVisible({ timeout: 20000 });
  await q.fill('200');
  await expect(page.locator('strong')).toHaveText('260');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBeTruthy();
  await page.screenshot({ path: info.outputPath('food.png') });
  await button('+ Add to meal').click();
  await button('Duplicate').click();
  await expect(page.locator('strong')).toHaveText('520');
  await button('Edit').first().click();
  await q.fill('100');
  await button('Update item').click();
  await expect(page.locator('strong')).toHaveText('390');
  await button('Remove').first().click();
  await expect(page.locator('strong')).toHaveText('260');
  await button('Save meal').click();
  await panel(page, 'Quantity');
  await page.getByLabel('Preparation & variety').selectOption('169756');
  await expect(page.locator('strong')).not.toHaveText('260');
  await panel(page, 'Search');
  await page.getByRole('searchbox').fill('முட்டை');
  await expect(page.locator('.hit').first()).toContainText('Egg');
  await section(page, 'Recipes');
  await panel(page, 'Meal');
  await page.getByLabel('Cooked weight').fill('400');
  await page.getByLabel('Show nutrition for').selectOption({ label: 'Per 100 g' });
  await expect(page.locator('strong')).toHaveText('65');
  await panel(page, 'Nutrition');
  const dl = page.waitForEvent('download');
  await button('CSV').click();
  expect((await dl).suggestedFilename()).toBe('nutrition.csv');
  if (browserName === 'chromium') {
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.reload();
    await section(page, 'Food calculator');
    await panel(page, 'Quantity');
    await expect(q).toBeVisible();
    await context.setOffline(true);
    await page.reload();
    await section(page, 'Food calculator');
    await button('Breakfast · Meal').click();
    await expect(page.locator('strong')).toHaveText('260');
    await context.setOffline(false);
  }
  expect(errors).toEqual([]);
});

test('API serves the same foods and validates pagination', async ({ request }) => {
  const match = await request.get('/api/foods?q=idli');
  expect((await match.json()).some((x: { id: string }) => x.id === '2708346')).toBe(true);
  const rice = await request.get('/api/foods/169757');
  expect((await rice.json()).n['1008']).toEqual(130);
  expect((await request.get('/api/foods?offset=-1')).status()).toBe(400);
  expect((await request.get('/api/foods/missing')).status()).toBe(404);
});
test('custom serving, cost and daily log', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Dashboard', exact: true })).toBeVisible({
    timeout: 20000,
  });
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await section(page, 'Food database');
  await page.getByLabel('Food name').fill('Test serving');
  await page.getByLabel('Label per').selectOption({ label: 'serving' });
  await page.getByLabel('Measured grams').fill('25');
  await page.getByLabel('Calories (kcal)').fill('75');
  await button('Save label').click();
  await expect(page.locator('strong')).toHaveText('300');
  await page
    .getByRole('combobox', { name: 'Unit', exact: true })
    .selectOption({ label: 'serving' });
  await page.getByLabel('Quantity').fill('2');
  await page.getByText('Peels, bones & purchase price').click();
  await page.getByLabel('Price (INR)').fill('50');
  await page.getByLabel('Purchased g').fill('100');
  await button('+ Add to meal').click();
  await expect(page.locator('strong')).toHaveText('150');
  await expect(page.locator('.summary')).toContainText('INR 25');
  await section(page, 'Meal tracker');
  await page.getByRole('button', { name: /Log current meal/ }).click();
  await section(page, 'Dashboard');
  await expect(page.locator('.metric.energy strong')).toHaveText('150 kcal');
  await section(page, 'Reports');
  const dl = page.waitForEvent('download');
  await button('Excel').click();
  expect((await dl).suggestedFilename()).toBe('nutrition.xml');
});
