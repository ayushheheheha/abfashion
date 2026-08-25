import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ProductCatalogue } from "@/components/product/ProductCatalogue";

export const metadata: Metadata = {
  title: "Indo-Western Sets & Achkans | ABFASHION",
  description:
    "Contemporary fusion silhouettes, asymmetric drapes, and structured tuxedo achkans crafted for evening receptions and cocktails.",
};

export default function IndoWesternCollectionPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm font-sans text-charcoal-400">Loading collection...</div>}>
      <ProductCatalogue
        title="Indo-Western Sets & Achkans"
        subtitle="Contemporary Fusion Silhouettes"
        description="Asymmetric draping, cowl accents, and structured tuxedo achkans crafted for evening receptions, Sangeet nights, and cocktail galas."
        fixedCategory="indo-western"
        breadcrumbItems={[
          { label: "Collections", href: "/collections" },
          { label: "Indo-Western" },
        ]}
      />
    </Suspense>
  );
}
