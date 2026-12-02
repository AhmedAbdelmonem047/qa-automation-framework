import { test, expect } from "../../fixtures";
import { InventoryPage } from "../../pages/InventoryPage";
import { CartPage } from "../../pages/CartPage";
import { sauceDemoProducts } from "../../test-data/saucedemo-data";

const { backpack, bikeLight, boltTShirt } = sauceDemoProducts;

function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

test.describe("Cart", { tag: "@regression" }, () => {
  test.beforeEach(async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    await inventoryPage.navigate();
  });

  test("Cart is initially empty", async ({ page }) => {
    const cartPage = new CartPage(page);
    await expect(cartPage.cartLink).toBeVisible();
    await expect(cartPage.cartBadge).toBeHidden();
  });

  test("Add product to cart", { tag: "@smoke" }, async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);

    await inventoryPage.addProductToCart(backpack.name);
    await expect(cartPage.cartBadge).toHaveText("1");
    await expect(
      inventoryPage.getProductActionButton(backpack.name, "Remove"),
    ).toBeVisible();
  });

  test("Remove product from inventory", async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);

    await inventoryPage.addProductToCart(backpack.name);
    await expect(cartPage.cartBadge).toHaveText("1");
    await inventoryPage.removeProductFromCart(backpack.name);

    await expect(cartPage.cartBadge).toBeHidden();
    await expect(
      inventoryPage.getProductActionButton(backpack.name, "Add to cart"),
    ).toBeVisible();
  });

  test("Cart contains the correct products and prices", async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);

    await inventoryPage.addProductToCart(backpack.name);
    await inventoryPage.addProductToCart(bikeLight.name);
    await cartPage.openCart();

    await expect(cartPage.cartList).toBeVisible();
    await expect(cartPage.cartItems).toHaveCount(2);
    await expect(await cartPage.getAllCartProducts()).toEqual([
      { name: backpack.name, price: formatCurrency(backpack.price) },
      { name: bikeLight.name, price: formatCurrency(bikeLight.price) },
    ]);
  });

  test("Cart count updates when adding multiple products", async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);

    await inventoryPage.addProductToCart(backpack.name);
    await expect(cartPage.cartBadge).toHaveText("1");

    await inventoryPage.addProductToCart(bikeLight.name);
    await expect(cartPage.cartBadge).toHaveText("2");

    await inventoryPage.addProductToCart(boltTShirt.name);
    await expect(cartPage.cartBadge).toHaveText("3");
  });

  test("Remove selected product from cart page", async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);

    await inventoryPage.addProductToCart(backpack.name);
    await inventoryPage.addProductToCart(bikeLight.name);
    await cartPage.openCart();
    await expect(cartPage.cartBadge).toHaveText("2");

    await cartPage.removeProduct(backpack.name);

    await expect(cartPage.cartBadge).toHaveText("1");
    await expect(cartPage.cartItems).toHaveCount(1);
    expect(await cartPage.getAllCartProductNames()).toEqual([bikeLight.name]);
  });

  test("Cart becomes empty after removing all products", async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);

    await inventoryPage.addProductToCart(backpack.name);
    await inventoryPage.addProductToCart(bikeLight.name);
    await cartPage.openCart();
    await expect(cartPage.cartItems).toHaveCount(2);

    await cartPage.removeProduct(backpack.name);
    await expect(cartPage.cartBadge).toHaveText("1");
    await cartPage.removeProduct(bikeLight.name);

    await expect(cartPage.cartItems).toHaveCount(0);
    await expect(cartPage.cartBadge).toBeHidden();
  });

  test("Cart state persists after returning to inventory", async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);

    await inventoryPage.addProductToCart(backpack.name);
    await cartPage.openCart();
    await expect(cartPage.cartItems).toHaveCount(1);
    await expect(cartPage.cartBadge).toHaveText("1");

    await cartPage.continueShopping();
    await expect(inventoryPage.productList).toBeVisible();
    await expect(cartPage.cartBadge).toHaveText("1");

    await cartPage.openCart();
    expect(await cartPage.getAllCartProductNames()).toEqual([backpack.name]);
  });
});
