import { Product, ProductSize, ProductColour } from "./product";

export interface CartItem {
  id: string; // unique cart item id (product id + size + color)
  product: Product;
  selectedSize: ProductSize;
  selectedColour: ProductColour;
  quantity: number;
}
