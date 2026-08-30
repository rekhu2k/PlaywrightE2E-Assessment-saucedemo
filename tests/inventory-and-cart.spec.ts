import { test, expect } from '@playwright/test';
import LoginPage from '../src/pages/LoginPage';
import InventoryPage from '../src/pages/InventoryPage';
import CartPage from '../src/pages/CartPage';
import { USERS } from '../src/data/users';

test.describe('Inventory & cart behavior', () => {
  test('standard_user: sorting by price low-to-high orders items correctly', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const user = USERS.standard;

    await loginPage.open();
    await loginPage.login(user.username, user.password);
    await expect(page).toHaveURL(/inventory\.html/);

    await inventoryPage.sortBy('lohi');
    const prices = await inventoryPage.getProductPrices();
    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sorted);
  });

  test('standard_user: item added to cart on inventory page is reflected on cart page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const user = USERS.standard;
    const product = 'Sauce Labs Fleece Jacket';

    await loginPage.open();
    await loginPage.login(user.username, user.password);
    await inventoryPage.addProductToCart(product);
    expect(await inventoryPage.getCartItemCount()).toBe(1);

    await inventoryPage.goToCart();
    const names = await cartPage.getCartItemNames();
    expect(names).toContain(product);

    await cartPage.removeProduct(product);
    expect(await cartPage.getCartItemCount()).toBe(0);
  });

  test('problem_user: product images are broken (documented SauceDemo bug)', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const user = USERS.problem;

    await loginPage.open();
    await loginPage.login(user.username, user.password);
    await expect(page).toHaveURL(/inventory\.html/);

    const sources = await inventoryPage.getProductImageSources();
    const uniqueSources = new Set(sources);

    // problem_user is documented to be served the same image for multiple
    // distinct products, so the number of unique image URLs should be
    // fewer than the number of products shown.
    expect(uniqueSources.size).toBeLessThan(sources.length);
  });

  test('performance_glitch_user: inventory page eventually loads despite added latency', async ({ page }) => {
    test.slow();
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const user = USERS.performanceGlitch;

    const start = Date.now();
    await loginPage.open();
    await loginPage.login(user.username, user.password);
    await expect(page).toHaveURL(/inventory\.html/, { timeout: 20_000 });
    expect(await inventoryPage.isDisplayed()).toBeTruthy();
    const elapsedMs = Date.now() - start;

    // Not a strict perf assertion — just documents that this user is
    // measurably slower than the standard_user login.
    console.log(`performance_glitch_user login+load took ${elapsedMs}ms`);
  });

  test('standard_user: cart badge count updates correctly across multiple add/remove actions', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const user = USERS.standard;
    const productA = 'Sauce Labs Backpack';
    const productB = 'Sauce Labs Bike Light';
    const productC = 'Sauce Labs Bolt T-Shirt';

    await loginPage.open();
    await loginPage.login(user.username, user.password);

    await inventoryPage.addProductToCart(productA);
    expect(await inventoryPage.getCartItemCount()).toBe(1);

    await inventoryPage.addProductToCart(productB);
    await inventoryPage.addProductToCart(productC);
    expect(await inventoryPage.getCartItemCount()).toBe(3);

    await inventoryPage.removeProductFromCart(productB);
    expect(await inventoryPage.getCartItemCount()).toBe(2);

    await inventoryPage.removeProductFromCart(productA);
    await inventoryPage.removeProductFromCart(productC);
    expect(await inventoryPage.getCartItemCount()).toBe(0);
  });

  test('standard_user: Continue Shopping button on cart page returns to inventory', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const user = USERS.standard;

    await loginPage.open();
    await loginPage.login(user.username, user.password);
    await inventoryPage.addProductToCart('Sauce Labs Backpack');

    await inventoryPage.goToCart();
    await expect(page).toHaveURL(/cart\.html/);

    await cartPage.continueShopping();
    await expect(page).toHaveURL(/inventory\.html/);
    expect(await inventoryPage.isDisplayed()).toBeTruthy();
  });

  test('standard_user: logout via menu returns to the login page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const user = USERS.standard;

    await loginPage.open();
    await loginPage.login(user.username, user.password);
    await expect(page).toHaveURL(/inventory\.html/);

    await inventoryPage.logout();

    await expect(page).toHaveURL('https://www.saucedemo.com/');
    expect(await loginPage.isLoginPageDisplayed()).toBeTruthy();
  });
});
