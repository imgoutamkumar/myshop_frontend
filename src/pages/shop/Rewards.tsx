import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Gift,
  Loader2,
  Sparkles,
  Ticket,
  Wallet,
} from "lucide-react";

import AbstractCuteBackground from "@/components/shop/AbstractCuteBackground";
import CouponCard from "@/components/shop/rewards/CouponCard";
import CreditLedgerCard from "@/components/shop/rewards/CreditLedgerCard";
import { formatINR } from "@/components/shop/types/order";
import type {
  CouponRecord,
  CouponStatus,
  CreditTransaction,
} from "@/components/shop/types/reward";
import { useGetActiveCouponsQuery } from "@/redux/services/ordersApi";

type CouponFilter = "All" | CouponStatus;
const COUPON_FILTERS: CouponFilter[] = [
  "All",
  "Available",
  "Expiring Soon",
  "Used",
];

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapBackendCoupon(raw: any): CouponRecord {
  const typeRaw = String(
    raw.DiscountType ?? raw.discount_type ?? "flat"
  ).toLowerCase();
  const isPercent = typeRaw === "percent";
  const value = isPercent
    ? Number(raw.DiscountPercent ?? raw.discount_percent ?? 0)
    : Math.round(Number(raw.DiscountAmount ?? raw.discount_amount ?? 0) / 100);
  const minOrder = Math.round(
    Number(raw.MinOrderValue ?? raw.min_order_value ?? 0) / 100
  );
  const maxDiscRaw = raw.MaxDiscount ?? raw.max_discount;
  const maxDiscount =
    maxDiscRaw != null ? Math.round(Number(maxDiscRaw) / 100) : undefined;
  const code = String(raw.Code ?? raw.code ?? "");
  const expRaw = raw.ExpiresAt ?? raw.expires_at;

  let status: CouponStatus = "Available";
  let expiresAt = "Limited time";
  if (expRaw) {
    const expDate = new Date(expRaw);
    if (!Number.isNaN(expDate.getTime())) {
      expiresAt = expDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
      const remainingMs = expDate.getTime() - Date.now();
      if (remainingMs > 0 && remainingMs <= SEVEN_DAYS_MS) {
        status = "Expiring Soon";
      }
    }
  }

  return {
    id: String(raw.ID ?? raw.id ?? code),
    code,
    badge: isPercent ? `${value}% OFF` : `₹${value} OFF`,
    title: isPercent
      ? `${value}% OFF${maxDiscount ? ` (up to ₹${maxDiscount})` : ""}`
      : `Flat ₹${value} OFF`,
    description:
      minOrder > 0
        ? `Valid on handmade crochet orders above ₹${minOrder}.`
        : "Valid on all handmade crochet pieces.",
    minOrder,
    maxDiscount,
    expiresAt,
    status,
  };
}

const Rewards = () => {
  const {
    data: rawCoupons = [],
    isLoading,
    isError,
    refetch,
  } = useGetActiveCouponsQuery();

  const coupons = useMemo(
    () => rawCoupons.map(mapBackendCoupon),
    [rawCoupons]
  );

  // Store credit starts at ₹0 until a dedicated wallet ledger endpoint is enabled
  const balance = 0;
  const transactions: CreditTransaction[] = [];

  const [activeFilter, setActiveFilter] = useState<CouponFilter>("All");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [voucherInput, setVoucherInput] = useState("");
  const [toast, setToast] = useState<{
    message: string;
    tone: "success" | "info";
  } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const counts = useMemo(
    () => ({
      All: coupons.length,
      Available: coupons.filter((c) => c.status === "Available").length,
      "Expiring Soon": coupons.filter((c) => c.status === "Expiring Soon")
        .length,
      Used: coupons.filter((c) => c.status === "Used").length,
    }),
    [coupons]
  );

  const filteredCoupons = useMemo(() => {
    if (activeFilter === "All") return coupons;
    return coupons.filter((c) => c.status === activeFilter);
  }, [coupons, activeFilter]);

  const handleCopyCoupon = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
    setCopiedCode(code);
    setToast({
      message: `Copied ${code} — paste at checkout ♡`,
      tone: "success",
    });
    setTimeout(() => setCopiedCode(null), 1800);
  };

  const handleRedeemVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = voucherInput.trim().toUpperCase();
    if (!code) return;

    const matched = coupons.find((c) => c.code.toUpperCase() === code);
    if (matched) {
      await handleCopyCoupon(matched.code);
      setVoucherInput("");
      return;
    }

    setToast({
      message:
        "No active offer matches that code. Apply valid promo codes at checkout.",
      tone: "info",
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
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2 rounded-full border border-[#E5AEC0] bg-[#46242E] px-4 py-2 text-xs font-semibold text-[#FFF5F8] shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-200 max-w-[92vw]"
        >
          {toast.tone === "success" ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9EB8] shrink-0" />
          ) : (
            <AlertCircle className="w-3.5 h-3.5 text-[#F7C97E] shrink-0" />
          )}
          <span className="truncate">{toast.message}</span>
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
                  Credits &amp; Coupons
                </h1>
                <p className="hidden sm:block text-xs text-[#754E59]">
                  Store wallet balance &amp; active crochet studio offers
                </p>
              </div>
            </div>

            <Link
              to="/shop/products"
              className="shrink-0 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white text-[11px] sm:text-xs font-bold shadow-xs"
            >
              <Sparkles className="w-3 h-3" />
              Shop Now
            </Link>
          </div>
        </header>

        {/* ==================== STORE CREDIT WALLET HERO ==================== */}
        <section className="relative overflow-hidden rounded-2xl sm:rounded-[2rem] bg-gradient-to-br from-[#461D2C] via-[#8A2C4D] to-[#C8557A] p-4 sm:p-6 text-white shadow-[0_16px_38px_rgba(130,36,70,0.28)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-12 size-44 rounded-full bg-white/10 blur-2xl"
          />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[10px] font-bold uppercase tracking-widest text-[#FFE6EE]">
                <Wallet className="w-3 h-3 text-[#F7C97E]" />
                PikaPika Store Credit
              </span>
              <p className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-2 tabular-nums">
                {formatINR(balance)}
              </p>
              <p className="text-[11px] sm:text-xs text-[#FFE6EE]/85 mt-0.5">
                Approved return credits &amp; promo perks appear here
              </p>
            </div>

            <form
              onSubmit={handleRedeemVoucher}
              className="flex items-center gap-1.5 w-full sm:w-auto"
            >
              <div className="relative flex-1 sm:w-48">
                <Gift className="w-3.5 h-3.5 text-[#FFDCE8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={voucherInput}
                  onChange={(e) => setVoucherInput(e.target.value)}
                  placeholder="Find promo code"
                  aria-label="Promo code"
                  className="w-full h-9 sm:h-10 pl-8 pr-3 rounded-full bg-white/15 border border-white/30 text-xs font-bold uppercase tracking-wider text-white placeholder:text-[#FFE6EE]/70 placeholder:normal-case placeholder:tracking-normal focus:outline-none focus:bg-white/20"
                />
              </div>
              <button
                type="submit"
                className="shrink-0 h-9 sm:h-10 px-4 rounded-full bg-[#FFF6F9] hover:bg-white text-[#46242E] text-xs font-extrabold shadow-sm active:scale-95 transition-all cursor-pointer"
              >
                Check
              </button>
            </form>
          </div>
        </section>

        {/* ==================== LIVE COUPONS SECTION ==================== */}
        <section className="space-y-2.5 sm:space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-0.5">
            <h2 className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#6E4450]">
              <Ticket className="w-3.5 h-3.5 text-[#B54368]" />
              Active Studio Coupons
            </h2>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {COUPON_FILTERS.map((filter) => {
                const isActive = activeFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={`shrink-0 inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#46242E] text-[#FFF5F8] shadow-xs"
                        : "bg-[#FFF6F9]/90 border border-[#E6B2C3] text-[#6E4450]"
                    }`}
                  >
                    <span>{filter}</span>
                    <span
                      className={`px-1.5 py-0.5 text-[9px] leading-none rounded-full ${
                        isActive
                          ? "bg-[#C8557A] text-white"
                          : "bg-[#F8D7E3] text-[#9E385A]"
                      }`}
                    >
                      {counts[filter]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {isLoading ? (
            <div className="rounded-2xl border border-[#E8B7C7] bg-[#FFF6F9]/95 p-10 flex items-center justify-center gap-2 text-xs font-bold text-[#754E59]">
              <Loader2 className="w-4 h-4 animate-spin text-[#C8557A]" />
              Loading live offers...
            </div>
          ) : isError ? (
            <div className="rounded-2xl border border-[#DC819E] bg-[#FCE2EB]/95 p-8 text-center space-y-2">
              <AlertCircle className="w-6 h-6 text-[#B8305B] mx-auto" />
              <p className="text-xs font-bold text-[#962247]">
                Could not load active coupons right now.
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="px-4 py-1.5 rounded-full bg-[#46242E] text-white text-xs font-bold cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : filteredCoupons.length === 0 ? (
            <div className="rounded-2xl border border-[#E8B7C7] bg-[#FFF6F9]/95 p-8 text-center">
              <p className="text-sm font-serif font-semibold text-[#3E2329]">
                {coupons.length === 0
                  ? "No active coupons right now — check back for our next drop!"
                  : "No coupons in this category"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-4">
              {filteredCoupons.map((coupon) => (
                <CouponCard
                  key={coupon.id}
                  coupon={coupon}
                  isCopied={copiedCode === coupon.code}
                  onCopy={handleCopyCoupon}
                />
              ))}
            </div>
          )}
        </section>

        {/* ==================== WALLET TRANSACTION LEDGER ==================== */}
        <CreditLedgerCard transactions={transactions} />
      </div>
    </div>
  );
};

export default Rewards;