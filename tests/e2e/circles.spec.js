import { test, expect } from './fixtures';
import { approveGuardian, demoMember, freshDemo, joinTeen, loginDemo, loginWithCredentials } from './helpers';

test.beforeEach(async ({ page }) => freshDemo(page));

async function schedule(admin, { title, band = '15–18', host = 'Ananya Sharma', start, repeat = false, topic = 'Friendships', maxSpots = 4 }) {
  await admin.goto('/admin/circles/new');
  await admin.getByRole('button', { name: topic, exact: true }).click();
  await admin.getByPlaceholder('Handling board exam pressure').fill(title);
  await admin.getByRole('button', { name: band, exact: true }).click();
  await admin.getByLabel('Host counsellor').selectOption({ label: host });
  await admin.getByLabel('Max spots').fill(String(maxSpots));
  const date = start.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const time = start.toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
  await admin.locator('input[type="date"]').fill(date);
  await admin.locator('input[type="time"]').fill(time);
  if (repeat) {
    await admin.getByRole('switch', { name: 'Repeat weekly' }).click();
    await admin.locator('select').last().selectOption('4');
  }
  await admin.getByRole('button', { name: 'Publish circle' }).click();
  await expect(admin).toHaveURL(/\/admin\/circles$/);
}

test('admin schedules circles; teens of each age band RSVP, join, interact, and exit a moderated room', async ({ page, context }) => {
  const admin = await context.newPage();
  await loginDemo(admin, 'NGO admin');

  await admin.goto('/admin/circles/new');
  await admin.getByRole('button', { name: 'Publish circle' }).click();
  await expect(admin.getByText('Give the circle a title.')).toBeVisible();
  await admin.getByPlaceholder('Handling board exam pressure').fill('QA Validation Circle');
  await admin.getByRole('button', { name: 'Publish circle' }).click();
  await expect(admin.getByText('Choose which counsellor will host this circle.')).toBeVisible();

  const teenA = await context.newPage();
  await loginDemo(teenA, 'Teen');
  const teenB = await context.newPage();
  const b = await joinTeen(teenB, {
    code: 'PUN015', email: 'qa.circleb@example.com', password: 'QaTeen123',
    realName: 'Circle Teen B', age: 16, phone: '9123456782',
  });
  const guardianB = await approveGuardian(context, b.guardianHref, b.otp);
  await teenB.getByRole('button', { name: 'Step inside' }).click();

  const teenC = await context.newPage();
  const c = await joinTeen(teenC, {
    code: 'DEL014', email: 'qa.circlec@example.com', password: 'QaTeen123',
    realName: 'Circle Teen C', age: 13, phone: '9123456783',
  });
  const guardianC = await approveGuardian(context, c.guardianHref, c.otp);
  await teenC.getByRole('button', { name: 'Step inside' }).click();
  const memberB = await demoMember(teenB, 'qa.circleb@example.com');
  expect(memberB?.alias).toBeTruthy();

  const host = await context.newPage();
  await loginDemo(host, 'Counsellor');
  const rohan = await context.newPage();
  await loginWithCredentials(rohan, 'rohan@demo.in', 'demo1234');
  await expect(rohan).toHaveURL(/\/staff$/);
  const lead = await context.newPage();
  await loginDemo(lead, 'Safeguarding lead');

  const now = new Date(Date.now() + 6 * 60_000);
  now.setSeconds(0, 0);
  await schedule(admin, { title: 'QA Live Circle', start: now });
  const youngStart = new Date(Date.now() + 24 * 60 * 60_000);
  await schedule(admin, { title: 'QA Young Circle', band: '12–14', start: youngStart });
  const repeatStart = new Date(Date.now() + 48 * 60 * 60_000);
  await schedule(admin, { title: 'QA Weekly Circle', start: repeatStart, repeat: true });
  await admin.goto('/admin/circles');
  await expect(admin.getByRole('row').filter({ hasText: 'QA Weekly Circle' })).toHaveCount(4);

  await teenA.goto('/app/circles');
  await expect(teenA.getByText('QA Live Circle')).toBeVisible();
  await expect(teenA.getByText('QA Young Circle')).toHaveCount(0);
  const liveHref = await teenA.getByRole('link', { name: 'QA Live Circle' }).getAttribute('href');
  expect(liveHref).toMatch(/^\/app\/circles\//);
  const circleId = liveHref.split('/')[3];
  await teenB.goto('/app/circles');
  await expect(teenB.getByText('QA Live Circle')).toBeVisible();
  await teenC.goto('/app/circles');
  await expect(teenC.getByText('QA Young Circle')).toBeVisible();
  await teenC.goto(liveHref);
  await expect(teenC.getByText('This circle isn’t available.')).toBeVisible();

  const liveCardA = teenA.getByRole('link', { name: 'QA Live Circle' }).locator('xpath=../..');
  const liveCardB = teenB.getByRole('link', { name: 'QA Live Circle' }).locator('xpath=../..');
  await liveCardA.getByRole('button', { name: /I’ll come/i }).click();
  await expect(liveCardA.getByText('1 of 4 spots')).toBeVisible();
  await expect(liveCardA.getByRole('link', { name: 'Join now' })).toBeVisible();
  await teenA.getByRole('link', { name: 'QA Live Circle' }).click();
  await teenA.getByRole('button', { name: /Going ✓ · tap to cancel/ }).click();
  await expect(teenA.getByRole('button', { name: /I’ll come/ })).toBeVisible();
  await teenA.getByRole('button', { name: /I’ll come/ }).click();
  await expect(teenA.getByText('1 of 4 spots filled')).toBeVisible();
  await teenA.goto('/app/circles');
  await liveCardB.getByRole('button', { name: /I’ll come/i }).click();
  await expect(liveCardB.getByText('2 of 4 spots')).toBeVisible();
  await teenA.goto(`/app/circles/${circleId}`);
  await expect(teenA.getByText(new RegExp(`${memberB.alias} — everyone uses their alias here`))).toBeVisible();
  await teenB.goto(`/app/circles/${circleId}`);
  await expect(teenB.getByText(/Sunny Otter — everyone uses their alias here/)).toBeVisible();

  await host.goto('/staff/circles');
  await expect(host.getByText('QA Live Circle')).toBeVisible();
  const hostRow = host.getByRole('row').filter({ hasText: 'QA Live Circle' });
  await expect(hostRow.getByRole('button', { name: 'Start circle' })).toBeVisible();
  await hostRow.getByRole('button', { name: 'Start circle' }).click();
  await expect(host).toHaveURL(new RegExp(`/staff/circles/${circleId}/host$`));

  await rohan.goto('/staff/circles');
  await expect(rohan.getByRole('heading', { name: 'Other circles in your NGO' })).toBeVisible();
  await expect(rohan.getByRole('row').filter({ hasText: 'QA Live Circle' })).toBeVisible();
  await rohan.goto(`/staff/circles/${circleId}/host`);
  await expect(rohan.getByText('Only the host can open this room')).toBeVisible();
  await lead.goto(`/staff/circles/${circleId}/host`);
  await expect(lead.getByText('Participants (0 teens)')).toBeVisible();

  for (const teen of [teenA, teenB]) {
    await teen.goto(`/app/circles/${circleId}`);
    await teen.getByRole('link', { name: 'Join now' }).click();
    const joinButton = teen.getByRole('button', { name: 'Join circle' });
    await expect(joinButton).toBeDisabled();
    await teen.getByRole('checkbox', { name: /I agree to follow these circle rules/i }).check();
    await expect(joinButton).toBeEnabled();
    await expect(teen.getByRole('button', { name: /Audio/ })).toBeDisabled();
    await joinButton.click();
    await expect(teen).toHaveURL(new RegExp(`/app/circles/${circleId}/room$`));
  }
  await expect.soft(host.getByRole('heading', { name: 'Participants (2 teens)' })).toHaveCount(1, { timeout: 1000 });
  expect.soft(await teenA.getByText(memberB.alias, { exact: true }).isVisible()).toBe(true);
  expect.soft(await teenB.getByText('Sunny Otter', { exact: true }).isVisible()).toBe(true);
  await host.reload();
  await teenA.reload();
  await teenB.reload();
  await expect.soft(host.getByRole('heading', { name: 'Participants (2 teens)' })).toHaveCount(1, { timeout: 1000 });
  await lead.reload();

  const teenAComposer = teenA.getByLabel('Message the circle');
  const teenBComposer = teenB.getByLabel('Message the circle');
  const teensCanSend = await teenAComposer.isEnabled() && await teenBComposer.isEnabled();
  expect.soft(teensCanSend, 'both teens should be able to send messages in the live room').toBe(true);
  if (teensCanSend) {
    await teenAComposer.fill('Hello from A');
    await teenA.getByRole('button', { name: 'Send' }).click();
    await teenBComposer.fill('Hello from B');
    await teenB.getByRole('button', { name: 'Send' }).click();
  }
  await host.getByPlaceholder('Message the circle as host…').fill('Welcome everyone');
  await host.getByRole('button', { name: 'Send' }).click();
  for (const room of [teenA, teenB, host, lead]) {
    if (teensCanSend) {
      await expect.soft(room.getByText('Hello from A')).toBeVisible({ timeout: 1000 });
      await expect.soft(room.getByText('Hello from B')).toBeVisible({ timeout: 1000 });
    }
    await expect.soft(room.getByText('Welcome everyone')).toBeVisible({ timeout: 1000 });
  }

  await teenB.getByRole('button', { name: /Raise hand privately/i }).click();
  await expect.soft(teenB.getByText(/Hand raised — the counsellor will reach out/i)).toBeVisible({ timeout: 1000 });
  await expect.soft(host.getByText(memberB.alias, { exact: true })).toBeVisible({ timeout: 1000 });
  await expect.soft(teenA.getByText('Raised hands (private)')).toHaveCount(0, { timeout: 1000 });

  const participantsVisible = await host.getByRole('heading', { name: 'Participants (2 teens)' }).isVisible();
  if (participantsVisible) {
    const teenAAlias = host.getByText('Sunny Otter', { exact: true });
    await teenAAlias.hover();
    await host.getByRole('button', { name: 'Mute Sunny Otter' }).click();
    await expect(teenA.getByText(/paused messages for a moment/i)).toBeVisible();
    await expect(teenA.getByLabel('Message the circle')).toBeDisabled();
    await host.getByRole('button', { name: 'Unmute Sunny Otter' }).click();
    await expect(teenA.getByLabel('Message the circle')).toBeEnabled();
  } else {
    expect.soft(participantsVisible, 'mute is blocked because the host sees no present teens').toBe(true);
  }

  if (participantsVisible) {
    const teenBAlias = host.getByText(memberB.alias, { exact: true });
    await teenBAlias.hover();
    host.once('dialog', (dialog) => dialog.accept());
    await host.getByRole('button', { name: `Remove ${memberB.alias}` }).click();
    await expect(teenB.getByText(/The counsellor has paused your place/i)).toBeVisible();
    await teenB.reload();
    await expect(teenB.getByText(/The counsellor has paused your place/i)).toBeVisible();
  } else {
    expect.soft(participantsVisible, 'remove is blocked because the host sees no present teens').toBe(true);
  }

  await teenA.getByRole('button', { name: 'Leave', exact: true }).click();
  await expect(teenA.getByRole('heading', { name: /Thanks for being there today/i })).toBeVisible();
  await teenA.getByRole('radio', { name: 'Calm' }).click();
  await expect(teenA.getByText(/Thanks for sharing/i)).toBeVisible();
  await teenA.goto(`/app/circles/${circleId}/join`);
  await teenA.getByRole('checkbox', { name: /I agree to follow these circle rules/i }).check();
  await teenA.getByRole('button', { name: 'Join circle' }).click();
  await expect(teenA).toHaveURL(new RegExp(`/app/circles/${circleId}/room$`));

  await host.goto(`/staff/circles/${circleId}/host`);
  const followUpButton = host.getByRole('button', { name: 'Follow up 1:1' });
  if (await followUpButton.isVisible()) {
    await followUpButton.click();
    await expect(host).toHaveURL(/\/staff\/kids\//);
    await teenB.goto('/app/talk');
    await expect(teenB.getByText('Ananya Sharma', { exact: true })).toBeVisible();
    await host.goto(`/staff/circles/${circleId}/host`);
  } else {
    expect.soft(await followUpButton.isVisible(), 'follow-up chat is blocked because the hand is not available in the host inbox').toBe(true);
  }
  await host.getByRole('button', { name: 'End circle' }).click();
  await expect(host).toHaveURL(/\/staff\/circles$/);
  await expect(teenA.getByRole('heading', { name: /Thanks for being there today/i })).toBeVisible();
  await expect(host.getByRole('heading', { name: 'Past circles & raised-hand follow-ups' })).toBeVisible();
  await expect(host.getByRole('link', { name: /1 raised · Follow up/ })).toBeVisible();

  const seededTitle = 'Making real friends & setting boundaries';
  await teenA.goto('/app/circles');
  const seededHref = await teenA.getByRole('link', { name: seededTitle }).getAttribute('href');
  await teenA.goto(seededHref);
  await teenA.getByRole('link', { name: 'Join now' }).click();
  await teenA.getByRole('checkbox', { name: /I agree to follow these circle rules/i }).check();
  await teenA.getByRole('button', { name: 'Join circle' }).click();
  await expect(teenA).toHaveURL(/\/app\/circles\/c_live\/room$/);

  const meera = await context.newPage();
  await loginWithCredentials(meera, 'meera@demo.in', 'demo1234');
  await expect(meera).toHaveURL(/\/staff$/);
  await meera.goto('/staff/circles');
  const seededRow = meera.getByRole('row').filter({ hasText: seededTitle });
  await expect(seededRow.getByRole('button', { name: 'Open room' })).toBeVisible();
  await seededRow.getByRole('button', { name: 'Open room' }).click();
  await expect(meera).toHaveURL(/\/staff\/circles\/c_live\/host$/);
  await teenA.getByPlaceholder('Share a thought with the circle…').fill('Seeded hello from Riya');
  await teenA.getByRole('button', { name: 'Send' }).click();
  await expect(meera.getByText('Seeded hello from Riya')).toBeVisible();
  await meera.getByPlaceholder('Message the circle as host…').fill('Welcome back, Riya');
  await meera.getByRole('button', { name: 'Send' }).click();
  await expect(teenA.getByText('Welcome back, Riya')).toBeVisible();

  await guardianB.close();
  await guardianC.close();
  await meera.close();
});
