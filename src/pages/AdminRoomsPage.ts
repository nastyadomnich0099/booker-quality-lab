import type { Locator, Page } from '@playwright/test';
import type { NewRoom } from '../api/schemas';

/**
 * Admin "Rooms" page.
 *
 * The create-room inputs have no <label>, so role/label locators are not possible.
 * That is an accessibility finding (WCAG 1.3.1, 4.1.2) documented in docs/FINDINGS.md;
 * until it is fixed we fall back to test ids and ids — the documented last resort.
 */
export class AdminRoomsPage {
  readonly roomName: Locator;
  readonly type: Locator;
  readonly accessible: Locator;
  readonly price: Locator;
  readonly createButton: Locator;
  readonly roomRows: Locator;
  readonly errorAlert: Locator;

  constructor(private readonly page: Page) {
    this.roomName = page.getByTestId('roomName');
    this.type = page.locator('#type');
    this.accessible = page.locator('#accessible');
    this.price = page.locator('#roomPrice');
    this.createButton = page.getByRole('button', { name: 'Create' });
    this.roomRows = page.getByTestId('roomlisting');
    // No role="alert": screen readers do not announce the error (finding A11Y-03).
    this.errorAlert = page.locator('.alert-danger');
  }

  async open(): Promise<void> {
    await this.page.goto('/admin/rooms');
  }

  rowFor(roomName: string): Locator {
    return this.roomRows.filter({ hasText: roomName });
  }

  async createRoom(
    room: Pick<NewRoom, 'roomName' | 'type' | 'accessible' | 'roomPrice' | 'features'>,
  ): Promise<void> {
    await this.roomName.fill(room.roomName);
    await this.type.selectOption(room.type);
    await this.accessible.selectOption(String(room.accessible));
    await this.price.fill(String(room.roomPrice));
    for (const feature of room.features) {
      // Checkboxes do have labels, so here we can use the accessible locator.
      await this.page.getByLabel(feature, { exact: true }).check();
    }
    await this.createButton.click();
  }
}
