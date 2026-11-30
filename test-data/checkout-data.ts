export interface CheckoutCustomer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export interface CheckoutProduct {
  name: string;
  price: number;
}

export interface CheckoutValidationScenario {
  name: string;
  customer: CheckoutCustomer;
  expectedError: string;
}

export interface CheckoutTestData {
  validCustomer: CheckoutCustomer;
  selectedProduct: CheckoutProduct;
  taxRate: number;
  validationScenarios: CheckoutValidationScenario[];
}

// Default customer information
const defaultCustomer: CheckoutCustomer = {
  firstName: "Test",
  lastName: "User",
  postalCode: "12345",
};

// Factory for creating checkout customers with optional overrides
export function createCheckoutCustomer(
  overrides: Partial<CheckoutCustomer> = {},
): CheckoutCustomer {
  return {
    ...defaultCustomer,
    ...overrides,
  };
}

// Shared checkout test data
export const checkoutTestData: CheckoutTestData = {
  validCustomer: createCheckoutCustomer(),

  validationScenarios: [
    {
      name: "missing first name",
      customer: createCheckoutCustomer({
        firstName: "",
      }),
      expectedError: "Error: First Name is required",
    },
    {
      name: "missing last name",
      customer: createCheckoutCustomer({
        lastName: "",
      }),
      expectedError: "Error: Last Name is required",
    },
    {
      name: "missing postal code",
      customer: createCheckoutCustomer({
        postalCode: "",
      }),
      expectedError: "Error: Postal Code is required",
    },
  ],

  selectedProduct: {
    name: "Sauce Labs Backpack",
    price: 29.99,
  },

  taxRate: 0.08,
};
