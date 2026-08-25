"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Heart,
  ShoppingBag,
  MessageSquare,
  ShieldCheck,
  Truck,
  RotateCcw,
  Ruler,
  Check,
  Sparkles,
  Plus,
  Minus,
  AlertCircle,
  HelpCircle,
  Scissors,
  CheckCircle2,
} from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Price } from "@/components/ui/Price";
import { Button } from "@/components/ui/Button";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGallery } from "./ProductGallery";
import { SizeChartModal } from "./SizeChartModal";
import { SizeRecommendationModal } from "./SizeRecommendationModal";
import { CustomSizeModal } from "./CustomSizeModal";
import { ProductEnquiryModal } from "./ProductEnquiryModal";
import { Product, ProductSize, ProductColour } from "@/types/product";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/lib/utils";

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
}

export function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(null);
  const [selectedColour, setSelectedColour] = useState<ProductColour>(
    product.colours[0] || { name: "Standard", hex: "#FAF7F0" }
  );
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState(false);

  // Modals state
  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);
  const [isSizeRecommenderOpen, setIsSizeRecommenderOpen] = useState(false);
  const [isCustomSizeOpen, setIsCustomSizeOpen] = useState(false);
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);

  // Tabs state
  const [activeTab, setActiveTab] = useState<"description" | "fabric" | "sizing" | "consultation">("description");

  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const isOutOfStock = product.stockStatus === "OUT_OF_STOCK" || product.stockQuantity === 0;
  const isWishlisted = isInWishlist(product.id);

  const availableSizes: (ProductSize | "CUSTOM")[] = [
    ...product.sizes,
    "CUSTOM",
  ];

  const handleSizeClick = (sz: ProductSize | "CUSTOM") => {
    setSizeError(false);
    if (sz === "CUSTOM") {
      setIsCustomSizeOpen(true);
    } else {
      setSelectedSize(sz);
    }
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    if (!selectedSize) {
      setSizeError(true);
      showToast("Please Select a Size", "Choose a size or custom fit to add to your bag.", "warning");
      return;
    }
    addToCart(product, selectedSize, selectedColour, quantity);
  };

  const handleEnquireNow = () => {
    setIsEnquiryModalOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-8 font-sans overflow-x-hidden">
      {/* 1. Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: "Shop", href: "/shop" },
          {
            label:
              product.category === "sherwanis"
                ? "Royal Sherwanis"
                : product.category === "kurta-sets"
                ? "Kurta Sets"
                : product.category === "indo-western"
                ? "Indo-Western"
                : product.category === "nehru-jackets"
                ? "Nehru Jackets"
                : "The Wedding Edit",
            href: `/collections/${product.category}`,
          },
          { label: product.name },
        ]}
      />

      {/* 2. Main Product Layout (Desktop Left Gallery + Right Product Info) */}
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* LEFT COLUMN: Large Image Gallery (7 cols on lg) */}
        <div className="lg:col-span-7">
          <ProductGallery
            images={product.images}
            productName={product.name}
            badge={product.badge}
            stockStatus={product.stockStatus}
          />
        </div>

        {/* RIGHT COLUMN: Product Information & Controls (5 cols on lg) */}
        <div className="lg:col-span-5 flex flex-col">
          {/* Subcategory & Fabric Pill */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs uppercase tracking-luxury text-gold-dark font-bold">
              {product.subcategory}
            </span>

            {/* Stock Status Indicator */}
            {isOutOfStock ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-rose-700 bg-rose-50 px-2.5 py-0.5 border border-rose-200 font-semibold uppercase tracking-wider">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Out of Stock</span>
              </span>
            ) : product.stockStatus === "LOW_STOCK" ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-amber-800 bg-amber-50 px-2.5 py-0.5 border border-amber-200 font-semibold uppercase tracking-wider">
                <span>Only {product.stockQuantity} Left</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-800 bg-emerald-50 px-2.5 py-0.5 border border-emerald-200 font-semibold uppercase tracking-wider">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Available in Stock</span>
              </span>
            )}
          </div>

          {/* Product Name */}
          <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-charcoal font-normal leading-tight mb-3">
            {product.name}
          </h1>

          {/* Pricing */}
          <div className="mb-6 pb-6 border-b border-beige-border">
            <Price
              price={product.price}
              compareAtPrice={product.compareAtPrice}
              size="xl"
            />
            <p className="text-[11px] text-charcoal-400 mt-1.5 font-light">
              Inclusive of all taxes. Free bespoke fitting consultations.
            </p>
          </div>

          {/* Colour Swatches */}
          <div className="mb-6">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider font-semibold text-charcoal mb-2.5">
              <span>
                Colour: <strong className="text-wine">{selectedColour.name}</strong>
              </span>
            </div>
            <div className="flex items-center gap-3">
              {product.colours.map((c) => {
                const isSelected = selectedColour.name === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    title={c.name}
                    onClick={() => setSelectedColour(c)}
                    className={cn(
                      "relative w-8 h-8 rounded-full border transition-transform flex items-center justify-center shadow-xs",
                      isSelected ? "ring-2 ring-wine ring-offset-2 scale-110" : "hover:scale-105",
                      c.name === "Royal Ivory" ? "border-beige-border" : "border-transparent"
                    )}
                    style={{ backgroundColor: c.hex }}
                  >
                    {isSelected && (
                      <Check
                        className={cn(
                          "w-4 h-4",
                          c.name === "Royal Ivory" || c.name === "Warm Beige"
                            ? "text-charcoal"
                            : "text-white"
                        )}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selector with "Find My Size" & Size Chart */}
          <div className="mb-6">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider font-semibold text-charcoal mb-2.5">
              <span className="flex items-center gap-2">
                <span>Select Size:</span>
                {selectedSize && (
                  <strong className="text-wine font-bold">{selectedSize}</strong>
                )}
              </span>

              {/* Prominent "Find My Size" and "Size Chart" Links */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsSizeRecommenderOpen(true)}
                  className="text-wine hover:text-wine-800 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 bg-wine/5 px-2 py-0.5 border border-wine/20 transition-colors"
                >
                  <Sparkles className="w-3 h-3 text-gold" />
                  <span>Find My Size</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsSizeChartOpen(true)}
                  className="text-charcoal-500 hover:text-charcoal text-[11px] font-medium uppercase tracking-wider flex items-center gap-1 underline transition-colors"
                >
                  <Ruler className="w-3 h-3" />
                  <span>Size Chart</span>
                </button>
              </div>
            </div>

            {/* Size Pills Grid */}
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {(["S", "M", "L", "XL", "XXL", "3XL"] as ProductSize[]).map((size) => {
                const isAvailable = product.availableSizes ? product.availableSizes.includes(size) : true;
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={isOutOfStock || !isAvailable}
                    onClick={() => isAvailable && handleSizeClick(size)}
                    title={!isAvailable ? `${size} (Out of Stock)` : `Select ${size}`}
                    className={cn(
                      "py-2.5 text-xs font-semibold uppercase border transition-all duration-150 flex items-center justify-center relative",
                      isSelected
                        ? "bg-wine text-white border-wine shadow-sm"
                        : isAvailable
                        ? "bg-white text-charcoal border-beige-border hover:border-charcoal"
                        : "bg-ivory text-charcoal-300 border-beige-border cursor-not-allowed line-through opacity-50",
                      isOutOfStock && "opacity-40 cursor-not-allowed bg-ivory"
                    )}
                  >
                    {size}
                  </button>
                );
              })}

              {/* Custom Size Pill */}
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => handleSizeClick("CUSTOM")}
                className={cn(
                  "py-2.5 px-2 text-[11px] font-semibold uppercase border transition-all duration-150 flex items-center justify-center col-span-2 sm:col-span-1",
                  selectedSize === "CUSTOM"
                    ? "bg-wine text-white border-wine shadow-sm"
                    : "bg-ivory text-charcoal border-gold/50 hover:border-wine text-wine font-medium",
                  isOutOfStock && "opacity-40 cursor-not-allowed"
                )}
              >
                Custom
              </button>
            </div>

            {/* Validation Error Message */}
            {sizeError && (
              <p className="text-xs text-wine font-medium mt-1.5 animate-in fade-in">
                * Please select a size or choose custom fit to continue.
              </p>
            )}

            {/* Custom size helper link */}
            <div className="mt-2.5 flex items-center justify-between text-[11px] text-charcoal-500">
              <button
                type="button"
                onClick={() => setIsCustomSizeOpen(true)}
                className="text-wine hover:underline font-medium inline-flex items-center gap-1"
              >
                <Scissors className="w-3 h-3 text-gold" />
                <span>Need a custom size or special length?</span>
              </button>
            </div>
          </div>

          {/* Quantity Selector */}
          <div className="mb-6 flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider font-semibold text-charcoal">
              Quantity:
            </span>
            <div className="flex items-center border border-beige-border bg-white">
              <button
                type="button"
                disabled={quantity <= 1 || isOutOfStock}
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                aria-label="Decrease quantity"
                className="p-2 text-charcoal-600 hover:text-wine disabled:opacity-40 transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-4 text-xs font-bold text-charcoal select-none">
                {quantity}
              </span>
              <button
                type="button"
                disabled={quantity >= 10 || isOutOfStock}
                onClick={() => setQuantity((prev) => Math.min(10, prev + 1))}
                aria-label="Increase quantity"
                className="p-2 text-charcoal-600 hover:text-wine disabled:opacity-40 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Action Buttons: Primary Enquire Now + Secondary Add to Cart + Wishlist */}
          <div className="flex flex-col gap-3 mb-8">
            <div className="flex items-center gap-3">
              {/* Primary CTA: Enquire Now */}
              <Button
                variant="gold"
                size="lg"
                onClick={handleEnquireNow}
                className="flex-1 shadow-md font-semibold text-charcoal-900"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                <span>Enquire Now</span>
              </Button>

              {/* Secondary CTA: Add to Cart */}
              <Button
                variant="primary"
                size="lg"
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className="flex-1 shadow-md"
              >
                <ShoppingBag className="w-4 h-4 mr-2" />
                <span>{isOutOfStock ? "Out of Stock" : "Add to Bag"}</span>
              </Button>

              {/* Wishlist Toggle Button */}
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                className={cn(
                  "w-12 h-12 border flex items-center justify-center transition-colors shrink-0 shadow-xs",
                  isWishlisted
                    ? "bg-wine text-white border-wine"
                    : "border-beige-border bg-white text-charcoal hover:border-wine hover:text-wine"
                )}
              >
                <Heart
                  className={cn("w-5 h-5", isWishlisted && "fill-white text-white")}
                />
              </button>
            </div>

            {/* Quick WhatsApp Direct Link */}
            <a
              href={`https://wa.me/919876543210?text=${encodeURIComponent(
                `Hello ABFASHION Atelier, I am interested in ${product.name} (Price: ₹${product.price}). Please share availability details.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-3 bg-ivory border border-beige-border text-center text-xs text-charcoal-700 hover:text-wine transition-colors uppercase tracking-wider font-medium flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-3.5 h-3.5 text-gold-dark" />
              <span>Instant WhatsApp Concierge Assistance</span>
            </a>
          </div>

          {/* Assurance Trust Badges */}
          <div className="p-4 bg-white border border-beige/80 mb-6 flex flex-col gap-3 text-xs text-charcoal-600 shadow-xs">
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-gold shrink-0" />
              <span>Complimentary insured shipping in luxury garment packaging</span>
            </div>
            <div className="flex items-center gap-2.5">
              <RotateCcw className="w-4 h-4 text-gold shrink-0" />
              <span>7-day doorstep size exchange guarantee</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-gold shrink-0" />
              <span>100% genuine artisan weave & hand-finished craftsmanship</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Product Details Tabbed Content Section */}
      <section className="mt-16 pt-8 border-t border-beige">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-6 sm:gap-8 border-b border-beige-border pb-3 text-xs uppercase tracking-wider font-bold overflow-x-auto scrollbar-none">
          {[
            { id: "description", label: "Description & Story" },
            { id: "fabric", label: "Fabric & Details" },
            { id: "sizing", label: "Size & Fit Guidance" },
            { id: "consultation", label: "Enquiry & Atelier Services" },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "pb-2 border-b-2 -mb-3 transition-colors whitespace-nowrap",
                  isActive
                    ? "border-wine text-wine font-bold"
                    : "border-transparent text-charcoal-400 hover:text-charcoal font-medium"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Body Content */}
        <div className="pt-6 text-xs sm:text-sm text-charcoal-600 leading-relaxed font-light max-w-4xl">
          {activeTab === "description" && (
            <div className="flex flex-col gap-4">
              <p className="text-charcoal-700 leading-relaxed text-sm">
                {product.description}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2 p-4 bg-ivory border border-beige">
                <div>
                  <strong className="text-charcoal uppercase tracking-wider text-[11px] block mb-1">
                    Occasion
                  </strong>
                  <p className="text-charcoal-600">{product.occasion.join(", ")}</p>
                </div>
                <div>
                  <strong className="text-charcoal uppercase tracking-wider text-[11px] block mb-1">
                    Pattern & Motifs
                  </strong>
                  <p className="text-charcoal-600">{product.pattern}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "fabric" && (
            <div className="flex flex-col gap-4">
              <div className="p-4 bg-white border border-beige flex flex-col gap-2.5">
                <strong className="text-charcoal uppercase tracking-wider text-xs">
                  Fabric Composition & Weave
                </strong>
                <p className="text-charcoal-600">{product.fabric}</p>
              </div>

              {product.details && (
                <div className="p-4 bg-white border border-beige flex flex-col gap-2.5">
                  <strong className="text-charcoal uppercase tracking-wider text-xs">
                    Craft Highlights
                  </strong>
                  <ul className="list-disc pl-4 space-y-1 text-charcoal-600">
                    {product.details.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="p-4 bg-ivory border border-beige flex flex-col gap-2.5">
                <strong className="text-charcoal uppercase tracking-wider text-xs">
                  Wash & Garment Care
                </strong>
                <p className="text-charcoal-600">
                  {product.washCare ||
                    "Professional Dry Clean Only. Store in breathable garment cover. Steam press on low heat."}
                </p>
              </div>
            </div>
          )}

          {activeTab === "sizing" && (
            <div className="flex flex-col gap-4">
              <p>
                Our garments follow authentic Indian ceremonial sizing with ease allowances for mobility during rituals.
              </p>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsSizeChartOpen(true)}
                  className="border-wine text-wine hover:bg-wine hover:text-white"
                >
                  <Ruler className="w-3.5 h-3.5 mr-1.5" />
                  <span>Open Full Size Chart</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsSizeRecommenderOpen(true)}
                >
                  <Sparkles className="w-3.5 h-3.5 mr-1.5 text-gold" />
                  <span>Launch Size Finder</span>
                </Button>
              </div>
            </div>
          )}

          {activeTab === "consultation" && (
            <div className="flex flex-col gap-3">
              <p>
                ABFASHION operates a dedicated atelier concierge to assist grooms, fathers, and wedding parties.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                <div className="p-4 bg-ivory border border-beige">
                  <strong className="text-charcoal uppercase tracking-wider text-xs block mb-1">
                    Bespoke Fitting Services
                  </strong>
                  <p className="text-xs text-charcoal-500 font-light">
                    Complimentary custom sleeve, chest, and trouser length alterations available on all orders.
                  </p>
                </div>
                <div className="p-4 bg-ivory border border-beige">
                  <strong className="text-charcoal uppercase tracking-wider text-xs block mb-1">
                    Groomsmen Coordination
                  </strong>
                  <p className="text-xs text-charcoal-500 font-light">
                    Looking to outfit multiple attendants in coordinated fabrics? Connect with our styling concierge.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. Related Products Section ("You May Also Like") */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-12 border-t border-beige">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-xs uppercase tracking-luxury text-gold-dark font-semibold">
                Ceremonial Pairing
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-charcoal font-normal mt-1">
                You May Also Like
              </h2>
            </div>
            <Link
              href={`/collections/${product.category}`}
              className="text-xs uppercase tracking-widest text-wine hover:underline font-semibold"
            >
              View More in {product.subcategory || product.category} →
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
            {relatedProducts.map((relProduct) => (
              <ProductCard key={relProduct.id} product={relProduct} />
            ))}
          </div>
        </section>
      )}

      {/* Modals */}
      <SizeChartModal
        isOpen={isSizeChartOpen}
        onClose={() => setIsSizeChartOpen(false)}
        category={product.category}
      />

      <SizeRecommendationModal
        isOpen={isSizeRecommenderOpen}
        onClose={() => setIsSizeRecommenderOpen(false)}
        onSelectSize={(sz) => setSelectedSize(sz)}
        onOpenSizeChart={() => setIsSizeChartOpen(true)}
      />

      <CustomSizeModal
        isOpen={isCustomSizeOpen}
        onClose={() => setIsCustomSizeOpen(false)}
        product={product}
        onSelectCustomSize={() => setSelectedSize("CUSTOM")}
      />

      <ProductEnquiryModal
        isOpen={isEnquiryModalOpen}
        onClose={() => setIsEnquiryModalOpen(false)}
        product={product}
        selectedSize={selectedSize}
        selectedColour={selectedColour}
      />

      {/* 5. Mobile-Only Sticky Bottom Action Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-beige-border px-3 py-2.5 shadow-modal flex items-center justify-between gap-2.5 pb-safe">
        {/* Left: Price & Selected Size */}
        <div className="flex flex-col min-w-0">
          <span className="text-xs font-bold text-charcoal font-serif truncate">
            ₹{product.price.toLocaleString("en-IN")}
          </span>
          <span className="text-[10px] uppercase tracking-wider text-charcoal-500 font-semibold truncate">
            {selectedSize ? `Size: ${selectedSize}` : "Select Size"}
          </span>
        </div>

        {/* Right: Quick Action CTAs */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="gold"
            size="sm"
            onClick={handleEnquireNow}
            className="text-xs py-2 px-3 shadow-xs font-semibold text-charcoal-950"
          >
            <MessageSquare className="w-3.5 h-3.5 mr-1" />
            <span>Enquire</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className="text-xs py-2 px-3 shadow-xs font-semibold"
          >
            <ShoppingBag className="w-3.5 h-3.5 mr-1" />
            <span>{isOutOfStock ? "Out of Stock" : "Add to Bag"}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
