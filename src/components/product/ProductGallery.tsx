"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Maximize2, X, ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import { ProductBadge } from "@/components/ui/ProductBadge";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  images: string[];
  productName: string;
  badge?: string;
  stockStatus?: string;
}

export function ProductGallery({
  images,
  productName,
  badge,
  stockStatus,
}: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Fallback if images array is short
  const galleryImages =
    images.length >= 4
      ? images
      : [
          ...images,
          "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80",
          "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1000&q=80",
          "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=1000&q=80",
        ].slice(0, 4);

  const activeImage = galleryImages[selectedIndex] || galleryImages[0];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePos({ x, y });
  };

  const handlePrev = () => {
    setSelectedIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev + 1) % galleryImages.length);
  };

  return (
    <div className="flex flex-col-reverse lg:flex-row gap-4">
      {/* 1. Thumbnail Strip (Horizontal on mobile, vertical on desktop) */}
      <div className="flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 shrink-0 scrollbar-none">
        {galleryImages.map((img, idx) => {
          const isSelected = selectedIndex === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={cn(
                "relative w-16 h-20 sm:w-20 sm:h-24 bg-ivory border overflow-hidden transition-all duration-200 shrink-0",
                isSelected
                  ? "border-wine ring-2 ring-wine/60 shadow-sm"
                  : "border-beige hover:border-charcoal-400 opacity-80 hover:opacity-100"
              )}
            >
              <Image
                src={img}
                alt={`${productName} view ${idx + 1}`}
                fill
                sizes="80px"
                className="object-cover object-top"
              />
              <span className="sr-only">View image {idx + 1}</span>
            </button>
          );
        })}
      </div>

      {/* 2. Main Large Image Display with Zoom */}
      <div className="relative flex-1 aspect-[3/4] w-full bg-ivory-dark border border-beige overflow-hidden select-none">
        {/* Interactive Image Container with Hover Zoom */}
        <div
          className="relative w-full h-full cursor-zoom-in overflow-hidden"
          onMouseEnter={() => setIsZoomed(true)}
          onMouseLeave={() => setIsZoomed(false)}
          onMouseMove={handleMouseMove}
          onClick={() => setIsLightboxOpen(true)}
        >
          <Image
            src={activeImage}
            alt={productName}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className={cn(
              "object-cover object-top transition-transform duration-200 ease-out",
              isZoomed ? "scale-150" : "scale-100"
            )}
            style={
              isZoomed
                ? {
                    transformOrigin: `${mousePos.x}% ${mousePos.y}%`,
                  }
                : undefined
            }
          />
        </div>

        {/* Badges Overlay */}
        <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5 pointer-events-none">
          {badge && <ProductBadge text={badge} />}
          {stockStatus === "LOW_STOCK" && (
            <span className="bg-amber-800 text-white text-[9px] uppercase tracking-widest px-2 py-0.5 font-sans font-medium">
              Low Stock
            </span>
          )}
          {stockStatus === "OUT_OF_STOCK" && (
            <span className="bg-charcoal text-white text-[9px] uppercase tracking-widest px-2 py-0.5 font-sans font-medium">
              Out of Stock
            </span>
          )}
        </div>

        {/* Action Controls Overlay (Lightbox trigger & Hint) */}
        <div className="absolute bottom-4 right-4 z-10 flex items-center gap-2">
          <button
            onClick={() => setIsLightboxOpen(true)}
            aria-label="Open fullscreen gallery"
            className="p-2 bg-white/90 backdrop-blur-xs text-charcoal hover:text-wine hover:bg-white shadow-sm transition-colors border border-beige"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>

        {/* Zoom Hint on Hover (Desktop) */}
        <div className="absolute bottom-4 left-4 z-10 hidden sm:flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-charcoal-500 bg-white/80 backdrop-blur-xs px-2.5 py-1 border border-beige/60 pointer-events-none">
          <ZoomIn className="w-3 h-3 text-gold" />
          <span>Roll over image to zoom</span>
        </div>
      </div>

      {/* 3. Fullscreen Lightbox Modal */}
      {isLightboxOpen && (
        <div className="fixed inset-0 z-50 bg-charcoal/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 animate-in fade-in duration-200">
          <button
            onClick={() => setIsLightboxOpen(false)}
            aria-label="Close fullscreen"
            className="absolute top-6 right-6 text-white/80 hover:text-white p-2 rounded-full bg-charcoal-800 border border-charcoal-600 transition-colors z-20"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Navigation Arrows */}
          <button
            onClick={handlePrev}
            aria-label="Previous image"
            className="absolute left-4 sm:left-8 text-white/80 hover:text-white p-3 rounded-full bg-charcoal-800/80 border border-charcoal-600 transition-colors z-20"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={handleNext}
            aria-label="Next image"
            className="absolute right-4 sm:right-8 text-white/80 hover:text-white p-3 rounded-full bg-charcoal-800/80 border border-charcoal-600 transition-colors z-20"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Lightbox Image */}
          <div className="relative w-full max-w-3xl aspect-[3/4] max-h-[85vh]">
            <Image
              src={activeImage}
              alt={productName}
              fill
              className="object-contain"
            />
          </div>

          {/* Bottom Counter */}
          <div className="absolute bottom-6 text-xs text-white/70 font-sans tracking-widest uppercase">
            {selectedIndex + 1} / {galleryImages.length}
          </div>
        </div>
      )}
    </div>
  );
}
