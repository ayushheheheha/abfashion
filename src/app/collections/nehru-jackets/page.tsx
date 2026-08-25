import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ProductCatalogue } from "@/components/product/ProductCatalogue";

export const metadata: Metadata = {
  title: "Banarasi Bundis & Nehru Jackets | ABFASHION",
  description:
    "Woven Banarasi brocades, velvety soft suedes, and textured matka silk Nehru jackets tailored for festive layering.",
};

export default function NehruJacketsCollectionPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm font-sans text-charcoal-400">Loading collection...</div>}>
      <ProductCatalogue
        title="Banarasi Bundis & Nehru Jackets"
        subtitle="Heritage Layering Collection"
        description="Woven Banarasi brocades, velvety soft suedes, and textured matka silks. The signature Indian layering essential."
        fixedCategory="nehru-jackets"
        breadcrumbItems={[
          { label: "Collections", href: "/collections" },
          { label: "Nehru Jackets" },
        ]}
      />
    </Suspense>
  );
}
