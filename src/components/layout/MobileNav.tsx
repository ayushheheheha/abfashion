"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, Phone, Mail, MapPin } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { NAV_LINKS, BRAND } from "@/lib/constants";
import { cn } from "@/lib/utils";

export interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileNav({ isOpen, onClose }: MobileNavProps) {
  const [openSubmenu, setOpenSubmenu] = useState<string | null>("Collections");

  const toggleSubmenu = (label: string) => {
    setOpenSubmenu((prev) => (prev === label ? null : label));
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      position="left"
      title="ABFASHION"
      subtitle={BRAND.tagline}
      width="sm"
    >
      <div className="flex flex-col gap-6 font-sans">
        {/* Navigation List */}
        <nav className="flex flex-col divide-y divide-beige/80">
          {NAV_LINKS.map((link) => {
            if (link.children) {
              const isSubOpen = openSubmenu === link.label;
              return (
                <div key={link.label} className="py-2.5">
                  <button
                    onClick={() => toggleSubmenu(link.label)}
                    className="w-full flex items-center justify-between py-2 text-sm uppercase tracking-widest text-charcoal font-semibold text-left"
                  >
                    <span>{link.label}</span>
                    <ChevronDown
                      className={cn(
                        "w-4 h-4 text-charcoal-400 transition-transform duration-200",
                        isSubOpen && "rotate-180 text-wine"
                      )}
                    />
                  </button>
                  {isSubOpen && (
                    <div className="pl-4 pb-2 pt-1 flex flex-col gap-2.5 border-l border-gold/40 mt-1">
                      {link.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={onClose}
                          className="text-xs uppercase tracking-wider text-charcoal-600 hover:text-wine py-1 transition-colors"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <div key={link.href} className="py-2.5">
                <Link
                  href={link.href}
                  onClick={onClose}
                  className={cn(
                    "block py-2 text-sm uppercase tracking-widest transition-colors font-semibold",
                    link.highlight
                      ? "text-wine font-bold"
                      : "text-charcoal hover:text-wine"
                  )}
                >
                  {link.label}
                </Link>
              </div>
            );
          })}

          <div className="py-2.5">
            <Link
              href="/wishlist"
              onClick={onClose}
              className="block py-2 text-sm uppercase tracking-widest text-charcoal hover:text-wine font-medium"
            >
              Saved Wishlist
            </Link>
          </div>

          <div className="py-2.5">
            <Link
              href="/contact"
              onClick={onClose}
              className="block py-2 text-sm uppercase tracking-widest text-charcoal hover:text-wine font-medium"
            >
              Contact & Ateliers
            </Link>
          </div>
        </nav>

        {/* Brand Concierge Info */}
        <div className="mt-4 pt-4 border-t border-beige text-xs text-charcoal-500 flex flex-col gap-3">
          <p className="font-serif italic text-charcoal text-sm">
            &ldquo;Tradition, Made Yours.&rdquo;
          </p>
          <div className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-gold shrink-0" />
            <span>{BRAND.supportPhone}</span>
          </div>
          <div className="flex items-center gap-2">
            <Mail className="w-3.5 h-3.5 text-gold shrink-0" />
            <span>{BRAND.supportEmail}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-gold shrink-0" />
            <span className="truncate">{BRAND.address}</span>
          </div>
        </div>
      </div>
    </Drawer>
  );
}
