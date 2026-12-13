# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: booking.spec.js >> counsellor opens availability; teen books, another teen cannot double-book, cancellation frees the slot
- Location: tests\e2e\booking.spec.js:6:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Sunny Otter')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "soft toBeVisible" getByText('Sunny Otter') with timeout 10000ms
  - waiting for getByText('Sunny Otter')

```

```yaml
- text: Demo mode — sample data saved only in this browser. Add your Firebase keys to go live.
- complementary:
  - link "TruCare home":
    - /url: /staff
    - text: TruCare Counsellor
  - navigation "Sections":
    - link "Waiting 3":
      - /url: /staff
    - link "My kids 1":
      - /url: /staff/kids
    - link "Circles":
      - /url: /staff/circles
    - link "Raised hands 2":
      - /url: /staff/hands
    - link "Availability":
      - /url: /staff/availability
    - link "Settings":
      - /url: /staff/settings
  - paragraph: Ananya Sharma
  - paragraph: Udaan NGO
  - button "Log out"
  - text: Online
  - switch "Online status" [checked]
- banner:
  - heading "Availability" [level=1]
  - paragraph: Click or drag on the calendar to open 1:1 slots. They repeat every week.
  - text: Booked Open
  - button "Save changes" [disabled]
- text: Session length
- button "20 min"
- button "30 min"
- button "45 min"
- text: Break
- combobox:
  - option "0 min between sessions"
  - option "5 min between sessions"
  - option "10 min between sessions" [selected]
  - option "15 min between sessions"
- text: Languages
- button "English ✓"
- button "Hindi ✓"
- button "Marathi"
- button "Bengali"
- button "Tamil"
- button "Urdu"
- button "Malayalam"
- text: Time Mon 7 Tue 8 Wed 9 Thu 10 Fri 11 Sat 12 Sun 13 9:00 AM
- button "mon 9:00 AM open" [pressed]: Open
- button "tue 9:00 AM closed"
- button "wed 9:00 AM closed"
- button "thu 9:00 AM closed"
- button "fri 9:00 AM closed"
- button "sat 9:00 AM closed"
- button "sun 9:00 AM closed"
- text: 10:00 AM
- button "mon 10:00 AM closed"
- button "tue 10:00 AM closed"
- button "wed 10:00 AM closed"
- button "thu 10:00 AM closed"
- button "fri 10:00 AM closed"
- button "sat 10:00 AM closed"
- button "sun 10:00 AM closed"
- text: 11:00 AM
- button "mon 11:00 AM closed"
- button "tue 11:00 AM open" [pressed]: Open
- button "wed 11:00 AM closed"
- button "thu 11:00 AM open" [pressed]: Open
- button "fri 11:00 AM closed"
- button "sat 11:00 AM open" [pressed]: Open
- button "sun 11:00 AM closed"
- text: 12:00 PM
- button "mon 12:00 PM closed"
- button "tue 12:00 PM closed"
- button "wed 12:00 PM closed"
- button "thu 12:00 PM closed"
- button "fri 12:00 PM closed"
- button "sat 12:00 PM closed"
- button "sun 12:00 PM closed"
- text: 1:00 PM
- button "mon 1:00 PM closed"
- button "tue 1:00 PM closed"
- button "wed 1:00 PM closed"
- button "thu 1:00 PM closed"
- button "fri 1:00 PM closed"
- button "sat 1:00 PM closed"
- button "sun 1:00 PM closed"
- text: 2:00 PM
- button "mon 2:00 PM open" [pressed]: Open
- button "tue 2:00 PM closed"
- button "wed 2:00 PM open" [pressed]: Open
- button "thu 2:00 PM closed"
- button "fri 2:00 PM open" [pressed]: Open
- button "sat 2:00 PM closed"
- button "sun 2:00 PM closed"
- text: 3:00 PM
- button "mon 3:00 PM closed"
- button "tue 3:00 PM closed"
- button "wed 3:00 PM closed"
- button "thu 3:00 PM closed"
- button "fri 3:00 PM closed"
- button "sat 3:00 PM closed"
- button "sun 3:00 PM closed"
- text: 4:00 PM
- button "mon 4:00 PM closed"
- button "tue 4:00 PM open" [pressed]: Open
- button "wed 4:00 PM open" [pressed]: Open
- button "thu 4:00 PM open" [pressed]: Open
- button "fri 4:00 PM open" [pressed]: Open
- button "sat 4:00 PM closed"
- button "sun 4:00 PM open" [pressed]: Open
- text: 5:00 PM
- button "mon 5:00 PM open" [pressed]: Open
- button "tue 5:00 PM closed"
- button "wed 5:00 PM open" [pressed]: Open
- button "thu 5:00 PM closed"
- button "fri 5:00 PM open" [pressed]: Open
- button "sat 5:00 PM open" [pressed]: Open
- button "sun 5:00 PM closed"
- text: 6:00 PM
- button "mon 6:00 PM closed"
- button "tue 6:00 PM closed"
- button "wed 6:00 PM closed"
- button "thu 6:00 PM closed"
- button "fri 6:00 PM closed"
- button "sat 6:00 PM closed"
- button "sun 6:00 PM closed"
- text: 7:00 PM
- button "mon 7:00 PM closed"
- button "tue 7:00 PM closed"
- button "wed 7:00 PM closed"
- button "thu 7:00 PM closed"
- button "fri 7:00 PM closed"
- button "sat 7:00 PM closed"
- button "sun 7:00 PM closed"
- text: 8:00 PM
- button "mon 8:00 PM closed"
- button "tue 8:00 PM closed"
- button "wed 8:00 PM closed"
- button "thu 8:00 PM closed"
- button "fri 8:00 PM closed"
- button "sat 8:00 PM closed"
- button "sun 8:00 PM closed"
```

# Test source

```ts
  1  | import { test, expect } from './fixtures';
  2  | import { approveGuardian, demoMember, freshDemo, joinTeen, loginDemo } from './helpers';
  3  | 
  4  | test.beforeEach(async ({ page }) => freshDemo(page));
  5  | 
  6  | test('counsellor opens availability; teen books, another teen cannot double-book, cancellation frees the slot', async ({ page, context }) => {
  7  |   const counsellor = await context.newPage();
  8  |   await loginDemo(counsellor, 'Counsellor');
  9  |   await counsellor.goto('/staff/availability');
  10 | 
  11 |   const istDate = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
  12 |     timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric',
  13 |   }).formatToParts(new Date()).map(({ type, value }) => [type, value]));
  14 |   const tomorrow = new Date(Date.UTC(Number(istDate.year), Number(istDate.month) - 1, Number(istDate.day) + 1, 12));
  15 |   const dayKey = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][tomorrow.getUTCDay()];
  16 |   const slot = counsellor.getByRole('button', { name: `${dayKey} 9:00 AM closed`, exact: true });
  17 |   if (await slot.count()) {
  18 |     await slot.click();
  19 |     await counsellor.getByRole('button', { name: 'Save changes' }).click();
  20 |     await expect(counsellor.getByText('Availability saved')).toBeVisible();
  21 |   }
  22 |   await expect(counsellor.getByRole('button', { name: `${dayKey} 9:00 AM open`, exact: true })).toBeVisible();
  23 | 
  24 |   const teen = await context.newPage();
  25 |   await loginDemo(teen, 'Teen');
  26 |   await teen.goto('/app/talk/book');
  27 |   const weekday = tomorrow.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' });
  28 |   const dayNumber = String(tomorrow.getUTCDate());
  29 |   await teen.getByRole('button', { name: new RegExp(`^${weekday}\\s+${dayNumber}$`) }).click();
  30 |   const time = teen.getByRole('button', { name: /9:00 AM/i });
  31 |   await expect(time).toBeEnabled();
  32 |   await time.click();
  33 |   await teen.getByRole('button', { name: 'Audio', exact: false }).click();
  34 |   const downloadPromise = teen.waitForEvent('download');
  35 |   await teen.getByRole('button', { name: 'Confirm booking' }).click();
  36 |   const download = await downloadPromise;
  37 |   expect(download.suggestedFilename()).toMatch(/\.ics$/);
  38 |   await expect(teen.getByText(/Booked! Audio session/i)).toBeVisible();
  39 |   await expect(teen.getByText(/Your sessions/i)).toBeVisible();
  40 | 
  41 |   const second = await context.newPage();
  42 |   const secondJoin = await joinTeen(second, {
  43 |     code: 'DEL014', email: 'qa.book2@example.com', password: 'QaTeen123',
  44 |     realName: 'Booking Teen', age: 13, phone: '9123456786',
  45 |   });
  46 |   await approveGuardian(context, secondJoin.guardianHref, secondJoin.otp);
  47 |   await second.getByRole('button', { name: 'Step inside' }).click();
  48 |   await second.goto('/app/talk/book');
  49 |   await second.getByRole('button', { name: new RegExp(`^${weekday}\\s+${dayNumber}$`) }).click();
  50 |   await expect(second.getByRole('button', { name: /9:00 AM/i })).toBeDisabled();
  51 | 
  52 |   await counsellor.goto('/staff/availability');
  53 |   await expect(counsellor.getByRole('button', { name: `${dayKey} 9:00 AM open`, exact: true })).toBeVisible();
> 54 |   await expect.soft(counsellor.getByText('Sunny Otter')).toBeVisible();
     |                                                          ^ Error: expect(locator).toBeVisible() failed
  55 | 
  56 |   const bookedSession = teen.getByText(/Tomorrow · 9:00 AM · audio with Ananya Sharma/i).locator('xpath=..');
  57 |   await expect(bookedSession).toBeVisible();
  58 |   await bookedSession.getByRole('button', { name: 'Cancel', exact: true }).click();
  59 |   await expect(bookedSession).toHaveCount(0);
  60 |   await second.reload();
  61 |   await second.getByRole('button', { name: new RegExp(`^${weekday}\\s+${dayNumber}$`) }).click();
  62 |   await expect(second.getByRole('button', { name: /9:00 AM/i })).toBeEnabled();
  63 |   await expect(await demoMember(teen, 'riya@demo.in')).toBeTruthy();
  64 | });
  65 | 
```