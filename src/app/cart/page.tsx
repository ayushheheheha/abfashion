"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Trash2,
  Plus,
  Minus,
  MessageSquare,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Send,
  AlertTriangle,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyStates";
import { GeneralEnquiryModal } from "@/components/interactive/GeneralEnquiryModal";
import { useCart } from "@/context/CartContext";
import { formatPrice, cn } from "@/lib/utils";
import { ABFASHION_CONFIG } from "@/lib/constants";
import { generateWhatsAppOrderUrl } from "@/lib/utils/whatsapp";
import {
  validateAndRefreshCartAction,
  CartValidationResult,
} from "@/lib/actions/cart-actions";

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, cartCount, clearCart } = useCart();
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
  const [isValidating, setIsValidating] = useState(true);
  const [validationResult, setValidationResult] = useState<CartValidationResult | null>(null);

  // Validate cart against database whenever items change
  useEffect(() => {
    let isCancelled = false;

    async function validateCart() {
      if (cart.length === 0) {
        setValidationResult(null);
        setIsValidating(false);
        return;
      }

      setIsValidating(true);
      try {
        const payload = cart.map((item) => ({
          productId: item.product.id,
          selectedSize: item.selectedSize,
          quantity: item.quantity,
        }));

        const result = await validateAndRefreshCartAction(payload);
        if (!isCancelled) {
          setValidationResult(result);
        }
      } catch (err) {
        console.error("Cart validation error:", err);
      } finally {
        if (!isCancelled) {
          setIsValidating(false);
        }
      }
    }

    validateCart();

    return () => {
      isCancelled = true;
    };
  }, [cart]);

  const refreshedItems = validationResult?.items || [];
  const authoritativeSubtotal = validationResult?.totalSubtotal ?? 0;
  const allItemsAvailable = validationResult?.allAvailable ?? true;
  const unavailableCount = validationResult?.unavailableCount ?? 0;

  // Build items list for WhatsApp ordering
  const whatsAppOrderItems = refreshedItems.map((item) => ({
    productName: item.productName,
    selectedSize: item.selectedSize,
    quantity: item.quantity,
    price: item.price,
  }));

  const whatsAppOrderUrl = generateWhatsAppOrderUrl(whatsAppOrderItems);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 font-sans">
      <Breadcrumbs items={[{ label: "Your Selection" }]} />

      <div className="mt-4 mb-8">
        <SectionHeading
          align="left"
          subtitle="Review Selected Outfits"
          title="Your Selection"
          description="Review your selected traditional menswear pieces, verify sizes, and proceed to order or enquire directly through WhatsApp."
        />
      </div>

      {cartCount === 0 ? (
        <EmptyState
          type="cart"
          title="Your Selection is Empty"
          description="You haven't selected any traditional menswear outfits yet. Explore our handcrafted groom and festive collections."
          actionHref="/shop"
          actionText="Explore Collections"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Selected Items List (7 cols on lg) */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-beige-border text-xs uppercase tracking-wider text-charcoal-500">
              <span>
                <strong className="text-charcoal font-bold">{cartCount}</strong>{" "}
                {cartCount === 1 ? "Item Selected" : "Items Selected"}
              </span>
              <button
                onClick={clearCart}
                className="text-wine hover:text-wine-800 font-semibold uppercase tracking-wider transition-colors"
              >
                Clear Selection
              </button>
            </div>

            {/* Out-of-Stock Warning Banner */}
            {!allItemsAvailable && !isValidating && (
              <div className="p-4 bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-start gap-2.5 rounded-xs">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <strong className="block font-bold">
                    {unavailableCount === 1
                      ? "1 Item in your selection is out of stock"
                      : `${unavailableCount} Items in your selection are out of stock`}
                  </strong>
                  <span className="text-[11px] text-amber-800 font-light">
                    Please adjust your size selection or remove unavailable items before placing your order.
                  </span>
                </div>
              </div>
            )}

            <div className="flex flex-col divide-y divide-beige border border-beige bg-white shadow-xs">
              {cart.map((item, idx) => {
                const refreshed = refreshedItems[idx];
                const isAvailable = refreshed?.isAvailable ?? true;
                const outOfStockReason = refreshed?.outOfStockReason;
                const currentPrice = refreshed?.price ?? item.product.price;

                return (
                  <div
                    key={item.id}
                    className={cn(
                      "p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-5 transition-colors",
                      !isAvailable && "bg-rose-50/40"
                    )}
                  >
                    {/* Outfit Thumbnail */}
                    <Link
                      href={`/product/${item.product.slug}`}
                      className="relative w-24 h-32 sm:w-28 sm:h-36 bg-ivory shrink-0 border border-beige overflow-hidden group"
                    >
                      <Image
                        src={refreshed?.image || item.product.images[0] || "/images/placeholder.jpg"}
                        alt={refreshed?.productName || item.product.name}
                        fill
                        className="object-cover object-top group-hover:scale-105 transition-transform duration-300"
                      />
                      {!isAvailable && (
                        <div className="absolute inset-0 bg-charcoal/60 flex items-center justify-center p-2 text-center text-white text-[10px] font-bold uppercase">
                          Out of Stock
                        </div>
                      )}
                    </Link>

                    {/* Outfit Info */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/product/${item.product.slug}`}
                            className="font-serif text-base sm:text-lg font-medium text-charcoal hover:text-wine transition-colors line-clamp-2"
                          >
                            {refreshed?.productName || item.product.name}
                          </Link>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            aria-label="Remove item"
                            className="text-charcoal-400 hover:text-rose-700 p-1 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <span className="text-[10px] uppercase tracking-widest text-gold-dark font-bold block mt-0.5">
                          {refreshed?.subcategory || item.product.subcategory}
                        </span>

                        {/* Selected Size & Stock Status */}
                        <div className="flex flex-wrap items-center gap-3 text-xs text-charcoal-600 mt-2">
                          <span>
                            Size: <strong className="text-wine font-bold">{item.selectedSize}</strong>
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1.5">
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-charcoal/20"
                              style={{ backgroundColor: item.selectedColour?.hex || "#FAF7F0" }}
                            />
                            <span>{item.selectedColour?.name || "Standard"}</span>
                          </span>
                        </div>

                        {/* Unavailable Notice */}
                        {!isAvailable && outOfStockReason && (
                          <div className="mt-2 text-[11px] text-rose-700 font-semibold flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-rose-600" />
                            <span>{outOfStockReason}</span>
                          </div>
                        )}
                      </div>

                      {/* Quantity & Authoritative Price Row */}
                      <div className="flex items-center justify-between pt-3 mt-3 border-t border-beige/60">
                        <div className="flex items-center border border-beige-border bg-ivory">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="p-1.5 text-charcoal-500 hover:text-charcoal hover:bg-white disabled:opacity-30 disabled:hover:bg-transparent"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 py-1 text-xs font-semibold text-charcoal min-w-[28px] text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-1.5 text-charcoal-500 hover:text-charcoal hover:bg-white"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-right">
                          <span className="text-sm sm:text-base font-bold text-charcoal">
                            {formatPrice(currentPrice * item.quantity)}
                          </span>
                          {item.quantity > 1 && (
                            <span className="text-[10px] text-charcoal-400 block">
                              ({formatPrice(currentPrice)} each)
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Atelier Trust Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3.5 bg-ivory border border-beige/60 flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-gold shrink-0" />
                <div className="text-[11px]">
                  <strong className="text-charcoal block font-semibold">100% Pure Mulberry Silk & Brocade</strong>
                  <span className="text-charcoal-500">Handcrafted by master Indian artisans.</span>
                </div>
              </div>

              <div className="p-3.5 bg-ivory border border-beige/60 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-wine shrink-0" />
                <div className="text-[11px]">
                  <strong className="text-charcoal block font-semibold">Bespoke Fit Consultation</strong>
                  <span className="text-charcoal-500">Complimentary tailor sizing adjustments.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Authoritative Order Summary (5 cols on lg) */}
          <div className="lg:col-span-5 flex flex-col gap-6 sticky top-24">
            <div className="p-5 sm:p-6 bg-white border border-beige shadow-xs flex flex-col gap-5">
              <h3 className="font-serif text-lg font-bold text-charcoal pb-3 border-b border-beige">
                Selection Summary
              </h3>

              <div className="flex flex-col gap-2.5 text-xs text-charcoal-600">
                <div className="flex items-center justify-between">
                  <span>Selected Outfits Subtotal:</span>
                  <span className="font-semibold text-charcoal">
                    {isValidating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin inline text-wine" />
                    ) : (
                      formatPrice(authoritativeSubtotal)
                    )}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span>Atelier Styling Consultation:</span>
                  <span className="text-emerald-700 font-bold uppercase tracking-wider text-[11px]">
                    Complimentary
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span>Ceremonial Packaging & Shipping:</span>
                  <span className="text-emerald-700 font-bold uppercase tracking-wider text-[11px]">
                    Complimentary
                  </span>
                </div>

                <div className="pt-3 border-t border-beige flex items-baseline justify-between">
                  <div>
                    <strong className="text-sm uppercase tracking-wider text-charcoal block font-bold">
                      Estimated Total
                    </strong>
                    <span className="text-[10px] text-charcoal-400">Inclusive of all taxes</span>
                  </div>
                  <span className="text-2xl text-wine font-serif font-bold">
                    {isValidating ? "..." : formatPrice(authoritativeSubtotal)}
                  </span>
                </div>
              </div>

              {/* Primary Actions: Order Through WhatsApp */}
              <div className="flex flex-col gap-2.5 pt-2 border-t border-beige">
                {allItemsAvailable ? (
                  <a
                    href={whatsAppOrderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full"
                  >
                    <Button
                      variant="gold"
                      size="lg"
                      className="w-full shadow-md text-charcoal-950 font-bold flex items-center justify-center gap-2"
                    >
                      <MessageSquare className="w-5 h-5" />
                      <span>Order Through WhatsApp</span>
                    </Button>
                  </a>
                ) : (
                  <Button
                    variant="gold"
                    size="lg"
                    disabled
                    className="w-full opacity-60 cursor-not-allowed text-charcoal-950 font-bold flex items-center justify-center gap-2"
                  >
                    <AlertTriangle className="w-4 h-4 text-amber-800" />
                    <span>Adjust Sizes to Order</span>
                  </Button>
                )}

                {/* Secondary Enquiry Button */}
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => setIsEnquiryModalOpen(true)}
                  className="w-full border-wine text-wine hover:bg-wine hover:text-white flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Enquire on Selected Outfits</span>
                </Button>
              </div>

              <Link
                href="/shop"
                className="text-xs uppercase tracking-widest text-charcoal-500 hover:text-wine text-center transition-colors font-medium mt-1"
              >
                ← Browse More Traditional Menswear
              </Link>
            </div>

            {/* Atelier Concierge Note */}
            <div className="p-4 bg-ivory border border-beige/80 flex flex-col gap-2.5 text-xs text-charcoal-600">
              <strong className="text-charcoal uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-gold" />
                <span>How ABFASHION Ordering Works</span>
              </strong>
              <p className="leading-relaxed text-charcoal-500 font-light">
                When you click <strong>Order Through WhatsApp</strong>, your selection (names, sizes, and quantities) is sent directly to our dedicated stylist on WhatsApp ({ABFASHION_CONFIG.whatsapp}) for immediate confirmation, bespoke measurements, and delivery scheduling.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Multi-Item Enquiry Modal */}
      <GeneralEnquiryModal
        isOpen={isEnquiryModalOpen}
        onClose={() => setIsEnquiryModalOpen(false)}
        cartItems={cart}
      />
    </div>
  );
}
