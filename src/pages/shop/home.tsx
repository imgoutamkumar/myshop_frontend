import React, { Suspense } from "react";
import { Link } from "react-router-dom";

// 1. Above-the-fold imports
import CustomCarousel from "@/components/shop/CustomCarousel";
import FreeShippingPromoBanner from "@/components/shop/FreeShippingPromoBanner";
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

const Loader = () => (
  <div
    aria-hidden="true"
    className="w-full h-64 bg-gradient-to-r from-[#FFF0F5] via-white to-[#FFF0F5] animate-pulse rounded-[2rem] border border-pink-100/80"
  />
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
    } mb-8 md:mb-10`}
  >
    <div className={align === "between" ? "text-left" : "text-center"}>
      <span className="inline-flex items-center gap-1.5 px-3.5 py-1 mb-3 rounded-full bg-white/85 backdrop-blur-sm border border-pink-200/80 text-[11px] font-medium tracking-widest uppercase text-[#C9718B] shadow-[0_2px_10px_rgba(244,167,191,0.14)]">
        {badge}
      </span>
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-medium text-[#543D3F] tracking-tight">
        {title}
      </h2>
    </div>
    {action}
  </div>
);

const Home: React.FC = () => {
  return (
    <div className="relative flex flex-col w-full min-h-screen text-[#543D3F] font-['Quicksand',sans-serif] overflow-x-clip selection:bg-pink-200 selection:text-[#543D3F]">
      {/* Modern Abstract Cute Pastel Background */}
      <AbstractCuteBackground />

      {/* Random Screen-Edge Yarn Cameo */}
      <RandomEdgePeeker />

      {/* Above-the-fold */}
      <FreeShippingPromoBanner />
      <CustomCarousel />

      {/* Main Content */}
      <main className="flex flex-col w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 md:pt-14 pb-24 md:pb-28 gap-16 md:gap-24">
        {/* Shop by Category — Strawberry Yarn Peeks Above the Grid */}
        <ScrollReveal>
          <section aria-label="Shop by Category">
            <SectionHeader
              badge="✿ curated stitches"
              title="Shop Your Cozy Vibe"
            />
            <div className="relative bg-white/65 backdrop-blur-md border border-pink-100/90 rounded-[2.25rem] p-4 sm:p-6 shadow-[0_10px_35px_rgba(232,162,184,0.09)]">
              <CardPeeker palette="strawberry" initialDelay={900} />
              <Suspense fallback={<Loader />}>
                <CategoryBentoGrid />
              </Suspense>
            </div>
          </section>
        </ScrollReveal>

        <RollingYarnDivider />

        {/* Trending Items — Lavender Yarn Peeks Above Products */}
        <ScrollReveal>
          <section aria-label="Loved Right Now">
            <SectionHeader
              badge="♡ weekly favorites"
              title="Loved Right Now"
              align="between"
              action={
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-1.5 self-start sm:self-auto px-5 py-2 rounded-full bg-white/90 border border-pink-200 text-xs sm:text-sm font-medium text-[#7A545B] hover:bg-[#FFF0F5] hover:border-pink-300 hover:-translate-y-0.5 transition-all shadow-sm"
                >
                  View All <span aria-hidden="true">→</span>
                </Link>
              }
            />
            <div className="relative">
              <CardPeeker palette="lavender" initialDelay={2400} />
              <Suspense fallback={<Loader />}>
                <FeaturedProducts />
              </Suspense>
            </div>
          </section>
        </ScrollReveal>

        {/* Editorial Brand Story Card — Buttercream Yarn Peeks Over Dashed Card Edge */}
        <ScrollReveal>
          <section
            aria-label="Our Brand Story"
            className="relative bg-white/75 backdrop-blur-md border-2 border-dashed border-pink-200/90 rounded-[2.5rem] p-6 sm:p-10 lg:p-14 shadow-[0_14px_45px_rgba(232,162,184,0.13)]"
          >
            <CardPeeker palette="butter" initialDelay={1500} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-14 items-center">
              <div className="relative">
                <div className="aspect-[4/5] md:aspect-square overflow-hidden rounded-[2rem] bg-[#FFF0F5] ring-4 ring-white shadow-md">
                  <img
                    src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=80"
                    alt="Soft handmade crochet and boutique wardrobe pieces"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="absolute -bottom-3 -right-2 sm:right-4 bg-[#FFFDF7] border border-pink-200 rounded-2xl px-4 py-2 shadow-sm flex items-center gap-2">
                  <span className="text-pink-400 text-sm" aria-hidden="true">
                    🎀
                  </span>
                  <span className="text-xs font-medium text-[#7A545B]">
                    Slow-made in small batches
                  </span>
                </div>
              </div>

              <div className="flex flex-col justify-center text-left">
                <span className="inline-flex w-fit items-center gap-1.5 px-3.5 py-1 mb-4 rounded-full bg-[#FFF0F5] text-[11px] font-medium tracking-widest uppercase text-[#C9718B]">
                  ✦ our little atelier
                </span>
                <h2 className="text-3xl md:text-4xl font-serif text-[#543D3F] mb-5 leading-snug">
                  Stitched softly for your everyday daydream.
                </h2>
                <p className="text-[#7E6568] mb-8 leading-relaxed text-base sm:text-lg font-normal">
                  Every loop and silhouette is crafted with gentle intention. From
                  cloud-soft yarns to airy wardrobe staples, we design delicate
                  pieces made to bring warmth, charm, and main-character softness
                  to your daily outfits.
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-2 bg-[#E89EB5] hover:bg-[#DF88A3] text-white font-medium px-8 py-3.5 rounded-full text-sm tracking-wide shadow-[0_6px_18px_rgba(232,158,181,0.4)] hover:-translate-y-0.5 active:scale-95 transition-all"
                  >
                    Read Our Story <span aria-hidden="true">♡</span>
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

        {/* Social Proof — Matcha Yarn Peeks Above Social Section */}
        <ScrollReveal>
          <section aria-label="Spotted on You">
            <SectionHeader badge="📸 #cozyclub" title="Spotted on You" />
            <div className="relative">
              <CardPeeker palette="matcha" initialDelay={1800} />
              <Suspense fallback={<Loader />}>
                <TrendingSection />
              </Suspense>
            </div>
          </section>
        </ScrollReveal>
      </main>

      {/* Floating Scroll-to-Top Yarn Buddy */}
      <FloatingYarnCompanion />
    </div>
  );
};

export default Home;