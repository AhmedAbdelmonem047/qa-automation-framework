import { test, expect, type Page } from "@playwright/test";
import { InventoryPage } from "../../pages/InventoryPage";

test.use({
  storageState: "playwright/.auth/user.json",
});

// Get the actual backpack image URL from SauceDemo.
async function getBackpackImage(page: Page) {
  const inventoryPage = new InventoryPage(page);
  await inventoryPage.navigate();

  const backpack = page.locator('[data-test="inventory-item"]').filter({
    has: page.getByText("Sauce Labs Backpack", { exact: true }),
  });

  const productImage = backpack.locator("img");

  await expect(productImage).toBeVisible();

  const imageSrc = await productImage.getAttribute("src");

  expect(imageSrc).toBeTruthy();

  const imageUrl = new URL(imageSrc!, page.url()).href;

  return { backpack, productImage, imageUrl };
}

test.describe("Network response interception", () => {
  // Test a successful product image response.
  test("Successfully loads a mocked product image", async ({ page }) => {
    const { backpack, productImage, imageUrl } = await getBackpackImage(page);

    let intercepted = false;

    // Intercept the actual image URL.
    await page.route(imageUrl, async (route) => {
      intercepted = true;

      await route.fulfill({
        status: 200,
        contentType: "image/svg+xml",
        body: `
          <svg xmlns="http://www.w3.org/2000/svg"
               width="10" height="10">
            <rect width="10" height="10" fill="green"/>
          </svg>
        `,
      });
    });

    // Wait for the mocked response after reloading.
    const responsePromise = page.waitForResponse(
      (response) => response.url() === imageUrl,
    );

    await page.reload();

    const response = await responsePromise;

    // Verify that the request was intercepted successfully.
    expect(intercepted).toBe(true);
    expect(response.status()).toBe(200);

    // Verify that the mocked image was successfully decoded.
    await expect(productImage).toBeVisible();

    await expect
      .poll(() =>
        productImage.evaluate(
          (image) => (image as HTMLImageElement).naturalWidth,
        ),
      )
      .toBeGreaterThan(0);

    // Verify that the product information remains visible.
    await expect(
      backpack.getByText("Sauce Labs Backpack", { exact: true }),
    ).toBeVisible();

    // Verify that the product can be added to the cart.
    const addButton = backpack.getByRole("button", {
      name: "Add to cart",
    });

    await expect(addButton).toBeVisible();

    await addButton.click();

    // Verify that the UI reflects the updated cart state.
    await expect(
      backpack.getByRole("button", { name: "Remove" }),
    ).toBeVisible();
  });

  // Test a failed product image response.
  test("Handles a failed product image response", async ({ page }) => {
    const { backpack, productImage, imageUrl } = await getBackpackImage(page);

    let intercepted = false;

    // Intercept the actual image URL.
    await page.route(imageUrl, async (route) => {
      intercepted = true;

      await route.fulfill({
        status: 503,
        contentType: "text/plain",
        body: "Service Unavailable",
      });
    });

    // Wait for the mocked response after reloading.
    const responsePromise = page.waitForResponse(
      (response) => response.url() === imageUrl,
    );

    await page.reload();

    const response = await responsePromise;

    // Verify that the request was intercepted and failed.
    expect(intercepted).toBe(true);
    expect(response.status()).toBe(503);

    // Verify that the product card remains visible.
    await expect(backpack).toBeVisible();

    // Verify that the product image failed to load.
    await expect
      .poll(() =>
        productImage.evaluate(
          (image) => (image as HTMLImageElement).naturalWidth,
        ),
      )
      .toBe(0);

    // Verify that the product information remains available.
    await expect(
      backpack.getByText("Sauce Labs Backpack", { exact: true }),
    ).toBeVisible();

    // Verify that the user can still add the product.
    const addButton = backpack.getByRole("button", {
      name: "Add to cart",
    });

    await expect(addButton).toBeVisible();

    await addButton.click();

    // Verify that the product was added despite the image failure.
    await expect(
      backpack.getByRole("button", { name: "Remove" }),
    ).toBeVisible();
  });
});
