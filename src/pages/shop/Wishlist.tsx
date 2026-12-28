import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";

import AbstractCuteBackground from "@/components/shop/AbstractCuteBackground";
import WishlistCard from "@/components/shop/wishlist/WishlistCard";
import QuickSizeSheet from "@/components/shop/wishlist/QuickSizeSheet";
import { MOCK_WISHLIST, type WishlistItem } from "@/components/shop/types/wishlist";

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

const Wishlist = () => {
  // Later: replace with `const { data, isLoading } = useGetWishlistQuery()`
  const [items, setItems] = useState<WishlistItem[]>(MOCK_WISHLIST);
  const [activeFilter, setActiveFilter] = useState<WishlistFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifyIds, setNotifyIds] = useState<Record<string, boolean>>({});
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

  const handleRemove = (target: WishlistItem) => {
    // Wire RTK Query: removeFromWishlist(target.productId)
    setItems((prev) => prev.filter((i) => i.id !== target.id));
    setToast({
      message: `Removed ${target.name}`,
      undoItem: target,
    });
  };

  const handleUndoRemove = () => {
    if (!toast?.undoItem) return;
    const restored = toast.undoItem;
    // Wire RTK Query: addToWishlist(restored.productId)
    setItems((prev) => [restored, ...prev]);
    setToast(null);
  };

  const executeMoveToBag = (target: WishlistItem, chosenSize: string) => {
    // Wire RTK Query:
    // await addToCart({ product_id: target.productId, variant_id: target.variantId, size: chosenSize, quantity: 1 })
    // await removeFromWishlist(target.productId)
    setItems((prev) => prev.filter((i) => i.id !== target.id));
    setSizeSheetItem(null);
    setToast({
      message: `Moved "${target.name}" (${chosenSize}) to Bag ♡`,
    });
  };

  const handleMoveClick = (target: WishlistItem) => {
    if (target.availableSizes.length > 1) {
      setSizeSheetItem(target);
      return;
    }
    executeMoveToBag(target, target.selectedSize);
  };

  const handleMoveAllInStock = () => {
    const available = items.filter((i) => i.inStock);
    if (!available.length) return;
    // Wire RTK Query: moveAllWishlistToCart(available.map(i => i.productId))
    setItems((prev) => prev.filter((i) => !i.inStock));
    setToast({
      message: `Moved ${available.length} in-stock ${
        available.length === 1 ? "piece" : "pieces"
      } to Bag ♡`,
    });
  };

  const handleToggleNotify = (target: WishlistItem) => {
    const nextState = !notifyIds[target.id];
    // Wire RTK Query: toggleRestockAlert({ product_id: target.productId, enabled: nextState })
    setNotifyIds((prev) => ({ ...prev, [target.id]: nextState }));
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

      {/* Warm Dusty-Rose Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#F9DFEA]/70 via-[#F5D2DF]/55 to-[#F1C5D5]/70"
      />

      {/* Toast with Optional One-Tap Undo */}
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
                  Price-drop alerts, restock reminders & quick move to bag
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {counts["In Stock"] > 0 && (
                <button
                  type="button"
                  onClick={handleMoveAllInStock}
                  className="inline-flex items-center gap-1 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] hover:from-[#BF4B70] hover:to-[#9C3557] text-white text-[11px] sm:text-xs font-bold shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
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

          {/* Expandable Search */}
          {(searchOpen || searchQuery) && (
            <div className="relative mt-2.5 animate-in fade-in slide-in-from-top-1 duration-150">
              <Search className="w-3.5 h-3.5 text-[#9E385A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search saved items, brands, or categories..."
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

          {/* Availability & Price-Drop Filter Chips */}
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

        {/* ==================== WISHLIST GRID OR EMPTY STATE ==================== */}
        {filteredItems.length === 0 ? (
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
                ? "Tap the heart on any boutique piece to keep track of price drops and restocks."
                : "Try switching filter tabs or clearing your search term."}
            </p>
            {items.length === 0 ? (
              <Link
                to="/shop"
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white text-xs font-bold shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Explore Boutique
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

      {/* Quick Size Selection Bottom Sheet / Modal */}
      <QuickSizeSheet
        item={sizeSheetItem}
        onClose={() => setSizeSheetItem(null)}
        onConfirmMove={executeMoveToBag}
      />
    </div>
  );
};

export default Wishlist;