import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Star,
} from "lucide-react";

import AbstractCuteBackground from "@/components/shop/AbstractCuteBackground";
import ReviewCard from "@/components/shop/reviews/ReviewCard";
import ReviewFormSheet from "@/components/shop/reviews/ReviewFormSheet";
import type {
  PendingReviewItem,
  ReviewFormPayload,
  ReviewRecord,
} from "@/components/shop/types/review";
import {
  useDeleteReviewMutation,
  useGetMyOrdersQuery,
  useGetMyReviewsQuery,
  useSubmitReviewMutation,
} from "@/redux/services/ordersApi";

type ReviewTab = "All" | "Pending" | "Published";
const REVIEW_TABS: ReviewTab[] = ["All", "Pending", "Published"];

interface ToastState {
  message: string;
  undoReview?: ReviewRecord;
}

function getApiError(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null && "data" in err) {
    const data = (err as { data?: { message?: string; error?: string } }).data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
  }
  return fallback;
}

const Reviews = () => {
  const {
    data: rawReviews = [],
    isLoading: isReviewsLoading,
    isError,
    refetch,
  } = useGetMyReviewsQuery();
  const { data: deliveredOrdersData, isLoading: isOrdersLoading } =
    useGetMyOrdersQuery({ status: "delivered", limit: 50 });

  const [submitReview] = useSubmitReviewMutation();
  const [deleteReview] = useDeleteReviewMutation();

  // Map published reviews from GET /reviews/my
  const reviews = useMemo<ReviewRecord[]>(() => {
    return rawReviews.map((r) => ({
      id: r.id,
      orderId: "",
      productId: r.product_id,
      variantId: "",
      productName: r.product_name || "Handmade Crochet Piece",
      productVariant: "Verified Order",
      productImg: "",
      rating: r.rating,
      title: r.title || "",
      comment: r.comment,
      date: r.created_at
        ? new Date(r.created_at).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
        : "",
      helpfulCount: 0,
      verifiedPurchase: r.is_verified_purchase,
    })) as unknown as ReviewRecord[];
  }, [rawReviews]);

  // Derive pending reviews from delivered orders not yet rated
  const pending = useMemo<PendingReviewItem[]>(() => {
    const reviewedProductIds = new Set(reviews.map((r) => r.productId));
    const seen = new Set<string>();
    const list: PendingReviewItem[] = [];

    for (const order of deliveredOrdersData?.orders ?? []) {
      const orderDisplay = String(
        order.OrderNumber ?? order.order_number ?? order.ID ?? ""
      );
      const deliveredDate = order.UpdatedAt ?? order.CreatedAt;
      const dateStr = deliveredDate
        ? new Date(deliveredDate).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
          })
        : "Recently";

      for (const oi of order.OrderItems ?? order.order_items ?? []) {
        const variant = oi.Variant ?? oi.variant ?? {};
        const prodId = String(variant.ProductID ?? variant.product_id ?? "");
        if (!prodId || reviewedProductIds.has(prodId) || seen.has(prodId)) {
          continue;
        }
        seen.add(prodId);

        list.push({
          orderId: orderDisplay,
          productId: prodId,
          variantId: String(oi.VariantID ?? oi.variant_id ?? ""),
          productName: String(
            oi.ProductName ?? oi.product_name ?? "Crochet Piece"
          ),
          productVariant: String(oi.SKU ?? oi.sku ?? "Standard"),
          productImg:
            variant?.Images?.[0]?.ImageURL ?? variant?.images?.[0]?.url ?? "",
          deliveredDate: dateStr,
        });
      }
    }
    return list;
  }, [deliveredOrdersData?.orders, reviews]);

  const [activeTab, setActiveTab] = useState<ReviewTab>("All");
  const [draftPending, setDraftPending] = useState<PendingReviewItem | null>(
    null
  );
  const [editingReview, setEditingReview] = useState<ReviewRecord | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const avgRating = useMemo(() => {
    if (!reviews.length) return 0;
    const total = reviews.reduce((sum, r) => sum + r.rating, 0);
    return total / reviews.length;
  }, [reviews]);

  const counts = {
    All: pending.length + reviews.length,
    Pending: pending.length,
    Published: reviews.length,
  };

  const handleSaveReview = async (payload: ReviewFormPayload) => {
    const targetProductId = editingReview?.productId ?? draftPending?.productId;
    if (!targetProductId) return;

    const p = payload as ReviewFormPayload & {
      title?: string;
      comment?: string;
      body?: string;
    };
    const commentText = (p.comment ?? p.body ?? "").trim();

    try {
      // Go POST /reviews automatically upserts (creates or updates) per (user_id, product_id)
      await submitReview({
        product_id: targetProductId,
        rating: payload.rating,
        title: p.title?.trim() || undefined,
        comment: commentText,
      }).unwrap();

      setToast({
        message: editingReview
          ? "Review updated ✓"
          : "Thank you for your review ♡",
      });
      setEditingReview(null);
      setDraftPending(null);
    } catch (err) {
      setToast({
        message: getApiError(err, "Could not save review right now."),
      });
    }
  };

  const handleDeleteReview = async (target: ReviewRecord) => {
    try {
      await deleteReview(target.id).unwrap();
      setToast({
        message: `Deleted review for ${target.productName}`,
        undoReview: target,
      });
    } catch (err) {
      setToast({
        message: getApiError(err, "Could not delete review right now."),
      });
    }
  };

  const handleUndoDelete = async () => {
    if (!toast?.undoReview) return;
    const restored = toast.undoReview as ReviewRecord & {
      title?: string;
      comment?: string;
      body?: string;
    };
    setToast(null);
    try {
      await submitReview({
        product_id: restored.productId,
        rating: restored.rating,
        title: restored.title || undefined,
        comment: restored.comment || restored.body || "Great handmade piece",
      }).unwrap();
    } catch (err) {
      setToast({ message: getApiError(err, "Could not restore review.") });
    }
  };

  const isLoading = isReviewsLoading || isOrdersLoading;
  const showPendingSection =
    (activeTab === "All" || activeTab === "Pending") && pending.length > 0;
  const showPublishedSection =
    activeTab === "All" || activeTab === "Published";

  return (
    <div className="relative min-h-screen w-full text-[#3E2329] font-['Quicksand',sans-serif] overflow-x-clip selection:bg-[#E79BB4] selection:text-[#3E2329]">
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
          {toast.undoReview && (
            <button
              type="button"
              onClick={handleUndoDelete}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#C8557A] text-white text-[11px] font-bold shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Undo
            </button>
          )}
        </div>
      )}

      <div className="relative z-10 max-w-4xl mx-auto px-2.5 sm:px-6 lg:px-8 pt-2.5 sm:pt-7 pb-14 sm:pb-20 space-y-2.5 sm:space-y-4">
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
                <h1 className="text-base sm:text-2xl font-serif font-semibold text-[#3E2329] truncate">
                  My Reviews
                </h1>
                <p className="hidden sm:block text-xs text-[#754E59]">
                  Rate delivered crochet pieces &amp; share yarn quality feedback
                </p>
              </div>
            </div>

            <Link
              to="/shop/orders"
              className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FAE8EF] hover:bg-[#F5D3DF] border border-[#E5B2C3] text-[11px] sm:text-xs font-bold text-[#9E385A]"
            >
              <ShoppingBag className="w-3 h-3" />
              <span>Orders</span>
            </Link>
          </div>

          <div className="flex items-center gap-1.5 pt-2.5 mt-2.5 border-t border-[#E8B8C8]/75">
            {REVIEW_TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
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

        {/* ==================== COMPACT STATS STRIP ==================== */}
        <section className="grid grid-cols-3 divide-x divide-[#E8B8C8]/75 rounded-2xl border border-[#E8B7C7] bg-[#FFF6F9]/95 shadow-xs overflow-hidden">
          <div className="py-2.5 px-2 sm:py-3.5 text-center">
            <span className="inline-flex items-center justify-center gap-1 text-sm sm:text-lg font-bold text-[#3E2329] leading-tight">
              <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-[#E59735] text-[#E59735]" />
              {avgRating > 0 ? avgRating.toFixed(1) : "—"}
            </span>
            <span className="block text-[10px] sm:text-xs font-semibold text-[#754E59]">
              Avg Rating
            </span>
          </div>
          <div className="py-2.5 px-2 sm:py-3.5 text-center">
            <span className="block text-sm sm:text-lg font-bold text-[#9E385A] leading-tight">
              {pending.length}
            </span>
            <span className="text-[10px] sm:text-xs font-semibold text-[#754E59]">
              To Rate
            </span>
          </div>
          <div className="py-2.5 px-2 sm:py-3.5 text-center">
            <span className="block text-sm sm:text-lg font-bold text-emerald-700 leading-tight">
              {reviews.length}
            </span>
            <span className="text-[10px] sm:text-xs font-semibold text-[#754E59]">
              Published
            </span>
          </div>
        </section>

        {isLoading ? (
          <section className="rounded-2xl border border-[#E8B7C7] bg-[#FFF6F9]/95 p-12 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#C8557A]" />
            <p className="text-xs font-bold text-[#754E59]">
              Loading your reviews...
            </p>
          </section>
        ) : isError ? (
          <section className="rounded-2xl border border-[#DC819E] bg-[#FCE2EB]/95 p-8 text-center space-y-2.5">
            <AlertCircle className="w-7 h-7 text-[#B8305B] mx-auto" />
            <p className="text-sm font-bold text-[#962247]">
              Unable to load your reviews right now.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-5 py-2 rounded-full bg-[#46242E] text-white text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
          </section>
        ) : (
          <>
            {showPendingSection && (
              <section className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 p-3 sm:p-5 shadow-[0_8px_24px_rgba(166,64,98,0.11)] space-y-2.5">
                <h2 className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#9E385A]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Awaiting Your Rating ({pending.length})
                </h2>

                <div className="divide-y divide-[#EBC1CF]/75 rounded-xl border border-[#EBC1CF] bg-white/85 overflow-hidden">
                  {pending.map((item) => (
                    <div
                      key={`${item.orderId}-${item.productId}`}
                      className="flex items-center justify-between gap-2.5 p-2.5 sm:p-3.5"
                    >
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        {item.productImg && (
                          <img
                            src={item.productImg}
                            alt={item.productName}
                            loading="lazy"
                            className="size-12 sm:size-14 rounded-xl object-cover border border-[#E6B2C3] shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-[#3E2329] truncate">
                            {item.productName}
                          </p>
                          <p className="text-[11px] text-[#754E59] truncate">
                            {item.productVariant} · Delivered{" "}
                            {item.deliveredDate}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingReview(null);
                          setDraftPending(item);
                        }}
                        className="shrink-0 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white text-[11px] sm:text-xs font-bold shadow-xs active:scale-95 transition-all cursor-pointer"
                      >
                        Rate Piece
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {showPublishedSection && (
              <main className="space-y-2.5 sm:space-y-3.5">
                {reviews.length === 0 ? (
                  <section className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 p-8 sm:p-10 text-center">
                    <Star className="w-8 h-8 text-[#C8557A] mx-auto mb-2" />
                    <h2 className="text-base sm:text-lg font-serif font-semibold text-[#3E2329]">
                      No published reviews yet
                    </h2>
                    <p className="text-xs sm:text-sm text-[#754E59] mt-1">
                      Once you review a delivered crochet order, it will appear
                      here.
                    </p>
                  </section>
                ) : (
                  reviews.map((review) => (
                    <ReviewCard
                      key={review.id}
                      review={review}
                      onEdit={(target) => {
                        setDraftPending(null);
                        setEditingReview(target);
                      }}
                      onDelete={handleDeleteReview}
                    />
                  ))
                )}
              </main>
            )}

            {activeTab === "Pending" && pending.length === 0 && (
              <section className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 p-8 sm:p-10 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <h2 className="text-base sm:text-lg font-serif font-semibold text-[#3E2329]">
                  All caught up!
                </h2>
                <p className="text-xs sm:text-sm text-[#754E59] mt-1">
                  You have rated all of your delivered items.
                </p>
              </section>
            )}
          </>
        )}
      </div>

      <ReviewFormSheet
        pendingItem={draftPending}
        editingReview={editingReview}
        onClose={() => {
          setDraftPending(null);
          setEditingReview(null);
        }}
        onSave={handleSaveReview}
      />
    </div>
  );
};

export default Reviews;