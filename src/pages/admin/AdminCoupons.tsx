import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  Ticket,
  Trash2,
} from "lucide-react";

import AdminPageHeader from "@/components/admin/shared/AdminPageHeader";
import { formatINR } from "@/components/admin/types/adminDashboard";
import {
  useCreateAdminCouponMutation,
  useDeleteAdminCouponMutation,
  useGetAdminCouponsQuery,
  useToggleAdminCouponMutation,
} from "@/redux/services/adminApi";

interface NormalizedCoupon {
  id: string;
  code: string;
  label: string;
  minOrder: number;
  usedCount: number;
  usageLimit: number | null;
  expiresAt: string;
  isActive: boolean;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeCoupon(raw: any): NormalizedCoupon {
  const isPercent =
    String(raw?.DiscountType ?? raw?.discount_type ?? "flat").toLowerCase() ===
    "percent";
  const pct = Number(raw?.DiscountPercent ?? raw?.discount_percent ?? 0);
  const flatInr = Math.round(
    Number(raw?.DiscountAmount ?? raw?.discount_amount ?? 0) / 100
  );
  const maxDiscRaw = raw?.MaxDiscount ?? raw?.max_discount;
  const maxDiscInr =
    maxDiscRaw != null ? Math.round(Number(maxDiscRaw) / 100) : null;
  const expRaw = raw?.ExpiresAt ?? raw?.expires_at;
  const limitRaw = raw?.UsageLimit ?? raw?.usage_limit;

  return {
    id: String(raw?.ID ?? raw?.id ?? ""),
    code: String(raw?.Code ?? raw?.code ?? ""),
    label: isPercent
      ? `${pct}% OFF${maxDiscInr ? ` (Max ₹${maxDiscInr})` : ""}`
      : `Flat ₹${flatInr} OFF`,
    minOrder: Math.round(
      Number(raw?.MinOrderValue ?? raw?.min_order_value ?? 0) / 100
    ),
    usedCount: Number(raw?.UsedCount ?? raw?.used_count ?? 0),
    usageLimit: limitRaw != null ? Number(limitRaw) : null,
    expiresAt: expRaw
      ? new Date(expRaw).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "No expiry",
    isActive: Boolean(raw?.IsActive ?? raw?.is_active ?? false),
  };
}

function getApiError(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null && "data" in err) {
    const data = (err as { data?: { message?: string; error?: string } }).data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
  }
  return fallback;
}

const AdminCoupons = () => {
  const { data: rawCoupons = [], isLoading, isError, refetch } =
    useGetAdminCouponsQuery();
  const [createCoupon, { isLoading: isCreating }] =
    useCreateAdminCouponMutation();
  const [toggleCoupon] = useToggleAdminCouponMutation();
  const [deleteCoupon] = useDeleteAdminCouponMutation();

  const coupons = useMemo(
    () => rawCoupons.map(normalizeCoupon),
    [rawCoupons]
  );

  const [showForm, setShowForm] = useState(false);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "flat">("percent");
  const [value, setValue] = useState("15");
  const [maxDiscount, setMaxDiscount] = useState("500");
  const [minOrder, setMinOrder] = useState("999");
  const [usageLimit, setUsageLimit] = useState("250");
  const [expiresAt, setExpiresAt] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericVal = Number(value);
    if (!code.trim() || Number.isNaN(numericVal) || numericVal <= 0) return;

    try {
      await createCoupon({
        code: code.trim().toUpperCase(),
        discount_type: discountType,
        discount_percent: discountType === "percent" ? numericVal : 0,
        discount_amount_inr: discountType === "flat" ? numericVal : 0,
        min_order_inr: Number(minOrder) || 0,
        max_discount_inr:
          discountType === "percent" && Number(maxDiscount) > 0
            ? Number(maxDiscount)
            : undefined,
        usage_limit: Number(usageLimit) > 0 ? Number(usageLimit) : undefined,
        per_user_limit: 1,
        expires_at: expiresAt ? new Date(expiresAt).toISOString() : undefined,
      }).unwrap();

      setCode("");
      setShowForm(false);
      setToast("Coupon published to store ✓");
    } catch (err) {
      setToast(getApiError(err, "Could not create coupon."));
    }
  };

  const handleToggle = async (c: NormalizedCoupon) => {
    try {
      await toggleCoupon(c.id).unwrap();
      setToast(`Updated ${c.code} status ✓`);
    } catch (err) {
      setToast(getApiError(err, "Could not toggle coupon."));
    }
  };

  const handleDelete = async (c: NormalizedCoupon) => {
    if (!window.confirm(`Delete coupon ${c.code}?`)) return;
    try {
      await deleteCoupon(c.id).unwrap();
      setToast(`Deleted ${c.code}`);
    } catch (err) {
      setToast(getApiError(err, "Could not delete coupon."));
    }
  };

  return (
    <div className="max-w-[1520px] mx-auto px-2.5 sm:px-4 lg:px-5 py-3 space-y-3 font-['Quicksand',sans-serif]">
      {toast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border border-[#E5AEC0] bg-[#46242E] px-4 py-2 text-xs font-bold text-[#FFF5F8] shadow-xl"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9EB8] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <AdminPageHeader
        title="Coupons & Promos"
        subtitle="Create promo codes, track redemptions & toggle seasonal crochet offers"
        count={coupons.length}
        actions={
          <button
            type="button"
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-1 h-9 px-3.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Coupon
          </button>
        }
      />

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-[#C8557A] bg-[#FFF6F9] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 items-end"
        >
          <label className="space-y-1">
            <span className="text-[10px] font-bold uppercase text-[#6E4450]">
              Code
            </span>
            <input
              required
              placeholder="YARN15"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs font-bold uppercase"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10px] font-bold uppercase text-[#6E4450]">
              Type
            </span>
            <select
              value={discountType}
              onChange={(e) =>
                setDiscountType(e.target.value as "percent" | "flat")
              }
              className="w-full h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs font-bold"
            >
              <option value="percent">Percent %</option>
              <option value="flat">Flat ₹</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-[10px] font-bold uppercase text-[#6E4450]">
              {discountType === "percent" ? "Percent (1–90)" : "Amount (₹)"}
            </span>
            <input
              type="number"
              required
              min={1}
              max={discountType === "percent" ? 90 : undefined}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs font-bold"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10px] font-bold uppercase text-[#6E4450]">
              {discountType === "percent" ? "Max Off (₹)" : "Usage Limit"}
            </span>
            <input
              type="number"
              min={0}
              value={discountType === "percent" ? maxDiscount : usageLimit}
              onChange={(e) =>
                discountType === "percent"
                  ? setMaxDiscount(e.target.value)
                  : setUsageLimit(e.target.value)
              }
              className="w-full h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs font-medium"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10px] font-bold uppercase text-[#6E4450]">
              Min Cart (₹) / Expiry
            </span>
            <div className="flex gap-1.5">
              <input
                type="number"
                min={0}
                value={minOrder}
                onChange={(e) => setMinOrder(e.target.value)}
                placeholder="Min ₹"
                className="w-1/2 h-9 rounded-xl border border-[#E2ADC0] bg-white px-2 text-xs font-medium"
              />
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                aria-label="Expiry date"
                className="w-1/2 h-9 rounded-xl border border-[#E2ADC0] bg-white px-2 text-[11px]"
              />
            </div>
          </label>
          <button
            type="submit"
            disabled={isCreating}
            className="h-9 rounded-full bg-[#46242E] disabled:opacity-55 text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            {isCreating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Save Coupon
          </button>
        </form>
      )}

      {isLoading ? (
        <div className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 p-12 flex items-center justify-center gap-2 text-xs font-bold text-[#754E59]">
          <Loader2 className="w-4 h-4 animate-spin text-[#C8557A]" />
          Loading coupons...
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-[#DC819E] bg-[#FCE2EB]/95 p-8 text-center space-y-2">
          <AlertCircle className="w-6 h-6 text-[#B8305B] mx-auto" />
          <p className="text-xs font-bold text-[#962247]">
            Failed to fetch coupons.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-4 py-1.5 rounded-full bg-[#46242E] text-white text-xs font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : coupons.length === 0 ? (
        <div className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 p-10 text-center text-xs font-semibold text-[#754E59]">
          No coupons created yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {coupons.map((c) => (
            <article
              key={c.id}
              className="rounded-2xl border-2 border-dashed border-[#DF9FB5] bg-[#FFF6F9]/95 p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#C8557A] text-white text-[10px] font-bold">
                    <Ticket className="w-3 h-3" />
                    {c.label}
                  </span>
                  <h2 className="text-lg font-extrabold tracking-widest text-[#3E2329] mt-1.5">
                    {c.code}
                  </h2>
                  <p className="text-[11px] font-semibold text-[#754E59]">
                    Min cart {formatINR(c.minOrder)} · {c.expiresAt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(c)}
                  aria-label={`Delete ${c.code}`}
                  className="size-7 rounded-full hover:bg-rose-50 text-rose-700 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-dashed border-[#E5B3C3]">
                <span className="text-[11px] font-bold text-[#6E4450] tabular-nums">
                  Redeemed: {c.usedCount}
                  {c.usageLimit ? ` / ${c.usageLimit}` : ""}
                </span>
                <button
                  type="button"
                  onClick={() => handleToggle(c)}
                  className={`px-3 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${
                    c.isActive
                      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                      : "bg-stone-100 text-stone-600 border-stone-200"
                  }`}
                >
                  {c.isActive ? "Active" : "Paused"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminCoupons;