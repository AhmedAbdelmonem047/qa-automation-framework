export type SauceDemoProduct = {
  name: string;
  price: number;
};

export const sauceDemoProducts = {
  backpack: {
    name: "Sauce Labs Backpack",
    price: 29.99,
  },
  bikeLight: {
    name: "Sauce Labs Bike Light",
    price: 9.99,
  },
  boltTShirt: {
    name: "Sauce Labs Bolt T-Shirt",
  },
} as const;

export const multiProductCart = [
  sauceDemoProducts.backpack,
  sauceDemoProducts.bikeLight,
] as const;
