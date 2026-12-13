import { test, expect } from './fixtures';
import { freshDemo, loginDemo } from './helpers';

test.beforeEach(async ({ page }) => freshDemo(page));

test('teen PIN locks a new session, wrong PIN fails, correct PIN unlocks; help dialog and quick exit work', async ({ page }) => {
  await loginDemo(page, 'Teen');
  await page.goto('/app/me');
  await page.getByRole('button', { name: 'Set PIN' }).click();
  await page.getByLabel('New PIN').fill('1234');
  await page.getByLabel('Confirm PIN').fill('1234');
  await page.getByRole('button', { name: 'Save PIN' }).click();
  await expect(page.getByText('PIN saved')).toBeVisible();

  await page.evaluate(() => {
    sessionStorage.removeItem('tc-unlocked');
    sessionStorage.removeItem('tc-private-name');
  });
  await page.reload();
  await page.goto('/app');
  await expect(page).toHaveURL(/\/unlock$/);
  for (const digit of '9999') await page.getByRole('button', { name: digit, exact: true }).click();
  await expect(page.getByText(/That PIN didn’t match/i)).toBeVisible();
  await page.waitForTimeout(700);
  for (const digit of '1234') await page.getByRole('button', { name: digit, exact: true }).click();
  await expect(page).toHaveURL(/\/app$/);
  await expect(page.getByRole('heading', { name: /Good (morning|afternoon|evening), Riya/ })).toBeVisible();

  await page.getByRole('button', { name: /Get help/i }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('1098')).toBeVisible();
  await expect(dialog.getByText('14416')).toBeVisible();
  await expect(dialog.getByText('112')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await page.getByRole('button', { name: /Get help/i }).click();
  await dialog.getByLabel('Close').click();
  await expect(dialog).toHaveCount(0);
  await page.getByRole('button', { name: /Get help/i }).click();
  await page.mouse.click(10, 10);
  await expect(dialog).toHaveCount(0);

  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect.poll(() => new URL(page.url()).hostname).not.toBe('127.0.0.1');
});
