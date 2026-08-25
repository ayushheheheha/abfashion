import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { getStorefrontCategories } from "@/lib/actions/storefront-actions";

export const dynamic = "force-dynamic";

export default async function CollectionsPage() {
  const categories = await getStorefrontCategories();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 font-sans">
      <Breadcrumbs items={[{ label: "Collections" }]} />

      <div className="mt-4 mb-12 text-center">
        <SectionHeading
          subtitle="Curated Heritage Silhouettes"
          title="The ABFASHION Collections"
          description="Discover the finest expressions of Indian traditional menswear. Handcrafted for festive milestones and royal nuptials."
        />
      </div>

      {/* Grid of collections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
        {categories.map((category, index) => (
          <div
            key={category.id}
            className="group relative bg-white border border-beige overflow-hidden shadow-card hover:shadow-card-hover hover:border-gold transition-all duration-300 flex flex-col"
          >
            {/* Image banner */}
            <div className="relative aspect-[16/10] w-full bg-ivory-dark overflow-hidden">
              <Image
                src={category.imageUrl}
                alt={category.name}
                fill
                priority={index < 2}
                className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/30 to-transparent" />

              {/* Tag & Title on image */}
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[10px] uppercase tracking-widest text-gold-light font-semibold bg-charcoal/60 backdrop-blur-xs px-2.5 py-0.5 border border-gold/30">
                    {category.itemCount} Designs
                  </span>
                  {category.slug === "wedding" && (
                    <span className="text-[10px] uppercase tracking-widest bg-wine text-white px-2 py-0.5 font-medium flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>Couture</span>
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl text-ivory font-normal">
                  {category.name}
                </h3>
                <p className="text-xs text-charcoal-200 font-light mt-1 max-w-md line-clamp-1">
                  {category.description}
                </p>
              </div>
            </div>

            {/* Description & Link Bar */}
            <div className="p-6 bg-white flex flex-col justify-between flex-1">
              <p className="text-xs sm:text-sm text-charcoal-500 font-light leading-relaxed mb-6">
                {category.description}
              </p>

              <div className="pt-4 border-t border-beige/60 flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider text-charcoal-400 font-medium">
                  Traditional Menswear
                </span>
                <Link href={`/collections/${category.slug}`}>
                  <Button variant="outline" size="sm" className="border-wine text-wine hover:bg-wine hover:text-white">
                    <span>View Collection</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
