import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ProductCatalogue } from "@/components/product/ProductCatalogue";

export const metadata: Metadata = {
  title: "Shop Men's Traditional Wear | ABFASHION",
  description:
    "Explore the complete ABFASHION traditional menswear catalogue. Handcrafted Royal Sherwanis, Festive Kurta Sets, Indo-Western Achkans, and Banarasi Silk Bundis.",
};

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm font-sans text-charcoal-400">Loading catalogue...</div>}>
      <ProductCatalogue
        title="Shop Men's Traditional Wear"
        subtitle="Complete Menswear Catalogue"
        description="Explore our handpicked curation of royal sherwanis, festive kurtas, modern Indo-Western suits, and silk bundis."
      />
    </Suspense>
  );
}
