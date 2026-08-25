"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  ExternalLink,
  Sparkles,
  Tag,
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PRODUCTS } from "@/data/products";
import { Product } from "@/types/product";
import { formatPrice } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/lib/utils";

export default function AdminProductsPage() {
  const { showToast } = useToast();
  const [productList, setProductList] = useState<Product[]>(PRODUCTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStock, setSelectedStock] = useState("all");

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}" from mock inventory?`)) {
      setProductList((prev) => prev.filter((p) => p.id !== id));
      showToast("Product Deleted", `${name} removed from mock inventory.`, "info");
    }
  };

  const filteredProducts = useMemo(() => {
    return productList.filter((p) => {
      // Category filter
      if (selectedCategory !== "all" && p.category !== selectedCategory) {
        return false;
      }
      // Stock filter
      if (selectedStock !== "all" && p.stockStatus !== selectedStock) {
        return false;
      }
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          p.name.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [productList, selectedCategory, selectedStock, searchQuery]);

  return (
    <div className="flex flex-col gap-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 border border-beige-border shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-charcoal">
            Product Catalogue Management
          </h2>
          <p className="text-xs text-charcoal-500 font-light">
            Manage traditional menswear outfits, update prices, stock quantities, and featured flags.
          </p>
        </div>

        <Link href="/admin/products/new">
          <Button variant="primary" size="sm" className="bg-wine hover:bg-wine-800 text-white">
            <Plus className="w-4 h-4 mr-1.5" />
            <span>Add New Product</span>
          </Button>
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-4 border border-beige-border shadow-xs items-center">
        {/* Search */}
        <div className="sm:col-span-6 relative">
          <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by product name, fabric, or subcategory..."
            className="w-full bg-ivory border border-beige-border text-xs pl-9 pr-3 py-2 text-charcoal focus:outline-none focus:border-wine"
          />
        </div>

        {/* Category Filter */}
        <div className="sm:col-span-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-ivory border border-beige-border text-xs p-2 text-charcoal focus:outline-none focus:border-wine"
          >
            <option value="all">All Categories</option>
            <option value="sherwanis">Royal Sherwanis</option>
            <option value="kurta-sets">Kurta Sets</option>
            <option value="indo-western">Indo-Western</option>
            <option value="nehru-jackets">Nehru Jackets</option>
            <option value="wedding">The Wedding Edit</option>
          </select>
        </div>

        {/* Stock Filter */}
        <div className="sm:col-span-3">
          <select
            value={selectedStock}
            onChange={(e) => setSelectedStock(e.target.value)}
            className="w-full bg-ivory border border-beige-border text-xs p-2 text-charcoal focus:outline-none focus:border-wine"
          >
            <option value="all">All Stock Statuses</option>
            <option value="IN_STOCK">In Stock</option>
            <option value="LOW_STOCK">Low Stock</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Product Table */}
      <div className="bg-white border border-beige-border shadow-xs overflow-hidden">
        <div className="px-5 py-3 border-b border-beige-border flex items-center justify-between text-xs text-charcoal-500 font-semibold uppercase tracking-wider bg-ivory">
          <span>
            Displaying <strong className="text-charcoal">{filteredProducts.length}</strong> of{" "}
            {productList.length} Products
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-beige-border text-charcoal uppercase font-bold text-[11px] tracking-wider bg-ivory/60">
                <th className="p-3.5">Product</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Price</th>
                <th className="p-3.5">Stock</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Featured</th>
                <th className="p-3.5">New Arrival</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige/80">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-ivory/40 transition-colors">
                  {/* Product Thumbnail & Name */}
                  <td className="p-3.5">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-14 bg-ivory border border-beige shrink-0 overflow-hidden">
                        <Image
                          src={product.images[0] || product.thumbnail}
                          alt={product.name}
                          fill
                          className="object-cover object-top"
                        />
                      </div>
                      <div className="min-w-0 max-w-xs">
                        <Link
                          href={`/product/${product.slug}`}
                          target="_blank"
                          className="font-medium text-charcoal hover:text-wine transition-colors block truncate"
                        >
                          {product.name}
                        </Link>
                        <span className="text-[10px] text-charcoal-400 block">
                          ID: {product.id} • {product.subcategory}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="p-3.5 capitalize font-medium text-charcoal-700">
                    {product.category.replace("-", " ")}
                  </td>

                  {/* Price */}
                  <td className="p-3.5 font-bold text-charcoal">
                    {formatPrice(product.price)}
                    {product.compareAtPrice && (
                      <span className="text-[10px] text-charcoal-400 line-through block font-normal">
                        {formatPrice(product.compareAtPrice)}
                      </span>
                    )}
                  </td>

                  {/* Stock Quantity */}
                  <td className="p-3.5 font-semibold text-charcoal">
                    {product.stockQuantity} units
                  </td>

                  {/* Status Badge */}
                  <td className="p-3.5">
                    <span
                      className={cn(
                        "px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1",
                        product.stockStatus === "IN_STOCK" && "bg-emerald-50 text-emerald-800 border border-emerald-200",
                        product.stockStatus === "LOW_STOCK" && "bg-amber-50 text-amber-800 border border-amber-200",
                        product.stockStatus === "OUT_OF_STOCK" && "bg-rose-50 text-rose-800 border border-rose-200"
                      )}
                    >
                      {product.stockStatus === "IN_STOCK" && <CheckCircle2 className="w-3 h-3" />}
                      {product.stockStatus === "LOW_STOCK" && <AlertTriangle className="w-3 h-3" />}
                      {product.stockStatus === "OUT_OF_STOCK" && <XCircle className="w-3 h-3" />}
                      <span>{product.stockStatus.replace("_", " ")}</span>
                    </span>
                  </td>

                  {/* Featured */}
                  <td className="p-3.5">
                    {product.featured ? (
                      <span className="text-gold-dark font-bold text-xs flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-gold" />
                        <span>Yes</span>
                      </span>
                    ) : (
                      <span className="text-charcoal-300">No</span>
                    )}
                  </td>

                  {/* New Arrival */}
                  <td className="p-3.5">
                    {product.newArrival ? (
                      <span className="text-emerald-700 font-bold text-xs flex items-center gap-1">
                        <Tag className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Yes</span>
                      </span>
                    ) : (
                      <span className="text-charcoal-300">No</span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="p-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="p-1.5 text-charcoal-500 hover:text-wine hover:bg-wine/5 rounded-xs transition-colors"
                        title="Edit product"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </Link>

                      <button
                        onClick={() => handleDelete(product.id, product.name)}
                        className="p-1.5 text-charcoal-400 hover:text-rose-700 hover:bg-rose-50 rounded-xs transition-colors"
                        title="Delete product"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
