import { test, expect } from '@playwright/test';
import LoginPage from '../src/pages/LoginPage';
import InventoryPage from '../src/pages/InventoryPage';
import CartPage from '../src/pages/CartPage';
import CheckoutInfoPage from '../src/pages/CheckoutInfoPage';
import CheckoutOverviewPage from '../src/pages/CheckoutOverviewPage';
import { USERS } from '../src/data/users';
import { CHECKOUT_INFO } from '../src/data/checkoutInfo';

test.describe('Checkout cancel navigation', () => {
  test('standard_user: Cancel on checkout step one (customer info) returns to cart', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const checkoutInfoPage = new CheckoutInfoPage(page);
    const user = USERS.standard;

    await loginPage.open();
    await loginPage.login(user.username, user.password);
    await inventoryPage.addProductToCart('Sauce Labs Backpack');
    await inventoryPage.goToCart();
    await cartPage.checkout();
    await expect(page).toHaveURL(/checkout-step-one\.html/);

    await checkoutInfoPage.cancel();

    await expect(page).toHaveURL(/cart\.html/);
    expect(await cartPage.getCartItemCount()).toBe(1);
  });

  test('standard_user: Cancel on checkout step two (order overview) returns to inventory', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const checkoutInfoPage = new CheckoutInfoPage(page);
    const checkoutOverviewPage = new CheckoutOverviewPage(page);
    const user = USERS.standard;

    await loginPage.open();
    await loginPage.login(user.username, user.password);
    await inventoryPage.addProductToCart('Sauce Labs Backpack');
    await inventoryPage.goToCart();
    await cartPage.checkout();
    await checkoutInfoPage.fillInfo(
      CHECKOUT_INFO.firstName,
      CHECKOUT_INFO.lastName,
      CHECKOUT_INFO.postalCode
    );
    await checkoutInfoPage.continueCheckout();
    await expect(page).toHaveURL(/checkout-step-two\.html/);

    await checkoutOverviewPage.cancel();

    await expect(page).toHaveURL(/inventory\.html/);
    expect(await inventoryPage.isDisplayed()).toBeTruthy();
  });
});
