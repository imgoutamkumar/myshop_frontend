import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { skipToken } from "@reduxjs/toolkit/query";
import {
  ArrowUpDown,
  Check,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";

import ProductShopPagination from "@/components/shop/pagination";
import ProductCard from "@/components/shop/productCard";
import SidebarFilter from "@/components/shop/sidebarFilter";
import AbstractCuteBackground from "@/components/shop/AbstractCuteBackground";
import { useGetProductsQuery } from "@/redux/services/productApi";
import allProductsData from "@/mockdata/allProducts.json";
import type { ProductDetailData } from "@/pages/shop/productDetails";

// Flip to `false` when switching fully to your Go REST API
const USE_MOCK_DATA = true;

export interface ProductFilters {
  brands: string[];
  price: [number, number];
  discount: number;
}

type SortOption = "featured" | "newest" | "price_asc" | "price_desc" | "rating";

const DEFAULT_FILTERS: ProductFilters = {
  brands: [],
  price: [0, 5000],
  discount: 0,
};

const SORT_OPTIONS: { value: SortOption; label: string; shortLabel: string }[] = [
  { value: "featured", label: "Featured Picks", shortLabel: "Featured" },
  { value: "newest", label: "Newest Drops", shortLabel: "Newest" },
  { value: "price_asc", label: "Price: Low to High", shortLabel: "Price ↑" },
  { value: "price_desc", label: "Price: High to Low", shortLabel: "Price ↓" },
  { value: "rating", label: "Top Rated", shortLabel: "Top Rated" },
];

const mockProducts = allProductsData as ProductDetailData[];

const ProductGridSkeleton = () => (
  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
    {Array.from({ length: 6 }).map((_, idx) => (
      <div
        key={idx}
        className="rounded-[1.5rem] sm:rounded-[1.75rem] bg-[#FFF6F9]/85 border border-[#E8B7C7] p-2.5 sm:p-3 shadow-[0_8px_24px_rgba(166,64,98,0.1)]"
      >
        <div className="aspect-[4/5] rounded-[1.15rem] sm:rounded-[1.25rem] bg-gradient-to-r from-[#F6D5E0] via-[#FCEBF0] to-[#F6D5E0] animate-pulse" />
        <div className="mt-3 space-y-2 px-1">
          <div className="h-2.5 w-1/3 rounded-full bg-[#F2CEDB] animate-pulse" />
          <div className="h-3.5 w-4/5 rounded-full bg-[#F2CEDB] animate-pulse" />
          <div className="h-3.5 w-1/3 rounded-full bg-[#F2CEDB] animate-pulse" />
        </div>
      </div>
    ))}
  </div>
);

const AllProducts = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);

  const initialCategory = searchParams.get("category") ?? "All";
  const initialSort =
    (searchParams.get("sort") as SortOption | null) ?? "featured";

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState<SortOption>(initialSort);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(12);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [mobileSortOpen, setMobileSortOpen] = useState(false);

  const [filters, setFilters] = useState<ProductFilters>(DEFAULT_FILTERS);

  // Debounce search so API queries don't fire on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
    }, 280);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Auto-focus mobile search bar when expanded
  useEffect(() => {
    if (mobileSearchOpen) {
      mobileSearchInputRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  // Lock body scroll & handle Escape when a mobile sheet is open
  useEffect(() => {
    const isSheetOpen = mobileFilterOpen || mobileSortOpen;
    if (!isSheetOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileFilterOpen(false);
        setMobileSortOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileFilterOpen, mobileSortOpen]);

  // Reset to page 1 whenever filters, search, category, or sort change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, selectedCategory, sortBy, filters]);

  // Memoize API query params so RTK Query doesn't refetch unnecessarily
  const queryParams = useMemo(
    () => ({
      page,
      limit,
      searchTerm: debouncedSearch,
      brands: filters.brands,
      discount: filters.discount,
      minPrice: filters.price[0],
      maxPrice: filters.price[1],
    }),
    [page, limit, debouncedSearch, filters]
  );

  // Skips network call while USE_MOCK_DATA is true
  const { data, isLoading, isFetching } = useGetProductsQuery(
    USE_MOCK_DATA ? skipToken : queryParams
  );

  // Normalize API products once (avoids TS2322/TS2352 until productApi's Product type is aligned)
  const apiProducts = useMemo(
    () => ((data?.data ?? []) as unknown as ProductDetailData[]),
    [data?.data]
  );

  // Dynamic category pills
  const categories = useMemo(() => {
    const source: ProductDetailData[] = USE_MOCK_DATA
      ? mockProducts
      : apiProducts;
    const unique = new Set<string>();
    source.forEach((p) => {
      if (p.category) unique.add(p.category);
    });
    return ["All", ...Array.from(unique)];
  }, [apiProducts]);

  // Client-side filter + sort for mock data; direct API payload when live
  const { displayedProducts, totalCount } = useMemo(() => {
    if (!USE_MOCK_DATA) {
      return {
        displayedProducts: apiProducts,
        totalCount: data?.total ?? apiProducts.length,
      };
    }

    const query = debouncedSearch.toLowerCase();

    const filtered = mockProducts.filter((product) => {
      const primaryVariant = product.variants?.[0];
      const price = primaryVariant?.final_price ?? product.base_price ?? 0;
      const discount = primaryVariant?.discount_percent ?? 0;

      if (
        selectedCategory !== "All" &&
        product.category?.toLowerCase() !== selectedCategory.toLowerCase()
      ) {
        return false;
      }

      if (query) {
        const haystack = [
          product.name,
          product.short_description,
          product.brand?.name,
          product.category,
          product.tag,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      if (
        filters.brands.length > 0 &&
        !filters.brands.some(
          (b) => b.toLowerCase() === (product.brand?.name ?? "").toLowerCase()
        )
      ) {
        return false;
      }

      if (price < filters.price[0] || price > filters.price[1]) {
        return false;
      }

      if (filters.discount > 0 && discount < filters.discount) {
        return false;
      }

      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      const priceA = a.variants?.[0]?.final_price ?? a.base_price ?? 0;
      const priceB = b.variants?.[0]?.final_price ?? b.base_price ?? 0;

      if (sortBy === "price_asc") return priceA - priceB;
      if (sortBy === "price_desc") return priceB - priceA;
      if (sortBy === "rating") return (b.rating ?? 0) - (a.rating ?? 0);
      if (sortBy === "newest") {
        return (
          new Date(b.created_at ?? 0).getTime() -
          new Date(a.created_at ?? 0).getTime()
        );
      }
      return 0;
    });

    const start = (page - 1) * limit;
    return {
      displayedProducts: sorted.slice(start, start + limit),
      totalCount: sorted.length,
    };
  }, [
    apiProducts,
    data?.total,
    debouncedSearch,
    selectedCategory,
    filters,
    sortBy,
    page,
    limit,
  ]);

  const hasCustomPrice = filters.price[0] > 0 || filters.price[1] < 5000;
  const sidebarFilterCount =
    filters.brands.length +
    (filters.discount > 0 ? 1 : 0) +
    (hasCustomPrice ? 1 : 0);

  const totalActiveFilters =
    sidebarFilterCount +
    (selectedCategory !== "All" ? 1 : 0) +
    (debouncedSearch ? 1 : 0);

  const currentSortMeta =
    SORT_OPTIONS.find((o) => o.value === sortBy) ?? SORT_OPTIONS[0];

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    const next = new URLSearchParams(searchParams);
    if (category === "All") {
      next.delete("category");
    } else {
      next.set("category", category);
    }
    setSearchParams(next, { replace: true });
  };

  const handleResetAll = () => {
    setFilters(DEFAULT_FILTERS);
    setSearchTerm("");
    setSelectedCategory("All");
    setSortBy("featured");
    setMobileSearchOpen(false);
    setSearchParams({}, { replace: true });
  };

  const handleRemoveBrand = (brand: string) => {
    setFilters((prev) => ({
      ...prev,
      brands: prev.brands.filter((b) => b !== brand),
    }));
  };

  const handleProductCardClick = (productId: string, variantId?: string) => {
    if (!productId) return;
    if (variantId) {
      navigate(`/shop/product/${productId}?v=${variantId}`);
    } else {
      navigate(`/shop/product/${productId}`);
    }
  };

  const showLoader = !USE_MOCK_DATA && (isLoading || isFetching);

  return (
    <div className="relative min-h-screen w-full text-[#3E2329] font-['Quicksand',sans-serif] overflow-x-clip selection:bg-[#E79BB4] selection:text-[#3E2329]">
      {/* Hide horizontal scrollbar cleanly on swipeable category pills */}
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <AbstractCuteBackground />

      {/* Warm Dusty-Rose Atmospheric Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#F9DFEA]/70 via-[#F5D2DF]/55 to-[#F1C5D5]/70"
      />

      <div className="relative z-10 max-w-[1520px] mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-6 pb-20">
        {/* ==================== COMPACT RESPONSIVE HEADER ==================== */}
        <section className="bg-[#FFF6F9]/90 backdrop-blur-md border border-[#E8B7C7] rounded-[1.5rem] sm:rounded-[2.25rem] p-3.5 sm:p-6 lg:p-7 shadow-[0_14px_38px_rgba(166,64,98,0.13)] mb-3.5 sm:mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-5">
            {/* Left: Title + Count (Ultra-compact on mobile, editorial on tablet/desktop) */}
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-0.5 mb-2 rounded-full bg-[#F8D7E3] border border-[#E3A6BA] text-[10px] font-bold tracking-widest uppercase text-[#9E385A]">
                  <Sparkles className="w-3 h-3" />
                  boutique catalog
                </span>
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <h1 className="text-xl sm:text-3xl lg:text-[2.15rem] font-serif font-semibold text-[#3E2329] tracking-tight truncate">
                    {selectedCategory === "All"
                      ? "Explore All Pieces"
                      : selectedCategory}
                  </h1>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F8D7E3] text-[11px] font-bold text-[#9E385A]">
                    {totalCount} {totalCount === 1 ? "piece" : "pieces"}
                  </span>
                </div>
              </div>

              {/* Mobile Quick Search Toggle Button (keeps header slim until tapped) */}
              <button
                type="button"
                onClick={() => setMobileSearchOpen((prev) => !prev)}
                aria-label={mobileSearchOpen ? "Close search" : "Search catalog"}
                aria-expanded={mobileSearchOpen}
                className={`lg:hidden shrink-0 size-10 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                  mobileSearchOpen || searchTerm
                    ? "bg-[#46242E] border-[#46242E] text-[#FFF5F8] shadow-sm"
                    : "bg-[#FFF9FB] border-[#E2ADC0] text-[#7A4B59] hover:bg-[#F8DCE6]"
                }`}
              >
                {mobileSearchOpen ? (
                  <X className="w-4 h-4" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Desktop Inline Search + Sort */}
            <div className="hidden lg:flex items-center gap-3">
              <div className="relative w-72 xl:w-80">
                <Search className="w-4 h-4 text-[#9E385A] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search tops, dresses, brands..."
                  aria-label="Search products"
                  className="w-full pl-10 pr-9 py-2.5 rounded-full bg-[#FFF9FB] border border-[#E2ADC0] text-sm text-[#3E2329] placeholder:text-[#9E7883] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/35 focus:border-[#C8557A] transition-all shadow-xs"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C6570] hover:text-[#3E2329] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="relative flex items-center">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#9E385A] absolute left-3.5 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort products"
                  className="appearance-none pl-9 pr-8 py-2.5 rounded-full bg-[#FFF9FB] border border-[#E2ADC0] text-sm font-semibold text-[#4A2B33] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/35 focus:border-[#C8557A] transition-all cursor-pointer shadow-xs"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Expandable Mobile/Tablet Search Bar (only occupies space when active) */}
          {(mobileSearchOpen || Boolean(searchTerm)) && (
            <div className="lg:hidden mt-3 animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="relative">
                <Search className="w-4 h-4 text-[#9E385A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={mobileSearchInputRef}
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search tops, dresses, brands..."
                  aria-label="Search products"
                  className="w-full pl-10 pr-9 py-2.5 rounded-full bg-[#FFF9FB] border border-[#E2ADC0] text-sm text-[#3E2329] placeholder:text-[#9E7883] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/35 focus:border-[#C8557A] transition-all"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C6570] hover:text-[#3E2329] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Horizontal Swipeable Category Pills */}
          {categories.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-3 mt-3 sm:pt-4 sm:mt-4 border-t border-[#E8B8C8]/75">
              {categories.map((cat) => {
                const isActive =
                  selectedCategory.toLowerCase() === cat.toLowerCase();
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`shrink-0 px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#46242E] text-[#FFF5F8] shadow-sm ring-2 ring-[#C8557A]/30"
                        : "bg-[#F8DCE6] text-[#6E4450] hover:bg-[#F3CAD8]"
                    }`}
                  >
                    {cat === "All" ? "✿ All" : cat}
                  </button>
                );
              })}

              {totalActiveFilters > 0 && (
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="hidden lg:inline-flex shrink-0 ml-auto items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFF9FB] border border-[#E2ADC0] text-xs font-semibold text-[#A63D60] hover:bg-[#F8DCE6] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset All
                </button>
              )}
            </div>
          )}
        </section>

        {/* ==================== MOBILE & TABLET STICKY ACTION BAR ==================== */}
        <div className="lg:hidden sticky top-2 z-30 mb-4">
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-full bg-[#FFF6F9]/92 backdrop-blur-md border border-[#E6B2C3] shadow-[0_10px_28px_rgba(148,52,85,0.16)]">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="inline-flex items-center justify-center gap-2 py-2 px-3 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white text-xs sm:text-sm font-bold shadow-xs active:scale-[0.98] transition-all cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter</span>
              {sidebarFilterCount > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] leading-none rounded-full bg-white text-[#9E385A] font-extrabold">
                  {sidebarFilterCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileSortOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full bg-[#F8DCE6] text-[#4A2B33] text-xs sm:text-sm font-bold hover:bg-[#F3CAD8] active:scale-[0.98] transition-all cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-[#A63D60]" />
              <span className="truncate">{currentSortMeta.shortLabel}</span>
            </button>
          </div>
        </div>

        {/* ==================== ACTIVE FILTER CHIPS (SHOWN ONLY WHEN APPLIED) ==================== */}
        {(filters.brands.length > 0 || hasCustomPrice || filters.discount > 0) && (
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {filters.brands.map((brand) => (
              <button
                key={brand}
                type="button"
                onClick={() => handleRemoveBrand(brand)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF6F9] border border-[#DF9FB5] text-xs font-semibold text-[#5C313E] hover:bg-[#F8DCE6] transition-colors cursor-pointer"
              >
                <span>{brand}</span>
                <X className="w-3 h-3 text-[#B54368]" />
              </button>
            ))}

            {hasCustomPrice && (
              <button
                type="button"
                onClick={() =>
                  setFilters((prev) => ({ ...prev, price: [0, 5000] }))
                }
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF6F9] border border-[#DF9FB5] text-xs font-semibold text-[#5C313E] hover:bg-[#F8DCE6] transition-colors cursor-pointer"
              >
                <span>
                  ₹{filters.price[0]} – ₹{filters.price[1]}
                </span>
                <X className="w-3 h-3 text-[#B54368]" />
              </button>
            )}

            {filters.discount > 0 && (
              <button
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, discount: 0 }))}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF6F9] border border-[#DF9FB5] text-xs font-semibold text-[#5C313E] hover:bg-[#F8DCE6] transition-colors cursor-pointer"
              >
                <span>{filters.discount}%+ off</span>
                <X className="w-3 h-3 text-[#B54368]" />
              </button>
            )}

            <button
              type="button"
              onClick={handleResetAll}
              className="text-xs font-bold text-[#A63D60] hover:underline px-1.5 cursor-pointer"
            >
              Clear all
            </button>
          </div>
        )}

        {/* ==================== MAIN SPLIT LAYOUT ==================== */}
        <div className="flex flex-col lg:flex-row items-start gap-6 xl:gap-7">
          {/* Desktop Sticky Sidebar Filter */}
          <aside className="hidden lg:block w-[250px] xl:w-[260px] shrink-0 sticky top-24">
            <div className="bg-[#FFF6F9]/90 backdrop-blur-md border border-[#E8B7C7] rounded-[2rem] p-5 shadow-[0_14px_38px_rgba(166,64,98,0.13)]">
              <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-[#E8B8C8]">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-[#3E2329]">
                  <SlidersHorizontal className="w-4 h-4 text-[#B54368]" />
                  Refine Pieces
                </span>
                {sidebarFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setFilters(DEFAULT_FILTERS)}
                    className="text-xs font-semibold text-[#A63D60] hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>

              <SidebarFilter filters={filters} setFilters={setFilters} />
            </div>
          </aside>

          {/* Product Grid & Pagination */}
          <main className="flex-1 w-full min-w-0 flex flex-col justify-between min-h-[60vh]">
            {showLoader ? (
              <ProductGridSkeleton />
            ) : displayedProducts.length === 0 ? (
              <div className="bg-[#FFF6F9]/90 backdrop-blur-md border border-[#E8B7C7] rounded-[2rem] p-8 sm:p-12 text-center shadow-[0_14px_38px_rgba(166,64,98,0.12)]">
                <span className="inline-block px-3.5 py-1 mb-3 rounded-full bg-[#F8D7E3] border border-[#E3A6BA] text-[11px] font-bold uppercase tracking-widest text-[#9E385A]">
                  ✿ no matches found
                </span>
                <h2 className="text-xl sm:text-2xl font-serif font-semibold text-[#3E2329] mb-2">
                  Nothing matches those filters yet
                </h2>
                <p className="text-xs sm:text-sm text-[#6E4D55] max-w-md mx-auto mb-6">
                  Try widening your price range, clearing a brand filter, or
                  browsing another category.
                </p>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] hover:from-[#BF4B70] hover:to-[#9C3557] text-white text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5 lg:gap-6">
                {displayedProducts.map((product) => (
                  <div key={product.id} className="min-w-0 w-full flex justify-center">
                    <ProductCard
                      product={product}
                      handleCardClick={() =>
                        handleProductCardClick(
                          product.id,
                          product.variants?.[0]?.id
                        )
                      }
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Compact Pagination Bar */}
            {totalCount > 0 && (
              <div className="mt-8 sm:mt-10 bg-[#FFF6F9]/90 backdrop-blur-md border border-[#E8B7C7] rounded-[1.5rem] sm:rounded-[1.75rem] px-3 py-3 sm:px-5 sm:py-4 shadow-[0_10px_28px_rgba(166,64,98,0.11)]">
                <ProductShopPagination
                  page={page}
                  limit={limit}
                  total={totalCount}
                  setPage={setPage}
                  setLimit={setLimit}
                />
              </div>
            )}
          </main>
        </div>
      </div>

      {/* ==================== MOBILE/TABLET FILTER SHEET ==================== */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex items-end sm:items-stretch sm:justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
        >
          <div
            onClick={() => setMobileFilterOpen(false)}
            className="fixed inset-0 bg-[#3E2329]/50 backdrop-blur-xs animate-in fade-in duration-200"
          />

          <div className="relative z-10 w-full sm:w-[360px] max-h-[84dvh] sm:max-h-full sm:h-full rounded-t-[2rem] sm:rounded-t-none sm:rounded-l-[2rem] bg-[#FFF6F9] border-t sm:border-t-0 sm:border-l border-[#E8B7C7] shadow-2xl flex flex-col animate-in slide-in-from-bottom sm:slide-in-from-right duration-300">
            {/* Mobile Drag Handle */}
            <div className="sm:hidden flex justify-center pt-2.5 pb-1">
              <span className="w-10 h-1 rounded-full bg-[#DFB0C0]" />
            </div>

            {/* Sticky Sheet Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E8B8C8]">
              <span className="inline-flex items-center gap-2 text-base font-serif font-semibold text-[#3E2329]">
                <SlidersHorizontal className="w-4 h-4 text-[#B54368]" />
                Filter Catalog
              </span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="size-8 rounded-full bg-[#F8DCE6] text-[#5C3640] flex items-center justify-center hover:bg-[#F2C7D7] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Filter Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <SidebarFilter filters={filters} setFilters={setFilters} />
            </div>

            {/* Sticky Sheet Footer */}
            <div className="px-5 py-4 border-t border-[#E8B8C8] bg-[#FFF6F9] flex gap-3">
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="flex-1 py-3 rounded-full bg-[#F8DCE6] text-[#6E4450] text-xs sm:text-sm font-bold hover:bg-[#F3CAD8] transition-colors cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="flex-[1.5] py-3 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white text-xs sm:text-sm font-bold shadow-md active:scale-[0.98] transition-all cursor-pointer"
              >
                Show {totalCount} {totalCount === 1 ? "Piece" : "Pieces"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MOBILE/TABLET SORT BOTTOM SHEET ==================== */}
      {mobileSortOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex items-end"
          role="dialog"
          aria-modal="true"
          aria-label="Sort products"
        >
          <div
            onClick={() => setMobileSortOpen(false)}
            className="fixed inset-0 bg-[#3E2329]/50 backdrop-blur-xs animate-in fade-in duration-200"
          />

          <div className="relative z-10 w-full rounded-t-[2rem] bg-[#FFF6F9] border-t border-[#E8B7C7] px-5 pt-2.5 pb-6 shadow-2xl animate-in slide-in-from-bottom duration-250">
            <div className="flex justify-center pb-2">
              <span className="w-10 h-1 rounded-full bg-[#DFB0C0]" />
            </div>

            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E8B8C8]">
              <span className="inline-flex items-center gap-2 text-base font-serif font-semibold text-[#3E2329]">
                <ArrowUpDown className="w-4 h-4 text-[#B54368]" />
                Sort Pieces
              </span>
              <button
                type="button"
                onClick={() => setMobileSortOpen(false)}
                aria-label="Close sort options"
                className="size-8 rounded-full bg-[#F8DCE6] text-[#5C3640] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {SORT_OPTIONS.map((opt) => {
                const isSelected = sortBy === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setSortBy(opt.value);
                      setMobileSortOpen(false);
                    }}
                    className={`flex items-center justify-between w-full px-4 py-3 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[#46242E] text-[#FFF5F8] shadow-sm"
                        : "bg-[#FFF9FB] border border-[#E8B7C7] text-[#4A2B33] hover:bg-[#F8DCE6]"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {isSelected && <Check className="w-4 h-4 text-[#FF9EB8]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllProducts;