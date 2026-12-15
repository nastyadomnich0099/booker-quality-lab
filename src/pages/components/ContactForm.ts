import type { Locator, Page } from '@playwright/test';
import type { NewMessage } from '../../api/schemas';

/**
 * Component object: the contact form is a reusable part of the home page,
 * so it gets its own class instead of growing HomePage into a "god object".
 */
export class ContactForm {
  readonly root: Locator;
  readonly name: Locator;
  readonly email: Locator;
  readonly phone: Locator;
  readonly subject: Locator;
  readonly message: Locator;
  readonly submitButton: Locator;
  readonly errors: Locator;
  readonly successHeading: Locator;

  constructor(page: Page) {
    // The <section> has no accessible name, so it is not a landmark — scope by id.
    this.root = page.locator('section#contact');
    this.name = this.root.getByLabel('Name');
    this.email = this.root.getByLabel('Email');
    this.phone = this.root.getByLabel('Phone');
    this.subject = this.root.getByLabel('Subject');
    // Known a11y bug: <label for="message"> points to a textarea with id="description",
    // so the field has no accessible name and getByLabel('Message') finds nothing.
    // Covered by tests/a11y/forms.a11y.spec.ts. Until fixed, use the test id.
    this.message = this.root.getByTestId('ContactDescription');
    this.submitButton = this.root.getByRole('button', { name: 'Submit' });
    this.errors = this.root.locator('.alert-danger p');
    this.successHeading = this.root.getByRole('heading', { name: /Thanks for getting in touch/ });
  }

  async fill(message: Partial<NewMessage>): Promise<void> {
    if (message.name !== undefined) await this.name.fill(message.name);
    if (message.email !== undefined) await this.email.fill(message.email);
    if (message.phone !== undefined) await this.phone.fill(message.phone);
    if (message.subject !== undefined) await this.subject.fill(message.subject);
    if (message.description !== undefined) await this.message.fill(message.description);
  }

  async send(message: Partial<NewMessage>): Promise<void> {
    await this.fill(message);
    await this.submitButton.click();
  }
}
