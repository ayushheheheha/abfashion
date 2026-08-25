export type ProductCategory =
  | "sherwanis"
  | "kurta-sets"
  | "indo-western"
  | "nehru-jackets"
  | "wedding";

export type ProductSize = "S" | "M" | "L" | "XL" | "XXL" | "3XL" | "CUSTOM";

export type StockStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";

export interface ProductColour {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  subcategory: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  thumbnail: string;
  sizes: ProductSize[];
  availableSizes?: ProductSize[];
  colours: ProductColour[];
  fabric: string;
  pattern: string;
  occasion: string[];
  stockStatus: StockStatus;
  stockQuantity: number;
  featured: boolean;
  newArrival: boolean;
  tags: string[];
  badge?: string;
  details?: string[];
  careInstructions?: string[];
  washCare?: string;
}

export interface ProductFilterState {
  category?: string;
  priceRange?: [number, number];
  occasions?: string[];
  fabrics?: string[];
  patterns?: string[];
  sizes?: ProductSize[];
  colours?: string[];
  sortBy?: "newest" | "price-low" | "price-high";
  searchQuery?: string;
}
