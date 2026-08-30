import { test, expect } from '@playwright/test';
import LoginPage from '../src/pages/LoginPage';
import InventoryPage from '../src/pages/InventoryPage';
import { USERS, LOGINABLE_USERS } from '../src/data/users';

test.describe('Login validation — all SauceDemo users', () => {
  for (const [key, user] of LOGINABLE_USERS) {
    test(`${key} (${user.username}) can log in successfully`, async ({ page }) => {
      const loginPage = new LoginPage(page);
      const inventoryPage = new InventoryPage(page);

      await loginPage.open();
      await loginPage.login(user.username, user.password);

      await expect(page).toHaveURL(/inventory\.html/, { timeout: 15_000 });
      expect(await inventoryPage.isDisplayed()).toBeTruthy();
    });
  }

  test('locked_out_user is blocked from logging in with the correct error message', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const user = USERS.lockedOut;

    await loginPage.open();
    await loginPage.login(user.username, user.password);

    const errorText = await loginPage.getErrorMessageText();
    expect(errorText).toContain('Sorry, this user has been locked out');

    // User should remain on the login page — no navigation occurred.
    await expect(page).toHaveURL('https://www.saucedemo.com/');
    expect(await loginPage.isLoginPageDisplayed()).toBeTruthy();
  });

  test('invalid credentials show a generic mismatch error', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login('invalid_user', 'wrong_password');

    const errorText = await loginPage.getErrorMessageText();
    expect(errorText).toContain('Username and password do not match');
  });

  test('empty credentials show a required-field error', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.loginButton.click();

    const errorText = await loginPage.getErrorMessageText();
    expect(errorText).toContain('Username is required');
  });
});
