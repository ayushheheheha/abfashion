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
import { CATEGORIES } from "@/data/categories";
import { getFeaturedProducts } from "@/data/products";

export default function HomePage() {
  // Fetch top 4 featured menswear products for Section 3
  const featuredProducts = getFeaturedProducts().slice(0, 4);

  // 4 primary categories for Section 2
  const primaryCategories = CATEGORIES.filter((c) => c.slug !== "wedding");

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
            <div className="max-w-2xl flex flex-col items-start">
              {/* Campaign Tag */}
              <div className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1 bg-gold/20 border border-gold/40 text-gold-light text-[10px] sm:text-[11px] uppercase tracking-widest font-medium mb-4 sm:mb-6">
                <Sparkles className="w-3.5 h-3.5 text-gold-light" />
                <span>The Traditional Menswear Collection &apos;25</span>
              </div>

              {/* Main Headline */}
              <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl text-ivory font-normal leading-[1.12] tracking-wide mb-4 sm:mb-6">
                Tradition, <br />
                <span className="italic text-gold-light">Made Yours.</span>
              </h1>

              {/* Supporting Copy */}
              <p className="text-xs sm:text-base lg:text-lg text-charcoal-200 font-light leading-relaxed mb-6 sm:mb-8 max-w-xl">
                Men&apos;s traditional wear for weddings, celebrations and every occasion worth dressing for.
              </p>

              {/* Primary & Secondary Action CTAs (Stack on small mobile) */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
                <Link href="/shop" className="w-full sm:w-auto">
                  <Button variant="gold" size="lg" className="w-full shadow-lg font-bold text-charcoal-950">
                    <span>Explore Collection</span>
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>

                <a
                  href={BRAND.whatsAppLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto"
                >
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full border-ivory/50 text-ivory hover:bg-white/10 hover:border-white transition-colors"
                  >
                    <MessageSquare className="w-4 h-4 mr-2 text-gold-light" />
                    <span>WhatsApp Us</span>
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2 — SHOP BY CATEGORY
          Four visual category cards in a 2-column mobile / 4-column desktop grid
          ========================================================================= */}
      <section className="py-12 sm:py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <SectionHeading
          subtitle="Curated Silhouettes"
          title="Shop by Category"
          description="Explore our core traditional menswear silhouettes, crafted with authentic Indian weaves and contemporary precision tailoring."
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {primaryCategories.map((category) => (
            <Link
              key={category.id}
              href={`/collections/${category.slug}`}
              className="group relative flex flex-col bg-white border border-beige overflow-hidden shadow-card hover:shadow-card-hover hover:border-gold transition-all duration-300"
            >
              {/* Category Image with Compact Aspect Ratio on Mobile */}
              <div className="relative aspect-[4/5] sm:aspect-[3/4] w-full overflow-hidden bg-ivory-dark">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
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
                  {category.featuredFabric.split(",")[0]}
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

          {/* 4 Featured Product Cards (2 cols on mobile) */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* View All Collection CTA */}
          <div className="mt-8 sm:mt-12 text-center">
            <Link href="/shop">
              <Button variant="primary" size="lg" className="w-full sm:w-auto shadow-md">
                <span>View All Collection</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4 — MADE FOR THE OCCASION
          2-column mobile / 4-column desktop grid with automated filter links
          ========================================================================= */}
      <section className="py-12 sm:py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <SectionHeading
          subtitle="Ceremonial Dressing"
          title="Made for the Occasion"
          description="Every celebration demands a distinct presence. Discover traditional outfits tailored for each festive ritual."
        />

        {/* 4 Occasion Visual Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {OCCASIONS_DATA.map((occ) => (
            <Link
              key={occ.name}
              href={occ.href}
              className="group relative bg-white border border-beige overflow-hidden shadow-card hover:shadow-card-hover hover:border-wine transition-all duration-300 flex flex-col"
            >
              {/* Occasion Image */}
              <div className="relative aspect-[4/5] w-full bg-ivory-dark overflow-hidden">
                <Image
                  src={occ.image}
                  alt={occ.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/30 to-transparent" />

                {/* Overlay Text */}
                <div className="absolute bottom-2.5 sm:bottom-4 left-2.5 sm:left-4 right-2.5 sm:right-4 text-white">
                  <span className="text-[9px] sm:text-[10px] uppercase tracking-luxury text-gold-light font-semibold block mb-0.5">
                    Curated Edit
                  </span>
                  <h3 className="font-serif text-lg sm:text-2xl font-normal text-ivory">
                    {occ.name}
                  </h3>
                  <p className="text-[10px] sm:text-xs text-charcoal-200 font-light mt-0.5 sm:mt-1 line-clamp-1">
                    {occ.subtitle}
                  </p>
                </div>
              </div>

              {/* Bottom Action Strip */}
              <div className="p-2.5 sm:p-4 bg-white flex items-center justify-between border-t border-beige/60">
                <span className="text-[10px] sm:text-xs text-charcoal-500 font-light line-clamp-1 max-w-[80px] sm:max-w-[170px]">
                  {occ.description.split(".")[0]}
                </span>
                <span className="text-[10px] sm:text-xs text-wine font-semibold uppercase tracking-wider flex items-center gap-1 group-hover:translate-x-1 transition-transform shrink-0">
                  <span>Browse</span>
                  <ChevronRight className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* =========================================================================
          SECTION 5 — WHY ABFASHION
          Responsive 3-card trust section
          ========================================================================= */}
      <section className="py-12 sm:py-16 lg:py-20 bg-ivory border-t border-beige w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
            <span className="text-xs uppercase tracking-luxury text-gold font-semibold">
              The ABFASHION Heritage
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-charcoal font-normal mt-2">
              Why ABFASHION
            </h2>
            <div className="w-12 h-[1.5px] bg-gold/50 mx-auto my-3" />
            <p className="text-xs sm:text-sm text-charcoal-500 font-light leading-relaxed">
              We blend centuries of Indian craft with structured, modern tailoring for the contemporary gentleman.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {/* Point 1: Years of Experience */}
            <div className="p-6 sm:p-8 bg-white border border-beige/80 flex flex-col items-center text-center shadow-card">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-wine text-white flex items-center justify-center mb-4 sm:mb-5">
                <Award className="w-5 h-5 sm:w-6 sm:h-6 text-gold" />
              </div>
              <h3 className="font-serif text-lg sm:text-xl text-charcoal font-medium mb-2">
                Years of Experience
              </h3>
              <p className="text-xs sm:text-sm text-charcoal-500 font-light leading-relaxed">
                An established legacy in Indian menswear craft, dressing grooms and families across countless milestone celebrations.
              </p>
            </div>

            {/* Point 2: Curated Traditional Wear */}
            <div className="p-6 sm:p-8 bg-white border border-beige/80 flex flex-col items-center text-center shadow-card">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-wine text-white flex items-center justify-center mb-4 sm:mb-5">
                <Scissors className="w-5 h-5 sm:w-6 sm:h-6 text-gold" />
              </div>
              <h3 className="font-serif text-lg sm:text-xl text-charcoal font-medium mb-2">
                Curated Traditional Wear
              </h3>
              <p className="text-xs sm:text-sm text-charcoal-500 font-light leading-relaxed">
                Hand-selected Banarasi silk jacquards, micro-velvets, and Awadhi chikankari tailored with structured canvas for an impeccable drape.
              </p>
            </div>

            {/* Point 3: Personal Assistance */}
            <div className="p-6 sm:p-8 bg-white border border-beige/80 flex flex-col items-center text-center shadow-card">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-wine text-white flex items-center justify-center mb-4 sm:mb-5">
                <UserCheck className="w-5 h-5 sm:w-6 sm:h-6 text-gold" />
              </div>
              <h3 className="font-serif text-lg sm:text-xl text-charcoal font-medium mb-2">
                Personal Assistance
              </h3>
              <p className="text-xs sm:text-sm text-charcoal-500 font-light leading-relaxed">
                One-on-one styling guidance, bespoke fitting consultations, and customized size advice for grooms and bridal entourages.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 6 — FINAL CTA
          Closing CTA with stacked mobile buttons
          ========================================================================= */}
      <section className="py-14 sm:py-20 lg:py-24 bg-wine text-white relative overflow-hidden">
        {/* Subtle Background Lighting Accent */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-wine-500/20 via-transparent to-transparent pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
          <span className="text-[10px] sm:text-xs uppercase tracking-luxury text-gold-light font-semibold mb-2 sm:mb-3">
            Atelier Assistance & Styling
          </span>

          <h2 className="font-serif text-2xl sm:text-4xl lg:text-5xl text-ivory font-normal leading-tight mb-3 sm:mb-4">
            Found something you like?
          </h2>

          <div className="w-12 sm:w-16 h-[1.5px] bg-gold/60 mx-auto mb-4 sm:mb-6" />

          <p className="text-xs sm:text-base text-wine-100 font-light max-w-xl leading-relaxed mb-6 sm:mb-8">
            Talk to ABFASHION about sizes, availability and styling. Our dedicated traditional fashion advisors are ready to assist you.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto">
            <a
              href={BRAND.whatsAppLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
            >
              <Button variant="gold" size="lg" className="w-full shadow-lg text-charcoal-950 font-bold">
                <MessageSquare className="w-4 h-4 mr-2" />
                <span>WhatsApp Us</span>
              </Button>
            </a>

            <Link href="/contact" className="w-full sm:w-auto">
              <Button
                variant="outline"
                size="lg"
                className="w-full border-ivory/60 text-ivory hover:bg-white/10 hover:border-white transition-colors"
              >
                <span>Contact Us</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
