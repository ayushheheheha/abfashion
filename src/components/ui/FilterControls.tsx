"use client";

import React, { useState } from "react";
import { Check, ChevronDown, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { FILTER_OPTIONS } from "@/data/filters";
import { ProductSize, ProductCategory } from "@/types/product";

export interface FilterControlsProps {
  selectedCategory?: string;
  onChangeCategory?: (category: string) => void;
  showCategoryFilter?: boolean;
  selectedOccasions: string[];
  onChangeOccasions: (occasions: string[]) => void;
  selectedFabrics: string[];
  onChangeFabrics: (fabrics: string[]) => void;
  selectedPatterns?: string[];
  onChangePatterns?: (patterns: string[]) => void;
  selectedSizes: ProductSize[];
  onChangeSizes: (sizes: ProductSize[]) => void;
  selectedColours: string[];
  onChangeColours: (colours: string[]) => void;
  priceRange: [number, number];
  onChangePriceRange: (range: [number, number]) => void;
  onClearAll: () => void;
  className?: string;
}

export function FilterControls({
  selectedCategory,
  onChangeCategory,
  showCategoryFilter = false,
  selectedOccasions,
  onChangeOccasions,
  selectedFabrics,
  onChangeFabrics,
  selectedPatterns = [],
  onChangePatterns,
  selectedSizes,
  onChangeSizes,
  selectedColours,
  onChangeColours,
  priceRange,
  onChangePriceRange,
  onClearAll,
  className,
}: FilterControlsProps) {
  // Accordion open/close state for each filter section
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    category: true,
    price: true,
    occasion: true,
    size: true,
    colour: true,
    fabric: false,
    pattern: false,
  });

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleOccasion = (occ: string) => {
    if (selectedOccasions.includes(occ)) {
      onChangeOccasions(selectedOccasions.filter((o) => o !== occ));
    } else {
      onChangeOccasions([...selectedOccasions, occ]);
    }
  };

  const toggleFabric = (fab: string) => {
    if (selectedFabrics.includes(fab)) {
      onChangeFabrics(selectedFabrics.filter((f) => f !== fab));
    } else {
      onChangeFabrics([...selectedFabrics, fab]);
    }
  };

  const togglePattern = (pat: string) => {
    if (!onChangePatterns) return;
    if (selectedPatterns.includes(pat)) {
      onChangePatterns(selectedPatterns.filter((p) => p !== pat));
    } else {
      onChangePatterns([...selectedPatterns, pat]);
    }
  };

  const toggleSize = (size: ProductSize) => {
    if (selectedSizes.includes(size)) {
      onChangeSizes(selectedSizes.filter((s) => s !== size));
    } else {
      onChangeSizes([...selectedSizes, size]);
    }
  };

  const toggleColour = (colName: string) => {
    if (selectedColours.includes(colName)) {
      onChangeColours(selectedColours.filter((c) => c !== colName));
    } else {
      onChangeColours([...selectedColours, colName]);
    }
  };

  const hasActiveFilters =
    (showCategoryFilter && selectedCategory && selectedCategory !== "all") ||
    selectedOccasions.length > 0 ||
    selectedFabrics.length > 0 ||
    selectedPatterns.length > 0 ||
    selectedSizes.length > 0 ||
    selectedColours.length > 0 ||
    priceRange[0] > 0 ||
    priceRange[1] < 40000;

  return (
    <div className={cn("flex flex-col gap-5 font-sans text-charcoal", className)}>
      {/* Header with Active Indicator & Clear All */}
      <div className="flex items-center justify-between pb-3 border-b border-beige-border">
        <div className="flex items-center gap-2">
          <h4 className="text-xs uppercase tracking-luxury font-bold text-charcoal">
            Filters
          </h4>
          {hasActiveFilters && (
            <span className="w-2 h-2 rounded-full bg-wine animate-pulse" />
          )}
        </div>

        {hasActiveFilters && (
          <button
            onClick={onClearAll}
            className="inline-flex items-center gap-1 text-[11px] text-wine hover:text-wine-800 font-semibold tracking-wider uppercase transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset All</span>
          </button>
        )}
      </div>

      {/* 1. Category Filter (Optional) */}
      {showCategoryFilter && onChangeCategory && (
        <div className="border-b border-beige/80 pb-4">
          <button
            onClick={() => toggleSection("category")}
            className="w-full flex items-center justify-between py-1 text-xs uppercase tracking-wider font-semibold text-charcoal text-left"
          >
            <span>Category</span>
            <ChevronDown
              className={cn(
                "w-3.5 h-3.5 text-charcoal-400 transition-transform duration-200",
                openSections.category && "rotate-180"
              )}
            />
          </button>

          {openSections.category && (
            <div className="mt-3 flex flex-col gap-1.5 pl-0.5">
              {FILTER_OPTIONS.categories.map((cat) => {
                const isSelected = (selectedCategory || "all") === cat.value;
                return (
                  <button
                    key={cat.value}
                    onClick={() => onChangeCategory(cat.value)}
                    className={cn(
                      "text-left text-xs py-1 px-2 rounded-none transition-colors flex items-center justify-between",
                      isSelected
                        ? "bg-wine text-white font-medium"
                        : "text-charcoal-600 hover:text-charcoal hover:bg-ivory"
                    )}
                  >
                    <span>{cat.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 2. Price Range */}
      <div className="border-b border-beige/80 pb-4">
        <button
          onClick={() => toggleSection("price")}
          className="w-full flex items-center justify-between py-1 text-xs uppercase tracking-wider font-semibold text-charcoal text-left"
        >
          <span>Price Range</span>
          <ChevronDown
            className={cn(
              "w-3.5 h-3.5 text-charcoal-400 transition-transform duration-200",
              openSections.price && "rotate-180"
            )}
          />
        </button>

        {openSections.price && (
          <div className="mt-3 flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs text-charcoal font-medium">
              <span>Up to: <strong className="text-wine">₹{priceRange[1].toLocaleString("en-IN")}</strong></span>
            </div>

            <input
              type="range"
              min="3000"
              max="40000"
              step="1000"
              value={priceRange[1]}
              onChange={(e) =>
                onChangePriceRange([priceRange[0], parseInt(e.target.value, 10)])
              }
              className="w-full h-1.5 bg-beige rounded-lg appearance-none cursor-pointer accent-wine"
            />

            <div className="flex items-center justify-between text-[10px] text-charcoal-400 font-sans">
              <span>₹3,000</span>
              <span>₹20,000</span>
              <span>₹40,000+</span>
            </div>

            {/* Quick Price Buttons */}
            <div className="grid grid-cols-3 gap-1.5 pt-1">
              {[
                { label: "< ₹5K", max: 5000 },
                { label: "< ₹15K", max: 15000 },
                { label: "All", max: 40000 },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => onChangePriceRange([0, p.max])}
                  className={cn(
                    "text-[10px] uppercase tracking-wider py-1 border text-center transition-colors",
                    priceRange[1] === p.max
                      ? "bg-wine/10 border-wine text-wine font-semibold"
                      : "bg-white border-beige-border text-charcoal-500 hover:border-charcoal-400"
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3. Occasion Filter */}
      <div className="border-b border-beige/80 pb-4">
        <button
          onClick={() => toggleSection("occasion")}
          className="w-full flex items-center justify-between py-1 text-xs uppercase tracking-wider font-semibold text-charcoal text-left"
        >
          <span className="flex items-center gap-1.5">
            <span>Occasion</span>
            {selectedOccasions.length > 0 && (
              <span className="w-4 h-4 rounded-full bg-wine text-white text-[9px] flex items-center justify-center font-bold">
                {selectedOccasions.length}
              </span>
            )}
          </span>
          <ChevronDown
            className={cn(
              "w-3.5 h-3.5 text-charcoal-400 transition-transform duration-200",
              openSections.occasion && "rotate-180"
            )}
          />
        </button>

        {openSections.occasion && (
          <div className="mt-3 flex flex-col gap-2 max-h-48 overflow-y-auto pr-2 scrollbar-thin">
            {FILTER_OPTIONS.occasions.map((occ) => {
              const isChecked = selectedOccasions.includes(occ);
              return (
                <label
                  key={occ}
                  className="flex items-center gap-2.5 text-xs text-charcoal-600 hover:text-charcoal cursor-pointer select-none py-0.5"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleOccasion(occ)}
                    className="w-4 h-4 rounded-none border-beige-border text-wine focus:ring-wine focus:ring-1 accent-wine"
                  />
                  <span className={cn(isChecked && "font-semibold text-charcoal")}>{occ}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Sizes Filter */}
      <div className="border-b border-beige/80 pb-4">
        <button
          onClick={() => toggleSection("size")}
          className="w-full flex items-center justify-between py-1 text-xs uppercase tracking-wider font-semibold text-charcoal text-left"
        >
          <span className="flex items-center gap-1.5">
            <span>Size</span>
            {selectedSizes.length > 0 && (
              <span className="w-4 h-4 rounded-full bg-wine text-white text-[9px] flex items-center justify-center font-bold">
                {selectedSizes.length}
              </span>
            )}
          </span>
          <ChevronDown
            className={cn(
              "w-3.5 h-3.5 text-charcoal-400 transition-transform duration-200",
              openSections.size && "rotate-180"
            )}
          />
        </button>

        {openSections.size && (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {FILTER_OPTIONS.sizes.map((size) => {
              const isSelected = selectedSizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleSize(size)}
                  className={cn(
                    "py-2 text-xs font-semibold uppercase border transition-all duration-150 flex items-center justify-center",
                    isSelected
                      ? "bg-wine text-white border-wine shadow-xs"
                      : "bg-white text-charcoal-700 border-beige-border hover:border-charcoal-400"
                  )}
                >
                  {size}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 5. Colours Filter */}
      <div className="border-b border-beige/80 pb-4">
        <button
          onClick={() => toggleSection("colour")}
          className="w-full flex items-center justify-between py-1 text-xs uppercase tracking-wider font-semibold text-charcoal text-left"
        >
          <span className="flex items-center gap-1.5">
            <span>Colour</span>
            {selectedColours.length > 0 && (
              <span className="w-4 h-4 rounded-full bg-wine text-white text-[9px] flex items-center justify-center font-bold">
                {selectedColours.length}
              </span>
            )}
          </span>
          <ChevronDown
            className={cn(
              "w-3.5 h-3.5 text-charcoal-400 transition-transform duration-200",
              openSections.colour && "rotate-180"
            )}
          />
        </button>

        {openSections.colour && (
          <div className="mt-3 grid grid-cols-5 gap-2.5">
            {FILTER_OPTIONS.colours.map((col) => {
              const isSelected = selectedColours.includes(col.name);
              return (
                <button
                  key={col.name}
                  type="button"
                  title={col.name}
                  onClick={() => toggleColour(col.name)}
                  className={cn(
                    "relative w-7 h-7 rounded-full border transition-transform flex items-center justify-center shadow-xs",
                    isSelected ? "ring-2 ring-wine ring-offset-2 scale-110" : "hover:scale-105",
                    col.name === "Royal Ivory" ? "border-beige-border" : "border-transparent"
                  )}
                  style={{ backgroundColor: col.hex }}
                >
                  {isSelected && (
                    <Check
                      className={cn(
                        "w-3.5 h-3.5",
                        col.name === "Royal Ivory" || col.name === "Warm Beige"
                          ? "text-charcoal"
                          : "text-white"
                      )}
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 6. Fabric Filter */}
      <div className="border-b border-beige/80 pb-4">
        <button
          onClick={() => toggleSection("fabric")}
          className="w-full flex items-center justify-between py-1 text-xs uppercase tracking-wider font-semibold text-charcoal text-left"
        >
          <span className="flex items-center gap-1.5">
            <span>Fabric</span>
            {selectedFabrics.length > 0 && (
              <span className="w-4 h-4 rounded-full bg-wine text-white text-[9px] flex items-center justify-center font-bold">
                {selectedFabrics.length}
              </span>
            )}
          </span>
          <ChevronDown
            className={cn(
              "w-3.5 h-3.5 text-charcoal-400 transition-transform duration-200",
              openSections.fabric && "rotate-180"
            )}
          />
        </button>

        {openSections.fabric && (
          <div className="mt-3 flex flex-col gap-2 max-h-48 overflow-y-auto pr-2 scrollbar-thin">
            {FILTER_OPTIONS.fabrics.map((fab) => {
              const isChecked = selectedFabrics.includes(fab);
              return (
                <label
                  key={fab}
                  className="flex items-center gap-2.5 text-xs text-charcoal-600 hover:text-charcoal cursor-pointer select-none py-0.5"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleFabric(fab)}
                    className="w-4 h-4 rounded-none border-beige-border text-wine focus:ring-wine focus:ring-1 accent-wine"
                  />
                  <span className={cn(isChecked && "font-semibold text-charcoal")}>{fab}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* 7. Pattern / Weave Filter */}
      {onChangePatterns && (
        <div className="border-b border-beige/80 pb-4">
          <button
            onClick={() => toggleSection("pattern")}
            className="w-full flex items-center justify-between py-1 text-xs uppercase tracking-wider font-semibold text-charcoal text-left"
          >
            <span className="flex items-center gap-1.5">
              <span>Pattern & Craft</span>
              {selectedPatterns.length > 0 && (
                <span className="w-4 h-4 rounded-full bg-wine text-white text-[9px] flex items-center justify-center font-bold">
                  {selectedPatterns.length}
                </span>
              )}
            </span>
            <ChevronDown
              className={cn(
                "w-3.5 h-3.5 text-charcoal-400 transition-transform duration-200",
                openSections.pattern && "rotate-180"
              )}
            />
          </button>

          {openSections.pattern && (
            <div className="mt-3 flex flex-col gap-2 max-h-48 overflow-y-auto pr-2 scrollbar-thin">
              {FILTER_OPTIONS.patterns.map((pat) => {
                const isChecked = selectedPatterns.includes(pat);
                return (
                  <label
                    key={pat}
                    className="flex items-center gap-2.5 text-xs text-charcoal-600 hover:text-charcoal cursor-pointer select-none py-0.5"
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => togglePattern(pat)}
                      className="w-4 h-4 rounded-none border-beige-border text-wine focus:ring-wine focus:ring-1 accent-wine"
                    />
                    <span className={cn(isChecked && "font-semibold text-charcoal")}>{pat}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
