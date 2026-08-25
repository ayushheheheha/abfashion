import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  MessageSquare,
  Award,
  Scissors,
  UserCheck,
  ChevronRight,
} from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { ProductCard } from "@/components/product/ProductCard";
import { BRAND, OCCASIONS_DATA } from "@/lib/constants";
import {
  getStorefrontFeaturedProducts,
  getStorefrontCategories,
} from "@/lib/actions/storefront-actions";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Fetch real published featured products and categories from Supabase
  const [featuredProducts, categories] = await Promise.all([
    getStorefrontFeaturedProducts(4),
    getStorefrontCategories(),
  ]);

  // 4 primary categories for Section 2
  const primaryCategories = categories.filter((c) => c.slug !== "wedding");

  return (
    <div className="flex flex-col font-sans overflow-x-hidden">
      {/* =========================================================================
          SECTION 1 — HERO
          Editorial fashion campaign presentation with strong typography & dual CTAs
          ========================================================================= */}
      <section className="relative w-full bg-charcoal text-white overflow-hidden">
        <div className="relative min-h-[500px] sm:min-h-[580px] lg:min-h-[720px] flex items-center">
          {/* High-quality Traditional Menswear Editorial Image */}
          <div className="absolute inset-0 z-0">
            <Image
              src="https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=2000&q=85"
              alt="ABFASHION Royal Traditional Menswear"
              fill
              priority
              className="object-cover object-[50%_20%] opacity-45 scale-100"
            />
            {/* Subtle Gradient Overlays for High Contrast & Editorial Mood */}
            <div className="absolute inset-0 bg-gradient-to-r from-charcoal via-charcoal/80 sm:via-charcoal/70 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-transparent to-transparent sm:hidden" />
          </div>

          {/* Hero Content Container */}
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 lg:py-28 w-full">
            <div className="max-w-2xl flex flex-col items-start gap-4 sm:gap-6">
              {/* Luxury Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 backdrop-blur-md border border-gold/40 text-gold-light text-[11px] sm:text-xs uppercase tracking-widest font-medium">
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-gold animate-pulse" />
                <span>Wedding & Festive Collection 2026</span>
              </div>

              {/* Editorial Heading */}
              <div className="space-y-2">
                <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-normal leading-[1.15] tracking-tight text-ivory">
                  {BRAND.tagline}
                </h1>
                <p className="text-sm sm:text-base lg:text-lg text-ivory-dark/85 font-light leading-relaxed max-w-xl">
                  {BRAND.description} Experience the regal heritage of Indian craftsmanship with bespoke fits, pure fabrics, and exquisite zardozi embroideries.
                </p>
              </div>

              {/* Dual Action CTAs */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto pt-2">
                <Link href="/shop" className="w-full sm:w-auto">
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full sm:w-auto bg-wine hover:bg-wine-800 text-white font-medium tracking-wide shadow-md"
                  >
                    <span>Explore Collection</span>
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>

                <Link href="/contact" className="w-full sm:w-auto">
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full sm:w-auto border-gold/70 text-gold hover:bg-gold hover:text-charcoal font-medium tracking-wide"
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    <span>WhatsApp Inquiry</span>
                  </Button>
                </Link>
              </div>

              {/* Quick Trust Highlights */}
              <div className="flex flex-wrap items-center gap-4 sm:gap-8 pt-4 sm:pt-6 border-t border-white/15 text-ivory-dark text-xs sm:text-sm font-light">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-gold shrink-0" />
                  <span>Pure Silk & Brocade</span>
                </div>
                <div className="flex items-center gap-2">
                  <Scissors className="w-4 h-4 text-gold shrink-0" />
                  <span>Custom Made-to-Measure</span>
                </div>
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-gold shrink-0" />
                  <span>Direct Stylist Consultation</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2 — CATEGORY SHOWCASE
          4 Core Menswear Categories with immersive cards and hover elevations
          ========================================================================= */}
      <section className="py-12 sm:py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <SectionHeading
          subtitle="Curated Heritage"
          title="Browse By Category"
          description="Explore our hallmark styles tailored for weddings, festivals, ceremonies, and grand evening soirees."
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mt-8 sm:mt-12">
          {primaryCategories.map((category) => (
            <Link
              key={category.id}
              href={`/collections/${category.slug}`}
              className="group relative flex flex-col bg-ivory border border-beige-border hover:border-gold/60 transition-all duration-300 shadow-xs hover:shadow-md overflow-hidden"
            >
              {/* Category Image */}
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-charcoal/5">
                <Image
                  src={category.imageUrl}
                  alt={category.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 25vw"
                  className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/25 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                {/* Bottom Overlay Info */}
                <div className="absolute bottom-2.5 sm:bottom-4 left-2.5 sm:left-4 right-2.5 sm:right-4 text-white">
                  <span className="text-[9px] sm:text-[10px] uppercase tracking-widest text-gold-light font-medium block mb-0.5">
                    {category.itemCount} Designs
                  </span>
                  <h3 className="font-serif text-base sm:text-xl lg:text-2xl font-normal text-ivory line-clamp-1">
                    {category.name}
                  </h3>
                </div>
              </div>

              {/* Card Footer */}
              <div className="p-2.5 sm:p-4 bg-white flex items-center justify-between border-t border-beige/60">
                <span className="text-[10px] sm:text-xs uppercase tracking-wider text-charcoal-500 font-medium truncate max-w-[90px] sm:max-w-none">
                  Traditional Wear
                </span>
                <span className="text-[10px] sm:text-xs text-wine font-semibold uppercase tracking-wider flex items-center gap-1 group-hover:translate-x-1 transition-transform shrink-0">
                  <span>Explore</span>
                  <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* =========================================================================
          SECTION 3 — FEATURED COLLECTION
          4 high-demand products displayed using 2-column mobile / 4-column desktop grid
          ========================================================================= */}
      <section className="py-12 sm:py-16 lg:py-20 bg-ivory-dark/50 border-y border-beige w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            subtitle="Signature Creations"
            title="Featured Collection"
            description="Our most revered ceremonial designs, tailored with master craftsmanship and timeless Indian elegance."
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mt-8 sm:mt-12">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-8 sm:mt-12 text-center">
            <Link href="/shop">
              <Button
                variant="outline"
                size="lg"
                className="border-charcoal text-charcoal hover:bg-charcoal hover:text-white"
              >
                <span>View Complete Catalogue</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4 — OCCASION WEAR BANNER
          High-conversion editorial split banner focusing on Wedding & Ceremonies
          ========================================================================= */}
      <section className="py-12 sm:py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="relative bg-charcoal text-white overflow-hidden border border-gold/30 shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[420px] lg:min-h-[480px]">
            {/* Left Narrative Column */}
            <div className="lg:col-span-7 p-6 sm:p-10 lg:p-14 flex flex-col justify-center items-start gap-4 sm:gap-6 z-10">
              <div className="inline-flex items-center gap-1.5 text-gold text-xs uppercase tracking-widest font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>The Groom & Wedding Edit</span>
              </div>

              <h2 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-normal leading-tight text-ivory">
                Dressed For Your Life&apos;s Grandest Celebration
              </h2>

              <p className="text-xs sm:text-sm lg:text-base text-ivory-dark/80 font-light leading-relaxed max-w-xl">
                From the auspicious Barat procession to the royal reception, explore ceremonial sherwanis and handcrafted achkans designed to command reverence and admiration.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href="/collections/wedding">
                  <Button
                    variant="primary"
                    size="md"
                    className="bg-gold hover:bg-gold-600 text-charcoal font-semibold tracking-wide"
                  >
                    <span>Shop Wedding Edit</span>
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button
                    variant="outline"
                    size="md"
                    className="border-white/40 text-ivory hover:bg-white hover:text-charcoal"
                  >
                    <span>Book Fitting Appointment</span>
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right Editorial Image Column */}
            <div className="relative lg:col-span-5 min-h-[260px] lg:min-h-full">
              <Image
                src="https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1200&q=80"
                alt="ABFASHION Wedding Ceremonial Sherwani"
                fill
                className="object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-charcoal via-transparent to-transparent opacity-80" />
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5 — BRAND VALUES & CRAFTSMANSHIP
          3 Pillar Trust Badges establishing authenticity, tailoring & service
          ========================================================================= */}
      <section className="py-12 sm:py-16 bg-ivory border-t border-beige w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center p-6 bg-white border border-beige-border">
              <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center text-gold mb-4">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-charcoal mb-2">
                Pure Handpicked Fabrics
              </h3>
              <p className="text-xs text-charcoal-500 font-light leading-relaxed">
                Raw Mulberry Silks, Banarasi Brocades, Velvets, and Breathable Linen Linings sourced directly from traditional weaving hubs.
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-6 bg-white border border-beige-border">
              <div className="w-12 h-12 rounded-full bg-wine/10 flex items-center justify-center text-wine mb-4">
                <Scissors className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-charcoal mb-2">
                Bespoke Fit Guarantee
              </h3>
              <p className="text-xs text-charcoal-500 font-light leading-relaxed">
                Standard ready-to-wear sizing paired with complementary custom tailored alteration guidelines for the perfect regal silhouette.
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-6 bg-white border border-beige-border">
              <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center text-gold mb-4">
                <UserCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-charcoal mb-2">
                Direct Stylist Guidance
              </h3>
              <p className="text-xs text-charcoal-500 font-light leading-relaxed">
                Connect with our in-house traditional menswear specialists via WhatsApp for matching turbans, dupattas, and footwear advice.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
