import { sauceDemoProducts, type SauceDemoProduct } from "./saucedemo-data";

export interface CheckoutCustomer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export interface CheckoutValidationScenario {
  name: string;
  customer: CheckoutCustomer;
  expectedError: string;
}

export interface CheckoutTestData {
  validCustomer: CheckoutCustomer;
  selectedProduct: SauceDemoProduct;
  taxRate: number;
  validationScenarios: readonly CheckoutValidationScenario[];
}

const defaultCustomer: CheckoutCustomer = {
  firstName: "Test",
  lastName: "User",
  postalCode: "12345",
};

export function createCheckoutCustomer(
  overrides: Partial<CheckoutCustomer> = {},
): CheckoutCustomer {
  return {
    ...defaultCustomer,
    ...overrides,
  };
}

export const checkoutTestData: CheckoutTestData = {
  validCustomer: createCheckoutCustomer(),

  validationScenarios: [
    {
      name: "missing first name",
      customer: createCheckoutCustomer({ firstName: "" }),
      expectedError: "Error: First Name is required",
    },
    {
      name: "missing last name",
      customer: createCheckoutCustomer({ lastName: "" }),
      expectedError: "Error: Last Name is required",
    },
    {
      name: "missing postal code",
      customer: createCheckoutCustomer({ postalCode: "" }),
      expectedError: "Error: Postal Code is required",
    },
  ],

  selectedProduct: sauceDemoProducts.backpack,
  taxRate: 0.08,
};
