import React from "react";
import { Product } from "@/types/product";
import { ProductCard } from "./ProductCard";
import { ProductGridSkeleton } from "@/components/ui/LoadingStates";
import { EmptyState } from "@/components/ui/EmptyStates";
import { cn } from "@/lib/utils";

export interface ProductGridProps {
  products: Product[];
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  columns?: 2 | 3 | 4;
  className?: string;
}

export function ProductGrid({
  products,
  isLoading = false,
  emptyTitle,
  emptyDescription,
  columns = 4,
  className,
}: ProductGridProps) {
  if (isLoading) {
    return <ProductGridSkeleton count={8} />;
  }

  if (products.length === 0) {
    return (
      <EmptyState
        type="search"
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  const columnStyles = {
    2: "grid-cols-2 md:grid-cols-2",
    3: "grid-cols-2 md:grid-cols-3",
    4: "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
  };

  return (
    <div
      className={cn(
        "grid gap-3.5 sm:gap-5 lg:gap-6",
        columnStyles[columns],
        className
      )}
    >
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          priority={index < 4}
        />
      ))}
    </div>
  );
}
