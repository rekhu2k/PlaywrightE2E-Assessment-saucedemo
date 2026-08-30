import { Page, Locator } from '@playwright/test';
import BasePage from './BasePage';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

/**
 * Converts a human-readable product name into the kebab-case suffix
 * SauceDemo uses for its data-test attributes,
 * e.g. "Sauce Labs Backpack" -> "sauce-labs-backpack".
 */
function toDataTestSlug(productName: string): string {
  return productName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export default class InventoryPage extends BasePage {
  readonly pageTitle: Locator;
  readonly inventoryItems: Locator;
  readonly inventoryItemNames: Locator;
  readonly inventoryItemPrices: Locator;
  readonly inventoryItemImages: Locator;
  readonly cartBadge: Locator;
  readonly cartIcon: Locator;
  readonly sortDropdown: Locator;
  readonly menuButton: Locator;
  readonly closeMenuButton: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    super(page);
    this.pageTitle = page.locator('.title');
    this.inventoryItems = page.locator('.inventory_item');
    this.inventoryItemNames = page.locator('.inventory_item_name');
    this.inventoryItemPrices = page.locator('.inventory_item_price');
    this.inventoryItemImages = page.locator('.inventory_item_img img');
    this.cartBadge = page.locator('.shopping_cart_badge');
    this.cartIcon = page.locator('.shopping_cart_link');
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.menuButton = page.locator('#react-burger-menu-btn');
    this.closeMenuButton = page.locator('#react-burger-cross-btn');
    this.logoutLink = page.locator('#logout_sidebar_link');
  }

  async isDisplayed(): Promise<boolean> {
    return this.pageTitle.isVisible({ timeout: 15_000 });
  }

  addToCartButton(productName: string): Locator {
    return this.page.locator(`[data-test="add-to-cart-${toDataTestSlug(productName)}"]`);
  }

  removeFromCartButton(productName: string): Locator {
    return this.page.locator(`[data-test="remove-${toDataTestSlug(productName)}"]`);
  }

  async addProductToCart(productName: string): Promise<void> {
    await this.addToCartButton(productName).click();
  }

  async addProductsToCart(productNames: string[]): Promise<void> {
    for (const name of productNames) {
      await this.addProductToCart(name);
    }
  }

  async removeProductFromCart(productName: string): Promise<void> {
    await this.removeFromCartButton(productName).click();
  }

  async getCartItemCount(): Promise<number> {
    if (!(await this.cartBadge.isVisible())) return 0;
    const text = await this.cartBadge.textContent();
    return Number(text?.trim() ?? '0');
  }

  async goToCart(): Promise<void> {
    await this.cartIcon.click();
  }

  async getProductNames(): Promise<string[]> {
    return this.inventoryItemNames.allTextContents();
  }

  async getProductPrices(): Promise<number[]> {
    const priceTexts = await this.inventoryItemPrices.allTextContents();
    return priceTexts.map((p) => Number(p.replace('$', '')));
  }

  async getProductImageSources(): Promise<string[]> {
    return this.inventoryItemImages.evaluateAll((imgs) =>
      imgs.map((img) => (img as HTMLImageElement).getAttribute('src') || '')
    );
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortDropdown.selectOption(option);
  }

  async openMenu(): Promise<void> {
    await this.menuButton.click();
  }

  async logout(): Promise<void> {
    await this.openMenu();
    await this.logoutLink.click();
  }
}
