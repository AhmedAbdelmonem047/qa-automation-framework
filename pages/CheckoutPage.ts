import { type Locator, type Page } from "@playwright/test";
import type { CheckoutCustomer } from "../test-data/checkout-data";
import {
  createProductLocators,
  PRODUCT_ITEM_SELECTOR,
} from "./helpers/productLocators";

export class CheckoutPage {
  private readonly page: Page;

  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly errorMessage: Locator;

  readonly cartItems: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;
  readonly paymentInformation: Locator;
  readonly shippingInformation: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;

  readonly completionHeader: Locator;
  readonly completionMessage: Locator;
  readonly backToProductsButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.firstNameInput = page.getByPlaceholder("First Name", { exact: true });
    this.lastNameInput = page.getByPlaceholder("Last Name", { exact: true });
    this.postalCodeInput = page.getByPlaceholder("Zip/Postal Code", {
      exact: true,
    });

    this.continueButton = page.getByRole("button", {
      name: "Continue",
      exact: true,
    });
    this.cancelButton = page.getByRole("button", {
      name: "Cancel",
      exact: true,
    });
    this.errorMessage = page.locator('[data-test="error"]');

    this.cartItems = page.locator(PRODUCT_ITEM_SELECTOR);
    const productLocators = createProductLocators(this.cartItems);
    this.productNames = productLocators.productNames;
    this.productPrices = productLocators.productPrices;

    this.paymentInformation = page.locator('[data-test="payment-info-value"]');
    this.shippingInformation = page.locator(
      '[data-test="shipping-info-value"]',
    );
    this.subtotalLabel = page.locator('[data-test="subtotal-label"]');
    this.taxLabel = page.locator('[data-test="tax-label"]');
    this.totalLabel = page.locator('[data-test="total-label"]');
    this.finishButton = page.getByRole("button", {
      name: "Finish",
      exact: true,
    });

    this.completionHeader = page.getByRole("heading", {
      name: "Thank you for your order!",
      exact: true,
    });
    this.completionMessage = page.getByText(
      "Your order has been dispatched, and will arrive just as fast as the pony can get there!",
      { exact: true },
    );
    this.backToProductsButton = page.getByRole("button", {
      name: "Back Home",
      exact: true,
    });
  }

  async fillCustomerInformation(customer: CheckoutCustomer): Promise<void> {
    await this.fillFirstName(customer.firstName);
    await this.lastNameInput.fill(customer.lastName);
    await this.postalCodeInput.fill(customer.postalCode);
  }

  async fillFirstName(value: string): Promise<void> {
    if (value.length === 0) {
      await this.firstNameInput.fill("");
      return;
    }

    await this.typeFirstName(value);
  }

  async fillLastName(value: string): Promise<void> {
    await this.lastNameInput.fill(value);
  }

  async fillPostalCode(value: string): Promise<void> {
    await this.postalCodeInput.fill(value);
  }

  async typeFirstName(value: string): Promise<void> {
    await this.firstNameInput.click();
    await this.firstNameInput.pressSequentially(value);
  }

  async continueToOverview(): Promise<void> {
    await this.continueButton.click();
  }

  async finishPurchase(): Promise<void> {
    await this.finishButton.click();
  }

  async cancelCheckout(): Promise<void> {
    await this.cancelButton.click();
  }

  async returnToProducts(): Promise<void> {
    await this.backToProductsButton.click();
  }
}
