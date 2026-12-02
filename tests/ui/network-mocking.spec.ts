import { type Page } from "@playwright/test";
import { test, expect } from "../../fixtures";
import { InventoryPage } from "../../pages/InventoryPage";
import { sauceDemoProducts } from "../../test-data/saucedemo-data";

const BACKPACK_NAME = sauceDemoProducts.backpack.name;

async function getBackpackImage(page: Page) {
  const inventoryPage = new InventoryPage(page);
  await inventoryPage.navigate();

  const backpack = inventoryPage.getProductCard(BACKPACK_NAME);
  const productImage = inventoryPage.getProductImage(BACKPACK_NAME);
  const imageUrl = await inventoryPage.getProductImageUrl(BACKPACK_NAME);

  await expect(backpack).toBeVisible();
  await expect(productImage).toBeVisible();

  return { inventoryPage, backpack, productImage, imageUrl };
}

test.describe("Network response interception", { tag: "@regression" }, () => {
  test("Successfully loads a mocked product image", async ({
    authenticatedPage: page,
  }) => {
    const { inventoryPage, backpack, productImage, imageUrl } =
      await getBackpackImage(page);

    let intercepted = false;

    await page.route(imageUrl, async (route) => {
      intercepted = true;
      await route.fulfill({
        status: 200,
        contentType: "image/svg+xml",
        body: `
          <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10">
            <rect width="10" height="10" fill="green"/>
          </svg>
        `,
      });
    });

    const responsePromise = page.waitForResponse(
      (response) => response.url() === imageUrl,
    );
    await page.reload();
    const response = await responsePromise;

    expect(intercepted).toBe(true);
    expect(response.status()).toBe(200);

    await expect(productImage).toBeVisible();
    await expect
      .poll(() =>
        productImage.evaluate(
          (image) => (image as HTMLImageElement).naturalWidth,
        ),
      )
      .toBeGreaterThan(0);

    await expect(
      backpack.getByText(BACKPACK_NAME, { exact: true }),
    ).toBeVisible();

    await expect(
      inventoryPage.getProductActionButton(BACKPACK_NAME, "Add to cart"),
    ).toBeVisible();
    await inventoryPage.addProductToCart(BACKPACK_NAME);
    await expect(
      inventoryPage.getProductActionButton(BACKPACK_NAME, "Remove"),
    ).toBeVisible();
  });

  test("Handles a failed product image response", async ({
    authenticatedPage: page,
  }) => {
    const { inventoryPage, backpack, productImage, imageUrl } =
      await getBackpackImage(page);

    let intercepted = false;

    await page.route(imageUrl, async (route) => {
      intercepted = true;
      await route.fulfill({
        status: 503,
        contentType: "text/plain",
        body: "Service Unavailable",
      });
    });

    const responsePromise = page.waitForResponse(
      (response) => response.url() === imageUrl,
    );
    await page.reload();
    const response = await responsePromise;

    expect(intercepted).toBe(true);
    expect(response.status()).toBe(503);

    await expect(backpack).toBeVisible();
    await expect
      .poll(() =>
        productImage.evaluate(
          (image) => (image as HTMLImageElement).naturalWidth,
        ),
      )
      .toBe(0);

    await expect(
      backpack.getByText(BACKPACK_NAME, { exact: true }),
    ).toBeVisible();
    await expect(
      inventoryPage.getProductActionButton(BACKPACK_NAME, "Add to cart"),
    ).toBeVisible();

    await inventoryPage.addProductToCart(BACKPACK_NAME);
    await expect(
      inventoryPage.getProductActionButton(BACKPACK_NAME, "Remove"),
    ).toBeVisible();
  });
});
