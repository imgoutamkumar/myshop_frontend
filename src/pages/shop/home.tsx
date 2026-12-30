import React, { Suspense, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

// 1. Above-the-fold imports
import CustomCarousel from "@/components/shop/CustomCarousel";
import FreeShippingPromoBanner from "@/components/shop/FreeShippingPromoBanner";
import ProductCard from "@/components/shop/productCard";
import { ScrollReveal } from "@/customComponent/ScrollReveal";
import AbstractCuteBackground from "@/components/shop/AbstractCuteBackground";
import {
  CardPeeker,
  RandomEdgePeeker,
} from "@/components/shop/RandomYarnSprites";
import {
  FloatingYarnCompanion,
  RollingYarnDivider,
} from "@/components/shop/YarnBuddy";

import { useGetActiveBannersQuery } from "@/redux/services/ordersApi";
import {
  useGetBestSellersQuery,
  useGetCatalogFiltersQuery,
  useGetNewArrivalsQuery,
} from "@/redux/services/storefrontApi";
import type { ProductDetailData } from "@/pages/shop/productDetails";

// 2. Lazy-load below-the-fold sections
const CategoryBentoGrid = React.lazy(
  () => import("@/components/shop/CategoryBentoGrid")
);
const FeaturedProducts = React.lazy(
  () => import("@/components/shop/FeaturedProducts")
);
const TrustBadges = React.lazy(() => import("@/components/shop/TrustBadges"));
const TrendingSection = React.lazy(
  () => import("@/components/shop/TrendingSection")
);

interface BannerSlide {
  id: string;
  imageUrl: string;
  title?: string;
  description?: string;
  linkUrl?: string;
}

const Loader = () => (
  <div
    aria-hidden="true"
    className="w-full h-64 bg-gradient-to-r from-[#F6D5E0] via-[#FFF6F9] to-[#F6D5E0] animate-pulse rounded-[2rem] border border-[#E8B7C7]"
  />
);

const ProductStripSkeleton = () => (
  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
    {Array.from({ length: 4 }).map((_, idx) => (
      <div
        key={idx}
        className="rounded-[1.5rem] sm:rounded-[1.75rem] bg-[#FFF6F9]/85 border border-[#E8B7C7] p-2.5 sm:p-3"
      >
        <div className="aspect-[4/5] rounded-[1.15rem] bg-gradient-to-r from-[#F6D5E0] via-[#FCEBF0] to-[#F6D5E0] animate-pulse" />
        <div className="mt-3 space-y-2 px-1">
          <div className="h-2.5 w-1/3 rounded-full bg-[#F2CEDB] animate-pulse" />
          <div className="h-3.5 w-4/5 rounded-full bg-[#F2CEDB] animate-pulse" />
        </div>
      </div>
    ))}
  </div>
);

interface SectionHeaderProps {
  badge: string;
  title: string;
  align?: "center" | "between";
  action?: React.ReactNode;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  badge,
  title,
  align = "center",
  action,
}) => (
  <div
    className={`flex flex-col ${
      align === "between"
        ? "sm:flex-row sm:items-end justify-between gap-4"
        : "items-center text-center"
    } mb-7 md:mb-9`}
  >
    <div className={align === "between" ? "text-left" : "text-center"}>
      <span className="inline-flex items-center gap-1.5 px-3.5 py-1 mb-2.5 rounded-full bg-[#FFF6F9]/90 backdrop-blur-sm border border-[#E5B2C3] text-[11px] font-bold tracking-widest uppercase text-[#9E385A] shadow-xs">
        {badge}
      </span>
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-semibold text-[#3E2329] tracking-tight">
        {title}
      </h2>
    </div>
    {action}
  </div>
);

// Normalizes Go dto.ProductResponse into ProductDetailData for ProductCard
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeCatalogProduct(raw: any): ProductDetailData {
  const rawVariants = Array.isArray(raw?.variants) ? raw.variants : [];
  return {
    id: String(raw?.id ?? ""),
    name: String(raw?.name ?? ""),
    short_description: raw?.short_description,
    description: raw?.description,
    category:
      typeof raw?.category === "string"
        ? raw.category
        : raw?.category?.name ?? "Crochet",
    tag: raw?.tag,
    rating: raw?.rating,
    review_count: raw?.review_count,
    base_price: Number(raw?.base_price ?? 0),
    currency: String(raw?.currency ?? "INR"),
    brand: raw?.brand,
    created_at: raw?.created_at,
    is_wishlisted: Boolean(raw?.is_wishlisted),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    variants: rawVariants.map((v: any) => ({
      id: String(v.id ?? ""),
      sku: String(v.sku ?? ""),
      price: Number(v.price ?? 0),
      discount_percent: Number(v.discount_percent ?? 0),
      original_price: Number(v.original_price ?? v.price ?? 0),
      final_price: Number(v.final_price ?? v.price ?? 0),
      stock: Number(v.stock ?? 0),
      Status: String(v.status ?? v.Status ?? "active"),
      images: Array.isArray(v.images)
        ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
          v.images.map((img: any) => ({
            id: String(img.id ?? img.url),
            url: String(img.url ?? img.image_url ?? ""),
            is_primary: Boolean(img.is_primary),
          }))
        : [],
    })),
  };
}

const Home: React.FC = () => {
  const navigate = useNavigate();

  // Live Storefront Queries
  const { data: rawBanners = [] } = useGetActiveBannersQuery("hero");
  const { data: catalogFilters } = useGetCatalogFiltersQuery();
  const { data: rawBestSellers = [], isLoading: isBestLoading } =
    useGetBestSellersQuery(8);
  const { data: rawNewArrivals = [], isLoading: isNewLoading } =
    useGetNewArrivalsQuery(8);

  // Extract active banner slides from Go Banner + BannerImage models
  const heroSlides = useMemo<BannerSlide[]>(() => {
    const slides: BannerSlide[] = [];
    for (const banner of rawBanners) {
      const imgs = banner?.Images ?? banner?.images ?? [];
      for (const img of imgs) {
        const url = img?.ImageURL ?? img?.image_url ?? "";
        if (!url) continue;
        slides.push({
          id: String(img?.ID ?? img?.id ?? url),
          imageUrl: url,
          title: img?.Title ?? img?.title ?? banner?.Name ?? banner?.name,
          description: img?.Description ?? img?.description,
          linkUrl: img?.LinkURL ?? img?.link_url ?? "/shop/products",
        });
      }
    }
    return slides;
  }, [rawBanners]);

  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const interval = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [heroSlides.length]);

  const bestSellers = useMemo(
    () => rawBestSellers.map(normalizeCatalogProduct),
    [rawBestSellers]
  );

  const newArrivals = useMemo(
    () => rawNewArrivals.map(normalizeCatalogProduct),
    [rawNewArrivals]
  );

  const categories = catalogFilters?.categories ?? [];

  const handleProductClick = (product: ProductDetailData) => {
    const firstVar = product.variants?.[0]?.id;
    navigate(
      firstVar
        ? `/shop/product/${product.id}?v=${firstVar}`
        : `/shop/product/${product.id}`
    );
  };

  return (
    <div className="relative flex flex-col w-full min-h-screen text-[#3E2329] font-['Quicksand',sans-serif] overflow-x-clip selection:bg-[#E79BB4] selection:text-[#3E2329]">
      <AbstractCuteBackground />
      <RandomEdgePeeker />

      {/* Above-the-fold Promo Bar */}
      <FreeShippingPromoBanner />

      {/* Live Scheduled Hero Banner Slider (gracefully falls back to CustomCarousel when empty) */}
      {heroSlides.length > 0 ? (
        <section
          aria-label="Featured promotions"
          className="relative w-full max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 pt-4"
        >
          <div className="relative aspect-[16/9] sm:aspect-[21/9] max-h-[520px] w-full overflow-hidden rounded-[1.75rem] sm:rounded-[2.5rem] border border-[#E6B2C3] bg-[#461D2C] shadow-[0_18px_45px_rgba(130,36,70,0.2)]">
            {heroSlides.map((slide, idx) => (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-opacity duration-700 ${
                  idx === slideIdx
                    ? "opacity-100 z-10"
                    : "opacity-0 pointer-events-none z-0"
                }`}
              >
                <img
                  src={slide.imageUrl}
                  alt={slide.title || "Featured crochet banner"}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#3B1724]/80 via-[#3B1724]/35 to-transparent" />

                {(slide.title || slide.description) && (
                  <div className="absolute inset-y-0 left-0 flex flex-col justify-center p-5 sm:p-10 lg:p-14 max-w-xl text-white">
                    <span className="inline-flex w-fit items-center gap-1 px-3 py-0.5 mb-2.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[10px] font-bold uppercase tracking-widest text-[#FFE6EE]">
                      <Sparkles className="w-3 h-3 text-[#F7C97E]" />
                      Handmade Crochet Drop
                    </span>
                    {slide.title && (
                      <h1 className="text-xl sm:text-3xl lg:text-5xl font-serif font-semibold leading-tight drop-shadow-sm">
                        {slide.title}
                      </h1>
                    )}
                    {slide.description && (
                      <p className="mt-2 hidden sm:block text-xs sm:text-sm lg:text-base text-[#FFE6EE]/90 line-clamp-2">
                        {slide.description}
                      </p>
                    )}
                    <Link
                      to={slide.linkUrl || "/shop/products"}
                      className="mt-4 inline-flex w-fit items-center gap-2 px-5 sm:px-7 py-2 sm:py-3 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] hover:from-[#BF4B70] hover:to-[#922F50] text-white text-xs sm:text-sm font-bold shadow-lg transition-all"
                    >
                      Shop Collection →
                    </Link>
                  </div>
                )}
              </div>
            ))}

            {heroSlides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setSlideIdx((prev) =>
                      prev === 0 ? heroSlides.length - 1 : prev - 1
                    )
                  }
                  aria-label="Previous banner"
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-20 size-9 rounded-full bg-[#3E2329]/70 hover:bg-[#3E2329] text-white border border-white/20 flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSlideIdx((prev) => (prev + 1) % heroSlides.length)
                  }
                  aria-label="Next banner"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-20 size-9 rounded-full bg-[#3E2329]/70 hover:bg-[#3E2329] text-white border border-white/20 flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
                  {heroSlides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSlideIdx(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === slideIdx
                          ? "w-6 bg-white"
                          : "w-1.5 bg-white/45 hover:bg-white/75"
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      ) : (
        <CustomCarousel />
      )}

      {/* Main Content */}
      <main className="relative z-10 flex flex-col w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 md:pt-14 pb-24 md:pb-28 gap-16 md:gap-24">
        {/* Shop by Category */}
        <ScrollReveal>
          <section aria-label="Shop by Category">
            <SectionHeader
              badge="✿ curated stitches"
              title="Shop Your Crochet Vibe"
            />
            <div className="relative bg-[#FFF6F9]/80 backdrop-blur-md border border-[#E8B7C7] rounded-[2.25rem] p-4 sm:p-6 shadow-[0_12px_36px_rgba(166,64,98,0.12)] space-y-5">
              <CardPeeker palette="strawberry" initialDelay={900} />

              {/* Live Category Pills from /products/filters */}
              {categories.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/shop/products?category=${encodeURIComponent(cat.id)}`}
                      className="px-4 py-1.5 rounded-full bg-white hover:bg-[#46242E] hover:text-[#FFF5F8] border border-[#E3B0C1] text-xs sm:text-sm font-bold text-[#5C3640] shadow-xs transition-all"
                    >
                      ✿ {cat.name}
                    </Link>
                  ))}
                </div>
              )}

              <Suspense fallback={<Loader />}>
                <CategoryBentoGrid />
              </Suspense>
            </div>
          </section>
        </ScrollReveal>

        <RollingYarnDivider />

        {/* Best Sellers / Loved Right Now */}
        <ScrollReveal>
          <section aria-label="Loved Right Now">
            <SectionHeader
              badge="♡ weekly favorites"
              title="Loved Right Now"
              align="between"
              action={
                <Link
                  to="/shop/products"
                  className="inline-flex items-center gap-1.5 self-start sm:self-auto px-5 py-2 rounded-full bg-[#FFF6F9] border border-[#E3B0C1] text-xs sm:text-sm font-bold text-[#6E4450] hover:bg-[#46242E] hover:text-[#FFF5F8] hover:-translate-y-0.5 transition-all shadow-sm"
                >
                  View All <span aria-hidden="true">→</span>
                </Link>
              }
            />
            <div className="relative">
              <CardPeeker palette="lavender" initialDelay={2400} />
              {isBestLoading ? (
                <ProductStripSkeleton />
              ) : bestSellers.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
                  {bestSellers.map((product) => (
                    <div
                      key={product.id}
                      className="min-w-0 w-full flex justify-center"
                    >
                      <ProductCard
                        product={product}
                        handleCardClick={() => handleProductClick(product)}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <Suspense fallback={<Loader />}>
                  <FeaturedProducts />
                </Suspense>
              )}
            </div>
          </section>
        </ScrollReveal>

        {/* Live New Arrivals Strip */}
        {(isNewLoading || newArrivals.length > 0) && (
          <ScrollReveal>
            <section aria-label="Fresh Off The Hook">
              <SectionHeader
                badge="✦ fresh off the hook"
                title="New Crochet Arrivals"
                align="between"
                action={
                  <Link
                    to="/shop/products?sort=newest"
                    className="inline-flex items-center gap-1.5 self-start sm:self-auto px-5 py-2 rounded-full bg-[#FFF6F9] border border-[#E3B0C1] text-xs sm:text-sm font-bold text-[#6E4450] hover:bg-[#46242E] hover:text-[#FFF5F8] hover:-translate-y-0.5 transition-all shadow-sm"
                  >
                    See Latest <span aria-hidden="true">→</span>
                  </Link>
                }
              />
              {isNewLoading ? (
                <ProductStripSkeleton />
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
                  {newArrivals.map((product) => (
                    <div
                      key={product.id}
                      className="min-w-0 w-full flex justify-center"
                    >
                      <ProductCard
                        product={product}
                        handleCardClick={() => handleProductClick(product)}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </ScrollReveal>
        )}

        {/* Editorial Brand Story Card */}
        <ScrollReveal>
          <section
            aria-label="Our Brand Story"
            className="relative bg-[#FFF6F9]/88 backdrop-blur-md border-2 border-dashed border-[#E3ACBF] rounded-[2.5rem] p-6 sm:p-10 lg:p-14 shadow-[0_14px_45px_rgba(166,64,98,0.14)]"
          >
            <CardPeeker palette="butter" initialDelay={1500} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-14 items-center">
              <div className="relative">
                <div className="aspect-[4/5] md:aspect-square overflow-hidden rounded-[2rem] bg-[#F7DCE6] ring-4 ring-white shadow-md">
                  <img
                    src="https://images.unsplash.com/photo-1615486511484-92e172cc4fe0?auto=format&fit=crop&w=900&q=80"
                    alt="Soft handmade crochet yarns and artisan pieces"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="absolute -bottom-3 -right-2 sm:right-4 bg-[#FFFDF7] border border-[#E5B2C3] rounded-2xl px-4 py-2 shadow-sm flex items-center gap-2">
                  <span className="text-[#C8557A] text-sm" aria-hidden="true">
                    🧶
                  </span>
                  <span className="text-xs font-bold text-[#6E4450]">
                    Hand-stitched in small batches
                  </span>
                </div>
              </div>

              <div className="flex flex-col justify-center text-left">
                <span className="inline-flex w-fit items-center gap-1.5 px-3.5 py-1 mb-4 rounded-full bg-[#FAE1EA] text-[11px] font-bold tracking-widest uppercase text-[#9E385A]">
                  ✦ our crochet studio
                </span>
                <h2 className="text-3xl md:text-4xl font-serif font-semibold text-[#3E2329] mb-5 leading-snug">
                  Stitched softly by hand, loop by loop.
                </h2>
                <p className="text-[#6E4D55] mb-8 leading-relaxed text-base sm:text-lg font-medium">
                  Every plushie, bouquet, tote, and wearable is crocheted by
                  hand using soft cotton and plush yarns. Small-batch crafting
                  means every piece carries genuine warmth, texture, and charm
                  made to last.
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <Link
                    to="/shop/products"
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] hover:from-[#BF4B70] hover:to-[#922F50] text-white font-bold px-8 py-3.5 rounded-full text-sm tracking-wide shadow-[0_8px_22px_rgba(182,66,104,0.38)] hover:-translate-y-0.5 active:scale-95 transition-all"
                  >
                    Explore Handmade Pieces <span aria-hidden="true">♡</span>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* Trust Badges */}
        <ScrollReveal>
          <Suspense fallback={<Loader />}>
            <TrustBadges />
          </Suspense>
        </ScrollReveal>

        {/* Social Proof */}
        <ScrollReveal>
          <section aria-label="Spotted on You">
            <SectionHeader badge="📸 #pikapikacrochet" title="Spotted on You" />
            <div className="relative">
              <CardPeeker palette="matcha" initialDelay={1800} />
              <Suspense fallback={<Loader />}>
                <TrendingSection />
              </Suspense>
            </div>
          </section>
        </ScrollReveal>
      </main>

      <FloatingYarnCompanion />
    </div>
  );
};

export default Home;