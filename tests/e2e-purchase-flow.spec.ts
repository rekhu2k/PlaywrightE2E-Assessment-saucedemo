import { test, expect } from '@playwright/test';
import LoginPage from '../src/pages/LoginPage';
import InventoryPage from '../src/pages/InventoryPage';
import CartPage from '../src/pages/CartPage';
import CheckoutInfoPage from '../src/pages/CheckoutInfoPage';
import CheckoutOverviewPage from '../src/pages/CheckoutOverviewPage';
import CheckoutCompletePage from '../src/pages/CheckoutCompletePage';
import { LOGINABLE_USERS } from '../src/data/users';
import { CHECKOUT_INFO, PRODUCTS_TO_BUY } from '../src/data/checkoutInfo';

/**
 * Full purchase journey — login → add to cart → cart review → checkout info
 * → order overview → confirmation — run once per user that is able to log in.
 * performance_glitch_user intentionally adds latency to page loads, so the
 * whole describe block is marked `test.slow()` to grant a generous timeout
 * budget without slowing down the other, fast users.
 */
for (const [key, user] of LOGINABLE_USERS) {
  test.describe(`E2E purchase flow — ${key} (${user.username})`, () => {
    test.slow();

    test('completes a full purchase from login to order confirmation', async ({ page }) => {
      const loginPage = new LoginPage(page);
      const inventoryPage = new InventoryPage(page);
      const cartPage = new CartPage(page);
      const checkoutInfoPage = new CheckoutInfoPage(page);
      const checkoutOverviewPage = new CheckoutOverviewPage(page);
      const checkoutCompletePage = new CheckoutCompletePage(page);

      await test.step('Log in', async () => {
        await loginPage.open();
        await loginPage.login(user.username, user.password);
        await expect(page).toHaveURL(/inventory\.html/, { timeout: 20_000 });
        expect(await inventoryPage.isDisplayed()).toBeTruthy();
      });

      await test.step('Add products to cart', async () => {
        await inventoryPage.addProductsToCart(PRODUCTS_TO_BUY);
        expect(await inventoryPage.getCartItemCount()).toBe(PRODUCTS_TO_BUY.length);
      });

      await test.step('Go to cart and verify items', async () => {
        await inventoryPage.goToCart();
        await expect(page).toHaveURL(/cart\.html/);
        const cartNames = await cartPage.getCartItemNames();
        for (const name of PRODUCTS_TO_BUY) {
          expect(cartNames).toContain(name);
        }
      });

      await test.step('Proceed to checkout and fill customer info', async () => {
        await cartPage.checkout();
        await expect(page).toHaveURL(/checkout-step-one\.html/);
        await checkoutInfoPage.fillInfo(
          CHECKOUT_INFO.firstName,
          CHECKOUT_INFO.lastName,
          CHECKOUT_INFO.postalCode
        );
        await checkoutInfoPage.continueCheckout();
      });

      await test.step('Verify order overview and totals', async () => {
        await expect(page).toHaveURL(/checkout-step-two\.html/);
        expect(await checkoutOverviewPage.getItemCount()).toBe(PRODUCTS_TO_BUY.length);

        const subtotal = await checkoutOverviewPage.getSubtotal();
        const tax = await checkoutOverviewPage.getTax();
        const total = await checkoutOverviewPage.getTotal();
        expect(Math.round((subtotal + tax) * 100) / 100).toBeCloseTo(total, 2);
      });

      await test.step('Finish checkout and verify confirmation', async () => {
        await checkoutOverviewPage.finish();
        await expect(page).toHaveURL(/checkout-complete\.html/);
        const header = await checkoutCompletePage.getHeaderText();
        expect(header).toBe('Thank you for your order!');
      });
    });
  });
}
