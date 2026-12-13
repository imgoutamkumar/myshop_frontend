/* eslint-disable @typescript-eslint/no-explicit-any */
import { Card } from "@/components/ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Heart } from "lucide-react";
import { useMemo, useState } from "react";
import { SittingYarnBuddy, type YarnPalette } from "./SittingYarnBuddy";

type Props = {
  product: any;
  handleCardClick?: () => void;
  showSitter?: boolean;
  sitterPalette?: YarnPalette;
};

const PALETTES: YarnPalette[] = ["strawberry", "butter", "lavender", "peach"];
const BUBBLES = ["so cozy ♡", "handmade ~", "pick me! ✦", "soft yarn"];

const ProductCard = ({
  product,
  handleCardClick,
  showSitter,
  sitterPalette,
}: Props) => {
  const [liked, setLiked] = useState(false);

  const variant = product?.variants?.[0];
  const originalPrice = Number(variant?.original_price ?? 0);
  const discountPercent = Number(variant?.discount_percent ?? 0);
  const discountedPrice = (
    originalPrice -
    (originalPrice * discountPercent) / 100
  ).toFixed(0);

  // Deterministically place a cute sitting yarn character on ~30% of cards unless overridden
  const sitterConfig = useMemo(() => {
    const seedStr = String(product?.id ?? product?.name ?? "0");
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
      hash = (hash * 31 + seedStr.charCodeAt(i)) % 997;
    }
    return {
      shouldShow: showSitter !== undefined ? showSitter : hash % 3 === 0,
      palette: sitterPalette ?? PALETTES[hash % PALETTES.length],
      position: (hash % 2 === 0 ? "left" : "right") as "left" | "right",
      bubble: BUBBLES[hash % BUBBLES.length],
    };
  }, [product?.id, product?.name, showSitter, sitterPalette]);

  return (
    /* Outer relative wrapper lets the sitting buddy perch above without clipping */
    <div className="relative pt-3 w-full max-w-[260px] sm:w-60">
      {sitterConfig.shouldShow && (
        <SittingYarnBuddy
          palette={sitterConfig.palette}
          position={sitterConfig.position}
          bubbleText={sitterConfig.bubble}
          className="-top-[36px]"
        />
      )}

      <Card
        onClick={() => handleCardClick?.()}
        className="group relative w-full h-[335px] overflow-hidden py-0 rounded-[1.75rem] border border-pink-100/90 bg-[#FFFBFD] shadow-[0_8px_26px_rgba(232,162,184,0.16)] hover:shadow-[0_16px_36px_rgba(232,162,184,0.3)] hover:-translate-y-1.5 transition-all duration-500 ease-out cursor-pointer"
      >
        {/* Product Image */}
        <img
          src={variant?.images?.[0]?.url}
          alt={variant?.sku || product?.name || "Product"}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
        />

        {/* Subtle Pastel Shimmer on Hover */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#FFE4EE]/15 via-transparent to-white/25 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        {/* Discount Ribbon Pill (Top-Left) */}
        {discountPercent > 0 && (
          <Badge className="absolute top-3 left-3 z-20 bg-white/90 backdrop-blur-md text-[#C95C7E] border border-pink-200/80 font-semibold text-[11px] rounded-full px-2.5 py-0.5 shadow-sm hover:bg-white">
            ✿ {discountPercent}% OFF
          </Badge>
        )}

        {/* Cute Wishlist Heart Button (Top-Right) */}
        <Button
          type="button"
          size="icon"
          onClick={(e) => {
            e.stopPropagation();
            setLiked((prev) => !prev);
          }}
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          className="cursor-pointer absolute top-3 right-3 z-20 size-9 rounded-full bg-white/90 backdrop-blur-md border border-pink-100 shadow-sm hover:bg-[#FFF0F5] hover:scale-110 active:scale-90 transition-all duration-300"
        >
          <Heart
            className={`size-4 transition-all duration-300 ${
              liked
                ? "fill-[#FF7A9E] text-[#FF7A9E] scale-115"
                : "text-[#8A676D]"
            }`}
          />
        </Button>

        {/* Soft Korean Frosted Glass Info Panel */}
        <div className="absolute z-20 inset-x-2.5 bottom-2.5 rounded-[1.25rem] bg-white/88 backdrop-blur-md border border-white/90 px-3.5 py-2.5 shadow-[0_6px_20px_rgba(140,86,102,0.12)] transition-transform duration-500 group-hover:-translate-y-0.5">
          <div className="flex flex-col">
            {product?.brand?.name && (
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#C9718B]">
                {product.brand.name}
              </span>
            )}
            <h4 className="font-semibold text-[#543D3F] text-sm leading-snug line-clamp-1">
              {product?.name}
            </h4>
            {product?.short_description && (
              <p className="line-clamp-1 text-[11px] text-[#8E7377] mt-0.5">
                {product.short_description}
              </p>
            )}
          </div>

          <div className="flex items-baseline justify-between mt-2 pt-1.5 border-t border-pink-100/70">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[#543D3F] font-bold text-base">
                ₹{discountedPrice}
              </span>
              {discountPercent > 0 && (
                <span className="text-[#B8989E] line-through text-xs">
                  ₹{originalPrice}
                </span>
              )}
            </div>
            <span className="text-[11px] font-medium text-[#D17391] group-hover:translate-x-0.5 transition-transform">
              View ♡
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ProductCard;