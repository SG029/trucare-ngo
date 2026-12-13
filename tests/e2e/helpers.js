import { expect } from '@playwright/test';

export async function freshDemo(page) {
  await page.goto('/');
  await expect(page.getByText(/Demo mode — sample data saved only in this browser/i)).toBeVisible();
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload();
  await expect(page.getByText(/Demo mode — sample data saved only in this browser/i)).toBeVisible();
}

export async function loginDemo(page, role) {
  await page.goto('/login');
  await page.getByRole('button', { name: new RegExp(role, 'i') }).click();
  await expect.poll(() => new URL(page.url()).pathname).not.toBe('/login');
  await page.waitForTimeout(300);
}

export async function loginWithCredentials(page, email, password) {
  await page.goto('/login');
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByPlaceholder('Enter your password').fill(password);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
}

export async function joinTeen(page, { code, email, password, realName, age, phone }) {
  await page.goto('/join');
  for (let i = 0; i < code.length; i++) await page.getByLabel(`Code character ${i + 1}`).fill(code[i]);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText(/Joining Udaan NGO/i)).toBeVisible();

  await page.getByPlaceholder('you@example.com').fill(email);
  await page.getByPlaceholder('Create a strong password').fill(password);
  await page.getByPlaceholder('Type your password again').fill(password);
  await page.getByRole('button', { name: 'Next', exact: true }).click();

  const date = new Date();
  date.setFullYear(date.getFullYear() - age);
  const day = String(date.getDate());
  const month = date.toLocaleString('en-US', { month: 'long' });
  const year = String(date.getFullYear());
  const selects = page.locator('form select');
  await selects.nth(0).selectOption({ label: 'Day' }).catch(() => {});
  await selects.nth(0).selectOption(day);
  await selects.nth(1).selectOption(month);
  await selects.nth(2).selectOption(year);
  await page.getByRole('button', { name: 'Next', exact: true }).click();

  await page.getByPlaceholder('Your real name').fill(realName);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByPlaceholder('98765 43210').fill(phone);
  await page.getByRole('button', { name: 'Send SMS', exact: true }).click();
  await expect(page).toHaveURL(/\/join\/waiting$/);
  await expect(page.getByText(/Demo: the SMS your guardian would get/i)).toBeVisible();
  const demoText = await page.locator('body').innerText();
  const codeMatch = demoText.match(/code\s+(\d{6})/i);
  const guardianHref = await page.getByRole('link', { name: /Open guardian page/i }).getAttribute('href');
  expect(codeMatch, 'demo guardian OTP should be rendered').not.toBeNull();
  expect(guardianHref).toBeTruthy();
  return { otp: codeMatch[1], guardianHref };
}

export async function approveGuardian(context, href, otp, decision = 'I agree') {
  const guardianPage = await context.newPage();
  await guardianPage.goto(href);
  await expect(guardianPage.getByRole('heading', { name: /wants to join TruCare/i })).toBeVisible();
  for (let i = 0; i < otp.length; i++) await guardianPage.getByLabel(`Digit ${i + 1}`).fill(otp[i]);
  await guardianPage.getByRole('button', { name: decision, exact: true }).click();
  await expect(guardianPage.getByText(/Thank you! Your child can now use TruCare|Your child won’t be able to join for now/i)).toBeVisible();
  return guardianPage;
}

export async function demoMember(page, email) {
  return page.evaluate((target) => {
    const auth = JSON.parse(localStorage.getItem('trucare-demo-auth-v1') || '{}');
    const uid = auth[target]?.uid;
    const db = JSON.parse(localStorage.getItem('trucare-demo-db-v1') || '{}');
    return uid ? { id: uid, ...db[`orgs/udaan/members/${uid}`] } : null;
  }, email.toLowerCase());
}

export async function createStaff(page, { name, email, password }) {
  await page.goto('/staff/signup');
  await page.getByPlaceholder('Ananya Sharma').fill(name);
  await page.getByPlaceholder('you@ngo.org').fill(email);
  await page.getByPlaceholder('8+ characters').fill(password);
  await page.getByRole('button', { name: 'Submit for NGO review' }).click();
  await expect(page).toHaveURL(/\/staff\/pending$/);
}

export async function openAdmin(context) {
  const page = await context.newPage();
  await loginDemo(page, 'NGO admin');
  await expect(page).toHaveURL(/\/admin$/);
  return page;
}

export async function approveStaff(adminPage, name, action = 'Approve') {
  await adminPage.goto('/admin/counsellors');
  await adminPage.getByRole('row').filter({ hasText: name }).click();
  await adminPage.getByRole('button', { name: action, exact: true }).click();
  await expect(adminPage.getByText(action === 'Approve' ? 'Active' : 'Rejected').first()).toBeVisible();
}
