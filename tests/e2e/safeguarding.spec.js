import { test, expect } from './fixtures';
import { freshDemo, loginDemo } from './helpers';

test.beforeEach(async ({ page }) => freshDemo(page));

test('counsellor raises concern; safeguarding lead records action/legal outcome and exports audit log', async ({ page, context }) => {
  const counsellor = page;
  await loginDemo(counsellor, 'Counsellor');
  await counsellor.goto('/staff/kids/kid_riya');
  await expect(counsellor.getByRole('heading', { name: 'My kids', exact: true })).toBeVisible();
  await counsellor.getByRole('button', { name: 'Raise a concern' }).click();
  await counsellor.getByLabel('Category').selectOption('Risk of harm');
  await counsellor.getByRole('button', { name: 'Today', exact: true }).click();
  await counsellor.getByPlaceholder('Write factual observations clearly…').fill('QA test concern: teen requested a wellbeing check-in.');
  await expect(counsellor.getByRole('checkbox', { name: 'Link recent chat excerpt' })).toBeChecked();
  await counsellor.getByRole('button', { name: 'Send concern' }).click();
  await expect(counsellor.getByText(/Concern sent to your safeguarding lead/i)).toBeVisible();

  await counsellor.goto('/staff/concerns');
  await expect(counsellor).toHaveURL(/\/staff$/);

  const lead = await context.newPage();
  await loginDemo(lead, 'Safeguarding lead');
  await lead.goto('/staff/concerns');
  const concernCard = lead.getByRole('link').filter({ hasText: 'Sunny Otter' });
  await expect(concernCard).toBeVisible();
  await concernCard.click();
  await expect(lead.getByText('Risk of harm', { exact: true })).toBeVisible();
  await expect(lead.getByText('Today', { exact: true })).toBeVisible();
  await expect(lead.getByText('Linked chat excerpt')).toBeVisible();
  await expect(lead.getByText(/maths revision/i)).toBeVisible();

  await lead.getByPlaceholder('Record step taken…').fill('QA action recorded for test.');
  await lead.getByRole('button', { name: 'Save action' }).click();
  await expect(lead.getByText('QA action recorded for test.')).toBeVisible();
  await expect(lead.locator('select').first()).toHaveValue('in_progress');

  await lead.getByRole('button', { name: 'Not required' }).click();
  await lead.getByPlaceholder('Reason').fill('QA test decision only.');
  await lead.getByRole('button', { name: 'Save decision' }).click();
  await expect(lead.getByText('Decision saved')).toBeVisible();
  await lead.locator('select').first().selectOption('closed');
  await expect(lead.locator('select').first()).toHaveValue('closed');

  await lead.goto('/staff/audit');
  await expect(lead.getByText('Concern detail').first()).toBeVisible();
  const downloadPromise = lead.waitForEvent('download');
  await lead.getByRole('button', { name: 'Export CSV' }).click();
  const csv = await downloadPromise;
  expect(csv.suggestedFilename()).toBe('trucare-audit-log.csv');
});
