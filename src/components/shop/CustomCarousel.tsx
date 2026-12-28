import * as React from "react";
import { Link } from "react-router-dom";
import Autoplay from "embla-carousel-autoplay";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";

export interface HeroSlide {
  id: string | number;
  badge: string;
  title: string;
  subtitle: string;
  image: string;
  alt?: string;
  cta: string;
  href: string;
  secondaryCta?: string;
  secondaryHref?: string;
  /** Controls CSS object-position so faces/garments never clip on mobile */
  focalPoint?: string;
}

const DEFAULT_SLIDES: HeroSlide[] = [
  {
    id: 1,
    badge: "✿ Spring Atelier Drop",
    title: "The Spring Collection",
    subtitle:
      "Soft pastels, airy crochet textures, and flowy silhouettes stitched for effortless everyday comfort.",
    image:
      "https://i.pinimg.com/1200x/e1/f6/d6/e1f6d65cfa014ee925bb77bef40d69ee.jpg",
    alt: "Model wearing pastel spring boutique outfit",
    cta: "Shop Spring",
    href: "/shop?collection=spring",
    secondaryCta: "Lookbook",
    secondaryHref: "/shop",
    focalPoint: "object-[center_20%]",
  },
  {
    id: 2,
    badge: "♡ Hand-Spun Warmth",
    title: "Cozy Every Day",
    subtitle:
      "Discover cloud-soft plush knits and relaxed boutique fits made for slow mornings and sunny brunches.",
    image:
      "https://i.pinimg.com/1200x/9e/2a/ca/9e2aca62259eb8c4ba15a4fb4e9b81ec.jpg",
    alt: "Cozy pastel knitwear collection",
    cta: "Explore Knits",
    href: "/shop?category=knits",
    secondaryCta: "New Arrivals",
    secondaryHref: "/shop?sort=newest",
    focalPoint: "object-[center_25%]",
  },
  {
    id: 3,
    badge: "✦ Limited Small Batch",
    title: "Evening Elegance",
    subtitle:
      "Turn heads in delicate evening silhouettes—effortlessly chic, softly tailored, and endlessly romantic.",
    image:
      "https://images.unsplash.com/photo-1496747611176-843222e1e57c?q=80&w=1600&auto=format&fit=crop",
    alt: "Romantic evening dress in golden hour light",
    cta: "View Dresses",
    href: "/shop?category=dresses",
    secondaryCta: "Our Story",
    secondaryHref: "/about",
    focalPoint: "object-[center_20%]",
  },
];

interface CustomCarouselProps {
  slides?: HeroSlide[];
  autoplayDelay?: number;
}

const formatIndex = (num: number) => String(num + 1).padStart(2, "0");

const CustomCarousel: React.FC<CustomCarouselProps> = ({
  slides = DEFAULT_SLIDES,
  autoplayDelay = 5500,
}) => {
  const [api, setApi] = React.useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);
  const [isHovered, setIsHovered] = React.useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(false);
  const [progressCycle, setProgressCycle] = React.useState(0);

  // Respect OS-level reduced motion preference
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const onChange = (e: MediaQueryListEvent) =>
      setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener("change", onChange);
    return () => mediaQuery.removeEventListener("change", onChange);
  }, []);

  const autoplayPlugin = React.useRef(
    Autoplay({
      delay: autoplayDelay,
      stopOnInteraction: false,
      stopOnMouseEnter: false,
    })
  );

  // Sync active slide index with Embla
  React.useEffect(() => {
    if (!api) return;

    const handleSelect = () => {
      setSelectedIndex(api.selectedScrollSnap());
      setProgressCycle((c) => c + 1);
    };

    handleSelect();
    api.on("select", handleSelect);
    api.on("reInit", handleSelect);

    return () => {
      api.off("select", handleSelect);
      api.off("reInit", handleSelect);
    };
  }, [api]);

  const shouldAutoplay =
    slides.length > 1 && !isPaused && !isHovered && !prefersReducedMotion;

  // Keep Embla Autoplay plugin synced with pause, hover, and reduced motion
  React.useEffect(() => {
    const plugin = autoplayPlugin.current;
    if (!api || !plugin) return;

    if (shouldAutoplay) {
      plugin.play();
      setProgressCycle((c) => c + 1);
    } else {
      plugin.stop();
    }
  }, [api, shouldAutoplay]);

  const scrollPrev = React.useCallback(() => api?.scrollPrev(), [api]);
  const scrollNext = React.useCallback(() => api?.scrollNext(), [api]);
  const scrollTo = React.useCallback(
    (index: number) => api?.scrollTo(index),
    [api]
  );

  if (!slides.length) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured collections"
      className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-4"
    >
      {/* Lightweight keyframe for the synced slide timer */}
      <style>{`
        @keyframes heroCarouselProgress {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
      `}</style>

      <div
        className="relative group rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden ring-4 ring-white/80 border border-pink-100/90 shadow-[0_20px_50px_rgba(232,162,184,0.22)] bg-[#FFF0F5]"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <Carousel
          setApi={setApi}
          plugins={[autoplayPlugin.current]}
          opts={{
            align: "start",
            loop: slides.length > 1,
            duration: 30,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-0">
            {slides.map((slide, index) => {
              const isActive = index === selectedIndex;
              const HeadingTag = index === 0 ? "h1" : "h2";

              return (
                <CarouselItem
                  key={slide.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${slides.length}: ${slide.title}`}
                  className="pl-0"
                >
                  <div className="relative w-full h-[520px] sm:h-[580px] md:h-[620px] lg:h-[72vh] lg:min-h-[560px] lg:max-h-[740px] flex items-end md:items-center overflow-hidden">
                    {/* Hero Image with Smooth Ken Burns Zoom */}
                    <img
                      src={slide.image}
                      alt={slide.alt || slide.title}
                      loading={index === 0 ? "eager" : "lazy"}
                      fetchPriority={index === 0 ? "high" : "auto"}
                      decoding={index === 0 ? "sync" : "async"}
                      className={`absolute inset-0 w-full h-full object-cover ${
                        slide.focalPoint || "object-center"
                      } will-change-transform transition-transform ease-out ${
                        !prefersReducedMotion && isActive
                          ? "duration-[6500ms] scale-[1.06]"
                          : "duration-700 scale-100"
                      }`}
                    />

                    {/* Warm Cocoa-Tinted Scrim (Bottom-up on mobile, Left-to-right on desktop) */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#2C1B1E]/85 via-[#2C1B1E]/40 to-[#2C1B1E]/10 md:bg-gradient-to-r md:from-[#2C1B1E]/80 md:via-[#2C1B1E]/35 md:to-transparent"
                    />
                    {/* Soft Blush Ambient Glow */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-tr from-[#E89EB5]/25 via-transparent to-transparent pointer-events-none"
                    />

                    {/* Editorial Content Block */}
                    <div className="relative z-10 w-full px-6 pb-20 sm:px-10 sm:pb-24 md:px-14 md:pb-0 lg:px-20">
                      <div className="max-w-xl text-white">
                        {/* Boutique Pill Badge */}
                        <div
                          className={`transition-all duration-700 ease-out ${
                            isActive
                              ? "opacity-100 translate-y-0 delay-75"
                              : "opacity-0 translate-y-4"
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 mb-4 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[11px] sm:text-xs font-medium tracking-widest uppercase text-[#FFF3F7] shadow-sm">
                            {slide.badge}
                          </span>
                        </div>

                        {/* Serif Headline */}
                        <HeadingTag
                          className={`text-3xl sm:text-5xl lg:text-6xl xl:text-[4.25rem] font-serif font-medium leading-[1.08] tracking-tight text-white drop-shadow-[0_2px_12px_rgba(44,27,30,0.35)] mb-3.5 sm:mb-5 transition-all duration-700 ease-out ${
                            isActive
                              ? "opacity-100 translate-y-0 delay-150"
                              : "opacity-0 translate-y-5"
                          }`}
                        >
                          {slide.title}
                        </HeadingTag>

                        {/* Subtitle */}
                        <p
                          className={`text-sm sm:text-base md:text-lg text-[#FFF5F8]/90 font-normal leading-relaxed max-w-md md:max-w-lg mb-6 sm:mb-8 drop-shadow-sm transition-all duration-700 ease-out ${
                            isActive
                              ? "opacity-100 translate-y-0 delay-200"
                              : "opacity-0 translate-y-5"
                          }`}
                        >
                          {slide.subtitle}
                        </p>

                        {/* Action Buttons */}
                        <div
                          className={`flex flex-wrap items-center gap-3 transition-all duration-700 ease-out ${
                            isActive
                              ? "opacity-100 translate-y-0 delay-300"
                              : "opacity-0 translate-y-5"
                          }`}
                        >
                          <Link
                            to={slide.href}
                            className="group/btn inline-flex items-center gap-2 rounded-full bg-[#FFFDF7] hover:bg-[#FFF0F5] text-[#543D3F] px-6 sm:px-8 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold tracking-wider uppercase shadow-[0_10px_25px_rgba(44,27,30,0.22)] hover:-translate-y-0.5 active:scale-95 transition-all duration-300"
                          >
                            <span>{slide.cta}</span>
                            <ArrowRight className="w-4 h-4 text-[#C9718B] transition-transform duration-300 group-hover/btn:translate-x-1" />
                          </Link>

                          {slide.secondaryCta && slide.secondaryHref && (
                            <Link
                              to={slide.secondaryHref}
                              className="inline-flex items-center rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-white px-5 sm:px-6 py-3 sm:py-3.5 text-xs sm:text-sm font-medium tracking-wide hover:-translate-y-0.5 active:scale-95 transition-all duration-300"
                            >
                              {slide.secondaryCta}
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              );
            })}
          </CarouselContent>
        </Carousel>

        {/* Desktop Floating Prev / Next Arrows */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={scrollPrev}
              aria-label="Previous slide"
              className="hidden md:flex items-center justify-center absolute left-5 lg:left-7 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/20 hover:bg-[#FFFDF7] text-white hover:text-[#543D3F] border border-white/30 backdrop-blur-md opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-all duration-300 shadow-lg cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={scrollNext}
              aria-label="Next slide"
              className="hidden md:flex items-center justify-center absolute right-5 lg:right-7 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/20 hover:bg-[#FFFDF7] text-white hover:text-[#543D3F] border border-white/30 backdrop-blur-md opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-all duration-300 shadow-lg cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Bottom Glassmorphic HUD: Progress Pills + Counter + Pause Toggle */}
        {slides.length > 1 && (
          <div className="absolute inset-x-0 bottom-4 sm:bottom-6 z-20 px-5 sm:px-10 md:px-14 lg:px-20 flex items-center justify-between gap-4">
            {/* Progress Pill Indicators */}
            <div
              className="flex items-center gap-2 bg-[#2C1B1E]/30 backdrop-blur-md border border-white/20 px-3 py-2 rounded-full"
              role="tablist"
              aria-label="Choose a slide"
            >
              {slides.map((slide, index) => {
                const isActive = index === selectedIndex;

                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Go to slide ${index + 1}: ${slide.title}`}
                    onClick={() => scrollTo(index)}
                    className={`relative h-2 rounded-full overflow-hidden transition-all duration-500 cursor-pointer ${
                      isActive
                        ? "w-9 sm:w-12 bg-white/35"
                        : "w-2 bg-white/50 hover:bg-white/80"
                    }`}
                  >
                    {isActive && (
                      <span
                        key={`${selectedIndex}-${progressCycle}`}
                        className="block h-full w-full origin-left rounded-full bg-[#FFFDF7]"
                        style={
                          shouldAutoplay
                            ? {
                                animation: `heroCarouselProgress ${autoplayDelay}ms linear forwards`,
                              }
                            : { transform: "scaleX(1)" }
                        }
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Slide Counter + Play/Pause Control */}
            <div className="flex items-center gap-2 bg-[#2C1B1E]/30 backdrop-blur-md border border-white/20 pl-3.5 pr-1.5 py-1.5 rounded-full text-white">
              <span className="text-[11px] sm:text-xs font-medium tracking-widest tabular-nums text-[#FFF3F7]">
                {formatIndex(selectedIndex)}
                <span className="mx-1 text-white/45">/</span>
                {formatIndex(slides.length - 1)}
              </span>

              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-label={isPaused ? "Resume slideshow" : "Pause slideshow"}
                className="flex items-center justify-center w-7 h-7 rounded-full bg-white/15 hover:bg-white/30 text-white transition-colors cursor-pointer"
              >
                {isPaused || prefersReducedMotion ? (
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                ) : (
                  <Pause className="w-3.5 h-3.5 fill-current" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default CustomCarousel;