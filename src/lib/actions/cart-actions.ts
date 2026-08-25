"use server";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { Product, ProductSize, ProductCategory } from "@/types/product";

export interface CartItemToValidate {
  productId: string;
  selectedSize: string;
  quantity: number;
}

export interface RefreshedCartItem {
  productId: string;
  productName: string;
  productSlug: string;
  category: ProductCategory;
  subcategory: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  selectedSize: string;
  quantity: number;
  isAvailable: boolean;
  availableStock: number;
  outOfStockReason?: string;
}

export interface CartValidationResult {
  items: RefreshedCartItem[];
  allAvailable: boolean;
  totalSubtotal: number;
  unavailableCount: number;
}

/**
 * Validates cart items against real database prices, publish status, and variant stocks
 */
export async function validateAndRefreshCartAction(
  items: CartItemToValidate[]
): Promise<CartValidationResult> {
  if (!items || items.length === 0) {
    return {
      items: [],
      allAvailable: true,
      totalSubtotal: 0,
      unavailableCount: 0,
    };
  }

  const supabase = createServerSupabaseClient();
  const productIds = Array.from(new Set(items.map((i) => i.productId)));

  const { data: dbProducts, error } = await supabase
    .from("products")
    .select(
      `
      id,
      name,
      slug,
      price,
      compare_at_price,
      subcategory,
      published,
      categories (
        slug
      ),
      product_images (
        image_url,
        sort_order
      ),
      product_variants (
        size,
        stock_quantity
      )
    `
    )
    .in("id", productIds);

  if (error || !dbProducts) {
    console.error("[validateAndRefreshCartAction Error]:", error?.message);
    return {
      items: [],
      allAvailable: false,
      totalSubtotal: 0,
      unavailableCount: items.length,
    };
  }

  const productMap: Record<string, any> = {};
  dbProducts.forEach((p) => {
    productMap[p.id] = p;
  });

  const refreshedItems: RefreshedCartItem[] = [];
  let totalSubtotal = 0;
  let unavailableCount = 0;

  for (const item of items) {
    const p = productMap[item.productId];

    if (!p || !p.published) {
      unavailableCount++;
      refreshedItems.push({
        productId: item.productId,
        productName: p?.name || "Traditional Outfit (Unavailable)",
        productSlug: p?.slug || "",
        category: (p?.categories?.slug || "sherwanis") as ProductCategory,
        subcategory: p?.subcategory || "Traditional Wear",
        price: p?.price || 0,
        compareAtPrice: p?.compare_at_price || undefined,
        image: "/images/placeholder.jpg",
        selectedSize: item.selectedSize,
        quantity: item.quantity,
        isAvailable: false,
        availableStock: 0,
        outOfStockReason: "Outfit is currently unavailable or archived.",
      });
      continue;
    }

    const images = (p.product_images || [])
      .sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0))
      .map((img: any) => img.image_url);

    const primaryImage =
      images[0] ||
      "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=800&q=80";

    const variant = (p.product_variants || []).find(
      (v: any) => v.size?.toUpperCase() === item.selectedSize?.toUpperCase()
    );

    const availableStock = variant ? Number(variant.stock_quantity) || 0 : 0;
    const isAvailable = availableStock >= item.quantity && availableStock > 0;

    if (!isAvailable) {
      unavailableCount++;
    }

    const itemPrice = Number(p.price) || 0;
    totalSubtotal += itemPrice * item.quantity;

    refreshedItems.push({
      productId: p.id,
      productName: p.name,
      productSlug: p.slug,
      category: (p.categories?.slug || "sherwanis") as ProductCategory,
      subcategory: p.subcategory || "Traditional Wear",
      price: itemPrice,
      compareAtPrice: p.compare_at_price || undefined,
      image: primaryImage,
      selectedSize: item.selectedSize,
      quantity: item.quantity,
      isAvailable,
      availableStock,
      outOfStockReason: !isAvailable
        ? availableStock === 0
          ? `Size ${item.selectedSize} is completely out of stock.`
          : `Only ${availableStock} units remaining in Size ${item.selectedSize}.`
        : undefined,
    });
  }

  return {
    items: refreshedItems,
    allAvailable: unavailableCount === 0,
    totalSubtotal,
    unavailableCount,
  };
}

/**
 * Hydrate and refresh saved wishlist product IDs from real database
 */
export async function refreshWishlistProductsAction(productIds: string[]): Promise<Product[]> {
  if (!productIds || productIds.length === 0) return [];

  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `
      id,
      name,
      slug,
      description,
      price,
      compare_at_price,
      subcategory,
      colour,
      fabric,
      pattern,
      featured,
      new_arrival,
      stock_status,
      categories (
        slug
      ),
      product_images (
        image_url,
        sort_order
      ),
      product_variants (
        size,
        stock_quantity
      )
    `
    )
    .in("id", productIds)
    .eq("published", true);

  if (error || !data) {
    return [];
  }

  return data.map((row: any) => {
    const images = (row.product_images || [])
      .sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0))
      .map((img: any) => img.image_url);

    const fallbackImage =
      "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=1000&q=80";

    const variants = (row.product_variants || []).map((v: any) => ({
      size: v.size as ProductSize,
      stockQuantity: v.stock_quantity,
    }));

    const availableSizes = variants
      .filter((v: any) => v.stockQuantity > 0)
      .map((v: any) => v.size);

    const totalStock = variants.reduce(
      (sum: number, v: any) => sum + (v.stockQuantity || 0),
      0
    );

    const categorySlug = (row.categories?.slug || "sherwanis") as ProductCategory;
    const imageList = images.length > 0 ? images : [fallbackImage];

    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      category: categorySlug,
      subcategory: row.subcategory || row.name,
      price: row.price,
      compareAtPrice: row.compare_at_price || undefined,
      description: row.description || "",
      images: imageList,
      thumbnail: imageList[0],
      sizes: ["S", "M", "L", "XL", "XXL", "3XL"] as ProductSize[],
      availableSizes: availableSizes.length > 0 ? availableSizes : (["M", "L"] as ProductSize[]),
      fabric: row.fabric || "Pure Silk",
      pattern: row.pattern || "Embroidered",
      colours: [
        { name: row.colour || "Royal Ivory", hex: "#FAF7F0" },
        { name: "Classic Gold", hex: "#D4AF37" },
      ],
      occasion: [row.subcategory || "Traditional Wedding & Festive"],
      stockStatus: totalStock <= 0 ? "OUT_OF_STOCK" : totalStock <= 3 ? "LOW_STOCK" : "IN_STOCK",
      stockQuantity: totalStock,
      featured: Boolean(row.featured),
      newArrival: Boolean(row.new_arrival),
      tags: [row.subcategory, row.fabric, row.colour, categorySlug].filter(Boolean),
    };
  });
}
