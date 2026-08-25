import { createClient } from "@/lib/supabase/client";

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
export const PRODUCT_STORAGE_BUCKET = "product-images";

export interface ImageUploadResult {
  publicUrl: string;
  storagePath: string;
  filename: string;
}

/**
 * Validate an image file before upload
 */
export function validateImageFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid file format (${file.type || "unknown"}). Only JPEG, PNG, WebP, and AVIF are supported.`,
    };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `File size (${sizeMb} MB) exceeds maximum allowed limit of 10 MB.`,
    };
  }

  return { valid: true };
}

/**
 * Upload a product image to Supabase Storage
 */
export async function uploadProductImage(
  file: File,
  folderPrefix: string = "general"
): Promise<ImageUploadResult> {
  const validation = validateImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const supabase = createClient();

  // Sanitize filename and create unique storage path
  const sanitizedName = file.name
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/(^-|-$)+/g, "");

  const timestamp = Date.now();
  const safePrefix = folderPrefix
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

  const storagePath = `products/${safePrefix}/${timestamp}-${sanitizedName}`;

  const { data, error } = await supabase.storage
    .from(PRODUCT_STORAGE_BUCKET)
    .upload(storagePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (error || !data) {
    console.error("[uploadProductImage Error]:", error?.message);
    throw new Error(error?.message || "Failed to upload image to storage.");
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(PRODUCT_STORAGE_BUCKET).getPublicUrl(storagePath);

  return {
    publicUrl,
    storagePath: data.path,
    filename: file.name,
  };
}

/**
 * Extract storage path from a full Supabase public URL
 */
export function extractStoragePath(url: string): string | null {
  if (!url) return null;
  const marker = `/storage/v1/object/public/${PRODUCT_STORAGE_BUCKET}/`;
  const index = url.indexOf(marker);
  if (index !== -1) {
    return url.substring(index + marker.length);
  }
  return null;
}

/**
 * Delete image objects from Supabase Storage to prevent orphaned files
 */
export async function deleteProductImageObjects(urls: string[]): Promise<void> {
  if (!urls || urls.length === 0) return;

  const paths = urls
    .map(extractStoragePath)
    .filter((p): p is string => Boolean(p));

  if (paths.length === 0) return;

  try {
    const supabase = createClient();
    const { error } = await supabase.storage.from(PRODUCT_STORAGE_BUCKET).remove(paths);
    if (error) {
      console.warn("[deleteProductImageObjects Warning]:", error.message);
    }
  } catch (err: any) {
    console.warn("[deleteProductImageObjects Exception]:", err.message);
  }
}
