import React from "react";
import { cn, formatPrice, calculateDiscount } from "@/lib/utils";

export interface PriceProps {
  price: number;
  compareAtPrice?: number;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  showDiscountBadge?: boolean;
}

export function Price({
  price,
  compareAtPrice,
  size = "md",
  className,
  showDiscountBadge = true,
}: PriceProps) {
  const discount = calculateDiscount(price, compareAtPrice);

  const sizeStyles = {
    sm: {
      price: "text-sm font-semibold",
      compare: "text-xs",
      badge: "text-[10px] px-1.5 py-0.5",
    },
    md: {
      price: "text-base font-semibold",
      compare: "text-sm",
      badge: "text-[10px] px-1.5 py-0.5",
    },
    lg: {
      price: "text-xl font-bold",
      compare: "text-base",
      badge: "text-xs px-2 py-0.5",
    },
    xl: {
      price: "text-2xl lg:text-3xl font-bold",
      compare: "text-lg",
      badge: "text-xs px-2.5 py-1",
    },
  };

  return (
    <div className={cn("inline-flex items-baseline flex-wrap gap-x-2 gap-y-1 font-sans", className)}>
      {/* Current Selling Price */}
      <span className={cn("text-charcoal tracking-tight", sizeStyles[size].price)}>
        {formatPrice(price)}
      </span>

      {/* Compare At / MRP */}
      {compareAtPrice && compareAtPrice > price && (
        <span
          className={cn(
            "text-charcoal-400 line-through font-normal",
            sizeStyles[size].compare
          )}
        >
          {formatPrice(compareAtPrice)}
        </span>
      )}

      {/* Discount Percentage */}
      {showDiscountBadge && discount > 0 && (
        <span
          className={cn(
            "text-wine font-medium bg-wine/10 tracking-wide uppercase",
            sizeStyles[size].badge
          )}
        >
          {discount}% OFF
        </span>
      )}
    </div>
  );
}
