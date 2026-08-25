"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  X,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Select } from "@/components/ui/Select";
import { FilterControls } from "@/components/ui/FilterControls";
import { ProductCard } from "./ProductCard";
import { ProductGridSkeleton } from "@/components/ui/LoadingStates";
import { EmptyState } from "@/components/ui/EmptyStates";
import { Drawer } from "@/components/ui/Drawer";
import { PRODUCTS } from "@/data/products";
import { FILTER_OPTIONS } from "@/data/filters";
import { Product, ProductSize, ProductCategory } from "@/types/product";
import { BreadcrumbItem } from "@/types/common";
import { cn } from "@/lib/utils";

export interface ProductCatalogueProps {
  title?: string;
  subtitle?: string;
  description?: string;
  fixedCategory?: ProductCategory | "all";
  breadcrumbItems?: BreadcrumbItem[];
}

export function ProductCatalogue({
  title = "Shop Men's Traditional Wear",
  subtitle = "Traditional Menswear Catalogue",
  description = "Explore our handpicked curation of royal sherwanis, festive kurtas, modern Indo-Western suits, and silk bundis.",
  fixedCategory,
  breadcrumbItems,
}: ProductCatalogueProps) {
  const searchParams = useSearchParams();
  const initialCategory = fixedCategory || searchParams.get("category") || "all";
  const initialSearch = searchParams.get("search") || "";
  const initialOccasion = searchParams.get("occasion") || "";

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [sortBy, setSortBy] = useState<string>("newest");
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>(
    initialOccasion ? [initialOccasion] : []
  );
  const [selectedFabrics, setSelectedFabrics] = useState<string[]>([]);
  const [selectedPatterns, setSelectedPatterns] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<ProductSize[]>([]);
  const [selectedColours, setSelectedColours] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 40000]);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Sync URL search params
  useEffect(() => {
    if (fixedCategory) {
      setSelectedCategory(fixedCategory);
    } else {
      const cat = searchParams.get("category");
      if (cat) setSelectedCategory(cat);
    }
  }, [fixedCategory, searchParams]);

  useEffect(() => {
    const s = searchParams.get("search");
    if (s !== null) setSearchQuery(s);
  }, [searchParams]);

  useEffect(() => {
    const occ = searchParams.get("occasion");
    if (occ) setSelectedOccasions([occ]);
  }, [searchParams]);

  const clearAllFilters = () => {
    if (!fixedCategory) {
      setSelectedCategory("all");
    }
    setSearchQuery("");
    setSelectedOccasions([]);
    setSelectedFabrics([]);
    setSelectedPatterns([]);
    setSelectedSizes([]);
    setSelectedColours([]);
    setPriceRange([0, 40000]);
  };

  // Comprehensive multi-facet filtering & sorting
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      // 1. Category Filter
      if (selectedCategory && selectedCategory !== "all") {
        if (selectedCategory === "wedding") {
          const isWedding =
            product.category === "wedding" ||
            product.occasion.includes("Wedding") ||
            product.occasion.includes("Groom Wear");
          if (!isWedding) return false;
        } else if (product.category !== selectedCategory) {
          return false;
        }
      }

      // 2. Client-side Search (Name, Category, Description, Tags, Colour, Fabric, Pattern)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = product.name.toLowerCase().includes(q);
        const matchesCategory = product.category.toLowerCase().includes(q);
        const matchesSubcategory = product.subcategory.toLowerCase().includes(q);
        const matchesDesc = product.description.toLowerCase().includes(q);
        const matchesFabric = product.fabric.toLowerCase().includes(q);
        const matchesPattern = product.pattern.toLowerCase().includes(q);
        const matchesTags = product.tags.some((t) => t.toLowerCase().includes(q));
        const matchesColours = product.colours.some((c) =>
          c.name.toLowerCase().includes(q)
        );

        if (
          !matchesName &&
          !matchesCategory &&
          !matchesSubcategory &&
          !matchesDesc &&
          !matchesFabric &&
          !matchesPattern &&
          !matchesTags &&
          !matchesColours
        ) {
          return false;
        }
      }

      // 3. Price Filter
      if (product.price > priceRange[1]) {
        return false;
      }

      // 4. Occasion Filter
      if (
        selectedOccasions.length > 0 &&
        !selectedOccasions.some((occ) => product.occasion.includes(occ))
      ) {
        return false;
      }

      // 5. Fabric Filter
      if (
        selectedFabrics.length > 0 &&
        !selectedFabrics.some((fab) =>
          product.fabric.toLowerCase().includes(fab.toLowerCase())
        )
      ) {
        return false;
      }

      // 6. Pattern Filter
      if (
        selectedPatterns.length > 0 &&
        !selectedPatterns.some((pat) =>
          product.pattern.toLowerCase().includes(pat.toLowerCase())
        )
      ) {
        return false;
      }

      // 7. Size Filter
      if (
        selectedSizes.length > 0 &&
        !selectedSizes.some((size) => product.sizes.includes(size))
      ) {
        return false;
      }

      // 8. Colour Filter
      if (
        selectedColours.length > 0 &&
        !selectedColours.some((col) =>
          product.colours.some(
            (c) => c.name.toLowerCase() === col.toLowerCase()
          )
        )
      ) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === "price-low") return a.price - b.price;
      if (sortBy === "price-high") return b.price - a.price;
      // Default: "newest"
      return (b.newArrival ? 1 : 0) - (a.newArrival ? 1 : 0);
    });
  }, [
    selectedCategory,
    searchQuery,
    priceRange,
    selectedOccasions,
    selectedFabrics,
    selectedPatterns,
    selectedSizes,
    selectedColours,
    sortBy,
  ]);

  const hasActiveFilters =
    (!fixedCategory && selectedCategory !== "all") ||
    Boolean(searchQuery) ||
    selectedOccasions.length > 0 ||
    selectedFabrics.length > 0 ||
    selectedPatterns.length > 0 ||
    selectedSizes.length > 0 ||
    selectedColours.length > 0 ||
    priceRange[1] < 40000;

  const defaultBreadcrumbs: BreadcrumbItem[] = breadcrumbItems || [
    { label: "Shop", href: "/shop" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 font-sans">
      {/* 1. Breadcrumbs */}
      <Breadcrumbs items={defaultBreadcrumbs} />

      {/* 2. Header */}
      <div className="mt-4 mb-6">
        <SectionHeading
          align="left"
          subtitle={subtitle}
          title={title}
          description={description}
        />
      </div>

      {/* 3. Search Bar & Toolbar */}
      <div className="flex flex-col gap-4 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-white p-3 sm:p-4 border border-beige/80 shadow-xs">
          {/* Live Search Input */}
          <div className="md:col-span-6 relative flex items-center">
            <Search className="w-4 h-4 text-wine absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, fabric, colour, or occasion..."
              className="w-full bg-ivory/60 border border-beige-border text-xs sm:text-sm pl-10 pr-9 py-2.5 text-charcoal placeholder:text-charcoal-400 focus:outline-none focus:border-wine focus:bg-white transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-3 text-charcoal-400 hover:text-wine p-0.5"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Product Count, Mobile Filter Trigger & Sort Selector */}
          <div className="md:col-span-6 flex items-center justify-between md:justify-end gap-3 sm:gap-4">
            {/* Mobile Filter Drawer Trigger */}
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2.5 bg-ivory border border-beige-border text-xs uppercase tracking-wider font-semibold text-charcoal hover:border-wine transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4 text-wine" />
              <span>Filters {hasActiveFilters && "• Active"}</span>
            </button>

            {/* Dynamic Product Count */}
            <span className="text-xs uppercase tracking-widest text-charcoal-500 font-medium">
              <strong className="text-charcoal font-bold">{filteredProducts.length}</strong>{" "}
              {filteredProducts.length === 1 ? "Product" : "Products"}
            </span>

            {/* Sort Dropdown */}
            <div className="w-44 sm:w-52">
              <Select
                options={FILTER_OPTIONS.sortOptions}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 p-3 bg-ivory border border-beige">
            <span className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold mr-1 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-gold" />
              <span>Active Filters:</span>
            </span>

            {/* Search Query Chip */}
            {searchQuery && (
              <span className="inline-flex items-center gap-1.5 text-[11px] bg-white border border-beige px-2.5 py-1 text-charcoal shadow-xs">
                <span>Search: &ldquo;{searchQuery}&rdquo;</span>
                <button onClick={() => setSearchQuery("")}>
                  <X className="w-3 h-3 hover:text-wine" />
                </button>
              </span>
            )}

            {/* Category Chip (if not fixed) */}
            {!fixedCategory && selectedCategory !== "all" && (
              <span className="inline-flex items-center gap-1.5 text-[11px] bg-white border border-beige px-2.5 py-1 text-charcoal shadow-xs">
                <span>Category: {selectedCategory}</span>
                <button onClick={() => setSelectedCategory("all")}>
                  <X className="w-3 h-3 hover:text-wine" />
                </button>
              </span>
            )}

            {/* Price Chip */}
            {priceRange[1] < 40000 && (
              <span className="inline-flex items-center gap-1.5 text-[11px] bg-white border border-beige px-2.5 py-1 text-charcoal shadow-xs">
                <span>Up to ₹{priceRange[1].toLocaleString("en-IN")}</span>
                <button onClick={() => setPriceRange([0, 40000])}>
                  <X className="w-3 h-3 hover:text-wine" />
                </button>
              </span>
            )}

            {/* Occasion Chips */}
            {selectedOccasions.map((occ) => (
              <span
                key={occ}
                className="inline-flex items-center gap-1.5 text-[11px] bg-white border border-beige px-2.5 py-1 text-charcoal shadow-xs"
              >
                <span>{occ}</span>
                <button
                  onClick={() =>
                    setSelectedOccasions(
                      selectedOccasions.filter((o) => o !== occ)
                    )
                  }
                >
                  <X className="w-3 h-3 hover:text-wine" />
                </button>
              </span>
            ))}

            {/* Size Chips */}
            {selectedSizes.map((sz) => (
              <span
                key={sz}
                className="inline-flex items-center gap-1.5 text-[11px] bg-white border border-beige px-2.5 py-1 text-charcoal shadow-xs"
              >
                <span>Size: {sz}</span>
                <button
                  onClick={() =>
                    setSelectedSizes(selectedSizes.filter((s) => s !== sz))
                  }
                >
                  <X className="w-3 h-3 hover:text-wine" />
                </button>
              </span>
            ))}

            {/* Colour Chips */}
            {selectedColours.map((col) => (
              <span
                key={col}
                className="inline-flex items-center gap-1.5 text-[11px] bg-white border border-beige px-2.5 py-1 text-charcoal shadow-xs"
              >
                <span>{col}</span>
                <button
                  onClick={() =>
                    setSelectedColours(selectedColours.filter((c) => c !== col))
                  }
                >
                  <X className="w-3 h-3 hover:text-wine" />
                </button>
              </span>
            ))}

            {/* Fabric Chips */}
            {selectedFabrics.map((fab) => (
              <span
                key={fab}
                className="inline-flex items-center gap-1.5 text-[11px] bg-white border border-beige px-2.5 py-1 text-charcoal shadow-xs"
              >
                <span>{fab}</span>
                <button
                  onClick={() =>
                    setSelectedFabrics(selectedFabrics.filter((f) => f !== fab))
                  }
                >
                  <X className="w-3 h-3 hover:text-wine" />
                </button>
              </span>
            ))}

            {/* Pattern Chips */}
            {selectedPatterns.map((pat) => (
              <span
                key={pat}
                className="inline-flex items-center gap-1.5 text-[11px] bg-white border border-beige px-2.5 py-1 text-charcoal shadow-xs"
              >
                <span>{pat}</span>
                <button
                  onClick={() =>
                    setSelectedPatterns(
                      selectedPatterns.filter((p) => p !== pat)
                    )
                  }
                >
                  <X className="w-3 h-3 hover:text-wine" />
                </button>
              </span>
            ))}

            {/* Reset All Button */}
            <button
              onClick={clearAllFilters}
              className="text-xs text-wine hover:text-wine-800 uppercase tracking-wider font-bold ml-auto flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear All</span>
            </button>
          </div>
        )}
      </div>

      {/* 4. Main Catalogue Layout: Sidebar + 4-Column Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Filter Sidebar (3 cols on lg) */}
        <aside className="hidden lg:block lg:col-span-3 border-r border-beige-border/70 pr-6">
          <FilterControls
            selectedCategory={selectedCategory}
            onChangeCategory={!fixedCategory ? setSelectedCategory : undefined}
            showCategoryFilter={!fixedCategory}
            selectedOccasions={selectedOccasions}
            onChangeOccasions={setSelectedOccasions}
            selectedFabrics={selectedFabrics}
            onChangeFabrics={setSelectedFabrics}
            selectedPatterns={selectedPatterns}
            onChangePatterns={setSelectedPatterns}
            selectedSizes={selectedSizes}
            onChangeSizes={setSelectedSizes}
            selectedColours={selectedColours}
            onChangeColours={setSelectedColours}
            priceRange={priceRange}
            onChangePriceRange={setPriceRange}
            onClearAll={clearAllFilters}
          />
        </aside>

        {/* Product Grid Area (9 cols on lg -> rendered as 4-column product grid on large screens) */}
        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <EmptyState
              type="search"
              title="No Outfits Found"
              description="We couldn't find any traditional outfits matching your active criteria. Try broadening your filters or clearing search terms."
              actionText="Clear All Filters"
              onActionClick={clearAllFilters}
            />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
              {filteredProducts.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  priority={idx < 4}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 5. Mobile Filter Drawer */}
      <Drawer
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        title="Refine Menswear"
        subtitle={`${filteredProducts.length} Results Available`}
        position="left"
        width="sm"
      >
        <FilterControls
          selectedCategory={selectedCategory}
          onChangeCategory={!fixedCategory ? setSelectedCategory : undefined}
          showCategoryFilter={!fixedCategory}
          selectedOccasions={selectedOccasions}
          onChangeOccasions={setSelectedOccasions}
          selectedFabrics={selectedFabrics}
          onChangeFabrics={setSelectedFabrics}
          selectedPatterns={selectedPatterns}
          onChangePatterns={setSelectedPatterns}
          selectedSizes={selectedSizes}
          onChangeSizes={setSelectedSizes}
          selectedColours={selectedColours}
          onChangeColours={setSelectedColours}
          priceRange={priceRange}
          onChangePriceRange={setPriceRange}
          onClearAll={clearAllFilters}
        />
      </Drawer>
    </div>
  );
}
