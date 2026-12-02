import { type Locator, type Page } from "@playwright/test";
import {
  createProductLocators,
  PRODUCT_ITEM_SELECTOR,
  PRODUCT_PRICE_SELECTOR,
} from "./helpers/productLocators";

export type ProductSortOption = "az" | "za" | "lohi" | "hilo";

export class InventoryPage {
  private readonly page: Page;

  readonly header: Locator;
  readonly pageTitle: Locator;
  readonly productList: Locator;
  readonly productItems: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;
  readonly productImages: Locator;
  readonly sortDropdown: Locator;

  constructor(page: Page) {
    this.page = page;

    this.header = page.locator(".header_container");
    this.pageTitle = page.locator(".title");
    this.productList = page.locator(".inventory_list");
    this.productItems = page.locator(PRODUCT_ITEM_SELECTOR);

    const productLocators = createProductLocators(this.productItems);
    this.productNames = productLocators.productNames;
    this.productPrices = productLocators.productPrices;
    this.productImages = this.productItems.locator("img");

    this.sortDropdown = page.getByRole("combobox");
  }

  // Returns the product card for a product with the exact displayed name.
  getProductCard(productName: string): Locator {
    return this.productItems.filter({
      has: this.page.getByText(productName, { exact: true }),
    });
  }

  getProductImage(productName: string): Locator {
    return this.getProductCard(productName).locator("img");
  }

  async getProductImageUrl(productName: string): Promise<string> {
    const image = this.getProductImage(productName);
    const imageSrc = await image.getAttribute("src");

    if (!imageSrc) {
      throw new Error(`Product image source was not found: ${productName}`);
    }

    return new URL(imageSrc, this.page.url()).href;
  }

  async navigate(): Promise<void> {
    await this.page.goto("/inventory.html");
  }

  getProductActionButton(
    productName: string,
    action: "Add to cart" | "Remove",
  ): Locator {
    return this.getProductCard(productName).getByRole("button", {
      name: action,
      exact: true,
    });
  }

  async getAllProductNames(): Promise<string[]> {
    await this.productList.waitFor({ state: "visible" });
    return (await this.productNames.allInnerTexts()).map((name) => name.trim());
  }

  async getAllProductPrices(): Promise<string[]> {
    await this.productList.waitFor({ state: "visible" });
    return (await this.productPrices.allInnerTexts()).map((price) =>
      price.trim(),
    );
  }

  async getProductPrice(productName: string): Promise<string> {
    return (
      await this.getProductCard(productName)
        .locator(PRODUCT_PRICE_SELECTOR)
        .innerText()
    ).trim();
  }

  async getAllProducts(): Promise<{ name: string; price: string }[]> {
    await this.productList.waitFor({ state: "visible" });

    const count = await this.productItems.count();
    const products: { name: string; price: string }[] = [];

    for (let i = 0; i < count; i++) {
      const name = await this.productNames.nth(i).innerText();
      const price = await this.productPrices.nth(i).innerText();
      products.push({ name: name.trim(), price: price.trim() });
    }

    return products;
  }

  async sortProducts(option: ProductSortOption): Promise<void> {
    await this.sortDropdown.selectOption(option);
  }

  async addProductToCart(productName: string): Promise<void> {
    await this.getProductActionButton(productName, "Add to cart").click();
  }

  async removeProductFromCart(productName: string): Promise<void> {
    await this.getProductActionButton(productName, "Remove").click();
  }
}
