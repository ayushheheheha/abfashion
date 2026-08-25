"use client";

import React, { useState, useEffect, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Sparkles,
  Tag,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/lib/utils";
import {
  getAdminProducts,
  deleteProductAction,
  getAdminCategories,
} from "@/lib/actions/product-actions";

export default function AdminProductsPage() {
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStock, setSelectedStock] = useState("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Load categories & products
  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const [res, cats] = await Promise.all([
        getAdminProducts({
          search: searchQuery,
          category: selectedCategory,
          stockStatus: selectedStock,
        }),
        getAdminCategories(),
      ]);
      setProducts(res.products);
      setTotalCount(res.totalCount);
      setCategories(cats);
    } catch (err: any) {
      showToast("Error", "Failed to fetch products from Supabase.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, selectedStock]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to permanently delete "${name}"? This action cannot be undone.`)) {
      return;
    }

    setDeletingId(id);
    try {
      await deleteProductAction(id);
      showToast("Product Deleted", `"${name}" has been removed from the catalogue.`, "success");
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setTotalCount((prev) => Math.max(0, prev - 1));
    } catch (err: any) {
      showToast("Delete Failed", err.message || "Could not delete product.", "error");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 border border-beige-border shadow-xs">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-charcoal">
            Product Catalogue Management
          </h2>
          <p className="text-xs text-charcoal-500 font-light">
            Manage traditional menswear outfits, update prices, stock quantities, and visibility in real-time.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchProducts}
            disabled={isLoading}
            className="border-beige-border text-charcoal"
            title="Refresh database records"
          >
            <RefreshCw className={cn("w-3.5 h-3.5 mr-1.5", isLoading && "animate-spin")} />
            <span>Refresh</span>
          </Button>

          <Link href="/admin/products/new">
            <Button variant="primary" size="sm" className="bg-wine hover:bg-wine-800 text-white">
              <Plus className="w-4 h-4 mr-1.5" />
              <span>Add New Product</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-4 border border-beige-border shadow-xs items-center">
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
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Stock Filter */}
        <div className="sm:col-span-3 flex gap-2">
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

          <Button type="submit" size="sm" variant="primary" className="bg-charcoal text-white shrink-0">
            Search
          </Button>
        </div>
      </form>

      {/* Product Table */}
      <div className="bg-white border border-beige-border shadow-xs overflow-hidden">
        <div className="px-5 py-3 border-b border-beige-border flex items-center justify-between text-xs text-charcoal-500 font-semibold uppercase tracking-wider bg-ivory">
          <span>
            Displaying <strong className="text-charcoal">{products.length}</strong> of{" "}
            {totalCount} Outfits in Database
          </span>
          {isLoading && <Loader2 className="w-4 h-4 animate-spin text-wine" />}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-beige-border text-charcoal uppercase font-bold text-[11px] tracking-wider bg-ivory/60">
                <th className="p-3.5">Product</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Price</th>
                <th className="p-3.5">Total Stock</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Featured</th>
                <th className="p-3.5">New Arrival</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige/80">
              {products.length === 0 && !isLoading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-charcoal-400">
                    No products found matching the criteria. Click &quot;Add New Product&quot; to create one.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="hover:bg-ivory/40 transition-colors">
                    {/* Product Thumbnail & Name */}
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative w-10 h-14 bg-ivory border border-beige shrink-0 overflow-hidden">
                          <Image
                            src={product.thumbnail || "/images/placeholder.jpg"}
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
                          <span className="text-[10px] text-charcoal-400 block truncate">
                            {product.subcategory || product.fabric || "Traditional Menswear"}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="p-3.5 font-medium text-charcoal-700">
                      {product.categoryName}
                    </td>

                    {/* Price */}
                    <td className="p-3.5 font-bold text-charcoal">
                      {formatPrice(product.price)}
                      {product.compare_at_price && (
                        <span className="text-[10px] text-charcoal-400 line-through block font-normal">
                          {formatPrice(product.compare_at_price)}
                        </span>
                      )}
                    </td>

                    {/* Total Stock */}
                    <td className="p-3.5 font-semibold text-charcoal">
                      {product.totalStock} units
                    </td>

                    {/* Stock Status Badge */}
                    <td className="p-3.5">
                      <span
                        className={cn(
                          "px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1",
                          product.stock_status === "IN_STOCK" && "bg-emerald-50 text-emerald-800 border border-emerald-200",
                          product.stock_status === "LOW_STOCK" && "bg-amber-50 text-amber-800 border border-amber-200",
                          product.stock_status === "OUT_OF_STOCK" && "bg-rose-50 text-rose-800 border border-rose-200"
                        )}
                      >
                        {product.stock_status === "IN_STOCK" && <CheckCircle2 className="w-3 h-3" />}
                        {product.stock_status === "LOW_STOCK" && <AlertTriangle className="w-3 h-3" />}
                        {product.stock_status === "OUT_OF_STOCK" && <XCircle className="w-3 h-3" />}
                        <span>{product.stock_status.replace("_", " ")}</span>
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
                      {product.new_arrival ? (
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
                          title="Edit outfit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Link>

                        <button
                          onClick={() => handleDelete(product.id, product.name)}
                          disabled={deletingId === product.id}
                          className="p-1.5 text-charcoal-400 hover:text-rose-700 hover:bg-rose-50 rounded-xs transition-colors"
                          title="Delete outfit"
                        >
                          {deletingId === product.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-700" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
