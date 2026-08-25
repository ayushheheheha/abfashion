"use client";

import React, { useState, useEffect, Suspense, useTransition } from "react";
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
import { FILTER_OPTIONS } from "@/data/filters";
import { Product, ProductSize, ProductCategory } from "@/types/product";
import { BreadcrumbItem } from "@/types/common";
import { cn } from "@/lib/utils";
import {
  getStorefrontProducts,
  getStorefrontCategories,
} from "@/lib/actions/storefront-actions";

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

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string; slug: string; itemCount: number }>>([]);
  const [isLoading, setIsLoading] = useState(true);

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

  // Load categories
  useEffect(() => {
    async function loadCats() {
      const cats = await getStorefrontCategories();
      setCategories(cats);
    }
    loadCats();
  }, []);

  // Fetch products whenever filters change
  useEffect(() => {
    let isCancelled = false;
    setIsLoading(true);

    async function fetchFilteredProducts() {
      try {
        const res = await getStorefrontProducts({
          category: selectedCategory,
          search: searchQuery,
          priceMax: priceRange[1],
          priceMin: priceRange[0],
          fabrics: selectedFabrics.length > 0 ? selectedFabrics : undefined,
          patterns: selectedPatterns.length > 0 ? selectedPatterns : undefined,
          sizes: selectedSizes.length > 0 ? selectedSizes : undefined,
          colours: selectedColours.length > 0 ? selectedColours : undefined,
          sortBy:
            sortBy === "price-asc"
              ? "price-asc"
              : sortBy === "price-desc"
              ? "price-desc"
              : sortBy === "featured"
              ? "featured"
              : "newest",
        });

        if (!isCancelled) {
          setProducts(res);
        }
      } catch (err) {
        console.error("Error fetching storefront products:", err);
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    const timer = setTimeout(fetchFilteredProducts, 150);
    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [
    selectedCategory,
    searchQuery,
    sortBy,
    selectedOccasions,
    selectedFabrics,
    selectedPatterns,
    selectedSizes,
    selectedColours,
    priceRange,
  ]);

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

  const activeFilterCount =
    (selectedCategory !== "all" && !fixedCategory ? 1 : 0) +
    (searchQuery ? 1 : 0) +
    selectedOccasions.length +
    selectedFabrics.length +
    selectedPatterns.length +
    selectedSizes.length +
    selectedColours.length +
    (priceRange[1] < 40000 ? 1 : 0);

  const defaultBreadcrumbs: BreadcrumbItem[] = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
  ];

  return (
    <div className="flex flex-col font-sans bg-ivory/30 min-h-screen">
      {/* Header Banner */}
      <div className="bg-charcoal text-white py-8 sm:py-12 border-b border-beige-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-4">
            <Breadcrumbs
              items={breadcrumbItems || defaultBreadcrumbs}
              className="text-ivory-dark/70"
            />
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs uppercase tracking-widest text-gold font-medium block mb-1">
                {subtitle}
              </span>
              <h1 className="font-serif text-2xl sm:text-4xl text-ivory font-normal">
                {title}
              </h1>
              <p className="text-xs sm:text-sm text-ivory-dark/80 font-light mt-2 max-w-2xl">
                {description}
              </p>
            </div>

            {/* Live Count */}
            <div className="shrink-0 bg-white/5 border border-white/10 px-3 py-1.5 backdrop-blur-xs self-start md:self-auto">
              <span className="text-xs text-gold-light font-medium tracking-wide">
                {isLoading ? "Searching..." : `${products.length} Designs Found`}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 w-full">
        {/* Category Pills (if not fixed category) */}
        {!fixedCategory && categories.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 scrollbar-none border-b border-beige-border/60">
            <button
              onClick={() => setSelectedCategory("all")}
              className={cn(
                "px-4 py-2 text-xs uppercase tracking-wider font-semibold whitespace-nowrap transition-colors border",
                selectedCategory === "all"
                  ? "bg-wine text-white border-wine"
                  : "bg-white text-charcoal-700 border-beige-border hover:border-charcoal/40"
              )}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.slug)}
                className={cn(
                  "px-4 py-2 text-xs uppercase tracking-wider font-semibold whitespace-nowrap transition-colors border flex items-center gap-1.5",
                  selectedCategory === cat.slug
                    ? "bg-wine text-white border-wine"
                    : "bg-white text-charcoal-700 border-beige-border hover:border-charcoal/40"
                )}
              >
                <span>{cat.name}</span>
                <span className="text-[10px] opacity-75">({cat.itemCount})</span>
              </button>
            ))}
          </div>
        )}

        {/* Action Controls Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 border border-beige-border mb-6 shadow-xs">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search silk, zardozi, sherwani, blue..."
              className="w-full bg-ivory/60 border border-beige-border text-xs pl-9 pr-8 py-2 text-charcoal focus:outline-none focus:border-wine"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-charcoal-400 hover:text-charcoal"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            {/* Mobile Filter Trigger */}
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden flex items-center gap-1.5 px-3 py-2 bg-ivory border border-beige-border text-xs font-semibold text-charcoal hover:border-charcoal"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-wine text-white text-[10px] flex items-center justify-center font-bold ml-0.5">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Sort Selector */}
            <div className="w-40 sm:w-48">
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                options={[
                  { label: "Newest Additions", value: "newest" },
                  { label: "Price: Low to High", value: "price-asc" },
                  { label: "Price: High to Low", value: "price-desc" },
                  { label: "Featured Outfits", value: "featured" },
                ]}
              />
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-[11px] uppercase tracking-wider text-charcoal-400 font-semibold mr-1">
              Active Filters:
            </span>

            {searchQuery && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-beige text-xs text-charcoal">
                Search: &quot;{searchQuery}&quot;
                <button onClick={() => setSearchQuery("")}>
                  <X className="w-3 h-3 text-charcoal-400 hover:text-wine" />
                </button>
              </span>
            )}

            {selectedFabrics.map((fab) => (
              <span
                key={fab}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-beige text-xs text-charcoal"
              >
                Fabric: {fab}
                <button
                  onClick={() =>
                    setSelectedFabrics((prev) => prev.filter((f) => f !== fab))
                  }
                >
                  <X className="w-3 h-3 text-charcoal-400 hover:text-wine" />
                </button>
              </span>
            ))}

            {selectedSizes.map((sz) => (
              <span
                key={sz}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-beige text-xs text-charcoal"
              >
                Size: {sz}
                <button
                  onClick={() =>
                    setSelectedSizes((prev) => prev.filter((s) => s !== sz))
                  }
                >
                  <X className="w-3 h-3 text-charcoal-400 hover:text-wine" />
                </button>
              </span>
            ))}

            {priceRange[1] < 40000 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-beige text-xs text-charcoal">
                Max ₹{priceRange[1].toLocaleString("en-IN")}
                <button onClick={() => setPriceRange([0, 40000])}>
                  <X className="w-3 h-3 text-charcoal-400 hover:text-wine" />
                </button>
              </span>
            )}

            <button
              onClick={clearAllFilters}
              className="text-xs text-wine font-semibold hover:underline flex items-center gap-1 ml-2"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset All</span>
            </button>
          </div>
        )}

        {/* Main Grid Section (Sidebar Filters + Products Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Filter Sidebar (3 cols) */}
          <div className="hidden lg:block lg:col-span-3 bg-white p-5 border border-beige-border shadow-xs sticky top-24">
            <FilterControls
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
          </div>

          {/* Products Grid (9 cols) */}
          <div className="lg:col-span-9">
            {isLoading ? (
              <ProductGridSkeleton count={8} />
            ) : products.length === 0 ? (
              <EmptyState
                title="No matching traditional outfits found"
                description="Try adjusting your filters, clearing the search query, or selecting a broader price range."
                actionText="Clear All Filters"
                onActionClick={clearAllFilters}
              />
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      <Drawer
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        title="Refine Catalogue"
        position="left"
      >
        <div className="p-4">
          <FilterControls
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

          <div className="mt-6 pt-4 border-t border-beige-border">
            <button
              onClick={() => setIsMobileFilterOpen(false)}
              className="w-full py-3 bg-wine text-white text-xs font-bold uppercase tracking-wider text-center"
            >
              Apply Filters ({products.length} Results)
            </button>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
