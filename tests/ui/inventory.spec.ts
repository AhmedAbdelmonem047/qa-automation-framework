import { test, expect } from "../../fixtures";
import { InventoryPage } from "../../pages/InventoryPage";

test.describe("Inventory", { tag: "@regression" }, () => {
  test.beforeEach(async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    await inventoryPage.navigate();
  });

  test("Inventory visibility", { tag: "@smoke" }, async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    await expect(inventoryPage.productList).toBeVisible();
  });

  test("Product count", async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    await expect(inventoryPage.productItems).toHaveCount(6);
  });

  test("Product information", async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const products = await inventoryPage.getAllProducts();

    expect(products).toHaveLength(6);
    for (const product of products) {
      expect(product.name.trim()).not.toBe("");
      expect(product.price.trim()).not.toBe("");
    }
  });

  test("Price ascending sorting", async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    await inventoryPage.sortProducts("lohi");

    const prices = (await inventoryPage.getAllProductPrices()).map((price) =>
      Number(price.replace("$", "")),
    );
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test("Price descending sorting", async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    await inventoryPage.sortProducts("hilo");

    const prices = (await inventoryPage.getAllProductPrices()).map((price) =>
      Number(price.replace("$", "")),
    );
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  test("Name ascending sorting", async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    await inventoryPage.sortProducts("az");

    const names = await inventoryPage.getAllProductNames();
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  test("Name descending sorting", async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    await inventoryPage.sortProducts("za");

    const names = await inventoryPage.getAllProductNames();
    expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)));
  });

  test("Product information after sorting", async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const originalProducts = await inventoryPage.getAllProducts();

    await inventoryPage.sortProducts("lohi");
    const sortedProducts = await inventoryPage.getAllProducts();
    const originalPrices = new Map(
      originalProducts.map(({ name, price }) => [name, price]),
    );

    for (const product of sortedProducts) {
      expect(originalPrices.get(product.name)).toBe(product.price);
    }

    expect(sortedProducts).toHaveLength(originalProducts.length);
  });
});
