import { Product, ProductSize, ProductColour } from "./product";

export interface BreadcrumbItem {
  label: string;
  href?: string;
  active?: boolean;
}

export interface CartItem {
  id: string; // unique cart item id (product id + size + color)
  product: Product;
  selectedSize: ProductSize;
  selectedColour: ProductColour;
  quantity: number;
}

export type ToastType = "success" | "info" | "warning" | "error";

export interface ToastMessage {
  id: string;
  title: string;
  message?: string;
  type: ToastType;
}

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "gold" | "charcoal";
export type ButtonSize = "sm" | "md" | "lg" | "xl";
