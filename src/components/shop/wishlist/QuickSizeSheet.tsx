import { useEffect, useState } from "react";
import { ShoppingBag, X } from "lucide-react";
import { formatINR } from "@/components/shop/types/order";
import type { WishlistItem } from "@/components/shop/types/wishlist";

interface QuickSizeSheetProps {
  item: WishlistItem | null;
  onClose: () => void;
  onConfirmMove: (item: WishlistItem, chosenSize: string) => void;
}

const QuickSizeSheet = ({
  item,
  onClose,
  onConfirmMove,
}: QuickSizeSheetProps) => {
  const [size, setSize] = useState("");

  useEffect(() => {
    if (!item) return;
    setSize(item.selectedSize || item.availableSizes[0] || "M");

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Select size for ${item.name}`}
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#3E2329]/50 backdrop-blur-sm"
      />

      <div className="relative z-10 w-full sm:max-w-sm rounded-t-[1.5rem] sm:rounded-[2rem] border-t sm:border border-[#E6B2C3] bg-[#FFF6F9] px-4 pt-2.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6 shadow-2xl space-y-4 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
        <span className="block sm:hidden w-9 h-1 rounded-full bg-[#DFB0C0] mx-auto" />

        {/* Item Preview Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={item.img}
              alt={item.name}
              className="size-14 rounded-xl object-cover border border-[#E6B2C3] shrink-0"
            />
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#9E385A]">
                {item.brand}
              </p>
              <h2 className="text-sm font-bold text-[#3E2329] line-clamp-1">
                {item.name}
              </h2>
              <p className="text-xs font-extrabold text-[#5C3640] mt-0.5">
                {formatINR(item.price)} · {item.color}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close size picker"
            className="size-8 rounded-full bg-[#F8DCE6] flex items-center justify-center text-[#5C3640] shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Size Pills */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E4450]">
              Choose Size
            </span>
            <span className="text-xs font-bold text-[#A63A5F]">
              Selected: {size}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {item.availableSizes.map((s) => {
              const isSelected = size === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={`min-w-[48px] px-4 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#46242E] border-[#46242E] text-[#FFF5F8] shadow-sm"
                      : "bg-white border-[#E2ADC0] text-[#4A2B33] hover:border-[#C8557A] hover:bg-[#FAE8EF]"
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>

        {/* Confirm CTA */}
        <button
          type="button"
          onClick={() => onConfirmMove(item, size)}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 sm:py-3 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] text-white text-xs sm:text-sm font-bold shadow-md active:scale-[0.98] transition-all cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Move Size {size} to Bag</span>
        </button>
      </div>
    </div>
  );
};

export default QuickSizeSheet;