import { readFile } from 'node:fs/promises';
import { test, expect } from './fixtures';
import { freshDemo, joinTeen, loginDemo } from './helpers';

test.beforeEach(async ({ page }) => freshDemo(page));

test('guardian verifies, exports data without chat/name, requests deletion, admin completes it and manages codes/settings', async ({ page, context }) => {
  await page.goto('/guardian');
  await page.getByPlaceholder('98765 43210').fill('12345');
  await page.getByRole('button', { name: 'Send OTP' }).click();
  await expect(page.getByText(/10-digit mobile number/i)).toBeVisible();

  await page.getByPlaceholder('98765 43210').fill('98765 43410');
  await page.getByRole('button', { name: 'Send OTP' }).click();
  const otpAlert = await page.locator('body').innerText();
  const otp = otpAlert.match(/Demo SMS code:\s*(\d{6})/i)?.[1];
  expect(otp).toBeTruthy();
  for (let i = 0; i < otp.length; i++) await page.getByLabel(`Digit ${i + 1}`).fill(otp[i]);
  await page.getByRole('button', { name: 'Verify' }).click();
  await expect(page.getByText('Verified ✓')).toBeVisible();
  await expect(page.getByText(/Managing Sunny Otter/)).toBeVisible();

  const exportPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Request download' }).click();
  const dataDownload = await exportPromise;
  const json = JSON.parse(await readFile(await dataDownload.path(), 'utf8'));
  expect(json).toHaveProperty('dateOfBirth');
  expect(json).toHaveProperty('guardianPhone');
  expect(JSON.stringify(json)).not.toContain('maths revision');
  expect(JSON.stringify(json)).not.toMatch(/\bRiya\b/i);
  await expect(page.getByText('3. Downloaded')).toBeVisible();

  const teen = await context.newPage();
  await loginDemo(teen, 'Teen');
  await expect(page.getByRole('button', { name: 'Delete account' })).toBeDisabled();
  await page.getByRole('checkbox', { name: /I confirm I want to delete this account/i }).check();
  await page.getByRole('button', { name: 'Delete account' }).click();
  await expect(page.getByText('2. NGO reviewing')).toBeVisible();
  await expect(teen.getByText(/This account is being closed/i)).toBeVisible();

  const admin = await context.newPage();
  await loginDemo(admin, 'NGO admin');
  await admin.goto('/admin/consents');
  await admin.getByRole('button', { name: /Data requests/ }).click();
  const deletionRow = admin.getByRole('row').filter({ hasText: 'Sunny Otter' }).filter({ hasText: 'Delete account' });
  await expect(deletionRow).toBeVisible();
  admin.once('dialog', (dialog) => dialog.accept());
  await deletionRow.getByRole('button', { name: 'Delete now' }).click();
  await expect(admin.getByText('Account deleted')).toBeVisible();
  await expect(deletionRow.getByText('Completed')).toBeVisible();

  await admin.goto('/admin/codes');
  await admin.getByPlaceholder('Sarvodaya Vidyalaya, Delhi').fill('QA-One-Use Centre');
  await admin.getByRole('button', { name: '15–18 years', exact: true }).click();
  await admin.getByLabel('Max uses').fill('1');
  await admin.getByRole('button', { name: 'Create invite code' }).click();
  const codeRow = admin.getByRole('row').filter({ hasText: 'QA-One-Use Centre' });
  await expect(codeRow).toBeVisible();
  const code = (await codeRow.locator('td').first().innerText()).match(/[A-Z0-9]{6}/)?.[0];
  expect(code).toBeTruthy();
  await codeRow.getByRole('button', { name: 'Revoke' }).click();
  await expect(codeRow.getByText('Archived')).toBeVisible();
  await codeRow.getByRole('button', { name: 'Restore' }).click();
  await expect(codeRow.getByText('Active')).toBeVisible();

  const firstUse = await context.newPage();
  await joinTeen(firstUse, {
    code, email: 'qa.maxuse@example.com', password: 'QaTeen123',
    realName: 'Max Use QA', age: 16, phone: '9123456787',
  });
  const secondUse = await context.newPage();
  await secondUse.goto('/join');
  for (let i = 0; i < code.length; i++) await secondUse.getByLabel(`Code character ${i + 1}`).fill(code[i]);
  await secondUse.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(secondUse.getByText(/used up/i)).toBeVisible();

  await admin.goto('/admin/settings');
  const nameInput = admin.getByLabel('NGO name');
  const previousName = await nameInput.inputValue();
  await nameInput.fill('QA NGO Settings');
  await admin.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(admin.getByText('Settings saved')).toBeVisible();
  await admin.reload();
  await expect(admin.getByLabel('NGO name')).toHaveValue('QA NGO Settings');
  await admin.getByLabel('NGO name').fill(previousName);
  await admin.getByRole('button', { name: 'Save', exact: true }).click();

  await expect(teen).toHaveURL(/\/login$/);
  await expect(JSON.stringify(json)).not.toContain('TruCare never');
});
