import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ProductCatalogue } from "@/components/product/ProductCatalogue";

export const metadata: Metadata = {
  title: "The Royal Wedding Edit '25 | ABFASHION",
  description:
    "Curated couture groom sherwanis, reception bandhgalas, and coordinated groomsmen sets for royal Indian weddings.",
};

export default function WeddingCollectionPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm font-sans text-charcoal-400">Loading wedding edit...</div>}>
      <ProductCatalogue
        title="The Royal Wedding Edit '25"
        subtitle="Bridal & Groom Couture Suite"
        description="Curated heirloom ensembles for the groom, groomsmen, and the wedding entourage. Complete with hand-embroidered safas, stoles, and complimentary bespoke tailoring."
        fixedCategory="wedding"
        breadcrumbItems={[
          { label: "Collections", href: "/collections" },
          { label: "The Wedding Edit" },
        ]}
      />
    </Suspense>
  );
}
