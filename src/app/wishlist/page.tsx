"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Trash2,
  ShoppingBag,
  MessageSquare,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { Price } from "@/components/ui/Price";
import { EmptyState } from "@/components/ui/EmptyStates";
import { ProductEnquiryModal } from "@/components/product/ProductEnquiryModal";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { Product, ProductSize } from "@/types/product";
import { cn } from "@/lib/utils";
import { refreshWishlistProductsAction } from "@/lib/actions/cart-actions";

export default function WishlistPage() {
  const { wishlist, wishlistCount, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [liveProducts, setLiveProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, ProductSize>>({});
  const [enquiryProduct, setEnquiryProduct] = useState<Product | null>(null);

  // Refresh saved items against live database
  useEffect(() => {
    let isCancelled = false;

    async function hydrateWishlist() {
      if (wishlist.length === 0) {
        setLiveProducts([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const productIds = wishlist.map((p) => p.id);
        const refreshed = await refreshWishlistProductsAction(productIds);
        if (!isCancelled) {
          setLiveProducts(refreshed.length > 0 ? refreshed : wishlist);
        }
      } catch (err) {
        console.error("Wishlist hydration error:", err);
        if (!isCancelled) {
          setLiveProducts(wishlist);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    hydrateWishlist();

    return () => {
      isCancelled = true;
    };
  }, [wishlist]);

  const handleSizeChange = (productId: string, size: ProductSize) => {
    setSelectedSizes((prev) => ({ ...prev, [productId]: size }));
  };

  const handleAddToCart = (product: Product) => {
    if (product.stockStatus === "OUT_OF_STOCK" || product.stockQuantity === 0) {
      showToast("Item is Out of Stock", "This design is currently unavailable.", "error");
      return;
    }
    const chosenSize = selectedSizes[product.id] || product.availableSizes?.[0] || "M";
    const chosenColour = product.colours[0] || { name: "Standard", hex: "#FAF7F0" };
    addToCart(product, chosenSize, chosenColour, 1);
  };

  const handleRemove = (product: Product) => {
    removeFromWishlist(product.id);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 font-sans">
      <Breadcrumbs items={[{ label: "Wishlist" }]} />

      <div className="mt-4 mb-8">
        <SectionHeading
          align="left"
          subtitle="Saved Traditional Outfits"
          title="Your Curated Wishlist"
          description="Review, size, and enquire on the celebratory menswear ensembles you've saved for your upcoming ceremonies."
        />
      </div>

      {wishlistCount === 0 ? (
        <EmptyState
          type="wishlist"
          title="Your Wishlist is Empty"
          description="You haven't saved any traditional menswear pieces yet. Explore our handcrafted collections of royal sherwanis, kurtas, and bundis."
          actionHref="/shop"
          actionText="Explore Menswear"
        />
      ) : (
        <div className="flex flex-col gap-6">
          {/* Wishlist Header Toolbar */}
          <div className="flex items-center justify-between pb-3 border-b border-beige-border text-xs uppercase tracking-wider text-charcoal-500">
            <span>
              <strong className="text-charcoal font-bold">{liveProducts.length}</strong>{" "}
              {liveProducts.length === 1 ? "Outfit" : "Outfits"} Saved
            </span>
            <button
              onClick={clearWishlist}
              className="text-wine hover:text-wine-800 font-semibold uppercase tracking-wider transition-colors"
            >
              Clear All Saved
            </button>
          </div>

          {isLoading ? (
            <div className="p-12 text-center text-xs text-charcoal-500 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-wine" />
              <span>Verifying saved outfits with atelier inventory...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {liveProducts.map((product) => {
                const isOutOfStock =
                  product.stockStatus === "OUT_OF_STOCK" || product.stockQuantity === 0;
                const chosenSize = selectedSizes[product.id] || product.availableSizes?.[0] || "M";

                return (
                  <div
                    key={product.id}
                    className="bg-white border border-beige flex flex-col justify-between p-4 shadow-xs transition-shadow hover:shadow-md"
                  >
                    <div>
                      {/* Top: Image & Essential Info */}
                      <div className="flex gap-4">
                        <Link
                          href={`/product/${product.slug}`}
                          className="relative w-24 h-32 bg-ivory border border-beige shrink-0 overflow-hidden group"
                        >
                          <Image
                            src={product.images[0] || product.thumbnail}
                            alt={product.name}
                            fill
                            className="object-cover object-top group-hover:scale-105 transition-transform duration-300"
                          />
                        </Link>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <span className="text-[10px] uppercase tracking-widest text-gold-dark font-bold block">
                              {product.subcategory}
                            </span>
                            <Link
                              href={`/product/${product.slug}`}
                              className="font-serif text-sm sm:text-base text-charcoal font-medium hover:text-wine transition-colors line-clamp-2 mt-0.5"
                            >
                              {product.name}
                            </Link>
                            <div className="mt-1">
                              <Price
                                price={product.price}
                                compareAtPrice={product.compareAtPrice}
                                size="sm"
                              />
                            </div>
                          </div>

                          {/* Stock Status Badge */}
                          <div className="mt-2">
                            {isOutOfStock ? (
                              <span className="inline-flex items-center gap-1 text-[10px] text-rose-700 font-semibold uppercase tracking-wider">
                                <AlertCircle className="w-3 h-3" />
                                <span>Out of Stock</span>
                              </span>
                            ) : product.stockStatus === "LOW_STOCK" ? (
                              <span className="inline-flex items-center gap-1 text-[10px] text-amber-800 font-semibold uppercase tracking-wider">
                                <span>Only {product.stockQuantity} Left</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800 font-semibold uppercase tracking-wider">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>In Stock</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Size Availability Selector */}
                      {!isOutOfStock && (
                        <div className="mt-4 pt-3 border-t border-beige/60">
                          <span className="text-[11px] uppercase tracking-wider font-semibold text-charcoal block mb-1.5">
                            Choose Size:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {product.sizes.map((sz) => {
                              const isAvailable = product.availableSizes?.includes(sz) ?? true;
                              return (
                                <button
                                  key={sz}
                                  type="button"
                                  disabled={!isAvailable}
                                  onClick={() => isAvailable && handleSizeChange(product.id, sz)}
                                  className={cn(
                                    "px-2.5 py-1 text-xs uppercase font-medium border transition-colors",
                                    chosenSize === sz
                                      ? "bg-wine text-white border-wine font-bold"
                                      : isAvailable
                                      ? "bg-ivory border-beige text-charcoal hover:border-charcoal-400"
                                      : "bg-ivory text-charcoal-300 border-beige cursor-not-allowed line-through opacity-40"
                                  )}
                                >
                                  {sz}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Bottom Actions */}
                    <div className="mt-4 pt-3 border-t border-beige flex flex-col gap-2">
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={isOutOfStock}
                          onClick={() => handleAddToCart(product)}
                          className="w-full"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 mr-1.5" />
                          <span>{isOutOfStock ? "Unavailable" : "Add to Bag"}</span>
                        </Button>

                        <Button
                          variant="gold"
                          size="sm"
                          onClick={() => setEnquiryProduct(product)}
                          className="w-full text-charcoal-900 font-semibold"
                        >
                          <MessageSquare className="w-3.5 h-3.5 mr-1.5" />
                          <span>Enquire</span>
                        </Button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemove(product)}
                        className="w-full py-1 text-[11px] text-charcoal-400 hover:text-rose-700 transition-colors uppercase tracking-wider font-medium flex items-center justify-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove from Wishlist</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Enquiry Modal */}
      {enquiryProduct && (
        <ProductEnquiryModal
          isOpen={Boolean(enquiryProduct)}
          onClose={() => setEnquiryProduct(null)}
          product={enquiryProduct}
          selectedSize={selectedSizes[enquiryProduct.id] || "M"}
          selectedColour={enquiryProduct.colours[0] || { name: "Standard", hex: "#FAF7F0" }}
        />
      )}
    </div>
  );
}
