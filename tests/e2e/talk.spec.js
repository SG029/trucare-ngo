import { test, expect } from './fixtures';
import { approveGuardian, demoMember, freshDemo, joinTeen, loginDemo } from './helpers';

test.beforeEach(async ({ page }) => freshDemo(page));

test('teen request is cancelled and claimed; private realtime chat and notes stay private', async ({ page, context }) => {
  const { otp, guardianHref } = await joinTeen(page, {
    code: 'PUN015', email: 'qa.talk@example.com', password: 'QaTeen123',
    realName: 'Talk Teen', age: 16, phone: '9123456784',
  });
  await approveGuardian(context, guardianHref, otp);
  await page.getByRole('button', { name: 'Step inside' }).click();
  const teen = page;
  const teenMember = await demoMember(teen, 'qa.talk@example.com');

  const counsellor = await context.newPage();
  await loginDemo(counsellor, 'Counsellor');
  await teen.goto('/app/talk');
  await teen.getByRole('button', { name: 'I want to talk' }).click();
  await expect(teen.getByText(/Someone will reply soon|A counsellor will see it first thing/i)).toBeVisible();
  let queueRow = counsellor.getByRole('button', { name: 'Claim' }).locator('xpath=..').filter({ hasText: teenMember.alias });
  await expect(queueRow).toBeVisible();
  await teen.getByRole('button', { name: 'Cancel request' }).click();
  await expect(queueRow).toHaveCount(0);

  await teen.getByRole('button', { name: 'I want to talk' }).click();
  queueRow = counsellor.getByRole('button', { name: 'Claim' }).locator('xpath=..').filter({ hasText: teenMember.alias });
  await expect(queueRow).toBeVisible();
  await queueRow.getByRole('button', { name: 'Claim' }).click();
  await expect(counsellor).toHaveURL(new RegExp(`/staff/kids/${teenMember.id}$`));
  await expect(teen.getByPlaceholder('Write a message…')).toBeVisible();

  const pair = [
    [teen, 'Write a message…', 'Teen says hello'],
    [counsellor, `Reply to ${teenMember.alias}…`, 'Counsellor replies'],
    [teen, 'Write a message…', 'Teen sends another'],
    [counsellor, `Reply to ${teenMember.alias}…`, 'Counsellor sends another'],
    [teen, 'Write a message…', 'Teen final message'],
    [counsellor, `Reply to ${teenMember.alias}…`, 'Counsellor final message'],
  ];
  for (const [sender, placeholder, message] of pair) {
    await sender.getByPlaceholder(placeholder).fill(message);
    await sender.getByRole('button', { name: 'Send' }).click();
  }
  for (const text of pair.map((p) => p[2])) {
    await expect(teen.getByText(text, { exact: true })).toBeVisible();
    await expect(counsellor.getByText(text, { exact: true }).last()).toBeVisible();
  }

  await counsellor.getByPlaceholder('Add a private note…').fill('QA-private-note');
  await counsellor.getByRole('button', { name: 'Save note' }).click();
  await expect(counsellor.getByText('QA-private-note')).toBeVisible();
  await expect(teen.getByText('QA-private-note')).toHaveCount(0);
});

test('after-hours note enters the staff queue and restoring settings reopens service', async ({ page, context }) => {
  const admin = await context.newPage();
  await loginDemo(admin, 'NGO admin');
  await admin.goto('/admin/settings');
  await admin.getByLabel('Opens').selectOption('0');
  await admin.getByLabel('Closes').selectOption('1');
  await admin.getByRole('button', { name: 'Save', exact: true }).click();

  const { otp, guardianHref } = await joinTeen(page, {
    code: 'PUN015', email: 'qa.afterhours@example.com', password: 'QaTeen123',
    realName: 'After Hours Teen', age: 16, phone: '9123456785',
  });
  await approveGuardian(context, guardianHref, otp);
  await page.getByRole('button', { name: 'Step inside' }).click();
  await page.goto('/app/talk');
  await expect(page.getByText(/Counsellors are back at/i)).toBeVisible();
  await page.getByPlaceholder('Write whatever is on your mind right now…').fill('QA after-hours message');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText(/A counsellor will see it first thing/i)).toBeVisible();

  const member = await demoMember(page, 'qa.afterhours@example.com');
  const counsellor = await context.newPage();
  await loginDemo(counsellor, 'Counsellor');
  await expect(counsellor.getByText(member.alias)).toBeVisible();
  await expect(counsellor.getByText('After hours', { exact: true })).toBeVisible();
  await expect(counsellor.getByText(/QA after-hours message/)).toBeVisible();

  await admin.goto('/admin/settings');
  await admin.getByLabel('Opens').selectOption('9');
  await admin.getByLabel('Closes').selectOption('21');
  await admin.getByRole('button', { name: 'Save', exact: true }).click();
  await page.getByRole('button', { name: 'Cancel request' }).click();
  await page.goto('/app/talk');
  await expect(page.getByPlaceholder('Write a message…')).toBeVisible();
});
