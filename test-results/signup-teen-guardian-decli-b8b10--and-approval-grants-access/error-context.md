# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: signup-teen.spec.js >> guardian decline blocks teen access; resend and approval grants access
- Location: tests\e2e\signup-teen.spec.js:136:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText(/Demo: the SMS your guardian would get/i)
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText(/Demo: the SMS your guardian would get/i) with timeout 10000ms
  - waiting for getByText(/Demo: the SMS your guardian would get/i)

```

```yaml
- text: Demo mode — sample data saved only in this browser. Add your Firebase keys to go live.
- banner:
  - link "TruCare home":
    - /url: /
    - text: TruCare
  - group "Language":
    - button "EN" [pressed]
    - button "हि"
  - button "Exit"
  - button "Get help"
- complementary:
  - paragraph: Almost ready to step inside!
- main:
  - text: Step 6 of 6
  - heading "Almost there!" [level=1]
  - text: Email verified Your guardian said no for now
  - button "Resend SMS"
  - text: We sent a new SMS to your guardian. That’s okay. Talk to your NGO field worker if you’d like help explaining TruCare at home. The helplines below are always free.
  - button "Log out"
  - paragraph: Need to talk right now?
  - link "Childline 1098":
    - /url: tel:1098
  - link "Tele-MANAS 14416":
    - /url: tel:14416
  - link "Emergency 112":
    - /url: tel:112
```

# Test source

```ts
  52  |   await page.goto('/join');
  53  |   for (const [i, char] of [...'ABC123'].entries()) await page.getByLabel(`Code character ${i + 1}`).fill(char);
  54  |   await page.getByRole('button', { name: 'Next', exact: true }).click();
  55  |   await expect(page.getByText(/couldn’t find that code/i)).toBeVisible();
  56  | 
  57  |   for (const [i, char] of [...'LKO014'].entries()) await page.getByLabel(`Code character ${i + 1}`).fill(char);
  58  |   await page.getByRole('button', { name: 'Next', exact: true }).click();
  59  |   await expect(page.getByText(/used up/i)).toBeVisible();
  60  | 
  61  |   for (const [i, char] of [...'PUN015'].entries()) await page.getByLabel(`Code character ${i + 1}`).fill(char);
  62  |   await page.getByRole('button', { name: 'Next', exact: true }).click();
  63  |   await page.getByPlaceholder('you@example.com').fill('not-an-email');
  64  |   await page.getByPlaceholder('Create a strong password').fill('short');
  65  |   await page.getByPlaceholder('Type your password again').fill('different');
  66  |   await page.getByRole('button', { name: 'Next', exact: true }).click();
  67  |   await expect(page.getByText(/valid email/i)).toBeVisible();
  68  |   await page.getByPlaceholder('you@example.com').fill('qa.validation@example.com');
  69  |   await page.getByRole('button', { name: 'Next', exact: true }).click();
  70  |   await expect(page.getByText(/8\+ characters and a number/i)).toBeVisible();
  71  |   await page.getByPlaceholder('Create a strong password').fill('QaTeen123');
  72  |   await page.getByPlaceholder('Type your password again').fill('NotSame123');
  73  |   await page.getByRole('button', { name: 'Next', exact: true }).click();
  74  |   await expect(page.getByText(/passwords don’t match/i)).toBeVisible();
  75  |   await page.getByPlaceholder('Type your password again').fill('QaTeen123');
  76  |   await page.getByRole('button', { name: 'Next', exact: true }).click();
  77  | 
  78  |   const years = page.locator('form select').nth(2);
  79  |   const currentYear = new Date().getFullYear();
  80  |   await page.locator('form select').nth(0).selectOption('1');
  81  |   await page.locator('form select').nth(1).selectOption('January');
  82  |   await years.selectOption(String(currentYear - 11));
  83  |   await page.getByRole('button', { name: 'Next', exact: true }).click();
  84  |   await expect(page.getByText(/aged 12 to 18/i)).toBeVisible();
  85  |   await years.selectOption(String(currentYear - 19));
  86  |   await page.getByRole('button', { name: 'Next', exact: true }).click();
  87  |   await expect(page.getByText(/aged 12 to 18/i)).toBeVisible();
  88  |   await years.selectOption(String(currentYear - 16));
  89  |   await page.getByRole('button', { name: 'Next', exact: true }).click();
  90  | 
  91  |   await page.getByRole('button', { name: 'Next', exact: true }).click();
  92  |   await expect(page.getByText(/Please type your name/i)).toBeVisible();
  93  |   await page.getByPlaceholder('Your real name').fill('QA Validation');
  94  |   await page.getByRole('button', { name: 'Next', exact: true }).click();
  95  |   await page.getByPlaceholder('98765 43210').fill('51234');
  96  |   await page.getByRole('button', { name: 'Send SMS' }).click();
  97  |   await expect(page.getByText(/10-digit Indian mobile/i)).toBeVisible();
  98  |   await page.getByPlaceholder('98765 43210').fill('5123456789');
  99  |   await page.getByRole('button', { name: 'Send SMS' }).click();
  100 |   await expect(page.getByText(/10-digit Indian mobile/i)).toBeVisible();
  101 | });
  102 | 
  103 | test('duplicate teen email is rejected when the second signup requests guardian consent', async ({ page, context }) => {
  104 |   await joinTeen(page, {
  105 |     code: 'PUN015',
  106 |     email: 'qa.teen-duplicate@example.com',
  107 |     password: 'QaTeen123',
  108 |     realName: 'First QA Teen',
  109 |     age: 16,
  110 |     phone: '9123456788',
  111 |   });
  112 | 
  113 |   const duplicate = await context.newPage();
  114 |   await duplicate.goto('/join');
  115 |   for (const [i, char] of [...'PUN015'].entries()) await duplicate.getByLabel(`Code character ${i + 1}`).fill(char);
  116 |   await duplicate.getByRole('button', { name: 'Next', exact: true }).click();
  117 |   await duplicate.getByPlaceholder('you@example.com').fill('qa.teen-duplicate@example.com');
  118 |   await duplicate.getByPlaceholder('Create a strong password').fill('QaTeen123');
  119 |   await duplicate.getByPlaceholder('Type your password again').fill('QaTeen123');
  120 |   await duplicate.getByRole('button', { name: 'Next', exact: true }).click();
  121 | 
  122 |   const date = new Date();
  123 |   date.setFullYear(date.getFullYear() - 16);
  124 |   const selects = duplicate.locator('form select');
  125 |   await selects.nth(0).selectOption(String(date.getDate()));
  126 |   await selects.nth(1).selectOption(date.toLocaleString('en-US', { month: 'long' }));
  127 |   await selects.nth(2).selectOption(String(date.getFullYear()));
  128 |   await duplicate.getByRole('button', { name: 'Next', exact: true }).click();
  129 |   await duplicate.getByPlaceholder('Your real name').fill('Second QA Teen');
  130 |   await duplicate.getByRole('button', { name: 'Next', exact: true }).click();
  131 |   await duplicate.getByPlaceholder('98765 43210').fill('9123456789');
  132 |   await duplicate.getByRole('button', { name: 'Send SMS' }).click();
  133 |   await expect(duplicate.getByText(/already has an account/i)).toBeVisible();
  134 | });
  135 | 
  136 | test('guardian decline blocks teen access; resend and approval grants access', async ({ page, context }) => {
  137 |   const { otp, guardianHref } = await joinTeen(page, {
  138 |     code: 'DEL014',
  139 |     email: 'qa.teen-decline@example.com',
  140 |     password: 'QaTeen123',
  141 |     realName: 'Qin QA',
  142 |     age: 13,
  143 |     phone: '9123456781',
  144 |   });
  145 |   const guardian = await approveGuardian(context, guardianHref, otp, 'I don’t agree');
  146 |   await expect(page.getByText('Your guardian said no for now')).toBeVisible();
  147 |   await page.goto('/app');
  148 |   await expect(page).toHaveURL(/\/join\/waiting$/);
  149 | 
  150 |   await page.getByRole('button', { name: 'Resend SMS' }).click();
  151 |   await expect(page.getByText(/We sent a new SMS/i)).toBeVisible();
> 152 |   await expect(page.getByText(/Demo: the SMS your guardian would get/i)).toBeVisible();
      |                                                                          ^ Error: expect(locator).toBeVisible() failed
  153 |   await guardian.close();
  154 | });
  155 | 
```