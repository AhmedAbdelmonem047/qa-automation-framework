import { type Locator, type Page } from "@playwright/test";

export class LoginPage {
  private readonly page: Page;

  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly loginPanel: Locator;
  readonly logo: Locator;

  constructor(page: Page) {
    this.page = page;

    this.usernameInput = page.getByPlaceholder("Username", { exact: true });
    this.passwordInput = page.getByPlaceholder("Password", { exact: true });
    this.loginButton = page.getByRole("button", {
      name: "Login",
      exact: true,
    });
    this.errorMessage = page.locator('[data-test="error"]');
    this.loginPanel = page.locator(".login_wrapper-inner");
    this.logo = page.locator(".login_logo");
  }

  async navigate(): Promise<void> {
    await this.page.goto("/");
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
