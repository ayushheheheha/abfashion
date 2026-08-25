"use client";

import React from "react";
import { Heart } from "lucide-react";
import { useWishlist } from "@/context/WishlistContext";
import { Product } from "@/types/product";
import { cn } from "@/lib/utils";

export interface WishlistButtonProps {
  product: Product;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function WishlistButton({
  product,
  className,
  size = "md",
}: WishlistButtonProps) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const active = isInWishlist(product.id);

  const sizeClasses = {
    sm: "w-8 h-8 sm:w-8 sm:h-8",
    md: "w-9 h-9 sm:w-10 sm:h-10",
    lg: "w-11 h-11 sm:w-12 sm:h-12",
  };

  const iconSizes = {
    sm: "w-4 h-4",
    md: "w-4.5 h-4.5 sm:w-5 sm:h-5",
    lg: "w-5 h-5 sm:w-6 sm:h-6",
  };

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(product);
      }}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      className={cn(
        "relative rounded-full flex items-center justify-center transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-wine touch-manipulation",
        // Expand touch target for mobile
        "before:absolute before:-inset-1.5 before:content-['']",
        active
          ? "bg-wine text-white shadow-md"
          : "bg-white/95 backdrop-blur-xs text-charcoal hover:text-wine hover:bg-white shadow-sm",
        sizeClasses[size],
        className
      )}
    >
      <Heart
        className={cn(
          iconSizes[size],
          "transition-transform active:scale-125",
          active && "fill-white text-white"
        )}
      />
    </button>
  );
}
