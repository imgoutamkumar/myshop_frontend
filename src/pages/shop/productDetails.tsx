import { useEffect, useMemo, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { useSelector } from "react-redux";
import { skipToken } from "@reduxjs/toolkit/query";
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Loader2,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  Truck,
} from "lucide-react";

import { useGetProductByIdQuery } from "@/redux/services/productApi";
import { useAddCartItemMutation } from "@/redux/services/cartApi";
import { useToggleWishlistMutation } from "@/redux/services/wishlistApi";
import { useLazyCheckServiceabilityQuery } from "@/redux/services/addressApi";
import {
  useDeleteReviewMutation,
  useGetProductReviewsQuery,
  useSubmitReviewMutation,
} from "@/redux/services/ordersApi";
import RenderAttributes from "@/components/shop/RenderAttributes";
import AbstractCuteBackground from "@/components/shop/AbstractCuteBackground";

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
  attribute_meta?: Record<string, string>;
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
  is_returnable?: boolean;
  is_cod_available?: boolean;
  brand?: { id: string; name: string };
  highlights?: string[];
  fabric_care?: string;
  delivery_estimate?: string;
  variants: ProductVariant[];
  created_at?: string;
  is_wishlisted?: boolean;
}

const COLOR_SWATCH_MAP: Record<string, string> = {
  red: "#C84B5C",
  blue: "#4D73A8",
  "light blue": "#82AED9",
  yellow: "#E6BC53",
  black: "#2C2226",
  white: "#FAF5F2",
  cream: "#F5ECE0",
  pink: "#DC7A9B",
  blush: "#E8A2B8",
  lavender: "#B69AD6",
  green: "#6A9E7D",
  sage: "#92AE97",
  grey: "#848A94",
  beige: "#D4BD96",
  brown: "#7A5238",
  charcoal: "#3F3C42",
};

const formatCurrency = (amount: number, currency = "INR") => {
  const symbol = currency === "USD" ? "$" : "₹";
  return `${symbol}${amount.toLocaleString("en-IN")}`;
};

function getApiError(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null && "data" in err) {
    const data = (err as { data?: { message?: string; error?: string } }).data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
  }
  return fallback;
}

/**
 * Normalizes Go `dto.ProductResponse` (where `attribute_groups` is an array of
 * `{ name, values: [{ value, meta_info }] }` and `category` is an object)
 * into `ProductDetailData`.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeProduct(raw: any): ProductDetailData | undefined {
  if (!raw || typeof raw !== "object") return undefined;

  const rawVariants = Array.isArray(raw.variants) ? raw.variants : [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const variants: ProductVariant[] = rawVariants.map((v: any) => {
    const flatAttrs: Record<string, string | undefined> = {};
    const attrMeta: Record<string, string> = {};

    if (Array.isArray(v.attribute_groups)) {
      for (const grp of v.attribute_groups) {
        const key = String(grp?.name ?? "").trim().toLowerCase();
        const firstVal = grp?.values?.[0];
        if (key && firstVal?.value) {
          flatAttrs[key] = String(firstVal.value);
          if (firstVal.meta_info) {
            attrMeta[key] = String(firstVal.meta_info);
          }
        }
      }
    } else if (v.attribute_groups && typeof v.attribute_groups === "object") {
      Object.assign(flatAttrs, v.attribute_groups);
    }

    const price = Number(v.price ?? 0);
    const originalPrice = Number(v.original_price ?? price);
    const finalPrice = Number(v.final_price ?? price);

    return {
      id: String(v.id ?? ""),
      sku: String(v.sku ?? ""),
      price,
      discount_percent: Number(v.discount_percent ?? 0),
      original_price: originalPrice,
      final_price: finalPrice,
      stock: Number(v.stock ?? 0),
      Status: String(v.status ?? v.Status ?? "active"),
      attribute_groups: flatAttrs,
      attribute_meta: attrMeta,
      images: Array.isArray(v.images)
        ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
          v.images.map((img: any) => ({
            id: String(img.id ?? img.url),
            url: String(img.url ?? img.image_url ?? ""),
            is_primary: Boolean(img.is_primary),
          }))
        : [],
    };
  });

  const categoryName =
    typeof raw.category === "string"
      ? raw.category
      : raw.category?.name ?? "Crochet";

  return {
    id: String(raw.id ?? ""),
    name: String(raw.name ?? ""),
    short_description: raw.short_description,
    description: raw.description,
    category: categoryName,
    tag: raw.tag,
    rating: raw.rating,
    review_count: raw.review_count,
    base_price: Number(raw.base_price ?? 0),
    currency: String(raw.currency ?? "INR"),
    is_returnable: raw.is_returnable ?? true,
    is_cod_available: raw.is_cod_available ?? true,
    brand: raw.brand,
    highlights: raw.highlights,
    fabric_care: raw.fabric_care,
    delivery_estimate: raw.delivery_estimate,
    variants,
    created_at: raw.created_at,
    is_wishlisted: Boolean(raw.is_wishlisted),
  };
}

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
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { productId } = useParams<{ productId: string }>();
  const variantId = searchParams.get("v");
  const tabsRef = useRef<HTMLElement>(null);

  const auth = useSelector(
    (state: {
      auth?: {
        token?: string | null;
        user?: { id?: string; ID?: string; role?: string } | null;
      };
    }) => state.auth
  );
  const isLoggedIn = Boolean(auth?.token);
  const currentUserId = auth?.user?.id ?? auth?.user?.ID ?? "";

  // Live Product Fetch
  const { data, isLoading, isFetching } = useGetProductByIdQuery(
    productId ? productId : skipToken
  );

  const product = useMemo(
    () => normalizeProduct(data?.data ?? data),
    [data]
  );

  const variants = product?.variants ?? [];

  const selectedVariant = useMemo(() => {
    if (!variants.length) return null;
    if (variantId) {
      const exact = variants.find((v) => v.id === variantId);
      if (exact) return exact;
    }
    return variants[0];
  }, [variants, variantId]);

  const variantImages = selectedVariant?.images ?? [];

  // Cart, Wishlist & Pincode Serviceability mutations
  const [addCartItem, { isLoading: isAddingToBag }] = useAddCartItemMutation();
  const [toggleWishlist, { isLoading: isTogglingWishlist }] =
    useToggleWishlistMutation();
  const [
    checkServiceability,
    { data: serviceability, isFetching: isCheckingPin },
  ] = useLazyCheckServiceabilityQuery();

  // Reviews query & mutations
  const [reviewStarFilter, setReviewStarFilter] = useState<number | undefined>(
    undefined
  );
  const [reviewSort, setReviewSort] = useState<"newest" | "highest" | "lowest">(
    "newest"
  );
  const { data: reviewsData, isFetching: isLoadingReviews } =
    useGetProductReviewsQuery(
      product?.id
        ? {
            productId: product.id,
            rating: reviewStarFilter,
            sort: reviewSort,
          }
        : skipToken
    );
  const [submitReview, { isLoading: isSubmittingReview }] =
    useSubmitReviewMutation();
  const [deleteReview] = useDeleteReviewMutation();

  // Local UI state
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addedToBag, setAddedToBag] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [pincodeInput, setPincodeInput] = useState("");
  const [pincodeError, setPincodeError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "about" | "care" | "specs" | "reviews"
  >("about");

  // Review composer state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewMsg, setReviewMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setActiveImgIndex(0);
    setQuantity(1);
    setAddedToBag(false);
    setIsWishlisted(Boolean(product?.is_wishlisted));
  }, [product?.id, product?.is_wishlisted]);

  useEffect(() => {
    const primaryIdx = variantImages.findIndex((img) => img.is_primary);
    setActiveImgIndex(primaryIdx >= 0 ? primaryIdx : 0);
    setQuantity(1);
  }, [selectedVariant?.id, variantImages.length]);

  useEffect(() => {
    if (!actionFeedback) return;
    const t = setTimeout(() => setActionFeedback(null), 2600);
    return () => clearTimeout(t);
  }, [actionFeedback]);

  const availableColors = useMemo(() => {
    const seen = new Map<string, string | undefined>();
    variants.forEach((v) => {
      const c = v.attribute_groups?.color;
      if (c && !seen.has(c)) {
        seen.set(c, v.attribute_meta?.color);
      }
    });
    return Array.from(seen.entries());
  }, [variants]);

  const availableSizes = useMemo(() => {
    const seen = new Set<string>();
    variants.forEach((v) => {
      if (v.attribute_groups?.size) seen.add(v.attribute_groups.size);
    });
    return Array.from(seen);
  }, [variants]);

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

  const requireLogin = () => {
    navigate("/auth/login", {
      state: {
        from: location.pathname + location.search,
        notice: "Please sign in to save items or place an order.",
      },
    });
  };

  const handleAddToBag = async (): Promise<boolean> => {
    if (!selectedVariant || selectedVariant.stock <= 0) return false;
    if (!isLoggedIn) {
      requireLogin();
      return false;
    }

    try {
      await addCartItem({
        variant_id: selectedVariant.id,
        quantity,
      }).unwrap();
      setAddedToBag(true);
      setTimeout(() => setAddedToBag(false), 1800);
      return true;
    } catch (err) {
      setActionFeedback(
        getApiError(err, "Could not add to bag. Check available stock.")
      );
      return false;
    }
  };

  const handleBuyNow = async () => {
    const ok = await handleAddToBag();
    if (ok) navigate("/shop/checkout");
  };

  const handleToggleWishlist = async () => {
    if (!selectedVariant) return;
    if (!isLoggedIn) {
      requireLogin();
      return;
    }

    const prev = isWishlisted;
    setIsWishlisted(!prev);
    try {
      const res = await toggleWishlist(selectedVariant.id).unwrap();
      setIsWishlisted(res.wishlisted);
      setActionFeedback(
        res.wishlisted ? "Saved to Wishlist ♡" : "Removed from Wishlist"
      );
    } catch (err) {
      setIsWishlisted(prev);
      setActionFeedback(getApiError(err, "Could not update wishlist."));
    }
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    setPincodeError(null);
    const cleaned = pincodeInput.replace(/\D/g, "").slice(0, 6);
    if (!/^[1-9]\d{5}$/.test(cleaned)) {
      setPincodeError("Enter a valid 6-digit Indian pincode.");
      return;
    }
    checkServiceability({
      pincode: cleaned,
      cod: product?.is_cod_available ?? true,
    });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewMsg(null);
    if (!product?.id) return;
    if (!isLoggedIn) {
      requireLogin();
      return;
    }
    if (reviewComment.trim().length < 5) {
      setReviewMsg({
        type: "err",
        text: "Please write at least 5 characters about this piece.",
      });
      return;
    }

    try {
      await submitReview({
        product_id: product.id,
        rating: reviewRating,
        title: reviewTitle.trim() || undefined,
        comment: reviewComment.trim(),
      }).unwrap();
      setReviewTitle("");
      setReviewComment("");
      setReviewMsg({ type: "ok", text: "Thank you! Your review is live ♡" });
    } catch (err) {
      setReviewMsg({
        type: "err",
        text: getApiError(err, "Could not submit review right now."),
      });
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await deleteReview(reviewId).unwrap();
      setActionFeedback("Review deleted.");
    } catch (err) {
      setActionFeedback(getApiError(err, "Could not delete review."));
    }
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

  if (isLoading || isFetching) {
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
            This handmade crochet piece might have wandered off or sold out.
          </p>
          <Link
            to="/shop/products"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#CF5B80] to-[#B04266] hover:from-[#BF4B70] hover:to-[#9C3557] text-white text-sm font-semibold shadow-md transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Crochet Shop
          </Link>
        </div>
      </div>
    );
  }

  const displayedImg = variantImages[activeImgIndex]?.url ?? "";
  const liveRating = reviewsData?.summary?.average_rating ?? product.rating ?? 0;
  const liveReviewCount =
    reviewsData?.summary?.total_reviews ?? product.review_count ?? 0;
  const inStock =
    selectedVariant.stock > 0 &&
    selectedVariant.Status.toLowerCase() !== "inactive";
  const isLowStock = selectedVariant.stock > 0 && selectedVariant.stock <= 5;
  const savings = Math.max(
    0,
    selectedVariant.original_price - selectedVariant.final_price
  );

  return (
    <div className="relative min-h-screen w-full text-[#3E2329] font-['Quicksand',sans-serif] overflow-x-clip selection:bg-[#E79BB4] selection:text-[#3E2329]">
      <AbstractCuteBackground />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#F9DFEA]/70 via-[#F5D2DF]/55 to-[#F1C5D5]/70"
      />

      {actionFeedback && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2 rounded-full border border-[#E5AEC0] bg-[#46242E] px-4 py-2 text-xs font-semibold text-[#FFF5F8] shadow-lg max-w-[92vw]"
        >
          <span>{actionFeedback}</span>
        </div>
      )}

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
              to="/shop/products"
              className="hover:text-[#B54368] font-medium transition-colors"
            >
              {product.category || "Crochet"}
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

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#3E2329]/25 to-transparent"
                />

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

                <div className="absolute top-4 right-4 flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={isTogglingWishlist}
                    onClick={handleToggleWishlist}
                    aria-label={
                      isWishlisted ? "Remove from wishlist" : "Save to wishlist"
                    }
                    aria-pressed={isWishlisted}
                    className="size-10 rounded-full bg-[#FFF5F8]/95 backdrop-blur-md border border-[#E5B0C2] flex items-center justify-center shadow-md hover:scale-110 active:scale-95 transition-all cursor-pointer disabled:opacity-60"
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
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F8D7E3] border border-[#E3A6BA] text-[11px] font-bold tracking-widest uppercase text-[#9E385A]">
                  ✦ {product.brand?.name || "PikaPika Crochet"}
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
                    ? `Only ${selectedVariant.stock} handmade left`
                    : "In Stock"}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-[2.2rem] font-serif font-semibold text-[#3E2329] leading-tight tracking-tight">
                {product.name}
              </h1>

              {product.short_description && (
                <p className="mt-2.5 text-sm sm:text-base text-[#6E4D55] leading-relaxed">
                  {product.short_description}
                </p>
              )}

              {/* Live Rating Summary Button -> jumps to Reviews Tab */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab("reviews");
                  tabsRef.current?.scrollIntoView({ behavior: "smooth" });
                }}
                className="flex items-center gap-2.5 mt-4 w-fit cursor-pointer group"
              >
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(liveRating)
                          ? "fill-[#E59735] text-[#E59735]"
                          : "fill-[#F2CEDB] text-[#E3B1C2]"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-bold text-[#3E2329]">
                  {liveReviewCount > 0 ? liveRating.toFixed(1) : "New"}
                </span>
                <span className="text-xs font-medium text-[#845C67] group-hover:text-[#9E385A] underline-offset-2 group-hover:underline">
                  ({liveReviewCount}{" "}
                  {liveReviewCount === 1 ? "review" : "reviews"})
                </span>
              </button>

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

              {/* Color / Yarn Shade Selector */}
              {availableColors.length > 0 && (
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-bold tracking-wider uppercase text-[#754E59]">
                      Color / Shade
                    </span>
                    <span className="text-xs font-bold text-[#A63D60]">
                      {selectedVariant.attribute_groups?.color}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {availableColors.map(([color, metaHex]) => {
                      const isActive =
                        selectedVariant.attribute_groups?.color === color;
                      const hex =
                        metaHex ||
                        COLOR_SWATCH_MAP[color.toLowerCase()] ||
                        "#C8557A";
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
                  <div className="inline-flex items-center rounded-full bg-[#FFF9FB] border border-[#DF9FB5] p-1 shadow-sm">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1 || isAddingToBag}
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
                      disabled={
                        quantity >= selectedVariant.stock || isAddingToBag
                      }
                      aria-label="Increase quantity"
                      className="size-9 rounded-full flex items-center justify-center text-[#4A2B33] hover:bg-[#F7D7E2] disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={!inStock || isAddingToBag}
                    onClick={handleAddToBag}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#FFF9FB] border-2 border-[#C8557A] text-[#9E385A] font-bold text-sm hover:bg-[#F9DDE7] active:scale-[0.98] disabled:opacity-50 transition-all shadow-sm cursor-pointer"
                  >
                    {isAddingToBag ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#B54368]" />
                        Adding...
                      </>
                    ) : addedToBag ? (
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

                <button
                  type="button"
                  disabled={!inStock || isAddingToBag}
                  onClick={handleBuyNow}
                  className="w-full py-3.5 px-8 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] hover:from-[#BF4B70] hover:via-[#AD3D62] hover:to-[#922F50] text-white font-bold text-sm tracking-wide shadow-[0_10px_24px_rgba(182,66,104,0.42)] hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer"
                >
                  {inStock ? "Buy Now ✦" : "Currently Sold Out"}
                </button>
              </div>

              {/* Shiprocket Pincode Delivery Check */}
              <form
                onSubmit={handleCheckPincode}
                className="mt-5 rounded-2xl border border-[#E5B2C3] bg-[#FFF9FB] p-3.5 space-y-2"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6E4450]">
                  <MapPin className="w-3.5 h-3.5 text-[#B54368]" />
                  Check Delivery &amp; COD
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pincodeInput}
                    onChange={(e) => {
                      setPincodeInput(e.target.value.replace(/\D/g, ""));
                      if (pincodeError) setPincodeError(null);
                    }}
                    placeholder="Enter 6-digit pincode"
                    className="flex-1 min-w-0 h-9 rounded-full border border-[#E2ADC0] bg-white px-3.5 text-xs font-semibold text-[#3E2329] placeholder:text-[#A47D88] focus:outline-none focus:border-[#C8557A]"
                  />
                  <button
                    type="submit"
                    disabled={isCheckingPin}
                    className="px-4 h-9 rounded-full bg-[#46242E] hover:bg-[#B53F66] text-white text-xs font-bold cursor-pointer disabled:opacity-55 shrink-0"
                  >
                    {isCheckingPin ? "Checking..." : "Check"}
                  </button>
                </div>
                {pincodeError && (
                  <p className="text-[11px] font-semibold text-[#B8305B]">
                    {pincodeError}
                  </p>
                )}
                {serviceability && !pincodeError && (
                  <p
                    className={`text-xs font-semibold ${
                      serviceability.serviceable
                        ? "text-emerald-700"
                        : "text-[#962247]"
                    }`}
                  >
                    {serviceability.serviceable
                      ? `Deliverable to ${serviceability.delivery_pincode} in ~${serviceability.estimated_days} days · ${
                          serviceability.cod_available &&
                          product.is_cod_available
                            ? "COD available"
                            : "Prepaid only"
                        }`
                      : `Sorry, delivery is currently unavailable to ${serviceability.delivery_pincode}.`}
                  </p>
                )}
              </form>

              {/* Boutique Trust Perks */}
              <div className="mt-6 grid grid-cols-3 gap-2.5 pt-5 border-t border-[#E8B8C8]">
                <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-[#FAE6EE] border border-[#E5B2C3]">
                  <Truck className="w-4 h-4 text-[#B54368] mb-1.5" />
                  <span className="text-[11px] font-bold text-[#3E2329]">
                    Free ₹1,499+
                  </span>
                  <span className="text-[10px] font-medium text-[#7C5661]">
                    {product.delivery_estimate || "3–5 days"}
                  </span>
                </div>
                <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-[#FAE6EE] border border-[#E5B2C3]">
                  <RotateCcw className="w-4 h-4 text-[#B54368] mb-1.5" />
                  <span className="text-[11px] font-bold text-[#3E2329]">
                    {product.is_returnable ? "Easy Returns" : "Final Sale"}
                  </span>
                  <span className="text-[10px] font-medium text-[#7C5661]">
                    {product.is_returnable ? "7-day exchange" : "Made to order"}
                  </span>
                </div>
                <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-[#FAE6EE] border border-[#E5B2C3]">
                  <ShieldCheck className="w-4 h-4 text-[#B54368] mb-1.5" />
                  <span className="text-[11px] font-bold text-[#3E2329]">
                    Handcrafted
                  </span>
                  <span className="text-[10px] font-medium text-[#7C5661]">
                    {product.is_cod_available ? "COD & Prepaid" : "Prepaid only"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Below-the-Fold Tabbed Details + Live Reviews Card */}
        <section
          ref={tabsRef}
          className="mt-10 bg-[#FFF6F9]/88 backdrop-blur-md border border-[#E8B7C7] rounded-[2.25rem] p-5 sm:p-8 shadow-[0_14px_40px_rgba(166,64,98,0.14)]"
        >
          <div className="flex flex-wrap gap-2 border-b border-[#E8B8C8] pb-4 mb-6">
            {[
              { id: "about", label: "About This Piece" },
              { id: "care", label: "Yarn & Care" },
              { id: "specs", label: "Specifications" },
              {
                id: "reviews",
                label: `Reviews (${liveReviewCount})`,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() =>
                  setActiveTab(
                    tab.id as "about" | "care" | "specs" | "reviews"
                  )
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
                  Handcrafted Details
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
                Gentle Crochet Care Guide
              </h2>
              <p className="text-sm sm:text-base text-[#6A4A53] leading-relaxed">
                {product.fabric_care ||
                  "Hand wash gently in cool water with mild soap. Do not wring or bleach — reshape while damp and dry flat in shade to keep every stitch soft and tidy."}
              </p>
            </div>
          )}

          {activeTab === "specs" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl bg-[#FAE6EE] border border-[#E5B2C3] p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#845C67]">
                    Studio / Brand
                  </p>
                  <p className="text-sm font-bold text-[#3E2329] mt-0.5">
                    {product.brand?.name || "PikaPika Crochet"}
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
                    Color / Shade
                  </p>
                  <p className="text-sm font-bold text-[#3E2329] mt-0.5">
                    {selectedVariant.attribute_groups?.color || "Classic"}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FAE6EE] border border-[#E5B2C3] p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#845C67]">
                    Size
                  </p>
                  <p className="text-sm font-bold text-[#3E2329] mt-0.5">
                    {selectedVariant.attribute_groups?.size || "Standard"}
                  </p>
                </div>
              </div>

              <RenderAttributes product={product} />
            </div>
          )}

          {/* ==================== LIVE REVIEWS TAB ==================== */}
          {activeTab === "reviews" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
              {/* Left: Rating Distribution + Write Review Form */}
              <div className="lg:col-span-5 space-y-5">
                <div className="rounded-2xl border border-[#E5B2C3] bg-[#FAE8EF]/65 p-4 space-y-3">
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <span className="block text-3xl font-extrabold text-[#3E2329] tabular-nums">
                        {liveReviewCount > 0 ? liveRating.toFixed(1) : "0.0"}
                      </span>
                      <div className="flex items-center justify-center gap-0.5 mt-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < Math.round(liveRating)
                                ? "fill-[#E59735] text-[#E59735]"
                                : "fill-[#F2CEDB] text-[#E3B1C2]"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] font-bold text-[#754E59]">
                        {liveReviewCount} ratings
                      </span>
                    </div>

                    <div className="flex-1 space-y-1">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count =
                          reviewsData?.summary?.breakdown?.[star] ?? 0;
                        const pct =
                          liveReviewCount > 0
                            ? Math.round((count / liveReviewCount) * 100)
                            : 0;
                        return (
                          <button
                            key={star}
                            type="button"
                            onClick={() =>
                              setReviewStarFilter((prev) =>
                                prev === star ? undefined : star
                              )
                            }
                            className={`w-full flex items-center gap-2 text-[11px] font-bold cursor-pointer rounded px-1 py-0.5 transition-colors ${
                              reviewStarFilter === star
                                ? "bg-[#F3CAD8]"
                                : "hover:bg-white/60"
                            }`}
                          >
                            <span className="w-6 text-left text-[#5C3640]">
                              {star}★
                            </span>
                            <div className="flex-1 h-1.5 rounded-full bg-[#F1C9D8] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#C8557A]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="w-6 text-right text-[#754E59] tabular-nums">
                              {count}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Review Form */}
                <form
                  onSubmit={handleReviewSubmit}
                  className="rounded-2xl border border-[#E5B2C3] bg-white/90 p-4 space-y-3"
                >
                  <h3 className="text-sm font-bold text-[#3E2329]">
                    Write a Review
                  </h3>

                  {reviewMsg && (
                    <div
                      className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${
                        reviewMsg.type === "ok"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-[#FCE2EB] text-[#962247] border border-[#DC819E]"
                      }`}
                    >
                      {reviewMsg.type === "err" && (
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{reviewMsg.text}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-0.5 cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 transition-colors ${
                            star <= reviewRating
                              ? "fill-[#E59735] text-[#E59735]"
                              : "fill-[#F2CEDB] text-[#E3B1C2]"
                          }`}
                        />
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="Headline (optional)"
                    maxLength={150}
                    className="w-full h-9 rounded-xl border border-[#E2ADC0] bg-[#FFF9FB] px-3 text-xs font-medium text-[#3E2329] placeholder:text-[#A47D88] focus:outline-none focus:border-[#C8557A]"
                  />

                  <textarea
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share how the yarn quality, stitching, and colors look..."
                    maxLength={2000}
                    className="w-full rounded-xl border border-[#E2ADC0] bg-[#FFF9FB] p-3 text-xs font-medium text-[#3E2329] placeholder:text-[#A47D88] focus:outline-none focus:border-[#C8557A]"
                  />

                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="w-full h-10 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] hover:from-[#BF4B70] hover:to-[#922F50] disabled:opacity-55 text-white text-xs font-bold shadow-sm cursor-pointer inline-flex items-center justify-center gap-1.5"
                  >
                    {isSubmittingReview && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    )}
                    {isLoggedIn ? "Submit Review" : "Sign In to Review"}
                  </button>
                </form>
              </div>

              {/* Right: Reviews List */}
              <div className="lg:col-span-7 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#6E4450]">
                    <span>Customer Feedback</span>
                    {reviewStarFilter && (
                      <button
                        type="button"
                        onClick={() => setReviewStarFilter(undefined)}
                        className="px-2 py-0.5 rounded-full bg-[#46242E] text-white text-[10px] cursor-pointer"
                      >
                        {reviewStarFilter}★ ×
                      </button>
                    )}
                  </div>

                  <select
                    value={reviewSort}
                    onChange={(e) =>
                      setReviewSort(
                        e.target.value as "newest" | "highest" | "lowest"
                      )
                    }
                    aria-label="Sort reviews"
                    className="h-8 rounded-full border border-[#E2ADC0] bg-white px-3 text-xs font-bold text-[#4A2B33]"
                  >
                    <option value="newest">Newest first</option>
                    <option value="highest">Highest rated</option>
                    <option value="lowest">Lowest rated</option>
                  </select>
                </div>

                {isLoadingReviews ? (
                  <div className="py-10 flex items-center justify-center gap-2 text-xs font-bold text-[#754E59]">
                    <Loader2 className="w-4 h-4 animate-spin text-[#C8557A]" />
                    Loading reviews...
                  </div>
                ) : (reviewsData?.reviews ?? []).length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#E2ADC0] bg-white/60 p-8 text-center text-xs font-semibold text-[#754E59]">
                    No reviews yet for this filter. Be the first to share your
                    thoughts!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {(reviewsData?.reviews ?? []).map((rev) => {
                      const canDelete =
                        Boolean(currentUserId) && rev.user_id === currentUserId;
                      return (
                        <article
                          key={rev.id}
                          className="rounded-2xl border border-[#EBC1CF] bg-white/90 p-4 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-extrabold text-[#3E2329]">
                                  {rev.user_name}
                                </span>
                                {rev.is_verified_purchase && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-800">
                                    <BadgeCheck className="w-3 h-3" />
                                    Verified Buyer
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1 mt-0.5">
                                {Array.from({ length: 5 }).map((_, idx) => (
                                  <Star
                                    key={idx}
                                    className={`w-3 h-3 ${
                                      idx < rev.rating
                                        ? "fill-[#E59735] text-[#E59735]"
                                        : "fill-[#F2CEDB] text-[#E3B1C2]"
                                    }`}
                                  />
                                ))}
                                <span className="ml-1 text-[10px] font-semibold text-[#8C6570]">
                                  {new Date(rev.created_at).toLocaleDateString(
                                    "en-IN",
                                    {
                                      day: "2-digit",
                                      month: "short",
                                      year: "numeric",
                                    }
                                  )}
                                </span>
                              </div>
                            </div>

                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => handleDeleteReview(rev.id)}
                                aria-label="Delete review"
                                className="p-1.5 rounded-full text-rose-600 hover:bg-rose-50 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          {rev.title && (
                            <h4 className="text-xs font-bold text-[#3E2329]">
                              {rev.title}
                            </h4>
                          )}
                          <p className="text-xs sm:text-sm text-[#5C3942] leading-relaxed">
                            {rev.comment}
                          </p>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default ProductDetails;