import { expect, test } from '@playwright/test';

test('keyboard arithmetic and local history survive reload', async ({ page }) => {
  await page.goto('/basic');
  await page.keyboard.type('0.1+0.2');
  await page.keyboard.press('Enter');
  await expect(page.locator('.result')).toHaveText('0.3');
  await page.getByRole('link', { name: 'History' }).click();
  await expect(page.locator('.history-list li')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('.history-list li')).toHaveCount(1);
  await expect(page.locator('.history-list li')).toContainText(['0.1+0.2 = 0.3']);
  await expect(page.locator('.history-words')).toHaveText('zero point three');
  const entry = await page.locator('.history-list strong').first().boundingBox();
  const timestamp = await page.locator('.history-list small').first().boundingBox();
  expect(entry && timestamp && timestamp.y).toBeGreaterThanOrEqual((entry?.y ?? 0) + (entry?.height ?? 0));
});

test('keypad arithmetic and controlled errors', async ({ page }) => {
  await page.goto('/basic');
  for (const key of ['2', '+', '3', '×', '4', 'Equals']) await page.getByRole('button', { name: key, exact: true }).click();
  await expect(page.locator('.result')).toHaveText('14');
  await page.getByRole('button', { name: 'Clear all' }).click();
  for (const key of ['1', '0', '÷', '0', 'Equals']) await page.getByRole('button', { name: key, exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Cannot divide by zero');
});

test('GST and discount validate and calculate', async ({ page }) => {
  await page.goto('/basic');
  await page.getByRole('link', { name: 'GST' }).click();
  await page.getByRole('button', { name: 'Calculate GST' }).click();
  await expect(page.locator('.breakdown .total dd')).toHaveText('₹1180.00');
  await page.getByLabel('Calculation').selectOption('inclusive');
  await page.getByLabel('Amount', { exact: true }).fill('1180');
  await page.getByRole('button', { name: 'Calculate GST' }).click();
  await expect(page.locator('.breakdown dd').first()).toHaveText('₹1000.00');
  await page.getByRole('link', { name: 'Discount' }).click();
  await page.getByRole('button', { name: 'Calculate discount' }).click();
  await expect(page.locator('.breakdown .total dd')).toHaveText('₹1600.00');
  await page.getByLabel('Discount percentage').fill('101');
  await page.getByRole('button', { name: 'Calculate discount' }).click();
  await expect(page.getByRole('alert')).toContainText('100% or less');
});

test('Tamil, dark theme, and decimal display persist', async ({ page }) => {
  await page.goto('/basic');
  await page.getByRole('link', { name: 'Settings' }).click();
  await page.getByLabel('Language').selectOption('ta');
  await page.getByLabel('தோற்றம்').selectOption('dark');
  await page.getByLabel('தசமக் காட்சி').selectOption('2');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ta');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('heading', { name: 'அமைப்புகள்' })).toBeVisible();
  await page.getByRole('link', { name: 'அடிப்படை' }).click();
  await page.keyboard.type('1/8');
  await page.keyboard.press('Enter');
  await expect(page.locator('.result')).toHaveText('0.13');
});

test('language change keeps the current calculation', async ({ page }) => {
  await page.goto('/basic');
  await page.keyboard.type('7854255-5221');
  await page.keyboard.press('Enter');
  await expect(page.locator('.result')).toHaveText('7849034');
  await page.getByRole('link', { name: 'Settings' }).click();
  await page.getByLabel('Language').selectOption('ta');
  await page.getByRole('link', { name: 'அடிப்படை' }).click();
  await expect(page.locator('.expression')).toHaveText('7854255−5221');
  await expect(page.locator('.result')).toHaveText('7849034');
  await expect(page.locator('.result-words')).toHaveText('எழுபத்து எட்டு லட்சத்து நாற்பத்து ஒன்பது ஆயிரத்து முப்பத்து நான்கு');
  await page.getByRole('link', { name: 'வரலாறு' }).click();
  await expect(page.locator('.history-words').first()).toHaveText('எழுபத்து எட்டு லட்சத்து நாற்பத்து ஒன்பது ஆயிரத்து முப்பத்து நான்கு');
});

test('language change keeps an unfinished expression', async ({ page }) => {
  await page.goto('/basic');
  await page.keyboard.type('1250+');
  await page.getByRole('link', { name: 'Settings' }).click();
  await page.getByLabel('Language').selectOption('ta');
  await page.getByRole('link', { name: 'அடிப்படை' }).click();
  await expect(page.locator('.expression')).toHaveText('1250+');
  await page.keyboard.type('750');
  await page.keyboard.press('Enter');
  await expect(page.locator('.result')).toHaveText('2000');
});

test('GST and discount work survives language changes', async ({ page }) => {
  await page.goto('/basic');
  await page.getByRole('link', { name: 'GST' }).click();
  await page.getByLabel('Amount', { exact: true }).fill('1180');
  await page.getByLabel('Calculation').selectOption('inclusive');
  await page.getByRole('button', { name: 'Calculate GST' }).click();
  await expect(page.locator('.breakdown dd').first()).toHaveText('₹1000.00');
  await page.getByRole('link', { name: 'Settings' }).click();
  await page.getByLabel('Language').selectOption('ta');
  await page.getByRole('link', { name: 'ஜிஎஸ்டி' }).click();
  await expect(page.getByLabel('தொகை', { exact: true })).toHaveValue('1180');
  await expect(page.locator('.breakdown dd').first()).toHaveText('₹1000.00');
  await page.getByRole('link', { name: 'தள்ளுபடி' }).click();
  await page.getByLabel('தள்ளுபடி சதவீதம்').fill('25');
  await page.getByRole('button', { name: 'தள்ளுபடி கணக்கிடு' }).click();
  await expect(page.locator('.breakdown .total dd')).toHaveText('₹1500.00');
  await page.getByRole('link', { name: 'அமைப்புகள்' }).click();
  await page.getByLabel('மொழி').selectOption('en');
  await page.getByRole('link', { name: 'Discount' }).click();
  await expect(page.getByLabel('Discount percentage')).toHaveValue('25');
  await expect(page.locator('.breakdown .total dd')).toHaveText('₹1500.00');
});

test('an existing error changes language with the interface', async ({ page }) => {
  await page.goto('/basic');
  await page.keyboard.type('10/0');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alert')).toHaveText('Cannot divide by zero');
  await page.getByRole('link', { name: 'Settings' }).click();
  await page.getByLabel('Language').selectOption('ta');
  await page.getByRole('link', { name: 'அடிப்படை' }).click();
  await expect(page.getByRole('alert')).toHaveText('பூஜ்ஜியத்தால் வகுக்க முடியாது');
});

test('small screen has no horizontal overflow and usable controls', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/basic');
  const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, viewport: innerWidth }));
  expect(widths.scroll).toBeLessThanOrEqual(widths.viewport);
  const box = await page.getByRole('button', { name: '7', exact: true }).boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(44);
  await page.getByRole('link', { name: 'GST' }).click();
  await expect(page.getByRole('heading', { name: 'GST calculator' })).toBeVisible();
});

test('production service worker supports offline routes', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Offline PWA smoke test runs in Chromium');
  await page.goto('/basic');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  try {
    await page.reload();
    await page.keyboard.type('0.1+0.2');
    await page.keyboard.press('Enter');
    await expect(page.locator('.result')).toHaveText('0.3');
    await page.goto('/gst');
    await page.getByRole('button', { name: 'Calculate GST' }).click();
    await expect(page.locator('.breakdown .total dd')).toHaveText('₹1180.00');
  } finally { await context.setOffline(false); }
});
