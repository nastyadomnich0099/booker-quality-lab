import type { Locator, Page } from '@playwright/test';
import { ContactForm } from './components/ContactForm';

export class HomePage {
  readonly contactForm: ContactForm;
  readonly bookNowLinks: Locator;

  constructor(private readonly page: Page) {
    this.contactForm = new ContactForm(page);
    this.bookNowLinks = page.getByRole('link', { name: 'Book now' });
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }
}
