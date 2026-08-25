"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Phone,
  Mail,
  MapPin,
  MessageSquare,
  Sparkles,
  ShoppingBag,
  Heart,
  X,
  ExternalLink,
} from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { Logo } from "@/components/ui/Logo";
import { NAV_LINKS, BRAND, ABFASHION_CONFIG } from "@/lib/constants";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { cn } from "@/lib/utils";

export interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileNav({ isOpen, onClose }: MobileNavProps) {
  const [openSubmenu, setOpenSubmenu] = useState<string | null>("Collections");
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();

  const toggleSubmenu = (label: string) => {
    setOpenSubmenu((prev) => (prev === label ? null : label));
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      position="left"
      title="Menu"
      width="sm"
      header={
        <div className="flex items-center justify-between p-4 border-b border-beige-border bg-white">
          <Logo size="sm" showTagline={true} />
          <button
            onClick={onClose}
            aria-label="Close navigation"
            className="p-2 text-charcoal-400 hover:text-wine transition-colors rounded-xs focus:outline-none focus:ring-2 focus:ring-wine"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-6 font-sans">
        {/* Quick Access Badges (Wishlist & Cart) */}
        <div className="grid grid-cols-2 gap-2 pb-2">
          <Link
            href="/wishlist"
            onClick={onClose}
            className="flex items-center justify-center gap-2 p-2.5 bg-ivory border border-beige text-xs font-semibold text-charcoal hover:border-wine transition-colors"
          >
            <Heart className="w-4 h-4 text-wine" />
            <span>Wishlist ({wishlistCount})</span>
          </Link>
          <Link
            href="/cart"
            onClick={onClose}
            className="flex items-center justify-center gap-2 p-2.5 bg-ivory border border-beige text-xs font-semibold text-charcoal hover:border-wine transition-colors"
          >
            <ShoppingBag className="w-4 h-4 text-gold-dark" />
            <span>Bag ({cartCount})</span>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col divide-y divide-beige/80 border-t border-b border-beige">
          {/* Home */}
          <Link
            href="/"
            onClick={onClose}
            className="py-3.5 text-xs uppercase tracking-widest text-charcoal hover:text-wine font-semibold transition-colors flex items-center justify-between"
          >
            <span>Home</span>
          </Link>

          {/* Shop All */}
          <Link
            href="/shop"
            onClick={onClose}
            className="py-3.5 text-xs uppercase tracking-widest text-charcoal hover:text-wine font-semibold transition-colors flex items-center justify-between"
          >
            <span>Shop All Menswear</span>
            <span className="text-[10px] text-gold-dark font-bold bg-gold/10 px-2 py-0.5">28 Styles</span>
          </Link>

          {/* Collections Accordion */}
          <div className="py-2.5">
            <button
              onClick={() => toggleSubmenu("Collections")}
              className="w-full flex items-center justify-between py-2 text-xs uppercase tracking-widest text-charcoal font-semibold text-left"
            >
              <span>Collections</span>
              <ChevronDown
                className={cn(
                  "w-4 h-4 text-charcoal-400 transition-transform duration-200",
                  openSubmenu === "Collections" && "rotate-180 text-wine"
                )}
              />
            </button>
            {openSubmenu === "Collections" && (
              <div className="pl-3 pb-2 pt-1 flex flex-col gap-1 border-l-2 border-gold/40 mt-1">
                {[
                  { label: "Royal Sherwanis", href: "/collections/sherwanis" },
                  { label: "Festive Kurta Sets", href: "/collections/kurta-sets" },
                  { label: "Indo-Western & Achkans", href: "/collections/indo-western" },
                  { label: "Nehru Jackets & Bundis", href: "/collections/nehru-jackets" },
                  { label: "View All Collections Hub", href: "/collections" },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className="text-xs uppercase tracking-wider text-charcoal-700 hover:text-wine py-2 transition-colors block font-medium"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* The Wedding Edit (Highlighted) */}
          <Link
            href="/collections/wedding"
            onClick={onClose}
            className="py-3.5 text-xs uppercase tracking-widest text-wine font-bold transition-colors flex items-center justify-between bg-wine/5 px-2.5 my-1 border border-wine/20"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-gold" />
              <span>The Wedding Edit '25</span>
            </span>
            <span className="text-[9px] bg-wine text-white px-1.5 py-0.5 uppercase tracking-wider">
              Exclusive
            </span>
          </Link>

          {/* Contact Us */}
          <Link
            href="/contact"
            onClick={onClose}
            className="py-3.5 text-xs uppercase tracking-widest text-charcoal hover:text-wine font-semibold transition-colors flex items-center justify-between"
          >
            <span>Contact & Atelier</span>
          </Link>
        </nav>

        {/* WhatsApp & Concierge Assistance Card */}
        <div className="p-4 bg-ivory border border-gold/40 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-charcoal font-bold text-xs uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-gold" />
            <span>Concierge Assistance</span>
          </div>
          <p className="text-[11px] text-charcoal-500 leading-relaxed font-light">
            Need advice on sizing, matching fabrics, or custom tailoring? Connect directly with our atelier.
          </p>
          <div className="flex flex-col gap-2">
            <a
              href={BRAND.whatsAppLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-2.5 px-3 bg-emerald-800 text-white text-xs font-semibold uppercase tracking-wider hover:bg-emerald-900 transition-colors shadow-xs"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp Us</span>
            </a>
            <a
              href={`tel:${ABFASHION_CONFIG.phone}`}
              className="flex items-center justify-center gap-2 py-2 px-3 bg-white border border-beige-border text-xs text-charcoal font-medium hover:border-wine transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-wine" />
              <span>{ABFASHION_CONFIG.phone}</span>
            </a>
          </div>
        </div>

        {/* Address & Hours */}
        <div className="text-[11px] text-charcoal-400 font-light flex flex-col gap-1.5 pt-2">
          <span className="font-semibold text-charcoal uppercase tracking-wider text-[10px]">
            Flagship Atelier:
          </span>
          <span>{BRAND.address}</span>
          <span>Open Mon – Sun (11:00 AM – 8:30 PM IST)</span>
        </div>
      </div>
    </Drawer>
  );
}
