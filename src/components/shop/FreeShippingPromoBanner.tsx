import { Sparkles, Truck } from "lucide-react";
import { cn } from "@/lib/utils";

interface FreeShippingPromoBannerProps {
  threshold?: number;
  currentAmount?: number;
  className?: string;
}

const FreeShippingPromoBanner = ({
  threshold = 3000,
  currentAmount = 2300,
  className,
}: FreeShippingPromoBannerProps) => {
  const progress = Math.min(Math.max((currentAmount / threshold) * 100, 0), 100);
  const remaining = Math.max(threshold - currentAmount, 0);
  const hasQualified = remaining <= 0;

  return (
    <div
      className={cn(
        "relative w-full bg-gradient-to-r from-[#FFE8F0] via-[#FFF6F9] to-[#FFF2DF] text-[#6B4A50] border-b border-dashed border-pink-200/90",
        className
      )}
    >
      <div className="max-w-[1360px] mx-auto px-4 py-2 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 text-xs sm:text-sm">
        {/* Cute Pastel Icon Badge */}
        <span className="inline-flex items-center justify-center size-6 rounded-full bg-white/90 border border-pink-200 text-[#D97897] shadow-2xs shrink-0">
          {hasQualified ? (
            <Sparkles className="size-3.5" />
          ) : (
            <Truck className="size-3.5" />
          )}
        </span>

        {hasQualified ? (
          <p className="font-medium tracking-wide text-[#B85776]">
            🎀 Yay! You&apos;ve unlocked{" "}
            <span className="font-bold underline decoration-pink-300 decoration-wavy underline-offset-4">
              FREE shipping
            </span>{" "}
            ♡
          </p>
        ) : (
          <div className="flex items-center gap-3">
            <p className="shrink-0 font-normal">
              Add{" "}
              <span className="font-bold text-[#C95C7E]">
                ₹{remaining.toFixed(0)}
              </span>{" "}
              more for{" "}
              <span className="font-semibold text-[#543D3F]">
                FREE cozy shipping
              </span>{" "}
              <span className="hidden sm:inline text-[#E88BAA]">♡</span>
            </p>

            {/* Cute Pastel Yarn-Ribbon Progress Bar */}
            <div
              role="progressbar"
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
              className="hidden sm:block relative h-2 w-28 rounded-full bg-white/90 border border-pink-200/80 overflow-hidden shadow-inner"
            >
              <div
                style={{ width: `${progress}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#F9B4CA] via-[#EE8CAB] to-[#F7B799] transition-all duration-500 ease-out"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FreeShippingPromoBanner;