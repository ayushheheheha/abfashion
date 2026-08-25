"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { Product } from "@/types/product";
import { ProductBadge } from "@/components/ui/ProductBadge";
import { Price } from "@/components/ui/Price";
import { WishlistButton } from "./WishlistButton";
import { useCart } from "@/context/CartContext";
import { cn } from "@/lib/utils";

export interface ProductCardProps {
  product: Product;
  className?: string;
  priority?: boolean;
}

export function ProductCard({
  product,
  className,
  priority = false,
}: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [imageError, setImageError] = useState(false);
  const { addToCart } = useCart();

  const primaryImage = product.images[0] || product.thumbnail;
  const hoverImage = product.images[1] || primaryImage;

  // Fallback fallback URL in case of network issues
  const fallbackUrl =
    "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=800&q=80";

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Default to first available size or 'M'
    const defaultSize = product.sizes.includes("M") ? "M" : product.sizes[0] || "M";
    addToCart(product, defaultSize);
  };

  return (
    <div
      className={cn(
        "group relative flex flex-col bg-white border border-beige/80 transition-all duration-300 hover:shadow-card-hover hover:border-gold/50",
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-ivory-dark">
        <Link href={`/product/${product.slug}`} className="block w-full h-full">
          {/* Main Image */}
          <Image
            src={imageError ? fallbackUrl : primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            priority={priority}
            onError={() => setImageError(true)}
            className={cn(
              "object-cover object-top transition-all duration-700 ease-out",
              isHovered && product.images.length > 1 ? "opacity-0 scale-105" : "opacity-100 scale-100"
            )}
          />

          {/* Secondary Hover Image (Crossfade) */}
          {product.images.length > 1 && (
            <Image
              src={imageError ? fallbackUrl : hoverImage}
              alt={`${product.name} - alternate view`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              onError={() => setImageError(true)}
              className={cn(
                "object-cover object-top transition-all duration-700 ease-out absolute inset-0",
                isHovered ? "opacity-100 scale-105" : "opacity-0 scale-100"
              )}
            />
          )}
        </Link>

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1.5 items-start">
          {product.badge && <ProductBadge text={product.badge} />}
          {product.stockStatus === "LOW_STOCK" && (
            <span className="bg-wine-900/90 text-white text-[9px] uppercase tracking-widest px-2 py-0.5 font-sans font-medium">
              Only {product.stockQuantity} Left
            </span>
          )}
        </div>

        {/* Wishlist Button Overlay */}
        <div className="absolute top-2.5 right-2.5 z-10">
          <WishlistButton product={product} size="sm" />
        </div>

        {/* Quick Add Overlay on Desktop Hover */}
        <div
          className={cn(
            "absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-charcoal/80 via-charcoal/40 to-transparent transition-all duration-300 hidden sm:flex items-center justify-center",
            isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 pointer-events-none"
          )}
        >
          <button
            onClick={handleQuickAdd}
            className="w-full bg-ivory text-charcoal hover:bg-wine hover:text-white py-2 text-xs uppercase tracking-widest font-sans font-semibold transition-colors flex items-center justify-center gap-2 shadow-md"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Quick Add</span>
          </button>
        </div>
      </div>

      {/* Product Information */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1 bg-white">
        {/* Subcategory / Fabric tag */}
        <div className="flex items-center justify-between text-[11px] uppercase tracking-widest text-charcoal-400 font-sans mb-1">
          <span className="truncate">{product.subcategory || product.category}</span>
          {product.fabric && (
            <span className="text-gold-muted font-medium text-[10px] hidden md:inline truncate max-w-[100px]">
              {product.fabric.split(" ")[0]}
            </span>
          )}
        </div>

        {/* Product Title */}
        <Link
          href={`/product/${product.slug}`}
          className="group/title block mb-2"
        >
          <h3 className="font-serif text-base sm:text-lg text-charcoal font-medium leading-snug line-clamp-1 group-hover/title:text-wine transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Price */}
        <div className="mt-auto pt-1 flex items-baseline justify-between">
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            size="sm"
          />
        </div>

        {/* Colors and Sizes row */}
        <div className="mt-2.5 pt-2 border-t border-beige/60 flex items-center justify-between">
          {/* Color Swatches */}
          <div className="flex items-center gap-1.5">
            {product.colours.slice(0, 4).map((c, i) => (
              <span
                key={i}
                title={c.name}
                className={cn(
                  "w-3 h-3 rounded-full border border-charcoal/20 shrink-0",
                  c.name === "Royal Ivory" && "border-charcoal/40"
                )}
                style={{ backgroundColor: c.hex }}
              />
            ))}
            {product.colours.length > 4 && (
              <span className="text-[10px] text-charcoal-400 font-sans">
                +{product.colours.length - 4}
              </span>
            )}
          </div>

          {/* Size Pills Summary */}
          <div className="text-[10px] text-charcoal-400 font-sans tracking-wider uppercase">
            {product.sizes.slice(0, 3).join(", ")}
            {product.sizes.length > 3 ? "..." : ""}
          </div>
        </div>
      </div>
    </div>
  );
}
