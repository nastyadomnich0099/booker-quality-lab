import { test, expect } from '../../src/fixtures';
import { buildMessage } from '../../src/data/factories';

test.describe('Contact form', { tag: '@ui' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('guest can send a message', { tag: ['@smoke', '@mobile'] }, async ({ homePage }) => {
    const message = buildMessage();

    await homePage.contactForm.send(message);

    const form = homePage.contactForm;
    await expect(form.successHeading).toHaveText(`Thanks for getting in touch ${message.name}!`);
    await expect(form.root).toContainText(message.subject);
  });

  test('empty form shows an error for every required field', async ({ homePage }) => {
    await homePage.contactForm.submitButton.click();

    // Server-side validation messages are rendered in the form.
    await expect(homePage.contactForm.errors).not.toHaveCount(0);
    await expect(homePage.contactForm.root).toContainText('Name may not be blank');
    await expect(homePage.contactForm.root).toContainText('Email may not be blank');
    await expect(homePage.contactForm.successHeading).toBeHidden();
  });

  test('too short subject is explained to the user', async ({ homePage }) => {
    await homePage.contactForm.send(buildMessage({ subject: 'Hi' }));

    await expect(homePage.contactForm.root).toContainText(
      'Subject must be between 5 and 100 characters.',
    );
  });

  test(
    'form can be completed with the keyboard only',
    { tag: '@a11y' },
    async ({ homePage, page, tabKey }) => {
      const message = buildMessage();
      const form = homePage.contactForm;

      await form.name.focus();
      await page.keyboard.type(message.name);
      for (const value of [message.email, message.phone, message.subject, message.description]) {
        await page.keyboard.press(tabKey);
        await page.keyboard.type(value);
      }
      await page.keyboard.press(tabKey);
      await expect(form.submitButton).toBeFocused();
      await page.keyboard.press('Enter');

      await expect(form.successHeading).toBeVisible();
    },
  );
});
