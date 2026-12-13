# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: circles.spec.js >> admin schedules circles; teens of each age band RSVP, join, interact, and exit a moderated room
- Location: tests\e2e\circles.spec.js:25:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('heading', { name: 'Participants (2 teens)' })
Expected: 1
Received: 0
Timeout:  1000ms

Call log:
  - Expect "soft toHaveCount" getByRole('heading', { name: 'Participants (2 teens)' }) with timeout 1000ms
  - waiting for getByRole('heading', { name: 'Participants (2 teens)' })
    11 × locator resolved to 0 elements
       - unexpected value "0"

```

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('heading', { name: 'Participants (2 teens)' })
Expected: 1
Received: 0
Timeout:  1000ms

Call log:
  - Expect "soft toHaveCount" getByRole('heading', { name: 'Participants (2 teens)' }) with timeout 1000ms
  - waiting for getByRole('heading', { name: 'Participants (2 teens)' })
    11 × locator resolved to 0 elements
       - unexpected value "0"

```

```
Error: mute is blocked because the host sees no present teens

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

```
Error: remove is blocked because the host sees no present teens

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

# Page snapshot

```yaml
- generic [ref=f1e3]:
  - generic [ref=f1e4]: Demo mode — sample data saved only in this browser. Add your Firebase keys to go live.
  - banner [ref=f1e5]:
    - generic [ref=f1e6]:
      - link "TruCare home" [ref=f1e7] [cursor=pointer]:
        - /url: ""
        - generic [ref=f1e16]: TruCare
      - generic [ref=f1e18]:
        - group "Language" [ref=f1e19]:
          - button "EN" [pressed] [ref=f1e20] [cursor=pointer]
          - button "हि" [ref=f1e21] [cursor=pointer]
        - link "Log in" [ref=f1e22] [cursor=pointer]:
          - /url: login
        - link "Join with my NGO code" [ref=f1e23] [cursor=pointer]:
          - /url: join
        - button "Get help" [ref=f1e24] [cursor=pointer]:
          - generic [aria-hidden] [ref=f1e25]: 
          - text: Get help
  - main [ref=f1e26]:
    - generic [ref=f1e30]:
      - generic [ref=f1e31]:
        - generic [ref=f1e32]:
          - generic [aria-hidden] [ref=f1e33]: 
          - text: For teens (12–18) in NGO programmes
        - heading "You don't have to figure it out alone." [level=1] [ref=f1e34]
        - paragraph [ref=f1e35]: Talk privately with a trusted NGO counsellor or join small, moderated group circles with teens who get what you’re going through.
        - generic [ref=f1e36]:
          - link "Join with my NGO code" [ref=f1e37] [cursor=pointer]:
            - /url: join
            - generic [aria-hidden] [ref=f1e38]: 
            - text: Join with my NGO code
          - link "I already have an account" [ref=f1e39] [cursor=pointer]:
            - /url: login
      - generic [ref=f1e40]:
        - img "A teen sitting comfortably on a cushion, chatting on her phone" [ref=f1e42]
        - generic [ref=f1e43]:
          - generic [aria-hidden] [ref=f1e45]: 
          - generic [ref=f1e46]: Only verified NGO counsellors
    - generic [ref=f1e48]:
      - heading "How TruCare works" [level=2] [ref=f1e49]
      - paragraph [ref=f1e50]: Three simple, parent-approved steps to enter your safe space.
      - generic [ref=f1e51]:
        - article [ref=f1e52]:
          - generic [ref=f1e53]:
            - generic [aria-hidden] [ref=f1e55]: 
            - generic [ref=f1e56]: Step 1
          - heading "Get a code from your NGO" [level=3] [ref=f1e57]
          - paragraph [ref=f1e58]: Your NGO mentor gives you a private invite code — no public sign-ups or strangers.
        - article [ref=f1e59]:
          - generic [ref=f1e60]:
            - generic [aria-hidden] [ref=f1e62]: 
            - generic [ref=f1e63]: Step 2
          - heading "Your parent says yes by SMS" [level=3] [ref=f1e64]
          - paragraph [ref=f1e65]: We send a quick, plain-language SMS so your parent or guardian can approve with a one-time code.
        - article [ref=f1e66]:
          - generic [ref=f1e67]:
            - generic [aria-hidden] [ref=f1e69]: 
            - generic [ref=f1e70]: Step 3
          - heading "Talk or join a circle" [level=3] [ref=f1e71]
          - paragraph [ref=f1e72]: Pick a nickname, message your NGO counsellor one-on-one, or listen in on a small peer circle.
    - generic [ref=f1e74]:
      - heading "Support that fits how you want to talk" [level=2] [ref=f1e75]
      - paragraph [ref=f1e76]: Whether you want quiet one-on-one time or a small circle of peers, you choose.
      - generic [ref=f1e77]:
        - article [ref=f1e78]:
          - heading "Chat with your counsellor" [level=3] [ref=f1e79]:
            - generic [aria-hidden] [ref=f1e81]: 
            - text: Chat with your counsellor
          - paragraph [ref=f1e82]: Message a trained, verified counsellor from your NGO anytime you feel stuck, worried, or just need someone to listen without judgement.
        - article [ref=f1e83]:
          - heading "Group circles" [level=3] [ref=f1e84]:
            - generic [aria-hidden] [ref=f1e86]: 
            - text: Group circles
          - paragraph [ref=f1e87]: Join a small, counsellor-led circle of 5–8 teens around topics that matter right now. Speak up or just listen — both are welcome.
          - generic [ref=f1e88]:
            - generic [ref=f1e89]: Exam stress
            - generic [ref=f1e90]: Friendships
            - generic [ref=f1e91]: Family
            - generic [ref=f1e92]: Feeling low
            - generic [ref=f1e93]: Small wins
    - generic [ref=f1e95]:
      - heading "Safe by design" [level=2] [ref=f1e96]
      - paragraph [ref=f1e97]: Built with Indian child-safety standards from the ground up.
      - generic [ref=f1e98]:
        - generic [ref=f1e99]:
          - generic [aria-hidden] [ref=f1e100]: 
          - text: Only verified counsellors
        - generic [ref=f1e101]:
          - generic [aria-hidden] [ref=f1e102]: 
          - text: No private messages between kids
        - generic [ref=f1e103]:
          - generic [aria-hidden] [ref=f1e104]: 
          - text: Your real name stays private
        - generic [ref=f1e105]:
          - generic [aria-hidden] [ref=f1e106]: 
          - text: Circles are never recorded
    - generic [ref=f1e108]:
      - text: For parents & guardians
      - heading "Clear consent, real privacy, full control" [level=2] [ref=f1e109]
      - generic [ref=f1e110]:
        - article [ref=f1e111]:
          - generic [aria-hidden] [ref=f1e113]: 
          - heading "What you approve" [level=3] [ref=f1e114]
          - paragraph [ref=f1e115]: Before your child joins, you receive an SMS from their NGO programme and confirm your consent with a one-time code.
        - article [ref=f1e116]:
          - generic [aria-hidden] [ref=f1e118]: 
          - heading "What you’ll never see" [level=3] [ref=f1e119]
          - paragraph [ref=f1e120]: Private chats with counsellors and group circle discussions stay confidential — so teens feel safe opening up honestly.
        - article [ref=f1e121]:
          - generic [aria-hidden] [ref=f1e123]: 
          - heading "How to delete data" [level=3] [ref=f1e124]
          - paragraph [ref=f1e125]: Withdraw consent, download, or permanently erase your child’s account and records anytime.
      - link "Manage your child’s data" [ref=f1e126] [cursor=pointer]:
        - /url: guardian
        - generic [aria-hidden] [ref=f1e127]: 
        - text: Manage your child’s data
    - generic [ref=f1e129]:
      - generic [ref=f1e130]:
        - heading "Need urgent support right now?" [level=2] [ref=f1e131]
        - paragraph [ref=f1e132]: Tap any number to call free, confidential 24/7 helplines across India.
      - generic [ref=f1e133]:
        - link "Childline 1098" [ref=f1e134] [cursor=pointer]:
          - /url: tel:1098
          - generic [ref=f1e135]:
            - text: Childline
            - generic [aria-hidden] [ref=f1e137]: 
          - generic [ref=f1e138]: "1098"
        - link "Tele-MANAS 14416" [ref=f1e139] [cursor=pointer]:
          - /url: tel:14416
          - generic [ref=f1e140]:
            - text: Tele-MANAS
            - generic [aria-hidden] [ref=f1e142]: 
          - generic [ref=f1e143]: "14416"
        - link "Emergency 112" [ref=f1e144] [cursor=pointer]:
          - /url: tel:112
          - generic [ref=f1e145]:
            - text: Emergency
            - generic [aria-hidden] [ref=f1e147]: 
          - generic [ref=f1e148]: "112"
  - contentinfo [ref=f1e149]:
    - generic [ref=f1e150]:
      - generic [ref=f1e151]:
        - link "TruCare home" [ref=f1e152] [cursor=pointer]:
          - /url: ""
          - generic [ref=f1e161]: TruCare
        - paragraph [ref=f1e163]: Not an emergency service. For immediate crisis help, call 1098, 14416, or 112.
      - navigation "Footer" [ref=f1e164]:
        - link "About" [ref=f1e165] [cursor=pointer]:
          - /url: about
        - link "Privacy" [ref=f1e166] [cursor=pointer]:
          - /url: privacy
        - link "Terms" [ref=f1e167] [cursor=pointer]:
          - /url: terms
        - link "For NGOs" [ref=f1e168] [cursor=pointer]:
          - /url: for-ngos
        - 'link "Parents: your child’s data" [ref=f1e169] [cursor=pointer]':
          - /url: guardian
        - link "Counsellor sign-up" [ref=f1e170] [cursor=pointer]:
          - /url: staff/signup
```

# Test source

```ts
  87  |   const liveCardA = teenA.getByRole('link', { name: 'QA Live Circle' }).locator('xpath=../..');
  88  |   const liveCardB = teenB.getByRole('link', { name: 'QA Live Circle' }).locator('xpath=../..');
  89  |   await liveCardA.getByRole('button', { name: /I’ll come/i }).click();
  90  |   await expect(liveCardA.getByText('1 of 4 spots')).toBeVisible();
  91  |   await expect(liveCardA.getByRole('link', { name: 'Join now' })).toBeVisible();
  92  |   await teenA.getByRole('link', { name: 'QA Live Circle' }).click();
  93  |   await teenA.getByRole('button', { name: /Going ✓ · tap to cancel/ }).click();
  94  |   await expect(teenA.getByRole('button', { name: /I’ll come/ })).toBeVisible();
  95  |   await teenA.getByRole('button', { name: /I’ll come/ }).click();
  96  |   await expect(teenA.getByText('1 of 4 spots filled')).toBeVisible();
  97  |   await teenA.goto('/app/circles');
  98  |   await liveCardB.getByRole('button', { name: /I’ll come/i }).click();
  99  |   await expect(liveCardB.getByText('2 of 4 spots')).toBeVisible();
  100 |   await teenA.goto(`/app/circles/${circleId}`);
  101 |   await expect(teenA.getByText(new RegExp(`${memberB.alias} — everyone uses their alias here`))).toBeVisible();
  102 |   await teenB.goto(`/app/circles/${circleId}`);
  103 |   await expect(teenB.getByText(/Sunny Otter — everyone uses their alias here/)).toBeVisible();
  104 | 
  105 |   await host.goto('/staff/circles');
  106 |   await expect(host.getByText('QA Live Circle')).toBeVisible();
  107 |   const hostRow = host.getByRole('row').filter({ hasText: 'QA Live Circle' });
  108 |   await expect(hostRow.getByRole('button', { name: 'Start circle' })).toBeVisible();
  109 |   await hostRow.getByRole('button', { name: 'Start circle' }).click();
  110 |   await expect(host).toHaveURL(new RegExp(`/staff/circles/${circleId}/host$`));
  111 | 
  112 |   await rohan.goto('/staff/circles');
  113 |   await expect(rohan.getByRole('heading', { name: 'Other circles in your NGO' })).toBeVisible();
  114 |   await expect(rohan.getByRole('row').filter({ hasText: 'QA Live Circle' })).toBeVisible();
  115 |   await rohan.goto(`/staff/circles/${circleId}/host`);
  116 |   await expect(rohan.getByText('Only the host can open this room')).toBeVisible();
  117 |   await lead.goto(`/staff/circles/${circleId}/host`);
  118 |   await expect(lead.getByText('Participants (0 teens)')).toBeVisible();
  119 | 
  120 |   for (const teen of [teenA, teenB]) {
  121 |     await teen.goto(`/app/circles/${circleId}`);
  122 |     await teen.getByRole('link', { name: 'Join now' }).click();
  123 |     const joinButton = teen.getByRole('button', { name: 'Join circle' });
  124 |     await expect(joinButton).toBeDisabled();
  125 |     await teen.getByRole('checkbox', { name: /I agree to follow these circle rules/i }).check();
  126 |     await expect(joinButton).toBeEnabled();
  127 |     await expect(teen.getByRole('button', { name: /Audio/ })).toBeDisabled();
  128 |     await joinButton.click();
  129 |     await expect(teen).toHaveURL(new RegExp(`/app/circles/${circleId}/room$`));
  130 |   }
  131 |   await expect.soft(host.getByRole('heading', { name: 'Participants (2 teens)' })).toHaveCount(1, { timeout: 1000 });
  132 |   expect.soft(await teenA.getByText(memberB.alias, { exact: true }).isVisible()).toBe(true);
  133 |   expect.soft(await teenB.getByText('Sunny Otter', { exact: true }).isVisible()).toBe(true);
  134 |   await host.reload();
  135 |   await teenA.reload();
  136 |   await teenB.reload();
  137 |   await expect.soft(host.getByRole('heading', { name: 'Participants (2 teens)' })).toHaveCount(1, { timeout: 1000 });
  138 |   await lead.reload();
  139 | 
  140 |   const teenAComposer = teenA.getByLabel('Message the circle');
  141 |   const teenBComposer = teenB.getByLabel('Message the circle');
  142 |   const teensCanSend = await teenAComposer.isEnabled() && await teenBComposer.isEnabled();
  143 |   expect.soft(teensCanSend, 'both teens should be able to send messages in the live room').toBe(true);
  144 |   if (teensCanSend) {
  145 |     await teenAComposer.fill('Hello from A');
  146 |     await teenA.getByRole('button', { name: 'Send' }).click();
  147 |     await teenBComposer.fill('Hello from B');
  148 |     await teenB.getByRole('button', { name: 'Send' }).click();
  149 |   }
  150 |   await host.getByPlaceholder('Message the circle as host…').fill('Welcome everyone');
  151 |   await host.getByRole('button', { name: 'Send' }).click();
  152 |   for (const room of [teenA, teenB, host, lead]) {
  153 |     if (teensCanSend) {
  154 |       await expect.soft(room.getByText('Hello from A')).toBeVisible({ timeout: 1000 });
  155 |       await expect.soft(room.getByText('Hello from B')).toBeVisible({ timeout: 1000 });
  156 |     }
  157 |     await expect.soft(room.getByText('Welcome everyone')).toBeVisible({ timeout: 1000 });
  158 |   }
  159 | 
  160 |   await teenB.getByRole('button', { name: /Raise hand privately/i }).click();
  161 |   await expect.soft(teenB.getByText(/Hand raised — the counsellor will reach out/i)).toBeVisible({ timeout: 1000 });
  162 |   await expect.soft(host.getByText(memberB.alias, { exact: true })).toBeVisible({ timeout: 1000 });
  163 |   await expect.soft(teenA.getByText('Raised hands (private)')).toHaveCount(0, { timeout: 1000 });
  164 | 
  165 |   const participantsVisible = await host.getByRole('heading', { name: 'Participants (2 teens)' }).isVisible();
  166 |   if (participantsVisible) {
  167 |     const teenAAlias = host.getByText('Sunny Otter', { exact: true });
  168 |     await teenAAlias.hover();
  169 |     await host.getByRole('button', { name: 'Mute Sunny Otter' }).click();
  170 |     await expect(teenA.getByText(/paused messages for a moment/i)).toBeVisible();
  171 |     await expect(teenA.getByLabel('Message the circle')).toBeDisabled();
  172 |     await host.getByRole('button', { name: 'Unmute Sunny Otter' }).click();
  173 |     await expect(teenA.getByLabel('Message the circle')).toBeEnabled();
  174 |   } else {
  175 |     expect.soft(participantsVisible, 'mute is blocked because the host sees no present teens').toBe(true);
  176 |   }
  177 | 
  178 |   if (participantsVisible) {
  179 |     const teenBAlias = host.getByText(memberB.alias, { exact: true });
  180 |     await teenBAlias.hover();
  181 |     host.once('dialog', (dialog) => dialog.accept());
  182 |     await host.getByRole('button', { name: `Remove ${memberB.alias}` }).click();
  183 |     await expect(teenB.getByText(/The counsellor has paused your place/i)).toBeVisible();
  184 |     await teenB.reload();
  185 |     await expect(teenB.getByText(/The counsellor has paused your place/i)).toBeVisible();
  186 |   } else {
> 187 |     expect.soft(participantsVisible, 'remove is blocked because the host sees no present teens').toBe(true);
      |                                                                                                  ^ Error: remove is blocked because the host sees no present teens
  188 |   }
  189 | 
  190 |   await teenA.getByRole('button', { name: 'Leave', exact: true }).click();
  191 |   await expect(teenA.getByRole('heading', { name: /Thanks for being there today/i })).toBeVisible();
  192 |   await teenA.getByRole('radio', { name: 'Calm' }).click();
  193 |   await expect(teenA.getByText(/Thanks for sharing/i)).toBeVisible();
  194 |   await teenA.goto(`/app/circles/${circleId}/join`);
  195 |   await teenA.getByRole('checkbox', { name: /I agree to follow these circle rules/i }).check();
  196 |   await teenA.getByRole('button', { name: 'Join circle' }).click();
  197 |   await expect(teenA).toHaveURL(new RegExp(`/app/circles/${circleId}/room$`));
  198 | 
  199 |   await host.goto(`/staff/circles/${circleId}/host`);
  200 |   const followUpButton = host.getByRole('button', { name: 'Follow up 1:1' });
  201 |   if (await followUpButton.isVisible()) {
  202 |     await followUpButton.click();
  203 |     await expect(host).toHaveURL(/\/staff\/kids\//);
  204 |     await teenB.goto('/app/talk');
  205 |     await expect(teenB.getByText('Ananya Sharma', { exact: true })).toBeVisible();
  206 |     await host.goto(`/staff/circles/${circleId}/host`);
  207 |   } else {
  208 |     expect.soft(await followUpButton.isVisible(), 'follow-up chat is blocked because the hand is not available in the host inbox').toBe(true);
  209 |   }
  210 |   await host.getByRole('button', { name: 'End circle' }).click();
  211 |   await expect(host).toHaveURL(/\/staff\/circles$/);
  212 |   await expect(teenA.getByRole('heading', { name: /Thanks for being there today/i })).toBeVisible();
  213 |   await expect(host.getByRole('heading', { name: 'Past circles & raised-hand follow-ups' })).toBeVisible();
  214 |   await expect(host.getByRole('link', { name: /1 raised · Follow up/ })).toBeVisible();
  215 | 
  216 |   const seededTitle = 'Making real friends & setting boundaries';
  217 |   await teenA.goto('/app/circles');
  218 |   const seededHref = await teenA.getByRole('link', { name: seededTitle }).getAttribute('href');
  219 |   await teenA.goto(seededHref);
  220 |   await teenA.getByRole('link', { name: 'Join now' }).click();
  221 |   await teenA.getByRole('checkbox', { name: /I agree to follow these circle rules/i }).check();
  222 |   await teenA.getByRole('button', { name: 'Join circle' }).click();
  223 |   await expect(teenA).toHaveURL(/\/app\/circles\/c_live\/room$/);
  224 | 
  225 |   const meera = await context.newPage();
  226 |   await loginWithCredentials(meera, 'meera@demo.in', 'demo1234');
  227 |   await expect(meera).toHaveURL(/\/staff$/);
  228 |   await meera.goto('/staff/circles');
  229 |   const seededRow = meera.getByRole('row').filter({ hasText: seededTitle });
  230 |   await expect(seededRow.getByRole('button', { name: 'Open room' })).toBeVisible();
  231 |   await seededRow.getByRole('button', { name: 'Open room' }).click();
  232 |   await expect(meera).toHaveURL(/\/staff\/circles\/c_live\/host$/);
  233 |   await teenA.getByPlaceholder('Share a thought with the circle…').fill('Seeded hello from Riya');
  234 |   await teenA.getByRole('button', { name: 'Send' }).click();
  235 |   await expect(meera.getByText('Seeded hello from Riya')).toBeVisible();
  236 |   await meera.getByPlaceholder('Message the circle as host…').fill('Welcome back, Riya');
  237 |   await meera.getByRole('button', { name: 'Send' }).click();
  238 |   await expect(teenA.getByText('Welcome back, Riya')).toBeVisible();
  239 | 
  240 |   await guardianB.close();
  241 |   await guardianC.close();
  242 |   await meera.close();
  243 | });
  244 | 
```