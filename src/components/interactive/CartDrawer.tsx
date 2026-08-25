"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Trash2, Plus, Minus, MessageSquare, ArrowRight, Sparkles } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyStates";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";
import { generateWhatsAppOrderUrl } from "@/lib/constants";

export function CartDrawer() {
  const {
    cart,
    isCartDrawerOpen,
    closeCartDrawer,
    updateQuantity,
    removeFromCart,
    cartSubtotal,
    cartCount,
  } = useCart();

  const whatsAppOrderUrl = generateWhatsAppOrderUrl(cart);

  return (
    <Drawer
      isOpen={isCartDrawerOpen}
      onClose={closeCartDrawer}
      title="Your Selection"
      subtitle={`${cartCount} ${cartCount === 1 ? "Outfit Selected" : "Outfits Selected"}`}
      width="md"
      footer={
        cart.length > 0 ? (
          <div className="flex flex-col gap-3 font-sans">
            {/* Subtotal */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-charcoal-500 uppercase tracking-wider text-xs">
                Estimated Subtotal
              </span>
              <span className="text-lg font-serif font-bold text-wine">
                {formatPrice(cartSubtotal)}
              </span>
            </div>

            <p className="text-[11px] text-charcoal-400 font-light">
              Inclusive of GST. Includes complimentary personalized sizing consultations.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col gap-2 mt-1">
              {/* WhatsApp Order Action */}
              <a
                href={whatsAppOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
              >
                <Button variant="gold" size="md" className="w-full text-charcoal-950 font-bold shadow-xs">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  <span>Order Through WhatsApp</span>
                </Button>
              </a>

              <Link href="/cart" onClick={closeCartDrawer} className="w-full">
                <Button variant="outline" size="md" className="w-full border-beige-border text-charcoal hover:border-wine hover:text-wine">
                  <span>View Full Selection</span>
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
              </Link>

              <button
                onClick={closeCartDrawer}
                className="text-xs uppercase tracking-widest text-charcoal-400 hover:text-charcoal text-center py-1 transition-colors"
              >
                Continue Browsing
              </button>
            </div>
          </div>
        ) : null
      }
    >
      {cart.length === 0 ? (
        <EmptyState
          type="cart"
          title="Your Selection is Empty"
          description="Explore our traditional groom, festive, and celebration menswear collections."
          actionHref="/shop"
          actionText="Explore Collections"
          onActionClick={closeCartDrawer}
        />
      ) : (
        <div className="flex flex-col gap-4 font-sans">
          {/* Cart Item List */}
          <div className="flex flex-col divide-y divide-beige/80">
            {cart.map((item) => (
              <div key={item.id} className="py-4 flex gap-3.5">
                {/* Thumbnail */}
                <div className="relative w-20 h-24 bg-beige/40 shrink-0 overflow-hidden border border-beige/60">
                  <Image
                    src={item.product.images[0] || item.product.thumbnail}
                    alt={item.product.name}
                    fill
                    className="object-cover object-top"
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${item.product.slug}`}
                        onClick={closeCartDrawer}
                        className="font-serif text-sm font-medium text-charcoal hover:text-wine transition-colors line-clamp-1"
                      >
                        {item.product.name}
                      </Link>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        aria-label="Remove item"
                        className="text-charcoal-300 hover:text-rose-700 p-0.5 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-charcoal-500 mt-1">
                      <span>
                        Size: <strong className="text-wine font-medium">{item.selectedSize}</strong>
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <span
                          className="w-2 h-2 rounded-full border border-charcoal/20"
                          style={{ backgroundColor: item.selectedColour.hex }}
                        />
                        <span className="text-charcoal font-medium">{item.selectedColour.name}</span>
                      </span>
                    </div>
                  </div>

                  {/* Quantity and Price */}
                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-beige/60">
                    <div className="flex items-center border border-beige-border bg-white">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="p-1 text-charcoal-500 hover:text-wine disabled:opacity-40 transition-colors"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold text-charcoal">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= 10}
                        className="p-1 text-charcoal-500 hover:text-wine disabled:opacity-40 transition-colors"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-sm font-bold text-charcoal font-serif">
                      {formatPrice(item.product.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Drawer>
  );
}
