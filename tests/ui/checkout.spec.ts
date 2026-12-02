import { test, expect } from "../../fixtures";
import { InventoryPage } from "../../pages/InventoryPage";
import { CartPage } from "../../pages/CartPage";
import { CheckoutPage } from "../../pages/CheckoutPage";
import { checkoutTestData } from "../../test-data/checkout-data";

function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

test(
  "Complete a valid purchase and verify order summary",
  { tag: ["@smoke", "@regression"] },
  async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    const customer = checkoutTestData.validCustomer;
    const product = checkoutTestData.selectedProduct;

    await inventoryPage.navigate();
    await expect(inventoryPage.productList).toBeVisible();

    await inventoryPage.addProductToCart(product.name);
    await cartPage.openCart();
    await expect(page).toHaveURL(/cart\.html/);

    await cartPage.proceedToCheckout();
    await expect(page).toHaveURL(/checkout-step-one\.html/);

    // Wait for the checkout form to be ready.
    await expect(
      page.getByText("Checkout: Your Information", { exact: true }),
    ).toBeVisible();

    await expect(checkoutPage.firstNameInput).toBeVisible();
    await expect(checkoutPage.lastNameInput).toBeVisible();
    await expect(checkoutPage.postalCodeInput).toBeVisible();

    // Fill and verify each field individually.
    await checkoutPage.fillFirstName(customer.firstName);

    await expect(checkoutPage.firstNameInput).toHaveValue(customer.firstName);

    await checkoutPage.fillLastName(customer.lastName);

    await expect(checkoutPage.lastNameInput).toHaveValue(customer.lastName);

    await checkoutPage.fillPostalCode(customer.postalCode);

    await expect(checkoutPage.postalCodeInput).toHaveValue(customer.postalCode);

    // Proceed once all fields are verified.
    await checkoutPage.continueToOverview();

    // Allow additional time for WebKit to complete the transition.
    await expect(page).toHaveURL(/checkout-step-two\.html/, { timeout: 10000 });

    await expect(checkoutPage.cartItems).toHaveCount(1);
    await expect(checkoutPage.cartItems).toContainText(product.name);
    await expect(checkoutPage.cartItems).toContainText(
      formatCurrency(product.price),
    );

    const subtotal = product.price;
    const tax = Math.round(subtotal * checkoutTestData.taxRate * 100) / 100;
    const total = Number((subtotal + tax).toFixed(2));

    await expect(checkoutPage.subtotalLabel).toHaveText(
      `Item total: ${formatCurrency(subtotal)}`,
    );
    await expect(checkoutPage.taxLabel).toHaveText(
      `Tax: ${formatCurrency(tax)}`,
    );
    await expect(checkoutPage.totalLabel).toHaveText(
      `Total: ${formatCurrency(total)}`,
    );

    await checkoutPage.finishPurchase();
    await expect(page).toHaveURL(/checkout-complete\.html/);

    await expect(checkoutPage.completionHeader).toHaveText(
      "Thank you for your order!",
    );
    await expect(checkoutPage.completionMessage).toBeVisible();
    await expect(checkoutPage.backToProductsButton).toBeVisible();
  },
);

test.describe("Checkout form validation", { tag: "@regression" }, () => {
  test.beforeEach(async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);

    await inventoryPage.navigate();
    await inventoryPage.addProductToCart(checkoutTestData.selectedProduct.name);
    await cartPage.openCart();
    await cartPage.proceedToCheckout();

    await expect(page).toHaveURL(/checkout-step-one\.html/);
  });

  for (const scenario of checkoutTestData.validationScenarios) {
    test(`Reject checkout with ${scenario.name}`, async ({ page }) => {
      const checkoutPage = new CheckoutPage(page);

      await checkoutPage.fillCustomerInformation(scenario.customer);

      await expect(checkoutPage.firstNameInput).toHaveValue(
        scenario.customer.firstName,
      );
      await expect(checkoutPage.lastNameInput).toHaveValue(
        scenario.customer.lastName,
      );
      await expect(checkoutPage.postalCodeInput).toHaveValue(
        scenario.customer.postalCode,
      );

      await checkoutPage.continueToOverview();

      await expect(page).toHaveURL(/checkout-step-one\.html/);
      await expect(checkoutPage.errorMessage).toHaveText(
        scenario.expectedError,
      );
    });
  }
});
