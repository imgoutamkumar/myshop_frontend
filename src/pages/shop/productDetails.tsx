import { useEffect, useMemo, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { skipToken } from "@reduxjs/toolkit/query";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";

import { useGetProductByIdQuery } from "@/redux/services/productApi";
import RenderAttributes from "@/components/shop/RenderAttributes";
import AbstractCuteBackground from "@/components/shop/AbstractCuteBackground";
import allProductsData from "@/mockdata/allProducts.json";

// Flip to `false` when switching fully to your Go REST API
const USE_MOCK_DATA = true;

export interface ProductImage {
  id: string;
  url: string;
  is_primary?: boolean;
}

export interface ProductVariant {
  id: string;
  sku: string;
  price: number;
  discount_percent: number;
  original_price: number;
  final_price: number;
  stock: number;
  Status: string;
  attribute_groups?: {
    size?: string;
    color?: string;
    [key: string]: string | undefined;
  };
  images: ProductImage[];
}

export interface ProductDetailData {
  id: string;
  name: string;
  short_description?: string;
  description?: string;
  category?: string;
  tag?: string;
  rating?: number;
  review_count?: number;
  base_price: number;
  currency: string;
  brand?: { id: string; name: string };
  highlights?: string[];
  fabric_care?: string;
  delivery_estimate?: string;
  variants: ProductVariant[];
  created_at?: string;
  is_wishlisted?: boolean;
}

const mockProducts = allProductsData as ProductDetailData[];

const COLOR_SWATCH_MAP: Record<string, string> = {
  red: "#C84B5C",
  blue: "#4D73A8",
  "light blue": "#82AED9",
  yellow: "#E6BC53",
  black: "#2C2226",
  white: "#FAF5F2",
  pink: "#DC7A9B",
  green: "#6A9E7D",
  grey: "#848A94",
  beige: "#D4BD96",
  charcoal: "#3F3C42",
};

const formatCurrency = (amount: number, currency = "INR") => {
  const symbol = currency === "USD" ? "$" : "₹";
  return `${symbol}${amount.toLocaleString("en-IN")}`;
};

const ProductSkeleton = () => (
  <div className="relative min-h-screen w-full bg-[#F8E2E9]/70 text-[#3E2329] font-['Quicksand',sans-serif]">
    <AbstractCuteBackground />
    <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="h-5 w-48 rounded-full bg-[#F2CED9]/80 animate-pulse mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-7 h-[520px] rounded-[2.25rem] bg-gradient-to-r from-[#F6D5E0] via-[#FCEBF0] to-[#F6D5E0] animate-pulse border border-[#E6B2C3]" />
        <div className="lg:col-span-5 space-y-5">
          <div className="h-8 w-2/3 rounded-full bg-[#F5D3DE] animate-pulse" />
          <div className="h-12 w-full rounded-2xl bg-[#F5D3DE] animate-pulse" />
          <div className="h-28 w-full rounded-3xl bg-[#F5D3DE] animate-pulse" />
          <div className="h-14 w-full rounded-full bg-[#F5D3DE] animate-pulse" />
        </div>
      </div>
    </div>
  </div>
);

const ProductDetails = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { productId } = useParams<{ productId: string }>();
  const variantId = searchParams.get("v");

  // Skips network call while USE_MOCK_DATA is true
  const { data, isLoading, isFetching } = useGetProductByIdQuery(
    !USE_MOCK_DATA && productId ? productId : skipToken
  );

  const product: ProductDetailData | undefined = useMemo(() => {
    if (!USE_MOCK_DATA) {
      return (data?.data ?? data) as ProductDetailData | undefined;
    }
    if (!productId) return mockProducts[0];

    // Supports both `/shop/product/p1` and static numeric links `/shop/product/1`
    return (
      mockProducts.find((item) => item.id === productId) ??
      mockProducts.find((item) => item.id === `p${productId}`)
    );
  }, [data, productId]);

  const variants = product?.variants ?? [];

  // Fallback cleanly to variants[0] when `?v=` is absent or unrecognized
  const selectedVariant = useMemo(() => {
    if (!variants.length) return null;
    if (variantId) {
      const exact = variants.find((v) => v.id === variantId);
      if (exact) return exact;
    }
    return variants[0];
  }, [variants, variantId]);

  const variantImages = selectedVariant?.images ?? [];

  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addedToBag, setAddedToBag] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeTab, setActiveTab] = useState<"about" | "care" | "specs">("about");

  // Reset gallery & quantity when switching products
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setActiveImgIndex(0);
    setQuantity(1);
    setAddedToBag(false);
    setIsWishlisted(Boolean(product?.is_wishlisted));
  }, [product?.id, product?.is_wishlisted]);

  // Reset active thumbnail when variant changes
  useEffect(() => {
    const primaryIdx = variantImages.findIndex((img) => img.is_primary);
    setActiveImgIndex(primaryIdx >= 0 ? primaryIdx : 0);
    setQuantity(1);
  }, [selectedVariant?.id, variantImages.length]);

  // Extract unique color & size options across all variants
  const availableColors = useMemo(() => {
    const seen = new Set<string>();
    variants.forEach((v) => {
      if (v.attribute_groups?.color) seen.add(v.attribute_groups.color);
    });
    return Array.from(seen);
  }, [variants]);

  const availableSizes = useMemo(() => {
    const seen = new Set<string>();
    variants.forEach((v) => {
      if (v.attribute_groups?.size) seen.add(v.attribute_groups.size);
    });
    return Array.from(seen);
  }, [variants]);

  const relatedProducts = useMemo(
    () => mockProducts.filter((item) => item.id !== product?.id).slice(0, 4),
    [product?.id]
  );

  const selectVariant = (variant: ProductVariant) => {
    if (!product) return;
    navigate(`/shop/product/${product.id}?v=${variant.id}`, { replace: true });
  };

  const handleSelectColor = (color: string) => {
    const currentSize = selectedVariant?.attribute_groups?.size;
    const exact = variants.find(
      (v) =>
        v.attribute_groups?.color === color &&
        v.attribute_groups?.size === currentSize
    );
    const fallback = variants.find((v) => v.attribute_groups?.color === color);
    if (exact || fallback) selectVariant((exact ?? fallback)!);
  };

  const handleSelectSize = (size: string) => {
    const currentColor = selectedVariant?.attribute_groups?.color;
    const exact = variants.find(
      (v) =>
        v.attribute_groups?.size === size &&
        v.attribute_groups?.color === currentColor
    );
    const fallback = variants.find((v) => v.attribute_groups?.size === size);
    if (exact || fallback) selectVariant((exact ?? fallback)!);
  };

  const handlePrevImage = () => {
    if (variantImages.length <= 1) return;
    setActiveImgIndex((prev) =>
      prev === 0 ? variantImages.length - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    if (variantImages.length <= 1) return;
    setActiveImgIndex((prev) =>
      prev === variantImages.length - 1 ? 0 : prev + 1
    );
  };

  const handleAddToBag = () => {
    if (!selectedVariant || selectedVariant.stock <= 0) return;
    // Wire your RTK Query cart mutation here later:
    // addToCart({ product_id: product.id, variant_id: selectedVariant.id, quantity })
    setAddedToBag(true);
    setTimeout(() => setAddedToBag(false), 1800);
  };

  const handleBuyNow = () => {
    if (!selectedVariant || selectedVariant.stock <= 0) return;
    handleAddToBag();
    navigate("/shop/checkout");
  };

  const handleShare = async () => {
    try {
      if (navigator.share && product) {
        await navigator.share({
          title: product.name,
          text: product.short_description,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 1800);
      }
    } catch {
      // User dismissed share sheet
    }
  };

  if (!USE_MOCK_DATA && (isLoading || isFetching)) {
    return <ProductSkeleton />;
  }

  if (!product || !selectedVariant) {
    return (
      <div className="relative min-h-[70vh] flex items-center justify-center px-4 text-[#3E2329] font-['Quicksand',sans-serif]">
        <AbstractCuteBackground />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#F8DCE6]/70 via-[#F4CEDB]/55 to-[#F2C7D6]/70"
        />
        <div className="relative z-10 max-w-md w-full text-center bg-[#FFF5F8]/90 backdrop-blur-md border border-[#E6B2C3] rounded-[2.25rem] p-10 shadow-[0_18px_45px_rgba(168,68,101,0.2)]">
          <span className="inline-block px-3.5 py-1 mb-4 rounded-full bg-[#F7D4E0] border border-[#E5A9BC] text-xs font-semibold tracking-widest uppercase text-[#A33D60]">
            ✿ oops!
          </span>
          <h1 className="text-2xl font-serif text-[#3E2329] mb-2">
            Piece Not Found
          </h1>
          <p className="text-sm text-[#724F58] mb-6">
            This boutique piece might have wandered off or sold out.
          </p>
          <Link
            to="/shop/home"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#CF5B80] to-[#B04266] hover:from-[#BF4B70] hover:to-[#9C3557] text-white text-sm font-semibold shadow-md transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Boutique
          </Link>
        </div>
      </div>
    );
  }

  const displayedImg = variantImages[activeImgIndex]?.url ?? "";
  const rating = product.rating ?? 4.7;
  const reviewCount = product.review_count ?? 42;
  const inStock = selectedVariant.stock > 0;
  const isLowStock =
    selectedVariant.stock > 0 &&
    (selectedVariant.stock <= 10 ||
      selectedVariant.Status?.toLowerCase().includes("low"));
  const savings = Math.max(
    0,
    selectedVariant.original_price - selectedVariant.final_price
  );

  return (
    <div className="relative min-h-screen w-full text-[#3E2329] font-['Quicksand',sans-serif] overflow-x-clip selection:bg-[#E79BB4] selection:text-[#3E2329]">
      <AbstractCuteBackground />

      {/* Warm Dusty-Rose Atmospheric Wash (deepens the pastel backdrop without losing softness) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#F9DFEA]/70 via-[#F5D2DF]/55 to-[#F1C5D5]/70"
      />

      <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20">
        {/* Top Breadcrumb Bar */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center justify-between gap-3 mb-6 sm:mb-8"
        >
          <div className="flex items-center gap-2 text-xs sm:text-sm text-[#7C5661]">
            <Link
              to="/shop/home"
              className="hover:text-[#B54368] font-medium transition-colors"
            >
              Home
            </Link>
            <span aria-hidden="true" className="text-[#C793A4]">
              /
            </span>
            <Link
              to="/shop"
              className="hover:text-[#B54368] font-medium transition-colors"
            >
              {product.category || "Shop"}
            </Link>
            <span aria-hidden="true" className="text-[#C793A4]">
              /
            </span>
            <span className="text-[#3E2329] font-semibold truncate max-w-[180px] sm:max-w-xs">
              {product.name}
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#FFF5F8]/90 border border-[#E4AEBF] text-xs font-semibold text-[#6E4450] hover:bg-[#F8DCE6] hover:border-[#D48BA3] transition-all shadow-sm cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
        </nav>

        {/* Main Hero Showcase */}
        <section className="bg-[#FFF6F9]/88 backdrop-blur-md border border-[#E8B7C7] rounded-[2.25rem] sm:rounded-[2.75rem] p-4 sm:p-6 lg:p-10 shadow-[0_20px_50px_rgba(166,64,98,0.16)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* LEFT COLUMN: Gallery */}
            <div className="lg:col-span-7 flex flex-col sm:flex-row gap-3.5 sm:gap-4 lg:sticky lg:top-24">
              {/* Thumbnails (Left on tablet/desktop, Bottom on mobile) */}
              {variantImages.length > 1 && (
                <div className="flex sm:flex-col gap-3 order-2 sm:order-1 overflow-x-auto sm:overflow-y-auto sm:max-h-[600px] pb-1 sm:pb-0 sm:pr-1">
                  {variantImages.map((img, idx) => {
                    const isSelected = idx === activeImgIndex;
                    return (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => setActiveImgIndex(idx)}
                        aria-label={`View image ${idx + 1}`}
                        className={`relative shrink-0 w-20 h-24 sm:w-[88px] sm:h-28 rounded-2xl overflow-hidden bg-[#F7DCE6] transition-all duration-300 cursor-pointer ${
                          isSelected
                            ? "ring-2 ring-[#C8557A] ring-offset-2 ring-offset-[#FFF6F9] shadow-md scale-[1.02]"
                            : "border border-[#E5B3C3] opacity-75 hover:opacity-100 hover:border-[#C8557A]"
                        }`}
                      >
                        <img
                          src={img.url}
                          alt={`${product.name} thumbnail ${idx + 1}`}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Main Image Frame */}
              <div className="relative flex-1 order-1 sm:order-2 aspect-[4/5] sm:aspect-auto sm:h-[560px] lg:h-[620px] rounded-[2rem] overflow-hidden bg-[#F7DCE6] ring-4 ring-[#FCEBF0] border border-[#E7B5C6] shadow-[0_14px_36px_rgba(166,64,98,0.2)] group">
                {displayedImg ? (
                  <img
                    key={displayedImg}
                    src={displayedImg}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-sm text-[#845C67]">
                    No image available
                  </div>
                )}

                {/* Subtle bottom vignette so overlay badges stay crisp */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#3E2329]/25 to-transparent"
                />

                {/* Top-Left Badges */}
                <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                  {product.tag && (
                    <span className="rounded-full bg-[#4A2530]/85 backdrop-blur-md border border-white/20 px-3.5 py-1 text-[11px] font-semibold tracking-wider uppercase text-[#FFE6EE] shadow-md">
                      ✿ {product.tag}
                    </span>
                  )}
                  {selectedVariant.discount_percent > 0 && (
                    <span className="rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white px-3 py-1 text-[11px] font-semibold tracking-wide shadow-md">
                      -{selectedVariant.discount_percent}% OFF
                    </span>
                  )}
                </div>

                {/* Top-Right Floating Actions */}
                <div className="absolute top-4 right-4 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setIsWishlisted((prev) => !prev)}
                    aria-label={
                      isWishlisted ? "Remove from wishlist" : "Save to wishlist"
                    }
                    aria-pressed={isWishlisted}
                    className="size-10 rounded-full bg-[#FFF5F8]/95 backdrop-blur-md border border-[#E5B0C2] flex items-center justify-center shadow-md hover:scale-110 active:scale-95 transition-all cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 transition-colors ${
                        isWishlisted
                          ? "fill-[#D64B76] text-[#D64B76]"
                          : "text-[#5C3640]"
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label="Share product"
                    className="size-10 rounded-full bg-[#FFF5F8]/95 backdrop-blur-md border border-[#E5B0C2] flex items-center justify-center shadow-md hover:scale-110 active:scale-95 transition-all cursor-pointer"
                  >
                    {copiedLink ? (
                      <Check className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Share2 className="w-4 h-4 text-[#5C3640]" />
                    )}
                  </button>
                </div>

                {/* Image Navigation Arrows + Counter */}
                {variantImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevImage}
                      aria-label="Previous image"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 size-10 rounded-full bg-[#4A2530]/75 hover:bg-[#4A2530] text-white border border-white/25 flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextImage}
                      aria-label="Next image"
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 size-10 rounded-full bg-[#4A2530]/75 hover:bg-[#4A2530] text-white border border-white/25 flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>

                    <div className="absolute bottom-4 right-4 rounded-full bg-[#3E2329]/80 backdrop-blur-md border border-white/15 px-3 py-1 text-[11px] font-semibold tracking-widest text-[#FFE9F0]">
                      {activeImgIndex + 1} / {variantImages.length}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: Details & Buy Box */}
            <div className="lg:col-span-5 flex flex-col">
              {/* Brand & Stock Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F8D7E3] border border-[#E3A6BA] text-[11px] font-bold tracking-widest uppercase text-[#9E385A]">
                  ✦ {product.brand?.name || "Boutique Atelier"}
                </span>

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                    !inStock
                      ? "bg-rose-100 text-rose-700 border border-rose-300"
                      : isLowStock
                      ? "bg-amber-100/90 text-amber-800 border border-amber-300"
                      : "bg-emerald-100/80 text-emerald-800 border border-emerald-300"
                  }`}
                >
                  <span
                    className={`size-1.5 rounded-full ${
                      !inStock
                        ? "bg-rose-600"
                        : isLowStock
                        ? "bg-amber-600"
                        : "bg-emerald-600"
                    }`}
                  />
                  {!inStock
                    ? "Out of Stock"
                    : isLowStock
                    ? `Only ${selectedVariant.stock} left`
                    : "In Stock"}
                </span>
              </div>

              {/* Product Title & Short Summary */}
              <h1 className="text-2xl sm:text-3xl lg:text-[2.2rem] font-serif font-semibold text-[#3E2329] leading-tight tracking-tight">
                {product.name}
              </h1>

              {product.short_description && (
                <p className="mt-2.5 text-sm sm:text-base text-[#6E4D55] leading-relaxed">
                  {product.short_description}
                </p>
              )}

              {/* Rating Row */}
              <div className="flex items-center gap-2.5 mt-4">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(rating)
                          ? "fill-[#E59735] text-[#E59735]"
                          : "fill-[#F2CEDB] text-[#E3B1C2]"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-bold text-[#3E2329]">
                  {rating.toFixed(1)}
                </span>
                <span className="text-xs font-medium text-[#845C67]">
                  ({reviewCount} cozy reviews)
                </span>
              </div>

              {/* Price Card */}
              <div className="mt-6 rounded-[1.5rem] bg-gradient-to-br from-[#FBE6EE] to-[#F6D7E3] border border-[#E5AFC1] p-4 sm:p-5 shadow-inner">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-3xl font-bold text-[#3E2329] tracking-tight">
                    {formatCurrency(
                      selectedVariant.final_price,
                      product.currency
                    )}
                  </span>

                  {selectedVariant.original_price >
                    selectedVariant.final_price && (
                    <span className="text-base text-[#8C6570] line-through">
                      {formatCurrency(
                        selectedVariant.original_price,
                        product.currency
                      )}
                    </span>
                  )}

                  {selectedVariant.discount_percent > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#C8557A] text-white text-xs font-semibold shadow-sm">
                      Save {formatCurrency(savings, product.currency)} (
                      {selectedVariant.discount_percent}%)
                    </span>
                  )}
                </div>
                <p className="text-xs font-medium text-[#7A545F] mt-1.5">
                  Inclusive of all taxes · SKU: {selectedVariant.sku}
                </p>
              </div>

              {/* Color Selector */}
              {availableColors.length > 0 && (
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-bold tracking-wider uppercase text-[#754E59]">
                      Color
                    </span>
                    <span className="text-xs font-bold text-[#A63D60]">
                      {selectedVariant.attribute_groups?.color}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {availableColors.map((color) => {
                      const isActive =
                        selectedVariant.attribute_groups?.color === color;
                      const hex =
                        COLOR_SWATCH_MAP[color.toLowerCase()] ?? "#C8557A";
                      return (
                        <button
                          key={color}
                          type="button"
                          onClick={() => handleSelectColor(color)}
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                            isActive
                              ? "bg-[#46242E] text-[#FFF5F8] shadow-md ring-2 ring-[#C8557A]/40"
                              : "bg-[#FFF9FB] border border-[#E2ADC0] text-[#4A2B33] hover:border-[#C8557A] hover:bg-[#F9E2EA]"
                          }`}
                        >
                          <span
                            className="size-3.5 rounded-full border border-black/20 shrink-0"
                            style={{ backgroundColor: hex }}
                          />
                          {color}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Size Selector */}
              {availableSizes.length > 0 && (
                <div className="mt-5">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-bold tracking-wider uppercase text-[#754E59]">
                      Size
                    </span>
                    <span className="text-xs text-[#A63D60] font-semibold">
                      Selected: {selectedVariant.attribute_groups?.size}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {availableSizes.map((size) => {
                      const isActive =
                        selectedVariant.attribute_groups?.size === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => handleSelectSize(size)}
                          className={`min-w-[50px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                            isActive
                              ? "bg-[#C8557A] text-white shadow-[0_6px_16px_rgba(200,85,122,0.42)]"
                              : "bg-[#FFF9FB] border border-[#E2ADC0] text-[#4A2B33] hover:border-[#C8557A] hover:bg-[#F9E2EA]"
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity & Action Buttons */}
              <div className="mt-7 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  {/* Quantity Stepper */}
                  <div className="inline-flex items-center rounded-full bg-[#FFF9FB] border border-[#DF9FB5] p-1 shadow-sm">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                      className="size-9 rounded-full flex items-center justify-center text-[#4A2B33] hover:bg-[#F7D7E2] disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center text-sm font-bold text-[#3E2329] tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) =>
                          Math.min(selectedVariant.stock || 1, q + 1)
                        )
                      }
                      disabled={quantity >= selectedVariant.stock}
                      aria-label="Increase quantity"
                      className="size-9 rounded-full flex items-center justify-center text-[#4A2B33] hover:bg-[#F7D7E2] disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Add to Bag */}
                  <button
                    type="button"
                    disabled={!inStock}
                    onClick={handleAddToBag}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#FFF9FB] border-2 border-[#C8557A] text-[#9E385A] font-bold text-sm hover:bg-[#F9DDE7] active:scale-[0.98] disabled:opacity-50 transition-all shadow-sm cursor-pointer"
                  >
                    {addedToBag ? (
                      <>
                        <Check className="w-4 h-4 text-[#B54368]" />
                        Added to Bag ♡
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4 text-[#B54368]" />
                        Add to Bag
                      </>
                    )}
                  </button>
                </div>

                {/* Buy Now */}
                <button
                  type="button"
                  disabled={!inStock}
                  onClick={handleBuyNow}
                  className="w-full py-3.5 px-8 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] hover:from-[#BF4B70] hover:via-[#AD3D62] hover:to-[#922F50] text-white font-bold text-sm tracking-wide shadow-[0_10px_24px_rgba(182,66,104,0.42)] hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer"
                >
                  {inStock ? "Buy Now ✦" : "Currently Sold Out"}
                </button>
              </div>

              {/* Boutique Trust Perks */}
              <div className="mt-7 grid grid-cols-3 gap-2.5 pt-6 border-t border-[#E8B8C8]">
                <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-[#FAE6EE] border border-[#E5B2C3]">
                  <Truck className="w-4 h-4 text-[#B54368] mb-1.5" />
                  <span className="text-[11px] font-bold text-[#3E2329]">
                    Free Delivery
                  </span>
                  <span className="text-[10px] font-medium text-[#7C5661]">
                    {product.delivery_estimate || "3–5 days"}
                  </span>
                </div>
                <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-[#FAE6EE] border border-[#E5B2C3]">
                  <RotateCcw className="w-4 h-4 text-[#B54368] mb-1.5" />
                  <span className="text-[11px] font-bold text-[#3E2329]">
                    Easy Returns
                  </span>
                  <span className="text-[10px] font-medium text-[#7C5661]">
                    7-day exchange
                  </span>
                </div>
                <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-[#FAE6EE] border border-[#E5B2C3]">
                  <ShieldCheck className="w-4 h-4 text-[#B54368] mb-1.5" />
                  <span className="text-[11px] font-bold text-[#3E2329]">
                    Quality Check
                  </span>
                  <span className="text-[10px] font-medium text-[#7C5661]">
                    100% authentic
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Below-the-Fold Tabbed Details Card */}
        <section className="mt-10 bg-[#FFF6F9]/88 backdrop-blur-md border border-[#E8B7C7] rounded-[2.25rem] p-5 sm:p-8 shadow-[0_14px_40px_rgba(166,64,98,0.14)]">
          <div className="flex flex-wrap gap-2 border-b border-[#E8B8C8] pb-4 mb-6">
            {[
              { id: "about", label: "About This Piece" },
              { id: "care", label: "Fabric & Care" },
              { id: "specs", label: "Specifications" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() =>
                  setActiveTab(tab.id as "about" | "care" | "specs")
                }
                className={`px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-[#C8557A] text-white shadow-md"
                    : "bg-[#F8DCE6] text-[#6E4450] hover:bg-[#F3CAD8]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "about" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h2 className="text-xl font-serif font-semibold text-[#3E2329] mb-3">
                  The Story & Fit
                </h2>
                <p className="text-sm sm:text-base text-[#6A4A53] leading-relaxed">
                  {product.description || product.short_description}
                </p>
              </div>
              {product.highlights && product.highlights.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#A83E61] mb-3 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    Why You&apos;ll Love It
                  </h3>
                  <ul className="space-y-2.5">
                    {product.highlights.map((point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm font-medium text-[#462930]"
                      >
                        <span className="mt-1.5 size-1.5 rounded-full bg-[#C8557A] shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {activeTab === "care" && (
            <div className="max-w-2xl space-y-3">
              <h2 className="text-xl font-serif font-semibold text-[#3E2329]">
                Gentle Care Guide
              </h2>
              <p className="text-sm sm:text-base text-[#6A4A53] leading-relaxed">
                {product.fabric_care ||
                  "Machine wash cold on a gentle cycle with similar colors and line dry in shade to preserve softness."}
              </p>
            </div>
          )}

          {activeTab === "specs" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl bg-[#FAE6EE] border border-[#E5B2C3] p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#845C67]">
                    Brand
                  </p>
                  <p className="text-sm font-bold text-[#3E2329] mt-0.5">
                    {product.brand?.name || "Atelier"}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FAE6EE] border border-[#E5B2C3] p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#845C67]">
                    SKU
                  </p>
                  <p className="text-sm font-bold text-[#3E2329] mt-0.5">
                    {selectedVariant.sku}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FAE6EE] border border-[#E5B2C3] p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#845C67]">
                    Color
                  </p>
                  <p className="text-sm font-bold text-[#3E2329] mt-0.5">
                    {selectedVariant.attribute_groups?.color || "Standard"}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FAE6EE] border border-[#E5B2C3] p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#845C67]">
                    Size
                  </p>
                  <p className="text-sm font-bold text-[#3E2329] mt-0.5">
                    {selectedVariant.attribute_groups?.size || "One Size"}
                  </p>
                </div>
              </div>

              {/* Keeps your existing attribute renderer integrated */}
              <RenderAttributes product={product} />
            </div>
          )}
        </section>

        {/* You May Also Love */}
        {relatedProducts.length > 0 && (
          <section className="mt-16">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 mb-2.5 rounded-full bg-[#F8D7E3] border border-[#E3A6BA] text-[11px] font-bold tracking-widest uppercase text-[#9E385A]">
                  ♡ styled together
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-[#3E2329]">
                  You May Also Love
                </h2>
              </div>
              <Link
                to="/shop"
                className="inline-flex items-center gap-1.5 self-start sm:self-auto px-5 py-2 rounded-full bg-[#FFF5F8] border border-[#E3A6BA] text-xs sm:text-sm font-semibold text-[#6E4450] hover:bg-[#F8DCE6] hover:border-[#C8557A] transition-all shadow-sm"
              >
                Explore All <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {relatedProducts.map((item) => {
                const firstVariant = item.variants[0];
                const cover = firstVariant?.images[0]?.url;

                return (
                  <Link
                    key={item.id}
                    to={`/shop/product/${item.id}`}
                    className="group flex flex-col bg-[#FFF6F9]/92 backdrop-blur-sm p-2.5 rounded-[1.75rem] border border-[#E8B7C7] shadow-[0_10px_28px_rgba(166,64,98,0.14)] hover:shadow-[0_16px_36px_rgba(166,64,98,0.24)] hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="relative aspect-[4/5] rounded-[1.25rem] overflow-hidden bg-[#F7DCE6]">
                      {cover && (
                        <img
                          src={cover}
                          alt={item.name}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      )}
                      {item.tag && (
                        <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#4A2530]/85 backdrop-blur-sm px-2.5 py-0.5 text-[10px] font-semibold text-[#FFE6EE]">
                          ✿ {item.tag}
                        </span>
                      )}
                    </div>
                    <div className="px-1.5 pt-3 pb-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#9E385A]">
                        {item.brand?.name}
                      </p>
                      <h3 className="text-sm font-semibold text-[#3E2329] truncate group-hover:text-[#B54368] transition-colors">
                        {item.name}
                      </h3>
                      {firstVariant && (
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm font-bold text-[#3E2329]">
                            {formatCurrency(
                              firstVariant.final_price,
                              item.currency
                            )}
                          </span>
                          {firstVariant.original_price >
                            firstVariant.final_price && (
                            <span className="text-xs text-[#8C6570] line-through">
                              {formatCurrency(
                                firstVariant.original_price,
                                item.currency
                              )}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;