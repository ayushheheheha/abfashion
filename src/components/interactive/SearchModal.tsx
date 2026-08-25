"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, X, ArrowRight } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { formatPrice } from "@/lib/utils";
import { Modal } from "@/components/ui/Modal";

export interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const POPULAR_SEARCHES = [
  "Sherwani",
  "Kurta Set",
  "Velvet",
  "Nehru Jacket",
  "Chikankari",
  "Groom",
  "Indo-Western",
  "Silk Bundi",
];

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase().trim();
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.occasion.some((o) => o.toLowerCase().includes(q))
    ).slice(0, 6);
  }, [query]);

  const handleSelect = () => {
    setQuery("");
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="2xl">
      <div className="flex flex-col gap-6 font-sans">
        {/* Search Input */}
        <div className="relative flex items-center border-b-2 border-wine pb-2">
          <Search className="w-5 h-5 text-wine shrink-0 mr-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sherwanis, kurta sets, fabrics, occasions..."
            autoFocus
            className="w-full bg-transparent text-charcoal text-base sm:text-lg focus:outline-none placeholder:text-charcoal-300 font-light"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="text-charcoal-400 hover:text-charcoal p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick Suggestion Pills */}
        {!query && (
          <div className="flex flex-col gap-3">
            <span className="text-xs uppercase tracking-widest text-charcoal-400 font-semibold">
              Trending Searches
            </span>
            <div className="flex flex-wrap gap-2">
              {POPULAR_SEARCHES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setQuery(item)}
                  className="text-xs px-3.5 py-1.5 bg-ivory border border-beige-border text-charcoal-700 hover:border-wine hover:text-wine uppercase tracking-wider transition-colors"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Search Results Preview */}
        {query && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-widest text-charcoal-400 font-semibold">
                Products ({searchResults.length})
              </span>
              {searchResults.length > 0 && (
                <Link
                  href={`/shop?search=${encodeURIComponent(query)}`}
                  onClick={handleSelect}
                  className="text-xs text-wine hover:text-wine-800 uppercase tracking-wider font-semibold flex items-center gap-1"
                >
                  <span>View All Results</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              )}
            </div>

            {searchResults.length === 0 ? (
              <div className="py-8 text-center text-sm text-charcoal-400">
                No traditional outfits found matching &ldquo;{query}&rdquo;.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {searchResults.map((product) => (
                  <Link
                    key={product.id}
                    href={`/product/${product.slug}`}
                    onClick={handleSelect}
                    className="flex items-center gap-3 p-2 border border-beige/60 hover:border-wine hover:bg-ivory/50 transition-colors group"
                  >
                    <div className="relative w-14 h-18 shrink-0 bg-beige/40 overflow-hidden">
                      <Image
                        src={product.images[0] || product.thumbnail}
                        alt={product.name}
                        fill
                        className="object-cover object-top"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] uppercase tracking-widest text-gold-dark font-medium block truncate">
                        {product.category}
                      </span>
                      <h4 className="text-xs sm:text-sm font-serif font-medium text-charcoal truncate group-hover:text-wine">
                        {product.name}
                      </h4>
                      <p className="text-xs font-semibold text-charcoal mt-1">
                        {formatPrice(product.price)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
