import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Gift,
  Sparkles,
  Ticket,
  Wallet,
} from "lucide-react";

import AbstractCuteBackground from "@/components/shop/AbstractCuteBackground";
import CouponCard from "@/components/shop/rewards/CouponCard";
import CreditLedgerCard from "@/components/shop/rewards/CreditLedgerCard";
import { formatINR } from "@/components/shop/types/order";
import {
  INITIAL_STORE_CREDIT,
  MOCK_COUPONS,
  MOCK_CREDIT_LEDGER,
  type CouponRecord,
  type CouponStatus,
  type CreditTransaction,
} from "@/components/shop/types/reward";

type CouponFilter = "All" | CouponStatus;
const COUPON_FILTERS: CouponFilter[] = [
  "All",
  "Available",
  "Expiring Soon",
  "Used",
];

// Demo gift voucher codes for local testing before connecting Go backend
const DEMO_VOUCHERS: Record<string, number> = {
  PIKA100: 100,
  GIFT500: 500,
};

const Rewards = () => {
  // Later: replace with `useGetWalletQuery()` and `useGetCouponsQuery()`
  const [balance, setBalance] = useState(INITIAL_STORE_CREDIT);
  const [transactions, setTransactions] =
    useState<CreditTransaction[]>(MOCK_CREDIT_LEDGER);
  const [coupons] = useState<CouponRecord[]>(MOCK_COUPONS);

  const [activeFilter, setActiveFilter] = useState<CouponFilter>("All");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [voucherInput, setVoucherInput] = useState("");
  const [redeemedVouchers, setRedeemedVouchers] = useState<string[]>([]);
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

  const handleRedeemVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    const code = voucherInput.trim().toUpperCase();
    if (!code) return;

    if (redeemedVouchers.includes(code)) {
      setToast({ message: `Voucher ${code} was already redeemed.`, tone: "info" });
      return;
    }

    // Wire RTK Query: const res = await redeemGiftVoucher({ code }).unwrap()
    const demoAmount = DEMO_VOUCHERS[code];
    if (!demoAmount) {
      setToast({
        message: "Invalid voucher (try demo code PIKA100 or GIFT500).",
        tone: "info",
      });
      return;
    }

    setBalance((prev) => prev + demoAmount);
    setRedeemedVouchers((prev) => [...prev, code]);
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        title: `Gift Voucher · ${code}`,
        subtitle: "Added to PikaPika Store Credit",
        date: new Date().toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        amount: demoAmount,
        type: "credit",
      },
      ...prev,
    ]);
    setVoucherInput("");
    setToast({
      message: `${formatINR(demoAmount)} added to your Store Credit ✓`,
      tone: "success",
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

      {/* Toast */}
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
                  Credits & Coupons
                </h1>
                <p className="hidden sm:block text-xs text-[#754E59]">
                  Store wallet balance, gift vouchers & active boutique offers
                </p>
              </div>
            </div>

            <Link
              to="/shop"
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
                Auto-applicable at checkout · Zero expiry · Instant return
                credits
              </p>
            </div>

            {/* Inline Gift Voucher Redeem Bar */}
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
                  placeholder="Gift voucher code"
                  aria-label="Gift voucher code"
                  className="w-full h-9 sm:h-10 pl-8 pr-3 rounded-full bg-white/15 border border-white/30 text-xs font-bold uppercase tracking-wider text-white placeholder:text-[#FFE6EE]/70 placeholder:normal-case placeholder:tracking-normal focus:outline-none focus:bg-white/20"
                />
              </div>
              <button
                type="submit"
                className="shrink-0 h-9 sm:h-10 px-4 rounded-full bg-[#FFF6F9] hover:bg-white text-[#46242E] text-xs font-extrabold shadow-sm active:scale-95 transition-all cursor-pointer"
              >
                Redeem
              </button>
            </form>
          </div>
        </section>

        {/* ==================== COUPONS SECTION ==================== */}
        <section className="space-y-2.5 sm:space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-0.5">
            <h2 className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#6E4450]">
              <Ticket className="w-3.5 h-3.5 text-[#B54368]" />
              Boutique Coupons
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

          {filteredCoupons.length === 0 ? (
            <div className="rounded-2xl border border-[#E8B7C7] bg-[#FFF6F9]/95 p-8 text-center">
              <p className="text-sm font-serif font-semibold text-[#3E2329]">
                No coupons in this category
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