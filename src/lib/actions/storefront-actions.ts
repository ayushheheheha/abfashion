"use server";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { Product, ProductCategory, ProductSize, StockStatus } from "@/types/product";

export interface StorefrontFilterParams {
  category?: string;
  search?: string;
  occasion?: string;
  fabrics?: string[];
  patterns?: string[];
  sizes?: string[];
  colours?: string[];
  priceMin?: number;
  priceMax?: number;
  sortBy?: "newest" | "price-asc" | "price-desc" | "featured";
  limit?: number;
}

/**
 * Transforms raw Supabase row into strongly-typed Storefront Product model
 */
function mapDatabaseToProduct(row: any): Product {
  const images = (row.product_images || [])
    .sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0))
    .map((img: any) => img.image_url);

  const fallbackImage =
    "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=1000&q=80";

  const variants = (row.product_variants || []).map((v: any) => ({
    id: v.id,
    size: v.size as ProductSize,
    stockQuantity: v.stock_quantity,
    inStock: v.stock_quantity > 0,
  }));

  const availableSizes = variants
    .filter((v: any) => v.stockQuantity > 0)
    .map((v: any) => v.size);

  const totalStock = variants.reduce(
    (sum: number, v: any) => sum + (v.stockQuantity || 0),
    0
  );

  const primaryColour = row.colour || "Royal Ivory";
  let colourHex = "#FAF7F0";
  if (primaryColour.toLowerCase().includes("wine") || primaryColour.toLowerCase().includes("maroon")) {
    colourHex = "#4A0E17";
  } else if (primaryColour.toLowerCase().includes("gold") || primaryColour.toLowerCase().includes("mustard")) {
    colourHex = "#D4AF37";
  } else if (primaryColour.toLowerCase().includes("blue") || primaryColour.toLowerCase().includes("navy")) {
    colourHex = "#1E293B";
  } else if (primaryColour.toLowerCase().includes("green") || primaryColour.toLowerCase().includes("emerald")) {
    colourHex = "#064E3B";
  } else if (primaryColour.toLowerCase().includes("black") || primaryColour.toLowerCase().includes("charcoal")) {
    colourHex = "#18181B";
  }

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
      { name: primaryColour, hex: colourHex },
      { name: "Classic Ivory", hex: "#FAF7F0" },
    ],
    occasion: [row.subcategory || "Traditional Wedding & Festive"],
    stockStatus: totalStock <= 0 ? "OUT_OF_STOCK" : totalStock <= 3 ? "LOW_STOCK" : "IN_STOCK",
    stockQuantity: totalStock,
    featured: Boolean(row.featured),
    newArrival: Boolean(row.new_arrival),
    washCare: row.wash_care || "Dry Clean Only",
    tags: [row.subcategory, row.fabric, row.colour, categorySlug].filter(Boolean),
  };
}

/**
 * Fetch all active categories with live published product counts
 */
export async function getStorefrontCategories() {
  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from("categories")
    .select(
      `
      id,
      name,
      slug,
      description,
      image_url,
      sort_order,
      products (
        id
      )
    `
    )
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error || !data) {
    console.error("[getStorefrontCategories Error]:", error?.message);
    return [];
  }

  return data.map((cat: any) => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    description: cat.description,
    imageUrl:
      cat.image_url ||
      "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=800&q=80",
    itemCount: (cat.products || []).length,
  }));
}

/**
 * Fetch published featured products for Homepage showcase
 */
export async function getStorefrontFeaturedProducts(limit: number = 4): Promise<Product[]> {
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
        id,
        name,
        slug
      ),
      product_images (
        id,
        image_url,
        sort_order
      ),
      product_variants (
        id,
        size,
        stock_quantity
      )
    `
    )
    .eq("published", true)
    .eq("featured", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data) {
    console.error("[getStorefrontFeaturedProducts Error]:", error?.message);
    return [];
  }

  return data.map(mapDatabaseToProduct);
}

/**
 * Fetch published new arrivals for storefront
 */
export async function getStorefrontNewArrivals(limit: number = 8): Promise<Product[]> {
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
        id,
        name,
        slug
      ),
      product_images (
        id,
        image_url,
        sort_order
      ),
      product_variants (
        id,
        size,
        stock_quantity
      )
    `
    )
    .eq("published", true)
    .eq("new_arrival", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data) {
    console.error("[getStorefrontNewArrivals Error]:", error?.message);
    return [];
  }

  return data.map(mapDatabaseToProduct);
}

/**
 * Fetch published products with extensive filtering, search & sorting for Shop Catalogue
 */
export async function getStorefrontProducts(
  params?: StorefrontFilterParams
): Promise<Product[]> {
  const supabase = createServerSupabaseClient();

  let query = supabase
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
      created_at,
      categories!inner (
        id,
        name,
        slug
      ),
      product_images (
        id,
        image_url,
        sort_order
      ),
      product_variants (
        id,
        size,
        stock_quantity
      )
    `
    )
    .eq("published", true);

  // Category filter
  if (params?.category && params.category !== "all") {
    if (params.category === "wedding") {
      // For wedding edit, include sherwanis and indo-western
      query = query.in("categories.slug", ["sherwanis", "indo-western"]);
    } else {
      query = query.eq("categories.slug", params.category);
    }
  }

  // Price range
  if (params?.priceMin !== undefined) {
    query = query.gte("price", params.priceMin);
  }
  if (params?.priceMax !== undefined) {
    query = query.lte("price", params.priceMax);
  }

  // Fabrics
  if (params?.fabrics && params.fabrics.length > 0) {
    query = query.in("fabric", params.fabrics);
  }

  // Patterns
  if (params?.patterns && params.patterns.length > 0) {
    query = query.in("pattern", params.patterns);
  }

  // Colours
  if (params?.colours && params.colours.length > 0) {
    query = query.in("colour", params.colours);
  }

  // Text search
  if (params?.search && params.search.trim()) {
    const term = `%${params.search.trim()}%`;
    query = query.or(
      `name.ilike.${term},subcategory.ilike.${term},fabric.ilike.${term},colour.ilike.${term},pattern.ilike.${term}`
    );
  }

  // Sorting
  if (params?.sortBy === "price-asc") {
    query = query.order("price", { ascending: true });
  } else if (params?.sortBy === "price-desc") {
    query = query.order("price", { ascending: false });
  } else if (params?.sortBy === "featured") {
    query = query.order("featured", { ascending: false }).order("created_at", { ascending: false });
  } else {
    // Default newest
    query = query.order("created_at", { ascending: false });
  }

  if (params?.limit) {
    query = query.limit(params.limit);
  }

  const { data, error } = await query;

  if (error || !data) {
    console.error("[getStorefrontProducts Error]:", error?.message);
    return [];
  }

  let products = data.map(mapDatabaseToProduct);

  // Filter by size availability if requested
  if (params?.sizes && params.sizes.length > 0) {
    products = products.filter((p) =>
      params.sizes!.some((sz) => p.availableSizes?.includes(sz as ProductSize))
    );
  }

  return products;
}

/**
 * Fetch a single published product by slug with full details
 */
export async function getStorefrontProductBySlug(slug: string): Promise<Product | null> {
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
      wash_care,
      categories (
        id,
        name,
        slug
      ),
      product_images (
        id,
        image_url,
        alt_text,
        sort_order
      ),
      product_variants (
        id,
        size,
        stock_quantity
      )
    `
    )
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return mapDatabaseToProduct(data);
}

/**
 * Fetch related published outfits in the same category
 */
export async function getStorefrontRelatedProducts(
  categorySlug: string,
  currentProductId: string,
  limit: number = 4
): Promise<Product[]> {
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
      categories!inner (
        id,
        name,
        slug
      ),
      product_images (
        id,
        image_url,
        sort_order
      ),
      product_variants (
        id,
        size,
        stock_quantity
      )
    `
    )
    .eq("published", true)
    .eq("categories.slug", categorySlug)
    .neq("id", currentProductId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data) {
    return [];
  }

  return data.map(mapDatabaseToProduct);
}

/**
 * Quick search endpoint for SearchModal suggestions
 */
export async function searchStorefrontProducts(term: string, limit: number = 6): Promise<Product[]> {
  if (!term || !term.trim()) return [];
  return getStorefrontProducts({
    search: term.trim(),
    limit,
  });
}
