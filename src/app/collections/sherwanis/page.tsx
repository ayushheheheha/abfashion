import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ProductCatalogue } from "@/components/product/ProductCatalogue";

export const metadata: Metadata = {
  title: "Royal Groom Sherwanis | ABFASHION",
  description:
    "Handcrafted mulberry silk and velvet groom sherwanis adorned with intricate zardozi, kasab, and resham embroidery.",
};

export default function SherwanisCollectionPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm font-sans text-charcoal-400">Loading collection...</div>}>
      <ProductCatalogue
        title="Royal Groom Sherwanis"
        subtitle="Heirloom Menswear Collection"
        description="Handcrafted in pure mulberry silk with intricate zardozi, kasab, and resham threadwork tailored for the Indian groom."
        fixedCategory="sherwanis"
        breadcrumbItems={[
          { label: "Collections", href: "/collections" },
          { label: "Royal Sherwanis" },
        ]}
      />
    </Suspense>
  );
}
