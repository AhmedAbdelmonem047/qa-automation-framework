export type CheckoutData = {
  firstName: string;
  lastName: string;
  postalCode: string;
};

export type CheckoutOverrides = Partial<CheckoutData>;

export type CheckoutValidationCase = {
  name: string;
  overrides: CheckoutOverrides;
  expectedError: string;
};

// Default valid checkout information
const defaultCheckoutData: CheckoutData = {
  firstName: "John",
  lastName: "Doe",
  postalCode: "12345",
};

// Factory for checkout information with optional overrides
export function createCheckoutData(
  overrides: CheckoutOverrides = {},
): CheckoutData {
  return {
    ...defaultCheckoutData,
    ...overrides,
  };
}

// Reusable checkout validation scenarios
export const checkoutValidationCases: readonly CheckoutValidationCase[] = [
  {
    name: "Missing first name",
    overrides: {
      firstName: "",
    },
    expectedError: "Error: First Name is required",
  },
  {
    name: "Missing last name",
    overrides: {
      lastName: "",
    },
    expectedError: "Error: Last Name is required",
  },
  {
    name: "Missing postal code",
    overrides: {
      postalCode: "",
    },
    expectedError: "Error: Postal Code is required",
  },
];
