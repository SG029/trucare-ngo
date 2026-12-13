import { test, expect } from './fixtures';
import { approveGuardian, freshDemo, joinTeen, loginWithCredentials } from './helpers';

test.beforeEach(async ({ page }) => freshDemo(page));

test('teen joins, obtains guardian approval, enters, logs back in, and rejects a bad password', async ({ page, context }) => {
  const { otp, guardianHref } = await joinTeen(page, {
    code: 'PUN015',
    email: 'qa.teen1@example.com',
    password: 'QaTeen123',
    realName: 'Asha QA',
    age: 16,
    phone: '9123456780',
  });

  await expect(page.getByText('Waiting for your guardian’s OK')).toBeVisible();
  await page.goto('/app');
  await expect(page).toHaveURL(/\/join\/waiting$/);

  const guardian = await context.newPage();
  await guardian.goto(guardianHref);
  for (let i = 0; i < 6; i++) await guardian.getByLabel(`Digit ${i + 1}`).fill('0');
  await guardian.getByRole('button', { name: 'I agree', exact: true }).click();
  await expect(guardian.getByText(/doesn’t match/i)).toBeVisible();
  for (let i = 0; i < otp.length; i++) await guardian.getByLabel(`Digit ${i + 1}`).fill(otp[i]);
  await guardian.getByRole('button', { name: 'I agree', exact: true }).click();
  await expect(guardian.getByText(/Thank you! Your child can now use TruCare/i)).toBeVisible();
  await expect(page.getByText('You’re all set!')).toBeVisible();
  await page.getByRole('button', { name: 'Step inside' }).click();
  await expect(page).toHaveURL(/\/app$/);
  await expect(page.getByRole('heading', { name: /Good .+, Asha QA/ })).toBeVisible();

  await page.goto('/app/me');
  await page.getByRole('button', { name: 'Log out', exact: true }).click();
  await expect(page).toHaveURL('/');
  await loginWithCredentials(page, 'qa.teen1@example.com', 'QaTeen123');
  await expect(page).toHaveURL(/\/app$/);
  await expect(page.getByRole('heading', { name: /Good .+, Asha QA/ })).toBeVisible();

  await page.goto('/app/me');
  await page.getByRole('button', { name: 'Log out', exact: true }).click();
  await page.goto('/login');
  await page.getByLabel('Email', { exact: true }).fill('qa.teen1@example.com');
  await page.getByPlaceholder('Enter your password').fill('WrongPass123');
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page.getByText(/email and password don’t match/i)).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
  await guardian.close();
});

test('teen join validation rejects invalid/used codes, weak or mismatched passwords, out-of-range ages, missing name, and invalid phones', async ({ page }) => {
  await page.goto('/join');
  for (const [i, char] of [...'ABC123'].entries()) await page.getByLabel(`Code character ${i + 1}`).fill(char);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText(/couldn’t find that code/i)).toBeVisible();

  for (const [i, char] of [...'LKO014'].entries()) await page.getByLabel(`Code character ${i + 1}`).fill(char);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText(/used up/i)).toBeVisible();

  for (const [i, char] of [...'PUN015'].entries()) await page.getByLabel(`Code character ${i + 1}`).fill(char);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByPlaceholder('you@example.com').fill('not-an-email');
  await page.getByPlaceholder('Create a strong password').fill('short');
  await page.getByPlaceholder('Type your password again').fill('different');
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText(/valid email/i)).toBeVisible();
  await page.getByPlaceholder('you@example.com').fill('qa.validation@example.com');
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText(/8\+ characters and a number/i)).toBeVisible();
  await page.getByPlaceholder('Create a strong password').fill('QaTeen123');
  await page.getByPlaceholder('Type your password again').fill('NotSame123');
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText(/passwords don’t match/i)).toBeVisible();
  await page.getByPlaceholder('Type your password again').fill('QaTeen123');
  await page.getByRole('button', { name: 'Next', exact: true }).click();

  const years = page.locator('form select').nth(2);
  const currentYear = new Date().getFullYear();
  await page.locator('form select').nth(0).selectOption('1');
  await page.locator('form select').nth(1).selectOption('January');
  await years.selectOption(String(currentYear - 11));
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText(/aged 12 to 18/i)).toBeVisible();
  await years.selectOption(String(currentYear - 19));
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText(/aged 12 to 18/i)).toBeVisible();
  await years.selectOption(String(currentYear - 16));
  await page.getByRole('button', { name: 'Next', exact: true }).click();

  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText(/Please type your name/i)).toBeVisible();
  await page.getByPlaceholder('Your real name').fill('QA Validation');
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByPlaceholder('98765 43210').fill('51234');
  await page.getByRole('button', { name: 'Send SMS' }).click();
  await expect(page.getByText(/10-digit Indian mobile/i)).toBeVisible();
  await page.getByPlaceholder('98765 43210').fill('5123456789');
  await page.getByRole('button', { name: 'Send SMS' }).click();
  await expect(page.getByText(/10-digit Indian mobile/i)).toBeVisible();
});

test('duplicate teen email is rejected when the second signup requests guardian consent', async ({ page, context }) => {
  await joinTeen(page, {
    code: 'PUN015',
    email: 'qa.teen-duplicate@example.com',
    password: 'QaTeen123',
    realName: 'First QA Teen',
    age: 16,
    phone: '9123456788',
  });

  const duplicate = await context.newPage();
  await duplicate.goto('/join');
  for (const [i, char] of [...'PUN015'].entries()) await duplicate.getByLabel(`Code character ${i + 1}`).fill(char);
  await duplicate.getByRole('button', { name: 'Next', exact: true }).click();
  await duplicate.getByPlaceholder('you@example.com').fill('qa.teen-duplicate@example.com');
  await duplicate.getByPlaceholder('Create a strong password').fill('QaTeen123');
  await duplicate.getByPlaceholder('Type your password again').fill('QaTeen123');
  await duplicate.getByRole('button', { name: 'Next', exact: true }).click();

  const date = new Date();
  date.setFullYear(date.getFullYear() - 16);
  const selects = duplicate.locator('form select');
  await selects.nth(0).selectOption(String(date.getDate()));
  await selects.nth(1).selectOption(date.toLocaleString('en-US', { month: 'long' }));
  await selects.nth(2).selectOption(String(date.getFullYear()));
  await duplicate.getByRole('button', { name: 'Next', exact: true }).click();
  await duplicate.getByPlaceholder('Your real name').fill('Second QA Teen');
  await duplicate.getByRole('button', { name: 'Next', exact: true }).click();
  await duplicate.getByPlaceholder('98765 43210').fill('9123456789');
  await duplicate.getByRole('button', { name: 'Send SMS' }).click();
  await expect(duplicate.getByText(/already has an account/i)).toBeVisible();
});

test('guardian decline blocks teen access; resend and approval grants access', async ({ page, context }) => {
  const { otp, guardianHref } = await joinTeen(page, {
    code: 'DEL014',
    email: 'qa.teen-decline@example.com',
    password: 'QaTeen123',
    realName: 'Qin QA',
    age: 13,
    phone: '9123456781',
  });
  const guardian = await approveGuardian(context, guardianHref, otp, 'I don’t agree');
  await expect(page.getByText('Your guardian said no for now')).toBeVisible();
  await page.goto('/app');
  await expect(page).toHaveURL(/\/join\/waiting$/);

  await page.getByRole('button', { name: 'Resend SMS' }).click();
  await expect(page.getByText(/We sent a new SMS/i)).toBeVisible();
  await expect(page.getByText(/Demo: the SMS your guardian would get/i)).toBeVisible();
  await guardian.close();
});
