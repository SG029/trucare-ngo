import { test, expect } from './fixtures';
import { approveGuardian, demoMember, freshDemo, joinTeen, loginDemo } from './helpers';

test.beforeEach(async ({ page }) => freshDemo(page));

test('counsellor opens availability; teen books, another teen cannot double-book, cancellation frees the slot', async ({ page, context }) => {
  const counsellor = await context.newPage();
  await loginDemo(counsellor, 'Counsellor');
  await counsellor.goto('/staff/availability');

  const istDate = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric',
  }).formatToParts(new Date()).map(({ type, value }) => [type, value]));
  const tomorrow = new Date(Date.UTC(Number(istDate.year), Number(istDate.month) - 1, Number(istDate.day) + 1, 12));
  const dayKey = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][tomorrow.getUTCDay()];
  const slot = counsellor.getByRole('button', { name: `${dayKey} 9:00 AM closed`, exact: true });
  if (await slot.count()) {
    await slot.click();
    await counsellor.getByRole('button', { name: 'Save changes' }).click();
    await expect(counsellor.getByText('Availability saved')).toBeVisible();
  }
  await expect(counsellor.getByRole('button', { name: `${dayKey} 9:00 AM open`, exact: true })).toBeVisible();

  const teen = await context.newPage();
  await loginDemo(teen, 'Teen');
  await teen.goto('/app/talk/book');
  const weekday = tomorrow.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' });
  const dayNumber = String(tomorrow.getUTCDate());
  await teen.getByRole('button', { name: new RegExp(`^${weekday}\\s+${dayNumber}$`) }).click();
  const time = teen.getByRole('button', { name: /9:00 AM/i });
  await expect(time).toBeEnabled();
  await time.click();
  await teen.getByRole('button', { name: 'Audio', exact: false }).click();
  const downloadPromise = teen.waitForEvent('download');
  await teen.getByRole('button', { name: 'Confirm booking' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.ics$/);
  await expect(teen.getByText(/Booked! Audio session/i)).toBeVisible();
  await expect(teen.getByText(/Your sessions/i)).toBeVisible();

  const second = await context.newPage();
  const secondJoin = await joinTeen(second, {
    code: 'DEL014', email: 'qa.book2@example.com', password: 'QaTeen123',
    realName: 'Booking Teen', age: 13, phone: '9123456786',
  });
  await approveGuardian(context, secondJoin.guardianHref, secondJoin.otp);
  await second.getByRole('button', { name: 'Step inside' }).click();
  await second.goto('/app/talk/book');
  await second.getByRole('button', { name: new RegExp(`^${weekday}\\s+${dayNumber}$`) }).click();
  await expect(second.getByRole('button', { name: /9:00 AM/i })).toBeDisabled();

  await counsellor.goto('/staff/availability');
  await expect(counsellor.getByRole('button', { name: `${dayKey} 9:00 AM open`, exact: true })).toBeVisible();
  await expect.soft(counsellor.getByText('Sunny Otter')).toBeVisible();

  const bookedSession = teen.getByText(/Tomorrow · 9:00 AM · audio with Ananya Sharma/i).locator('xpath=..');
  await expect(bookedSession).toBeVisible();
  await bookedSession.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(bookedSession).toHaveCount(0);
  await second.reload();
  await second.getByRole('button', { name: new RegExp(`^${weekday}\\s+${dayNumber}$`) }).click();
  await expect(second.getByRole('button', { name: /9:00 AM/i })).toBeEnabled();
  await expect(await demoMember(teen, 'riya@demo.in')).toBeTruthy();
});
