import { Page, Locator, expect } from '@playwright/test';
import BasePage from './BasePage';

export default class LoginPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly errorCloseButton: Locator;
  readonly logo: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-button"]');
    this.errorMessage = page.locator('[data-test="error"]');
    this.errorCloseButton = page.locator('.error-button');
    this.logo = page.locator('.login_logo');
  }

  /** Navigate to the login page (site root). */
  async open(): Promise<void> {
    await this.goto('/');
    await expect(this.logo).toBeVisible();
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async getErrorMessageText(): Promise<string> {
    await expect(this.errorMessage).toBeVisible();
    return (await this.errorMessage.textContent())?.trim() ?? '';
  }

  async isLoginPageDisplayed(): Promise<boolean> {
    return this.loginButton.isVisible();
  }

  async dismissError(): Promise<void> {
    if (await this.errorCloseButton.isVisible()) {
      await this.errorCloseButton.click();
    }
  }
}
