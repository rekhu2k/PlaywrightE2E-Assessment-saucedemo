import { Page, Locator } from '@playwright/test';
import BasePage from './BasePage';

/** checkout-step-two.html — order review + totals. */
export default class CheckoutOverviewPage extends BasePage {
  readonly pageTitle: Locator;
  readonly cartItems: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    super(page);
    this.pageTitle = page.locator('.title');
    this.cartItems = page.locator('.cart_item');
    this.subtotalLabel = page.locator('.summary_subtotal_label');
    this.taxLabel = page.locator('.summary_tax_label');
    this.totalLabel = page.locator('.summary_total_label');
    this.finishButton = page.locator('[data-test="finish"]');
    this.cancelButton = page.locator('[data-test="cancel"]');
  }

  async getSubtotal(): Promise<number> {
    const text = await this.subtotalLabel.textContent();
    return Number(text?.replace('Item total: $', '').trim() ?? '0');
  }

  async getTax(): Promise<number> {
    const text = await this.taxLabel.textContent();
    return Number(text?.replace('Tax: $', '').trim() ?? '0');
  }

  async getTotal(): Promise<number> {
    const text = await this.totalLabel.textContent();
    return Number(text?.replace('Total: $', '').trim() ?? '0');
  }

  async getItemCount(): Promise<number> {
    return this.cartItems.count();
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }
}
