"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  ChevronDown,
  Phone,
} from "lucide-react";
import { NAV_LINKS, BRAND } from "@/lib/constants";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { SearchModal } from "@/components/interactive/SearchModal";
import { CartDrawer } from "@/components/interactive/CartDrawer";
import { MobileNav } from "./MobileNav";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isCollectionsHovered, setIsCollectionsHovered] = useState(false);

  const { openCartDrawer, cartCount } = useCart();
  const { wishlistCount } = useWishlist();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 w-full transition-all duration-300 bg-white/95 backdrop-blur-md font-sans border-b border-beige-border/80",
          isScrolled ? "shadow-sm py-3" : "py-4 lg:py-5"
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Mobile Menu Trigger & Wordmark */}
          <div className="flex items-center gap-3 lg:gap-8">
            <button
              onClick={() => setIsMobileNavOpen(true)}
              aria-label="Open mobile navigation"
              className="lg:hidden p-1.5 text-charcoal hover:text-wine focus:outline-none focus:ring-2 focus:ring-wine rounded-xs"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* ABFASHION Wordmark Logo */}
            <Link
              href="/"
              className="group flex flex-col items-start focus:outline-none focus-visible:ring-2 focus-visible:ring-wine"
            >
              <span className="font-serif text-2xl sm:text-3xl font-bold tracking-[0.18em] text-wine group-hover:text-wine-800 transition-colors uppercase select-none">
                ABFASHION
              </span>
              <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.25em] text-gold font-sans font-medium select-none -mt-1">
                Tradition, Made Yours
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8 text-xs font-semibold uppercase tracking-widest text-charcoal">
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);

              if (link.children) {
                return (
                  <div
                    key={link.label}
                    className="relative group py-2"
                    onMouseEnter={() => setIsCollectionsHovered(true)}
                    onMouseLeave={() => setIsCollectionsHovered(false)}
                  >
                    <Link
                      href={link.href}
                      className={cn(
                        "flex items-center gap-1.5 py-1 transition-colors hover:text-wine",
                        isActive ? "text-wine font-bold" : "text-charcoal"
                      )}
                    >
                      <span>{link.label}</span>
                      <ChevronDown
                        className={cn(
                          "w-3.5 h-3.5 transition-transform duration-200",
                          isCollectionsHovered && "rotate-180 text-wine"
                        )}
                      />
                    </Link>

                    {/* Elegant Dropdown Menu */}
                    <div
                      className={cn(
                        "absolute top-full left-0 w-60 bg-white border border-beige shadow-modal py-2 transition-all duration-200 z-50",
                        isCollectionsHovered
                          ? "opacity-100 translate-y-0 pointer-events-auto"
                          : "opacity-0 -translate-y-2 pointer-events-none"
                      )}
                    >
                      <div className="px-4 py-2 border-b border-beige/60">
                        <span className="text-[10px] uppercase tracking-widest text-gold font-semibold">
                          Traditional Collections
                        </span>
                      </div>
                      {link.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={() => setIsCollectionsHovered(false)}
                          className="block px-4 py-2.5 text-xs text-charcoal-700 hover:text-wine hover:bg-ivory/60 transition-colors uppercase tracking-wider font-medium"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative py-1 transition-colors hover:text-wine",
                    isActive ? "text-wine font-bold" : "text-charcoal",
                    link.highlight &&
                      "text-wine bg-wine/5 px-2.5 py-1 rounded-none border border-wine/20 font-bold hover:bg-wine/10"
                  )}
                >
                  {link.label}
                  {isActive && !link.highlight && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-wine" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Icons & Contact */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Search Trigger */}
            <button
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search outfits"
              className="p-2 text-charcoal hover:text-wine transition-colors rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-wine"
            >
              <Search className="w-5 h-5 stroke-[1.75]" />
            </button>

            {/* Wishlist Trigger */}
            <Link
              href="/wishlist"
              aria-label={`Wishlist with ${wishlistCount} items`}
              className="relative p-2 text-charcoal hover:text-wine transition-colors rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-wine"
            >
              <Heart className="w-5 h-5 stroke-[1.75]" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 bg-wine text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold font-sans">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart Trigger */}
            <button
              onClick={openCartDrawer}
              aria-label={`Shopping bag with ${cartCount} items`}
              className="relative p-2 text-charcoal hover:text-wine transition-colors rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-wine"
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.75]" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 bg-gold text-charcoal-900 text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold font-sans">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Contact Link (Desktop) */}
            <div className="hidden sm:block pl-2 ml-1 border-l border-beige-border">
              <Link
                href="/contact"
                className="text-xs uppercase tracking-wider font-semibold text-charcoal-600 hover:text-wine transition-colors px-2 py-1 flex items-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5 text-gold" />
                <span className="hidden xl:inline">Concierge</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Global Interactive Overlays */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <CartDrawer />
      <MobileNav
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
      />
    </>
  );
}
