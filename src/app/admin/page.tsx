"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Package,
  Sparkles,
  AlertTriangle,
  XCircle,
  MessageSquareText,
  Plus,
  ArrowRight,
  TrendingUp,
  ExternalLink,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PRODUCTS } from "@/data/products";
import { MOCK_ENQUIRIES } from "@/data/enquiries";
import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";

export default function AdminDashboardPage() {
  const totalProducts = PRODUCTS.length;
  const featuredCount = PRODUCTS.filter((p) => p.featured).length;
  const newArrivalsCount = PRODUCTS.filter((p) => p.newArrival).length;
  const lowStockCount = PRODUCTS.filter(
    (p) => p.stockStatus === "LOW_STOCK" || (p.stockQuantity > 0 && p.stockQuantity <= 5)
  ).length;
  const outOfStockCount = PRODUCTS.filter(
    (p) => p.stockStatus === "OUT_OF_STOCK" || p.stockQuantity === 0
  ).length;
  const newEnquiriesCount = MOCK_ENQUIRIES.filter((e) => e.status === "New").length;

  const lowStockProducts = PRODUCTS.filter(
    (p) => p.stockStatus === "LOW_STOCK" || p.stockStatus === "OUT_OF_STOCK" || p.stockQuantity <= 6
  ).slice(0, 5);

  const recentEnquiries = MOCK_ENQUIRIES.slice(0, 5);

  return (
    <div className="flex flex-col gap-8">
      {/* Top Banner / Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 border border-beige-border shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-charcoal">
            ABFASHION Store Administration
          </h2>
          <p className="text-xs text-charcoal-500 font-light">
            Overview of menswear inventory, customer ceremony enquiries, and stock availability.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link href="/admin/products/new">
            <Button variant="primary" size="sm" className="bg-wine hover:bg-wine-800 text-white">
              <Plus className="w-3.5 h-3.5 mr-1" />
              <span>Add Product</span>
            </Button>
          </Link>

          <Link href="/admin/enquiries">
            <Button variant="outline" size="sm" className="border-beige-border text-charcoal">
              <MessageSquareText className="w-3.5 h-3.5 mr-1" />
              <span>View Enquiries</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* 6 Summary Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {/* 1. Total Products */}
        <div className="bg-white p-4 border border-beige-border shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-charcoal-400 mb-2">
            <span className="text-[11px] uppercase tracking-wider font-semibold">Total Outfits</span>
            <Package className="w-4 h-4 text-wine" />
          </div>
          <span className="text-2xl font-bold text-charcoal">{totalProducts}</span>
          <span className="text-[10px] text-charcoal-400 mt-1">Active menswear items</span>
        </div>

        {/* 2. Featured */}
        <div className="bg-white p-4 border border-beige-border shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-charcoal-400 mb-2">
            <span className="text-[11px] uppercase tracking-wider font-semibold">Featured</span>
            <Sparkles className="w-4 h-4 text-gold-dark" />
          </div>
          <span className="text-2xl font-bold text-charcoal">{featuredCount}</span>
          <span className="text-[10px] text-charcoal-400 mt-1">Homepage hero edits</span>
        </div>

        {/* 3. New Arrivals */}
        <div className="bg-white p-4 border border-beige-border shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-charcoal-400 mb-2">
            <span className="text-[11px] uppercase tracking-wider font-semibold">New Arrivals</span>
            <Tag className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-2xl font-bold text-charcoal">{newArrivalsCount}</span>
          <span className="text-[10px] text-charcoal-400 mt-1">Spring/Wedding '25</span>
        </div>

        {/* 4. Low Stock */}
        <div className="bg-white p-4 border border-amber-200 bg-amber-50/40 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-amber-800 mb-2">
            <span className="text-[11px] uppercase tracking-wider font-semibold">Low Stock</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <span className="text-2xl font-bold text-amber-900">{lowStockCount}</span>
          <span className="text-[10px] text-amber-700 mt-1">Below threshold</span>
        </div>

        {/* 5. Out of Stock */}
        <div className="bg-white p-4 border border-rose-200 bg-rose-50/40 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-rose-800 mb-2">
            <span className="text-[11px] uppercase tracking-wider font-semibold">Out of Stock</span>
            <XCircle className="w-4 h-4 text-rose-600" />
          </div>
          <span className="text-2xl font-bold text-rose-900">{outOfStockCount}</span>
          <span className="text-[10px] text-rose-700 mt-1">Requires replenishment</span>
        </div>

        {/* 6. New Enquiries */}
        <div className="bg-white p-4 border border-wine/30 bg-wine/5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-wine mb-2">
            <span className="text-[11px] uppercase tracking-wider font-semibold">New Leads</span>
            <MessageSquareText className="w-4 h-4 text-wine" />
          </div>
          <span className="text-2xl font-bold text-wine">{newEnquiriesCount}</span>
          <span className="text-[10px] text-wine-800 mt-1">Pending response</span>
        </div>
      </div>

      {/* Main Grid: Recent Enquiries + Stock Inventory Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Recent Customer Enquiries (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-beige-border shadow-xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-beige-border mb-4">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal">
                  Recent WhatsApp & Atelier Enquiries
                </h3>
                <p className="text-[11px] text-charcoal-400">Incoming leads from storefront product pages and cart</p>
              </div>
              <Link
                href="/admin/enquiries"
                className="text-xs text-wine hover:underline font-semibold flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-ivory border-b border-beige-border text-charcoal-600 uppercase font-semibold text-[10px] tracking-wider">
                    <th className="p-2.5">Customer</th>
                    <th className="p-2.5">Outfit</th>
                    <th className="p-2.5">Size</th>
                    <th className="p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-beige/80">
                  {recentEnquiries.map((enq) => (
                    <tr key={enq.id} className="hover:bg-ivory/50 transition-colors">
                      <td className="p-2.5">
                        <span className="font-semibold text-charcoal block">{enq.customerName}</span>
                        <span className="text-[10px] text-charcoal-400">{enq.customerPhone}</span>
                      </td>
                      <td className="p-2.5 max-w-xs">
                        <span className="text-charcoal truncate block">{enq.productName}</span>
                        <span className="text-[10px] text-wine font-medium">
                          {formatPrice(enq.productPrice)}
                        </span>
                      </td>
                      <td className="p-2.5">
                        <span className="px-2 py-0.5 bg-ivory border border-beige text-[11px] font-bold text-charcoal">
                          {enq.selectedSize}
                        </span>
                      </td>
                      <td className="p-2.5">
                        <span
                          className={cn(
                            "px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                            enq.status === "New" && "bg-wine text-white",
                            enq.status === "Contacted" && "bg-amber-100 text-amber-900 border border-amber-300",
                            enq.status === "In Discussion" && "bg-blue-100 text-blue-900 border border-blue-300",
                            enq.status === "Closed" && "bg-emerald-100 text-emerald-900 border border-emerald-300"
                          )}
                        >
                          {enq.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Low Stock & Restock Alerts (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-beige-border shadow-xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-beige-border mb-4">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal">
                  Inventory Alerts
                </h3>
                <p className="text-[11px] text-charcoal-400">Items requiring stock review</p>
              </div>
              <Link
                href="/admin/products"
                className="text-xs text-wine hover:underline font-semibold flex items-center gap-1"
              >
                <span>Manage</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="flex flex-col divide-y divide-beige/80">
              {lowStockProducts.map((p) => (
                <div key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative w-9 h-12 bg-ivory border border-beige shrink-0 overflow-hidden">
                      <Image
                        src={p.images[0] || p.thumbnail}
                        alt={p.name}
                        fill
                        className="object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="font-semibold text-xs text-charcoal truncate block">
                        {p.name}
                      </span>
                      <span className="text-[10px] text-charcoal-400 capitalize">
                        {p.category} • {formatPrice(p.price)}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={cn(
                        "text-xs font-bold px-2 py-0.5 block",
                        p.stockQuantity === 0
                          ? "bg-rose-100 text-rose-800 border border-rose-200"
                          : "bg-amber-100 text-amber-800 border border-amber-200"
                      )}
                    >
                      {p.stockQuantity === 0 ? "Out of Stock" : `${p.stockQuantity} Left`}
                    </span>
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="text-[10px] text-wine hover:underline font-medium mt-0.5 block"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
