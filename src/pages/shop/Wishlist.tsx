import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Heart,
  Loader2,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";

import AbstractCuteBackground from "@/components/shop/AbstractCuteBackground";
import WishlistCard from "@/components/shop/wishlist/WishlistCard";
import QuickSizeSheet from "@/components/shop/wishlist/QuickSizeSheet";
import type { WishlistItem } from "@/components/shop/types/wishlist";

import {
  useGetWishlistQuery,
  useMoveWishlistToCartMutation,
  useRemoveWishlistItemMutation,
  useToggleWishlistMutation,
  type BackendWishlistItem,
} from "@/redux/services/wishlistApi";

type WishlistFilter = "All" | "In Stock" | "Price Drop" | "Out of Stock";

const FILTER_TABS: WishlistFilter[] = [
  "All",
  "In Stock",
  "Price Drop",
  "Out of Stock",
];

interface ToastState {
  message: string;
  undoItem?: WishlistItem;
}

const NOTIFY_STORAGE_KEY = "pikapika_restock_alerts";

function mapBackendWishlistItem(wi: BackendWishlistItem): WishlistItem {
  const sizeVal =
    wi.attributes?.Size || wi.attributes?.size || "Standard";
  const colorVal =
    wi.attributes?.Color || wi.attributes?.color || "Classic";
  const drop =
    wi.price > wi.final_price
      ? Math.round((wi.price - wi.final_price) * 100) / 100
      : 0;

  return {
    id: wi.variant_id,
    productId: wi.product_id,
    variantId: wi.variant_id,
    sku: wi.sku,
    name: wi.product_name,
    brand: wi.brand_name || "PikaPika Crochet",
    category: "Handmade Crochet",
    color: colorVal,
    selectedSize: sizeVal,
    availableSizes: [sizeVal],
    price: wi.final_price,
    originalPrice: wi.price,
    priceDropAmount: drop > 0 ? drop : undefined,
    stock: wi.stock,
    inStock: wi.in_stock,
    img: wi.image_url,
    addedAt: wi.added_at,
  } as unknown as WishlistItem;
}

function getApiError(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null && "data" in err) {
    const data = (err as { data?: { message?: string; error?: string } }).data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
  }
  return fallback;
}

const Wishlist = () => {
  const {
    data: wishlistData,
    isLoading,
    isError,
    refetch,
  } = useGetWishlistQuery();

  const [removeWishlistItem] = useRemoveWishlistItemMutation();
  const [toggleWishlist] = useToggleWishlistMutation();
  const [moveWishlistToCart] = useMoveWishlistToCartMutation();

  const items = useMemo(
    () => (wishlistData?.items ?? []).map(mapBackendWishlistItem),
    [wishlistData?.items]
  );

  const [activeFilter, setActiveFilter] = useState<WishlistFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [isMovingAll, setIsMovingAll] = useState(false);
  const [notifyIds, setNotifyIds] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(NOTIFY_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [sizeSheetItem, setSizeSheetItem] = useState<WishlistItem | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const counts = useMemo(
    () => ({
      All: items.length,
      "In Stock": items.filter((i) => i.inStock).length,
      "Price Drop": items.filter(
        (i) => i.inStock && (i.priceDropAmount ?? 0) > 0
      ).length,
      "Out of Stock": items.filter((i) => !i.inStock).length,
    }),
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      if (activeFilter === "In Stock" && !item.inStock) return false;
      if (
        activeFilter === "Price Drop" &&
        !(item.inStock && (item.priceDropAmount ?? 0) > 0)
      ) {
        return false;
      }
      if (activeFilter === "Out of Stock" && item.inStock) return false;

      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [items, activeFilter, searchQuery]);

  const handleRemove = async (target: WishlistItem) => {
    try {
      await removeWishlistItem(target.id).unwrap();
      setToast({
        message: `Removed ${target.name}`,
        undoItem: target,
      });
    } catch (err) {
      setToast({ message: getApiError(err, "Could not remove item right now.") });
    }
  };

  const handleUndoRemove = async () => {
    if (!toast?.undoItem) return;
    const restored = toast.undoItem;
    setToast(null);
    try {
      await toggleWishlist(restored.id).unwrap();
    } catch (err) {
      setToast({ message: getApiError(err, "Could not restore item.") });
    }
  };

  const executeMoveToBag = async (target: WishlistItem, chosenSize: string) => {
    try {
      await moveWishlistToCart({ variant_id: target.id, quantity: 1 }).unwrap();
      setSizeSheetItem(null);
      setToast({
        message: `Moved "${target.name}" (${chosenSize}) to Bag ♡`,
      });
    } catch (err) {
      setToast({
        message: getApiError(err, "Item is out of stock or unavailable."),
      });
    }
  };

  const handleMoveClick = (target: WishlistItem) => {
    if (target.availableSizes.length > 1) {
      setSizeSheetItem(target);
      return;
    }
    void executeMoveToBag(target, target.selectedSize);
  };

  const handleMoveAllInStock = async () => {
    const available = items.filter((i) => i.inStock);
    if (!available.length || isMovingAll) return;

    setIsMovingAll(true);
    try {
      const results = await Promise.allSettled(
        available.map((item) =>
          moveWishlistToCart({ variant_id: item.id, quantity: 1 }).unwrap()
        )
      );
      const movedCount = results.filter((r) => r.status === "fulfilled").length;
      if (movedCount > 0) {
        setToast({
          message: `Moved ${movedCount} in-stock ${
            movedCount === 1 ? "piece" : "pieces"
          } to Bag ♡`,
        });
      } else {
        setToast({ message: "Could not move items to bag right now." });
      }
    } finally {
      setIsMovingAll(false);
    }
  };

  const handleToggleNotify = (target: WishlistItem) => {
    const nextState = !notifyIds[target.id];
    const updated = { ...notifyIds, [target.id]: nextState };
    setNotifyIds(updated);
    try {
      localStorage.setItem(NOTIFY_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
    setToast({
      message: nextState
        ? `We'll notify you when "${target.name}" restocks!`
        : `Restock alert turned off for "${target.name}".`,
    });
  };

  return (
    <div className="relative min-h-screen w-full text-[#3E2329] font-['Quicksand',sans-serif] overflow-x-clip selection:bg-[#E79BB4] selection:text-[#3E2329]">
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <AbstractCuteBackground />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#F9DFEA]/70 via-[#F5D2DF]/55 to-[#F1C5D5]/70"
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2.5 rounded-full border border-[#E5AEC0] bg-[#46242E] pl-4 pr-3 py-2 text-xs font-semibold text-[#FFF5F8] shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-200 max-w-[92vw]"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9EB8] shrink-0" />
          <span className="truncate">{toast.message}</span>
          {toast.undoItem && (
            <button
              type="button"
              onClick={handleUndoRemove}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#C8557A] hover:bg-[#DF6A8F] text-white text-[11px] font-bold shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Undo
            </button>
          )}
        </div>
      )}

      <div className="relative z-10 max-w-6xl mx-auto px-2.5 sm:px-6 lg:px-8 pt-2.5 sm:pt-7 pb-14 sm:pb-20 space-y-2.5 sm:space-y-5">
        {/* ==================== COMPACT STICKY HEADER ==================== */}
        <header className="sticky top-2 z-30 rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md p-3 sm:p-5 shadow-[0_10px_28px_rgba(166,64,98,0.13)]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Link
                to="/shop/profile"
                aria-label="Back to Profile"
                className="size-8 sm:size-9 rounded-full bg-[#F8DCE6] hover:bg-[#F2C7D7] border border-[#E2ADC0] flex items-center justify-center text-[#5C3640] shrink-0 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-2xl font-serif font-semibold text-[#3E2329] truncate">
                    Saved Wishlist
                  </h1>
                  <span className="px-2 py-0.5 rounded-full bg-[#F8D7E3] text-[10px] sm:text-xs font-bold text-[#9E385A]">
                    {items.length}
                  </span>
                </div>
                <p className="hidden sm:block text-xs text-[#754E59]">
                  Price-drop alerts, restock reminders &amp; quick move to bag
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {counts["In Stock"] > 0 && (
                <button
                  type="button"
                  disabled={isMovingAll}
                  onClick={handleMoveAllInStock}
                  className="inline-flex items-center gap-1 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] hover:from-[#BF4B70] hover:to-[#9C3557] disabled:opacity-60 text-white text-[11px] sm:text-xs font-bold shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  {isMovingAll ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ShoppingBag className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden sm:inline">Move All to Bag</span>
                  <span className="sm:hidden">Bag All</span>
                  <span className="px-1.5 py-0.5 text-[9px] leading-none rounded-full bg-white/25">
                    {counts["In Stock"]}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                aria-label={searchOpen ? "Close search" : "Search wishlist"}
                className={`size-8 sm:size-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  searchOpen || searchQuery
                    ? "bg-[#46242E] border-[#46242E] text-white"
                    : "bg-white border-[#E2ADC0] text-[#6E4450]"
                }`}
              >
                {searchOpen ? (
                  <X className="w-4 h-4" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {(searchOpen || searchQuery) && (
            <div className="relative mt-2.5 animate-in fade-in slide-in-from-top-1 duration-150">
              <Search className="w-3.5 h-3.5 text-[#9E385A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search saved crochet pieces..."
                className="w-full h-9 sm:h-10 pl-9 pr-8 rounded-full bg-white border border-[#E2ADC0] text-xs sm:text-sm text-[#3E2329] placeholder:text-[#9E7883] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C6570] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2.5 mt-2.5 border-t border-[#E8B8C8]/75">
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveFilter(tab)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#46242E] text-[#FFF5F8] shadow-xs"
                      : "bg-[#F8DCE6] text-[#6E4450] hover:bg-[#F2C7D7]"
                  }`}
                >
                  <span>{tab}</span>
                  <span
                    className={`px-1.5 py-0.5 text-[9px] leading-none rounded-full ${
                      isActive
                        ? "bg-[#C8557A] text-white"
                        : "bg-white/80 text-[#9E385A]"
                    }`}
                  >
                    {counts[tab]}
                  </span>
                </button>
              );
            })}
          </div>
        </header>

        {/* ==================== LOADING / ERROR / WISHLIST GRID ==================== */}
        {isLoading ? (
          <section className="rounded-2xl border border-[#E8B7C7] bg-[#FFF6F9]/95 p-12 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#C8557A]" />
            <p className="text-xs font-bold text-[#754E59]">
              Loading your saved wishlist...
            </p>
          </section>
        ) : isError ? (
          <section className="rounded-2xl border border-[#DC819E] bg-[#FCE2EB]/95 p-8 text-center space-y-2.5">
            <AlertCircle className="w-7 h-7 text-[#B8305B] mx-auto" />
            <p className="text-sm font-bold text-[#962247]">
              Unable to load your wishlist right now.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-5 py-2 rounded-full bg-[#46242E] text-white text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
          </section>
        ) : filteredItems.length === 0 ? (
          <section className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 p-8 sm:p-12 text-center shadow-[0_10px_28px_rgba(166,64,98,0.11)]">
            <div className="mx-auto mb-3 size-12 rounded-full bg-[#F8D7E3] border border-[#E3A6BA] flex items-center justify-center">
              <Heart className="w-5 h-5 text-[#B54368]" />
            </div>
            <h2 className="text-lg font-serif font-semibold text-[#3E2329]">
              {items.length === 0
                ? "Your wishlist is waiting"
                : "No saved pieces match this filter"}
            </h2>
            <p className="text-xs sm:text-sm text-[#754E59] mt-1 mb-5 max-w-sm mx-auto">
              {items.length === 0
                ? "Tap the heart on any crochet piece to keep track of price drops and restocks."
                : "Try switching filter tabs or clearing your search term."}
            </p>
            {items.length === 0 ? (
              <Link
                to="/shop/products"
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white text-xs font-bold shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Explore Crochet Shop
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setActiveFilter("All");
                  setSearchQuery("");
                }}
                className="px-6 py-2.5 rounded-full bg-[#46242E] text-white text-xs font-bold cursor-pointer"
              >
                Show All Saved ({items.length})
              </button>
            )}
          </section>
        ) : (
          <main className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5">
            {filteredItems.map((item) => (
              <WishlistCard
                key={item.id}
                item={item}
                isNotifyActive={Boolean(notifyIds[item.id])}
                onRemove={handleRemove}
                onMoveToBag={handleMoveClick}
                onToggleNotify={handleToggleNotify}
              />
            ))}
          </main>
        )}
      </div>

      <QuickSizeSheet
        item={sizeSheetItem}
        onClose={() => setSizeSheetItem(null)}
        onConfirmMove={executeMoveToBag}
      />
    </div>
  );
};

export default Wishlist;