import { test as base, expect } from '@playwright/test';

export const test = base.extend({
  context: async ({ context }, use, testInfo) => {
    const messages = [];
    context.on('page', (page) => {
      page.on('console', (message) => {
        if (message.type() === 'error' || message.type() === 'warning') {
          messages.push(`${message.type()}: ${message.text()}`);
        }
      });
      page.on('pageerror', (error) => messages.push(`pageerror: ${error.message}`));
    });
    await use(context);
    await testInfo.attach('browser-console', {
      body: Buffer.from(messages.join('\n') || 'No console errors or warnings.'),
      contentType: 'text/plain',
    });
  },
});

export { expect };
