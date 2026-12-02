export type LoginCredentials = {
  username: string;
  password: string;
};

export type LoginValidationCase = {
  name: string;
  username: string;
  password: string;
  expectedError: string;
};

export const sauceDemoUsers = {
  standard: {
    username: "standard_user",
    password: "secret_sauce",
  },
  lockedOut: {
    username: "locked_out_user",
    password: "secret_sauce",
  },
  performanceGlitch: {
    username: "performance_glitch_user",
    password: "secret_sauce",
  },
} satisfies Record<string, LoginCredentials>;

const invalidCredentialsError =
  "Epic sadface: Username and password do not match any user in this service";

export const loginValidationCases: readonly LoginValidationCase[] = [
  {
    name: "invalid username",
    username: "wrong_user",
    password: "secret_sauce",
    expectedError: invalidCredentialsError,
  },
  {
    name: "invalid password",
    username: "standard_user",
    password: "wrong_password",
    expectedError: invalidCredentialsError,
  },
  {
    name: "invalid username and password",
    username: "wrong_user",
    password: "wrong_password",
    expectedError: invalidCredentialsError,
  },
  {
    name: "empty username",
    username: "",
    password: "secret_sauce",
    expectedError: "Epic sadface: Username is required",
  },
  {
    name: "empty password",
    username: "standard_user",
    password: "",
    expectedError: "Epic sadface: Password is required",
  },
  {
    name: "empty username and password",
    username: "",
    password: "",
    expectedError: "Epic sadface: Username is required",
  },
];
