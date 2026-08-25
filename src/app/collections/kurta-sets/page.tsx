import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ProductCatalogue } from "@/components/product/ProductCatalogue";

export const metadata: Metadata = {
  title: "Festive Kurta Sets | ABFASHION",
  description:
    "Awadhi Chikankari, Chanderi slub silks, and pure organic linen kurta sets designed for festive rituals and wedding ceremonies.",
};

export default function KurtaSetsCollectionPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm font-sans text-charcoal-400">Loading collection...</div>}>
      <ProductCatalogue
        title="Festive Kurta Sets"
        subtitle="Ritual & Celebration Elegance"
        description="Awadhi Chikankari, Chanderi silks, and breezy linen kurta sets designed for pujas, Haldi celebrations, and festive gatherings."
        fixedCategory="kurta-sets"
        breadcrumbItems={[
          { label: "Collections", href: "/collections" },
          { label: "Kurta Sets" },
        ]}
      />
    </Suspense>
  );
}
