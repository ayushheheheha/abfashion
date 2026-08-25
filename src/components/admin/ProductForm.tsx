"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Save,
  ArrowLeft,
  Plus,
  Trash2,
  Upload,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Sparkles,
  Layers,
  ChevronLeft,
  ChevronRight,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/context/ToastContext";
import {
  createProductAction,
  updateProductAction,
  getAdminCategories,
  VariantInput,
} from "@/lib/actions/product-actions";
import { deriveStockStatus } from "@/lib/utils/inventory";
import {
  uploadProductImage,
  deleteProductImageObjects,
  validateImageFile,
} from "@/lib/storage/image-storage";

const STANDARD_SIZES = ["S", "M", "L", "XL", "XXL", "3XL"];

interface ProductFormProps {
  initialProduct?: any;
  isEditing?: boolean;
}

export function ProductForm({ initialProduct, isEditing = false }: ProductFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [categories, setCategories] = useState<Array<{ id: string; name: string; slug: string }>>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form Fields
  const [name, setName] = useState(initialProduct?.name || "");
  const [categoryId, setCategoryId] = useState(initialProduct?.category_id || "");
  const [subcategory, setSubcategory] = useState(initialProduct?.subcategory || "");
  const [description, setDescription] = useState(initialProduct?.description || "");
  const [price, setPrice] = useState<number>(initialProduct?.price || 4999);
  const [compareAtPrice, setCompareAtPrice] = useState<number | undefined>(
    initialProduct?.compare_at_price || undefined
  );
  const [colour, setColour] = useState(initialProduct?.colour || "Royal Ivory");
  const [fabric, setFabric] = useState(initialProduct?.fabric || "");
  const [pattern, setPattern] = useState(initialProduct?.pattern || "");
  const [washCare, setWashCare] = useState(initialProduct?.wash_care || "Dry Clean Only");
  const [featured, setFeatured] = useState<boolean>(initialProduct?.featured || false);
  const [newArrival, setNewArrival] = useState<boolean>(initialProduct?.new_arrival ?? true);
  const [published, setPublished] = useState<boolean>(initialProduct?.published ?? true);

  // Images state
  const [images, setImages] = useState<string[]>(
    initialProduct?.images || [
      "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=1000&q=80",
    ]
  );
  const [newImageUrl, setNewImageUrl] = useState("");
  const [deletedStorageUrls, setDeletedStorageUrls] = useState<string[]>([]);

  // Size Variants Matrix state (size -> stock_quantity)
  const [variantStocks, setVariantStocks] = useState<Record<string, number>>(() => {
    const initialMatrix: Record<string, number> = {};
    STANDARD_SIZES.forEach((sz) => {
      initialMatrix[sz] = 0;
    });

    if (initialProduct?.variants && initialProduct.variants.length > 0) {
      initialProduct.variants.forEach((v: any) => {
        initialMatrix[v.size] = Number(v.stock_quantity) || 0;
      });
    } else {
      initialMatrix["M"] = 5;
      initialMatrix["L"] = 5;
      initialMatrix["XL"] = 3;
    }
    return initialMatrix;
  });

  // Fetch categories on mount
  useEffect(() => {
    async function loadCategories() {
      const cats = await getAdminCategories();
      setCategories(cats);
      if (!categoryId && cats.length > 0) {
        setCategoryId(cats[0].id);
      }
    }
    loadCategories();
  }, [categoryId]);

  // Derived Total Stock & Status
  const totalStock = useMemo(() => {
    return Object.values(variantStocks).reduce((sum, qty) => sum + (Number(qty) || 0), 0);
  }, [variantStocks]);

  const derivedStockStatus = useMemo(() => {
    return deriveStockStatus(totalStock);
  }, [totalStock]);

  const handleStockChange = (size: string, value: string) => {
    const qty = Math.max(0, parseInt(value, 10) || 0);
    setVariantStocks((prev) => ({
      ...prev,
      [size]: qty,
    }));
  };

  // Image Management Handlers
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingImages(true);
    setErrorMessage(null);

    const uploadPromises: Promise<string | null>[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const validation = validateImageFile(file);
      if (!validation.valid) {
        setErrorMessage(validation.error || "Invalid file.");
        continue;
      }

      uploadPromises.push(
        uploadProductImage(file, name || "outfit")
          .then((res) => res.publicUrl)
          .catch((err) => {
            console.error("Upload error for file:", file.name, err);
            setErrorMessage(`Failed to upload ${file.name}: ${err.message}`);
            return null;
          })
      );
    }

    const uploadedUrls = await Promise.all(uploadPromises);
    const validUrls = uploadedUrls.filter((u): u is string => Boolean(u));

    if (validUrls.length > 0) {
      setImages((prev) => [...prev, ...validUrls]);
      showToast(
        "Images Uploaded",
        `Successfully uploaded ${validUrls.length} photos to Supabase Storage.`,
        "success"
      );
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setIsUploadingImages(false);
  };

  const addManualImageUrl = () => {
    if (!newImageUrl.trim()) return;
    setImages((prev) => [...prev, newImageUrl.trim()]);
    setNewImageUrl("");
  };

  const removeImage = (index: number) => {
    const targetUrl = images[index];
    setImages((prev) => prev.filter((_, i) => i !== index));
    if (targetUrl) {
      setDeletedStorageUrls((prev) => [...prev, targetUrl]);
    }
  };

  const moveImage = (index: number, direction: "left" | "right") => {
    const newIdx = direction === "left" ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= images.length) return;

    setImages((prev) => {
      const updated = [...prev];
      const temp = updated[index];
      updated[index] = updated[newIdx];
      updated[newIdx] = temp;
      return updated;
    });
  };

  const setPrimaryImage = (index: number) => {
    if (index === 0) return;
    setImages((prev) => {
      const updated = [...prev];
      const [selected] = updated.splice(index, 1);
      return [selected, ...updated];
    });
    showToast("Primary Image Updated", "This photo will be the main catalogue hero image.", "info");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage("Product name is required.");
      return;
    }
    if (!categoryId) {
      setErrorMessage("Please select a valid category.");
      return;
    }
    if (!price || price < 0) {
      setErrorMessage("Selling price must be a valid positive number.");
      return;
    }

    const activeVariants: VariantInput[] = Object.entries(variantStocks).map(([size, stock_quantity]) => ({
      size,
      stock_quantity,
    }));

    setIsSubmitting(true);

    try {
      if (isEditing && initialProduct?.id) {
        await updateProductAction(initialProduct.id, {
          name: name.trim(),
          category_id: categoryId,
          subcategory: subcategory.trim() || undefined,
          description: description.trim(),
          price: Number(price),
          compare_at_price: compareAtPrice ? Number(compareAtPrice) : null,
          colour: colour.trim(),
          fabric: fabric.trim() || undefined,
          pattern: pattern.trim() || undefined,
          wash_care: washCare.trim() || undefined,
          featured,
          new_arrival: newArrival,
          published,
          images,
          variants: activeVariants,
        });

        // Clean up deleted storage files
        if (deletedStorageUrls.length > 0) {
          deleteProductImageObjects(deletedStorageUrls);
        }

        showToast("Product Updated", `"${name}" changes saved successfully.`, "success");
      } else {
        await createProductAction({
          name: name.trim(),
          category_id: categoryId,
          subcategory: subcategory.trim() || undefined,
          description: description.trim(),
          price: Number(price),
          compare_at_price: compareAtPrice ? Number(compareAtPrice) : null,
          colour: colour.trim(),
          fabric: fabric.trim() || undefined,
          pattern: pattern.trim() || undefined,
          wash_care: washCare.trim() || undefined,
          featured,
          new_arrival: newArrival,
          published,
          images,
          variants: activeVariants,
        });

        showToast("Product Created", `"${name}" added to catalogue successfully.`, "success");
      }

      router.push("/admin/products");
      router.refresh();
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to save product. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 font-sans pb-12">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 border border-beige-border shadow-xs">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="p-2 text-charcoal-500 hover:text-charcoal hover:bg-ivory border border-beige-border rounded-xs transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-charcoal">
              {isEditing ? `Edit: ${name || initialProduct?.name}` : "Create New Menswear Outfit"}
            </h2>
            <span className="text-xs text-charcoal-400">
              {isEditing ? `Product UUID: ${initialProduct?.id}` : "Configure traditional details, photos, and inventory matrix"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link href="/admin/products">
            <Button
              variant="outline"
              size="sm"
              type="button"
              disabled={isSubmitting}
              className="border-beige-border text-charcoal"
            >
              Cancel
            </Button>
          </Link>
          <Button
            variant="primary"
            size="sm"
            type="submit"
            disabled={isSubmitting}
            className="bg-wine hover:bg-wine-800 text-white flex items-center gap-1.5"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>{isEditing ? "Save Changes" : "Publish to Catalogue"}</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div className="p-4 bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2.5 rounded-xs">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <p className="font-medium">{errorMessage}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Basic Details & Inventory Matrix (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* General Information */}
          <div className="bg-white p-5 sm:p-6 border border-beige-border shadow-xs flex flex-col gap-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal pb-2 border-b border-beige-border flex items-center gap-2">
              <Layers className="w-4 h-4 text-gold" />
              <span>Basic Information</span>
            </h3>

            <div className="grid grid-cols-1 gap-4">
              <Input
                label="Product Name *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Royal Ivory Zardozi Silk Sherwani"
                disabled={isSubmitting}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Category *"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  options={categories.map((c) => ({
                    label: c.name,
                    value: c.id,
                  }))}
                  disabled={isSubmitting}
                />
                <Input
                  label="Subcategory / Style Tag"
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  placeholder="e.g. Groom Sherwani, Slub Silk Kurta"
                  disabled={isSubmitting}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs uppercase tracking-wider text-charcoal font-semibold">
                  Product Description *
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the fabric weave, embroidery details, styling recommendation..."
                  className="w-full bg-white border border-beige-border text-xs sm:text-sm p-3 text-charcoal focus:outline-none focus:border-wine"
                  disabled={isSubmitting}
                  required
                />
              </div>
            </div>
          </div>

          {/* Size Variant Inventory Matrix */}
          <div className="bg-white p-5 sm:p-6 border border-beige-border shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-beige-border">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal">
                  Size & Stock Inventory Matrix
                </h3>
                <p className="text-[11px] text-charcoal-400 font-light">
                  Specify available inventory per standard size. Total stock is automatically computed.
                </p>
              </div>

              {/* Derived Status Badge */}
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold tracking-wider text-charcoal-400 block">
                  Computed Status:
                </span>
                <span
                  className={`inline-block text-[10px] font-bold px-2 py-0.5 uppercase tracking-wider ${
                    derivedStockStatus === "IN_STOCK"
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : derivedStockStatus === "LOW_STOCK"
                      ? "bg-amber-50 text-amber-800 border border-amber-200"
                      : "bg-rose-50 text-rose-800 border border-rose-200"
                  }`}
                >
                  {derivedStockStatus.replace("_", " ")} ({totalStock} units)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {STANDARD_SIZES.map((sz) => (
                <div key={sz} className="p-3 bg-ivory border border-beige flex flex-col items-center gap-1.5">
                  <span className="text-xs font-bold text-charcoal uppercase">{sz}</span>
                  <input
                    type="number"
                    min="0"
                    value={variantStocks[sz]?.toString() ?? "0"}
                    onChange={(e) => handleStockChange(sz, e.target.value)}
                    disabled={isSubmitting}
                    className="w-full text-center bg-white border border-beige-border text-xs py-1.5 font-semibold text-charcoal focus:outline-none focus:border-wine"
                  />
                  <span className="text-[9px] text-charcoal-400">units</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pricing & Specifications */}
          <div className="bg-white p-5 sm:p-6 border border-beige-border shadow-xs flex flex-col gap-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal pb-2 border-b border-beige-border">
              Pricing & Specifications
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Selling Price (INR ₹) *"
                type="number"
                value={price.toString()}
                onChange={(e) => setPrice(parseInt(e.target.value, 10) || 0)}
                placeholder="24999"
                disabled={isSubmitting}
                required
              />
              <Input
                label="Compare-at Price (MRP ₹)"
                type="number"
                value={compareAtPrice?.toString() || ""}
                onChange={(e) =>
                  setCompareAtPrice(e.target.value ? parseInt(e.target.value, 10) : undefined)
                }
                placeholder="32999"
                disabled={isSubmitting}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Colour Shade"
                value={colour}
                onChange={(e) => setColour(e.target.value)}
                placeholder="e.g. Royal Ivory, Deep Wine"
                disabled={isSubmitting}
              />
              <Input
                label="Fabric Composition"
                value={fabric}
                onChange={(e) => setFabric(e.target.value)}
                placeholder="e.g. Pure Mulberry Silk & Zardozi"
                disabled={isSubmitting}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Pattern / Weave Style"
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                placeholder="e.g. Banarasi Jacquard Brocade"
                disabled={isSubmitting}
              />
              <Input
                label="Wash Care Instruction"
                value={washCare}
                onChange={(e) => setWashCare(e.target.value)}
                placeholder="e.g. Dry Clean Only"
                disabled={isSubmitting}
              />
            </div>
          </div>
        </div>

        {/* Right Column: Images, Visibility & Flags (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Image Gallery Management */}
          <div className="bg-white p-5 border border-beige-border shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-beige-border">
              <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal">
                Photoshoot Images ({images.length})
              </h3>
              <span className="text-[10px] text-charcoal-400 font-light">
                1st image is Primary
              </span>
            </div>

            {/* Images Grid with Reordering & Primary Selection */}
            <div className="grid grid-cols-2 gap-2.5">
              {images.map((img, idx) => (
                <div
                  key={idx}
                  className={`relative aspect-[3/4] bg-ivory border group overflow-hidden ${
                    idx === 0 ? "border-gold ring-1 ring-gold" : "border-beige"
                  }`}
                >
                  <Image src={img} alt={`View ${idx + 1}`} fill className="object-cover object-top" />

                  {/* Primary Hero Badge */}
                  {idx === 0 ? (
                    <div className="absolute top-1 left-1 bg-gold text-white text-[9px] font-bold px-1.5 py-0.5 shadow-xs flex items-center gap-0.5">
                      <Star className="w-2.5 h-2.5 fill-current" />
                      <span>Primary</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPrimaryImage(idx)}
                      title="Set as primary hero image"
                      className="absolute top-1 left-1 bg-charcoal/70 hover:bg-gold text-white text-[9px] px-1 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      Make Primary
                    </button>
                  )}

                  {/* Top Right Delete Button */}
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    disabled={isSubmitting}
                    className="absolute top-1 right-1 p-1 bg-charcoal/80 hover:bg-rose-700 text-white transition-colors"
                    title="Remove image"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  {/* Bottom Navigation & Reorder Buttons */}
                  <div className="absolute bottom-1 inset-x-1 flex items-center justify-between bg-charcoal/80 text-white px-1 py-0.5 rounded-xs">
                    <button
                      type="button"
                      onClick={() => moveImage(idx, "left")}
                      disabled={idx === 0}
                      className="p-0.5 hover:text-gold disabled:opacity-30"
                      title="Move Left / Forward"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[9px] font-semibold">#{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => moveImage(idx, "right")}
                      disabled={idx === images.length - 1}
                      className="p-0.5 hover:text-gold disabled:opacity-30"
                      title="Move Right / Backward"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Direct File Upload Dropzone */}
            <div className="flex flex-col gap-2 pt-2 border-t border-beige/60">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleFileUpload}
                className="hidden"
                id="product-file-upload"
                disabled={isUploadingImages || isSubmitting}
              />

              <label
                htmlFor="product-file-upload"
                className={`p-4 border-2 border-dashed border-beige-border bg-ivory/50 flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer hover:border-wine hover:bg-wine/5 transition-colors ${
                  isUploadingImages ? "opacity-60 pointer-events-none" : ""
                }`}
              >
                {isUploadingImages ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-wine" />
                    <span className="text-xs text-charcoal-700 font-semibold">
                      Uploading to Supabase Storage...
                    </span>
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5 text-charcoal-500" />
                    <span className="text-xs text-charcoal-700 font-semibold">
                      Upload Product Photos
                    </span>
                    <span className="text-[10px] text-charcoal-400">
                      JPEG, PNG, WebP up to 10MB each
                    </span>
                  </>
                )}
              </label>
            </div>

            {/* Manual Image URL Input Slot */}
            <div className="flex flex-col gap-1.5 pt-2 border-t border-beige/60">
              <label className="text-[11px] uppercase tracking-wider text-charcoal font-semibold">
                Or Add Image via URL
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  disabled={isSubmitting}
                  className="w-full bg-ivory border border-beige-border text-xs p-2 text-charcoal focus:outline-none focus:border-wine"
                />
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={addManualImageUrl}
                  disabled={isSubmitting}
                  className="shrink-0 border-wine text-wine"
                >
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </div>

          {/* Visibility & Flags */}
          <div className="bg-white p-5 border border-beige-border shadow-xs flex flex-col gap-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal pb-2 border-b border-beige-border">
              Visibility & Badges
            </h3>

            <label className="flex items-center gap-3 p-2.5 bg-ivory border border-beige cursor-pointer select-none">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                disabled={isSubmitting}
                className="w-4 h-4 accent-wine"
              />
              <div>
                <span className="text-xs font-bold text-charcoal block">Published</span>
                <span className="text-[10px] text-charcoal-400">Live on customer storefront</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-2.5 bg-ivory border border-beige cursor-pointer select-none">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                disabled={isSubmitting}
                className="w-4 h-4 accent-wine"
              />
              <div>
                <span className="text-xs font-bold text-charcoal block">Featured Outfit</span>
                <span className="text-[10px] text-charcoal-400">Highlight in homepage showcase</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-2.5 bg-ivory border border-beige cursor-pointer select-none">
              <input
                type="checkbox"
                checked={newArrival}
                onChange={(e) => setNewArrival(e.target.checked)}
                disabled={isSubmitting}
                className="w-4 h-4 accent-wine"
              />
              <div>
                <span className="text-xs font-bold text-charcoal block">New Arrival</span>
                <span className="text-[10px] text-charcoal-400">Display New Arrival badge</span>
              </div>
            </label>
          </div>
        </div>
      </div>
    </form>
  );
}
