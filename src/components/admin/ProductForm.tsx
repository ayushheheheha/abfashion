"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Save,
  ArrowLeft,
  Plus,
  Trash2,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Product, ProductCategory, ProductSize, StockStatus } from "@/types/product";
import { FILTER_OPTIONS } from "@/data/filters";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/lib/utils";

interface ProductFormProps {
  initialProduct?: Product;
  isEditing?: boolean;
}

export function ProductForm({ initialProduct, isEditing = false }: ProductFormProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [formData, setFormData] = useState<Partial<Product>>({
    id: initialProduct?.id || `ab-gen-${Date.now().toString().slice(-4)}`,
    slug: initialProduct?.slug || "",
    name: initialProduct?.name || "",
    category: initialProduct?.category || "sherwanis",
    subcategory: initialProduct?.subcategory || "",
    description: initialProduct?.description || "",
    price: initialProduct?.price || 4999,
    compareAtPrice: initialProduct?.compareAtPrice || 6999,
    fabric: initialProduct?.fabric || "",
    pattern: initialProduct?.pattern || "",
    stockStatus: initialProduct?.stockStatus || "IN_STOCK",
    stockQuantity: initialProduct?.stockQuantity || 10,
    featured: initialProduct?.featured || false,
    newArrival: initialProduct?.newArrival || true,
    tags: initialProduct?.tags || ["Menswear", "Traditional"],
    sizes: initialProduct?.sizes || ["S", "M", "L", "XL", "XXL"],
    colours: initialProduct?.colours || [{ name: "Royal Ivory", hex: "#FAF7F0" }],
    images: initialProduct?.images || [
      "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=1000&q=80",
    ],
    thumbnail: initialProduct?.thumbnail || "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=600&q=80",
    details: initialProduct?.details || [
      "Handcrafted embroidery details",
      "Structured inner lining for sharp fit",
    ],
    washCare: initialProduct?.washCare || "Dry Clean Only",
  });

  const [newTag, setNewTag] = useState("");
  const [newImageUrl, setNewImageUrl] = useState("");

  const handleNameChange = (name: string) => {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
    setFormData((prev) => ({
      ...prev,
      name,
      slug: prev.slug && isEditing ? prev.slug : slug,
    }));
  };

  const toggleSize = (size: ProductSize) => {
    const currentSizes = formData.sizes || [];
    if (currentSizes.includes(size)) {
      setFormData({
        ...formData,
        sizes: currentSizes.filter((s) => s !== size),
      });
    } else {
      setFormData({
        ...formData,
        sizes: [...currentSizes, size],
      });
    }
  };

  const addImage = () => {
    if (!newImageUrl.trim()) return;
    setFormData((prev) => ({
      ...prev,
      images: [...(prev.images || []), newImageUrl.trim()],
    }));
    setNewImageUrl("");
  };

  const removeImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: (prev.images || []).filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price) {
      showToast("Missing Required Fields", "Please provide product name and price.", "error");
      return;
    }

    showToast(
      isEditing ? "Product Updated (Mock)" : "Product Created (Mock)",
      `"${formData.name}" saved to local mock inventory.`,
      "success"
    );

    setTimeout(() => {
      router.push("/admin/products");
    }, 500);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8 font-sans">
      {/* Top Bar with Back & Save */}
      <div className="flex items-center justify-between bg-white p-5 border border-beige-border shadow-xs">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="p-2 text-charcoal-500 hover:text-charcoal hover:bg-ivory border border-beige-border rounded-xs transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h2 className="text-lg font-bold text-charcoal">
              {isEditing ? `Edit Product: ${formData.name}` : "Create New Menswear Outfit"}
            </h2>
            <span className="text-xs text-charcoal-400">
              {isEditing ? `Product ID: ${formData.id}` : "Configure product details and stock"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link href="/admin/products">
            <Button variant="outline" size="sm" type="button" className="border-beige-border text-charcoal">
              Cancel
            </Button>
          </Link>
          <Button variant="primary" size="sm" type="submit" className="bg-wine hover:bg-wine-800 text-white">
            <Save className="w-4 h-4 mr-1.5" />
            <span>{isEditing ? "Save Changes" : "Publish Product"}</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Main Fields (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* General Information */}
          <div className="bg-white p-6 border border-beige-border shadow-xs flex flex-col gap-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal pb-2 border-b border-beige-border">
              Basic Details
            </h3>

            <div className="grid grid-cols-1 gap-4">
              <Input
                label="Product Name *"
                value={formData.name || ""}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Royal Ivory Zardozi Silk Sherwani"
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Category *"
                  value={formData.category || "sherwanis"}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value as ProductCategory })
                  }
                  options={[
                    { label: "Royal Sherwanis", value: "sherwanis" },
                    { label: "Festive Kurta Sets", value: "kurta-sets" },
                    { label: "Indo-Western & Achkans", value: "indo-western" },
                    { label: "Nehru Jackets & Bundis", value: "nehru-jackets" },
                    { label: "The Wedding Edit", value: "wedding" },
                  ]}
                />
                <Input
                  label="Subcategory / Style Tag"
                  value={formData.subcategory || ""}
                  onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                  placeholder="e.g. Groom Sherwani, Slub Silk Kurta"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs uppercase tracking-wider text-charcoal font-semibold">
                  Product Description *
                </label>
                <textarea
                  rows={4}
                  value={formData.description || ""}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the fabric weave, embroidery details, styling recommendation..."
                  className="w-full bg-white border border-beige-border text-xs sm:text-sm p-3 text-charcoal focus:outline-none focus:border-wine"
                  required
                />
              </div>
            </div>
          </div>

          {/* Pricing & Stock */}
          <div className="bg-white p-6 border border-beige-border shadow-xs flex flex-col gap-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal pb-2 border-b border-beige-border">
              Pricing & Inventory
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Regular Selling Price (INR ₹) *"
                type="number"
                value={formData.price?.toString() || ""}
                onChange={(e) =>
                  setFormData({ ...formData, price: parseInt(e.target.value, 10) || 0 })
                }
                placeholder="24999"
                required
              />
              <Input
                label="Compare-at Price (MRP ₹)"
                type="number"
                value={formData.compareAtPrice?.toString() || ""}
                onChange={(e) =>
                  setFormData({ ...formData, compareAtPrice: parseInt(e.target.value, 10) || 0 })
                }
                placeholder="32999"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Stock Status *"
                value={formData.stockStatus || "IN_STOCK"}
                onChange={(e) =>
                  setFormData({ ...formData, stockStatus: e.target.value as StockStatus })
                }
                options={[
                  { label: "In Stock (Available)", value: "IN_STOCK" },
                  { label: "Low Stock Alert", value: "LOW_STOCK" },
                  { label: "Out of Stock", value: "OUT_OF_STOCK" },
                ]}
              />
              <Input
                label="Stock Quantity *"
                type="number"
                value={formData.stockQuantity?.toString() || "0"}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    stockQuantity: parseInt(e.target.value, 10) || 0,
                    stockStatus:
                      (parseInt(e.target.value, 10) || 0) === 0 ? "OUT_OF_STOCK" : formData.stockStatus,
                  })
                }
                placeholder="10"
                required
              />
            </div>
          </div>

          {/* Fabric, Pattern & Sizes */}
          <div className="bg-white p-6 border border-beige-border shadow-xs flex flex-col gap-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal pb-2 border-b border-beige-border">
              Attributes & Specifications
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Fabric Composition"
                value={formData.fabric || ""}
                onChange={(e) => setFormData({ ...formData, fabric: e.target.value })}
                placeholder="e.g. Pure Mulberry Silk & Zardozi"
              />
              <Input
                label="Pattern / Weave Style"
                value={formData.pattern || ""}
                onChange={(e) => setFormData({ ...formData, pattern: e.target.value })}
                placeholder="e.g. Floral Zardozi Hand Embroidery"
              />
            </div>

            {/* Size Checkboxes */}
            <div className="flex flex-col gap-2 pt-2">
              <label className="text-xs uppercase tracking-wider text-charcoal font-semibold">
                Available Sizes
              </label>
              <div className="flex flex-wrap gap-2">
                {(["S", "M", "L", "XL", "XXL", "3XL"] as ProductSize[]).map((sz) => {
                  const isChecked = (formData.sizes || []).includes(sz);
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => toggleSize(sz)}
                      className={cn(
                        "w-11 h-10 text-xs font-bold uppercase border transition-colors",
                        isChecked
                          ? "bg-wine text-white border-wine"
                          : "bg-ivory text-charcoal-600 border-beige-border hover:border-charcoal"
                      )}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Images, Flags, Tags (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Image Management */}
          <div className="bg-white p-5 border border-beige-border shadow-xs flex flex-col gap-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal pb-2 border-b border-beige-border">
              Product Images ({formData.images?.length || 0})
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              {(formData.images || []).map((img, idx) => (
                <div key={idx} className="relative aspect-[3/4] bg-ivory border border-beige group overflow-hidden">
                  <Image src={img} alt={`Image ${idx + 1}`} fill className="object-cover object-top" />
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute top-1.5 right-1.5 p-1 bg-charcoal/80 hover:bg-rose-700 text-white transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Image URL Slot */}
            <div className="flex flex-col gap-2 pt-2 border-t border-beige/60">
              <label className="text-[11px] uppercase tracking-wider text-charcoal font-semibold">
                Add Image URL
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-ivory border border-beige-border text-xs p-2 text-charcoal focus:outline-none focus:border-wine"
                />
                <Button variant="outline" size="sm" type="button" onClick={addImage} className="shrink-0 border-wine text-wine">
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </div>

              {/* Mock Upload Box */}
              <div className="p-4 border-2 border-dashed border-beige-border bg-ivory/50 flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer hover:border-wine transition-colors">
                <Upload className="w-5 h-5 text-charcoal-400" />
                <span className="text-xs text-charcoal-600 font-medium">Click to mock upload asset</span>
                <span className="text-[10px] text-charcoal-400">JPG, PNG or WebP up to 10MB</span>
              </div>
            </div>
          </div>

          {/* Visibility & Flags */}
          <div className="bg-white p-5 border border-beige-border shadow-xs flex flex-col gap-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal pb-2 border-b border-beige-border">
              Visibility & Badges
            </h3>

            <label className="flex items-center gap-3 p-2 bg-ivory border border-beige cursor-pointer select-none">
              <input
                type="checkbox"
                checked={formData.featured || false}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                className="w-4 h-4 accent-wine"
              />
              <div>
                <span className="text-xs font-bold text-charcoal block">Featured Product</span>
                <span className="text-[10px] text-charcoal-400">Show on homepage curated showcase</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-2 bg-ivory border border-beige cursor-pointer select-none">
              <input
                type="checkbox"
                checked={formData.newArrival || false}
                onChange={(e) => setFormData({ ...formData, newArrival: e.target.checked })}
                className="w-4 h-4 accent-wine"
              />
              <div>
                <span className="text-xs font-bold text-charcoal block">New Arrival</span>
                <span className="text-[10px] text-charcoal-400">Highlight with seasonal tag</span>
              </div>
            </label>
          </div>
        </div>
      </div>
    </form>
  );
}
