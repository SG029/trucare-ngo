import { test, expect } from './fixtures';
import { approveStaff, createStaff, freshDemo, loginDemo } from './helpers';

test.beforeEach(async ({ page }) => freshDemo(page));

test('admin reviews counsellor signups, promotes safeguarding lead, rejects and deactivates staff', async ({ page, context }) => {
  const admin = await context.newPage();
  await loginDemo(admin, 'NGO admin');

  await createStaff(page, { name: 'QA Counsellor One', email: 'qa.c1@example.com', password: 'QaStaff123' });
  await expect(page.getByText(/admin is reviewing/i)).toBeVisible();
  await page.goto('/staff');
  await expect(page).toHaveURL(/\/staff\/pending$/);
  await approveStaff(admin, 'QA Counsellor One');
  await page.reload();
  await expect(page).toHaveURL(/\/staff$/);
  await expect(page.getByRole('heading', { name: /Waiting/i })).toBeVisible();

  const secondStaff = await context.newPage();
  await createStaff(secondStaff, { name: 'QA Counsellor Two', email: 'qa.c2@example.com', password: 'QaStaff123' });
  await admin.goto('/admin/counsellors');
  await admin.getByRole('row').filter({ hasText: 'QA Counsellor Two' }).click();
  await admin.getByRole('button', { name: 'Approve', exact: true }).click();
  await expect(admin.getByRole('button', { name: 'Make safeguarding lead' })).toBeVisible();
  await admin.getByRole('button', { name: 'Make safeguarding lead' }).click();
  await secondStaff.reload();
  await expect(secondStaff.getByRole('link', { name: 'Concerns' })).toBeVisible();
  await expect(secondStaff.getByRole('link', { name: 'Audit log' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Concerns' })).toHaveCount(0);

  const rejectedStaff = await context.newPage();
  await createStaff(rejectedStaff, { name: 'QA Reject', email: 'qa.reject@example.com', password: 'QaStaff123' });
  await admin.goto('/admin/counsellors');
  await admin.getByRole('row').filter({ hasText: 'QA Reject' }).click();
  await admin.getByRole('button', { name: 'Reject', exact: true }).click();
  await rejectedStaff.reload();
  await expect(rejectedStaff.getByText(/profile isn’t active right now/i)).toBeVisible();

  await admin.goto('/admin/counsellors');
  await admin.getByRole('row').filter({ hasText: 'QA Counsellor One' }).click();
  await admin.getByRole('button', { name: 'Deactivate', exact: true }).click();
  await page.goto('/staff');
  await expect(page).toHaveURL(/\/staff\/pending$/);
  await expect(page.getByText(/profile isn’t active right now/i)).toBeVisible();
  await admin.goto('/admin/counsellors');
  await admin.getByRole('button', { name: 'Inactive', exact: false }).click();
  await admin.getByRole('row').filter({ hasText: 'QA Counsellor One' }).click();
  await admin.getByRole('button', { name: 'Approve', exact: true }).click();
  await page.reload();
  await expect(page).toHaveURL(/\/staff$/);
});

test('demo roles redirect to their homes and role guards prevent cross-role access', async ({ page, context }) => {
  const routes = [
    ['Teen', '/app', ['/staff', '/admin']],
    ['Counsellor', '/staff', ['/admin', '/app', '/staff/concerns', '/staff/audit']],
    ['Safeguarding lead', '/staff', ['/admin', '/app']],
    ['NGO admin', '/admin', ['/app', '/staff']],
  ];
  for (const [role, home, forbidden] of routes) {
    const userPage = role === 'Teen' ? page : await context.newPage();
    await loginDemo(userPage, role);
    await expect(userPage).toHaveURL(new RegExp(home.replace('/', '\\/') + '$'));
    for (const target of forbidden) {
      await userPage.goto(target);
      await expect.poll(() => new URL(userPage.url()).pathname).not.toBe(target);
    }
  }
  const guest = await context.newPage();
  await guest.goto('/app/me');
  await expect(guest).toHaveURL(/\/login$/);
  await guest.getByRole('button', { name: /Teen/i }).click();
  await expect(guest).toHaveURL(/\/app\/me$/);
});

test('staff registration rejects a short password and duplicate email', async ({ page }) => {
  await page.goto('/staff/signup');
  await page.getByPlaceholder('Ananya Sharma').fill('QA Short Password');
  await page.getByPlaceholder('you@ngo.org').fill('qa.short@example.com');
  await page.getByPlaceholder('8+ characters').fill('short');
  await page.getByRole('button', { name: 'Submit for NGO review' }).click();
  await expect(page.getByText(/at least 8 characters/i)).toBeVisible();

  await loginDemo(page, 'Counsellor');
  await page.getByRole('button', { name: 'Log out' }).click();
  await page.goto('/staff/signup');
  await page.getByPlaceholder('Ananya Sharma').fill('QA Duplicate');
  await page.getByPlaceholder('you@ngo.org').fill('ananya@demo.in');
  await page.getByPlaceholder('8+ characters').fill('QaStaff123');
  await page.getByRole('button', { name: 'Submit for NGO review' }).click();
  await expect(page.getByText(/already has an account/i)).toBeVisible();
});
