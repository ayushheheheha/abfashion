"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requireAdminSession } from "@/lib/auth/admin-auth";
import { StockStatusType } from "@/types/database";

export interface VariantInput {
  size: string;
  stock_quantity: number;
}

export interface ProductInput {
  name: string;
  category_id: string;
  subcategory?: string;
  description: string;
  price: number;
  compare_at_price?: number | null;
  colour?: string;
  fabric?: string;
  pattern?: string;
  wash_care?: string;
  featured?: boolean;
  new_arrival?: boolean;
  published?: boolean;
  images: string[];
  variants: VariantInput[];
}

import { deriveStockStatus } from "@/lib/utils/inventory";

export interface AdminProductsQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  stockStatus?: string;
}

/**
 * Generates a URL-safe unique slug with collision avoidance
 */
export async function generateUniqueSlug(name: string, excludeId?: string): Promise<string> {
  const supabase = createServerSupabaseClient();
  let baseSlug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

  if (!baseSlug) baseSlug = "outfit";

  let slug = baseSlug;
  let counter = 1;

  while (true) {
    let query = supabase.from("products").select("id").eq("slug", slug);
    if (excludeId) {
      query = query.neq("id", excludeId);
    }
    const { data } = await query.maybeSingle();

    if (!data) {
      return slug;
    }

    counter++;
    slug = `${baseSlug}-${counter}`;
  }
}

/**
 * Fetch list of active categories for admin dropdowns
 */
export async function getAdminCategories() {
  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, is_active, sort_order")
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("[getAdminCategories Error]:", error.message);
    return [];
  }
  return data || [];
}

/**
 * Fetch paginated products with category relations, images, and variants
 */
export async function getAdminProducts(params?: AdminProductsQuery) {
  const supabase = createServerSupabaseClient();
  const page = params?.page || 1;
  const limit = params?.limit || 50;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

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
      category_id,
      subcategory,
      colour,
      fabric,
      pattern,
      featured,
      new_arrival,
      published,
      stock_status,
      wash_care,
      created_at,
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
    `,
      { count: "exact" }
    )
    .order("created_at", { ascending: false });

  // Filter by category slug if provided
  if (params?.category && params.category !== "all") {
    const { data: catData } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", params.category)
      .maybeSingle();

    if (catData) {
      query = query.eq("category_id", catData.id);
    }
  }

  // Filter by stock status if provided
  if (params?.stockStatus && params.stockStatus !== "all") {
    query = query.eq("stock_status", params.stockStatus as StockStatusType);
  }

  // Text search
  if (params?.search && params.search.trim()) {
    const term = `%${params.search.trim()}%`;
    query = query.or(`name.ilike.${term},subcategory.ilike.${term},fabric.ilike.${term}`);
  }

  query = query.range(from, to);

  const { data, count, error } = await query;

  if (error) {
    console.error("[getAdminProducts Error]:", error.message);
    return { products: [], totalCount: 0 };
  }

  // Compute total inventory per product
  const formattedProducts = (data || []).map((p: any) => {
    const variants = p.product_variants || [];
    const totalStock = variants.reduce((sum: number, v: any) => sum + (v.stock_quantity || 0), 0);
    const images = (p.product_images || [])
      .sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0))
      .map((img: any) => img.image_url);

    return {
      ...p,
      totalStock,
      images,
      thumbnail: images[0] || "/images/placeholder.jpg",
      categoryName: p.categories?.name || "Traditional",
      categorySlug: p.categories?.slug || "sherwanis",
    };
  });

  return {
    products: formattedProducts,
    totalCount: count || 0,
  };
}

/**
 * Fetch a single product by ID with full relations
 */
export async function getAdminProductById(id: string) {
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
      category_id,
      subcategory,
      colour,
      fabric,
      pattern,
      featured,
      new_arrival,
      published,
      stock_status,
      wash_care,
      created_at,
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
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  const images = (data.product_images || [])
    .sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0))
    .map((img: any) => img.image_url);

  const variants = (data.product_variants || []).map((v: any) => ({
    size: v.size,
    stock_quantity: v.stock_quantity,
  }));

  const totalStock = variants.reduce((sum: number, v: any) => sum + (v.stock_quantity || 0), 0);

  return {
    ...data,
    images,
    variants,
    totalStock,
    categorySlug: (data.categories as any)?.slug || "sherwanis",
  };
}

/**
 * Create a new product with images and size variants (Authorized Admin only)
 */
export async function createProductAction(input: ProductInput) {
  await requireAdminSession();

  // Server-side input validation
  if (!input.name || input.name.trim().length === 0) {
    throw new Error("Product name is required.");
  }
  if (!input.category_id) {
    throw new Error("Category selection is required.");
  }
  if (typeof input.price !== "number" || input.price < 0) {
    throw new Error("Price must be a valid positive number.");
  }

  const supabase = createServerSupabaseClient();
  const slug = await generateUniqueSlug(input.name);

  // Compute total stock and derive stock status
  const variants = input.variants && input.variants.length > 0 ? input.variants : [{ size: "M", stock_quantity: 5 }];
  const totalStock = variants.reduce((sum, v) => sum + (Number(v.stock_quantity) || 0), 0);
  const stockStatus = deriveStockStatus(totalStock);

  // 1. Insert product record
  const { data: newProduct, error: prodError } = await supabase
    .from("products")
    .insert({
      name: input.name.trim(),
      slug: slug,
      description: input.description || "",
      price: input.price,
      compare_at_price: input.compare_at_price || null,
      category_id: input.category_id,
      subcategory: input.subcategory?.trim() || null,
      colour: input.colour?.trim() || "Royal Ivory",
      fabric: input.fabric?.trim() || null,
      pattern: input.pattern?.trim() || null,
      featured: Boolean(input.featured),
      new_arrival: Boolean(input.new_arrival),
      published: input.published !== undefined ? Boolean(input.published) : true,
      stock_status: stockStatus,
      wash_care: input.wash_care?.trim() || "Dry Clean Only",
    })
    .select("id, slug")
    .single();

  if (prodError || !newProduct) {
    console.error("[createProductAction Error]:", prodError?.message);
    throw new Error(prodError?.message || "Failed to create product.");
  }

  const productId = newProduct.id;

  // 2. Insert product images
  const images = input.images && input.images.length > 0 ? input.images : [];
  if (images.length > 0) {
    const imageRecords = images.map((url, idx) => ({
      product_id: productId,
      image_url: url.trim(),
      alt_text: `${input.name} - View ${idx + 1}`,
      sort_order: idx,
    }));
    await supabase.from("product_images").insert(imageRecords);
  }

  // 3. Insert product variants
  const variantRecords = variants.map((v) => ({
    product_id: productId,
    size: v.size.trim(),
    stock_quantity: Math.max(0, Number(v.stock_quantity) || 0),
  }));
  await supabase.from("product_variants").insert(variantRecords);

  // Revalidate relevant pages
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  revalidatePath("/");

  return { success: true, productId, slug: newProduct.slug };
}

/**
 * Update an existing product, updating images and variants (Authorized Admin only)
 */
export async function updateProductAction(id: string, input: ProductInput) {
  await requireAdminSession();

  if (!id) throw new Error("Product ID is required for update.");
  if (!input.name || input.name.trim().length === 0) {
    throw new Error("Product name is required.");
  }
  if (!input.category_id) {
    throw new Error("Category selection is required.");
  }

  const supabase = createServerSupabaseClient();

  // Compute total stock and derive status
  const variants = input.variants && input.variants.length > 0 ? input.variants : [{ size: "M", stock_quantity: 5 }];
  const totalStock = variants.reduce((sum, v) => sum + (Number(v.stock_quantity) || 0), 0);
  const stockStatus = deriveStockStatus(totalStock);

  // 1. Update product record
  const { error: prodError } = await supabase
    .from("products")
    .update({
      name: input.name.trim(),
      description: input.description || "",
      price: input.price,
      compare_at_price: input.compare_at_price || null,
      category_id: input.category_id,
      subcategory: input.subcategory?.trim() || null,
      colour: input.colour?.trim() || null,
      fabric: input.fabric?.trim() || null,
      pattern: input.pattern?.trim() || null,
      featured: Boolean(input.featured),
      new_arrival: Boolean(input.new_arrival),
      published: input.published !== undefined ? Boolean(input.published) : true,
      stock_status: stockStatus,
      wash_care: input.wash_care?.trim() || "Dry Clean Only",
    })
    .eq("id", id);

  if (prodError) {
    console.error("[updateProductAction Error]:", prodError.message);
    throw new Error(prodError.message || "Failed to update product.");
  }

  // 2. Refresh product images (delete and reinsert)
  await supabase.from("product_images").delete().eq("product_id", id);
  const images = input.images && input.images.length > 0 ? input.images : [];
  if (images.length > 0) {
    const imageRecords = images.map((url, idx) => ({
      product_id: id,
      image_url: url.trim(),
      alt_text: `${input.name} - View ${idx + 1}`,
      sort_order: idx,
    }));
    await supabase.from("product_images").insert(imageRecords);
  }

  // 3. Refresh product variants (delete and reinsert)
  await supabase.from("product_variants").delete().eq("product_id", id);
  const variantRecords = variants.map((v) => ({
    product_id: id,
    size: v.size.trim(),
    stock_quantity: Math.max(0, Number(v.stock_quantity) || 0),
  }));
  await supabase.from("product_variants").insert(variantRecords);

  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${id}`);
  revalidatePath("/shop");
  revalidatePath("/");

  return { success: true, productId: id };
}

/**
 * Delete a product safely (Authorized Admin only)
 * Due to ON DELETE SET NULL on enquiry_items, historical leads remain accurate.
 */
export async function deleteProductAction(id: string) {
  await requireAdminSession();

  if (!id) throw new Error("Product ID is required for deletion.");

  const supabase = createServerSupabaseClient();
  const { error } = await supabase.from("products").delete().eq("id", id);

  if (error) {
    console.error("[deleteProductAction Error]:", error.message);
    throw new Error(error.message || "Failed to delete product.");
  }

  revalidatePath("/admin/products");
  revalidatePath("/shop");
  revalidatePath("/");

  return { success: true };
}
