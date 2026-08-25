"use client";

import React, { useState } from "react";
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
} from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { Price } from "@/components/ui/Price";
import { EmptyState } from "@/components/ui/EmptyStates";
import { GeneralEnquiryModal } from "@/components/interactive/GeneralEnquiryModal";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";
import { generateWhatsAppOrderUrl, ABFASHION_CONFIG } from "@/lib/constants";

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, cartSubtotal, cartCount, clearCart } = useCart();
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);

  const whatsAppOrderUrl = generateWhatsAppOrderUrl(cart);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 font-sans">
      <Breadcrumbs items={[{ label: "Your Selection" }]} />

      <div className="mt-4 mb-8">
        <SectionHeading
          align="left"
          subtitle="Review Selected Outfits"
          title="Your Selection"
          description="Review your selected traditional menswear pieces, adjust quantities or sizes, and proceed to order or enquire directly through WhatsApp."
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

            <div className="flex flex-col divide-y divide-beige border border-beige bg-white shadow-xs">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-5"
                >
                  {/* Outfit Thumbnail */}
                  <Link
                    href={`/product/${item.product.slug}`}
                    className="relative w-24 h-32 sm:w-28 sm:h-36 bg-ivory shrink-0 border border-beige overflow-hidden group"
                  >
                    <Image
                      src={item.product.images[0] || item.product.thumbnail}
                      alt={item.product.name}
                      fill
                      className="object-cover object-top group-hover:scale-105 transition-transform duration-300"
                    />
                  </Link>

                  {/* Outfit Info */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${item.product.slug}`}
                          className="font-serif text-base sm:text-lg font-medium text-charcoal hover:text-wine transition-colors line-clamp-2"
                        >
                          {item.product.name}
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
                        {item.product.subcategory}
                      </span>

                      {/* Selected Size & Colour */}
                      <div className="flex items-center gap-3 text-xs text-charcoal-600 mt-2">
                        <span>
                          Size: <strong className="text-wine font-bold">{item.selectedSize}</strong>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-charcoal/20"
                            style={{ backgroundColor: item.selectedColour.hex }}
                          />
                          <strong className="text-charcoal">{item.selectedColour.name}</strong>
                        </span>
                      </div>
                    </div>

                    {/* Quantity Selector & Item Subtotal */}
                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-beige/60">
                      <div className="flex items-center border border-beige-border bg-white">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="p-1.5 text-charcoal-500 hover:text-wine disabled:opacity-40 transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-bold text-charcoal select-none">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= 10}
                          className="p-1.5 text-charcoal-500 hover:text-wine disabled:opacity-40 transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="text-base font-bold text-charcoal font-serif">
                          {formatPrice(item.product.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Selection Summary & WhatsApp Order Flow (5 cols on lg) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="p-6 bg-white border border-beige shadow-card flex flex-col gap-5">
              <h3 className="font-serif text-xl text-charcoal font-normal border-b border-beige pb-3">
                Selection Summary
              </h3>

              {/* Price Breakdown */}
              <div className="flex flex-col gap-2.5 text-xs text-charcoal-600">
                <div className="flex items-center justify-between">
                  <span>Selected Outfits</span>
                  <span className="font-semibold text-charcoal">{cartCount} items</span>
                </div>

                <div className="flex items-center justify-between text-base font-bold text-charcoal pt-3 border-t border-beige">
                  <span>Estimated Subtotal</span>
                  <span className="text-2xl text-wine font-serif font-bold">
                    {formatPrice(cartSubtotal)}
                  </span>
                </div>

                <p className="text-[11px] text-charcoal-400 mt-1 font-light leading-relaxed">
                  * Pricing is inclusive of GST. All orders include personalized sizing consultations and bespoke tailoring.
                </p>
              </div>

              {/* Primary Key Feature: Order Through WhatsApp */}
              <div className="flex flex-col gap-2.5 pt-2 border-t border-beige">
                <a
                  href={whatsAppOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full"
                >
                  <Button
                    variant="gold"
                    size="lg"
                    className="w-full shadow-md text-charcoal-950 font-bold"
                  >
                    <MessageSquare className="w-5 h-5 mr-2" />
                    <span>Order Through WhatsApp</span>
                  </Button>
                </a>

                {/* Secondary Enquiry Button */}
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => setIsEnquiryModalOpen(true)}
                  className="w-full border-wine text-wine hover:bg-wine hover:text-white"
                >
                  <Send className="w-4 h-4 mr-2" />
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
                When you click <strong>Order Through WhatsApp</strong>, your complete selection (names, sizes, and quantities) is sent directly to our dedicated stylist on WhatsApp ({ABFASHION_CONFIG.whatsapp}) for immediate confirmation, bespoke measurements, and delivery scheduling.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* General Multi-Item Enquiry Modal */}
      <GeneralEnquiryModal
        isOpen={isEnquiryModalOpen}
        onClose={() => setIsEnquiryModalOpen(false)}
        cartItems={cart}
      />
    </div>
  );
}
