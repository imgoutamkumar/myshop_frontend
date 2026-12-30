import { useEffect, useState } from "react";
import { CheckCircle2, Plus, Ticket, Trash2 } from "lucide-react";

import AdminPageHeader from "@/components/admin/shared/AdminPageHeader";
import { formatINR } from "@/components/admin/types/adminDashboard";

interface AdminCoupon {
  id: string;
  code: string;
  label: string;
  minOrder: number;
  usedCount: number;
  usageLimit: number;
  expiresAt: string;
  active: boolean;
}

const INITIAL_COUPONS: AdminCoupon[] = [
  {
    id: "c1",
    code: "COZY15",
    label: "15% OFF (Max ₹500)",
    minOrder: 1999,
    usedCount: 142,
    usageLimit: 500,
    expiresAt: "15 Jan 2027",
    active: true,
  },
  {
    id: "c2",
    code: "FREESHIP",
    label: "Free Express Shipping",
    minOrder: 699,
    usedCount: 89,
    usageLimit: 300,
    expiresAt: "31 Jan 2027",
    active: true,
  },
  {
    id: "c3",
    code: "FIRSTDROP",
    label: "Flat ₹250 OFF",
    minOrder: 1499,
    usedCount: 64,
    usageLimit: 200,
    expiresAt: "31 Jan 2027",
    active: false,
  },
];

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState<AdminCoupon[]>(INITIAL_COUPONS);
  const [showForm, setShowForm] = useState(false);
  const [code, setCode] = useState("");
  const [label, setLabel] = useState("");
  const [minOrder, setMinOrder] = useState("999");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !label.trim()) return;
    setCoupons((prev) => [
      {
        id: `c-${Date.now()}`,
        code: code.trim().toUpperCase(),
        label: label.trim(),
        minOrder: Number(minOrder) || 0,
        usedCount: 0,
        usageLimit: 250,
        expiresAt: "28 Feb 2027",
        active: true,
      },
      ...prev,
    ]);
    setCode("");
    setLabel("");
    setShowForm(false);
    setToast("Coupon published ✓");
  };

  return (
    <div className="max-w-[1520px] mx-auto px-2.5 sm:px-4 lg:px-5 py-3 space-y-3 font-['Quicksand',sans-serif]">
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border border-[#E5AEC0] bg-[#46242E] px-4 py-2 text-xs font-bold text-[#FFF5F8] shadow-xl">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9EB8]" />
          <span>{toast}</span>
        </div>
      )}

      <AdminPageHeader
        title="Coupons & Promos"
        subtitle="Create promo codes, track redemptions & toggle seasonal offers"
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
          className="rounded-2xl border border-[#C8557A] bg-[#FFF6F9] p-3.5 grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-center"
        >
          <input
            required
            placeholder="Code (e.g. WINTER20)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs font-bold uppercase"
          />
          <input
            required
            placeholder="Offer label (e.g. 20% OFF)"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs font-medium"
          />
          <input
            type="number"
            placeholder="Min cart ₹"
            value={minOrder}
            onChange={(e) => setMinOrder(e.target.value)}
            className="h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs font-medium"
          />
          <button
            type="submit"
            className="h-9 rounded-full bg-[#46242E] text-white text-xs font-bold cursor-pointer"
          >
            Save Coupon
          </button>
        </form>
      )}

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
                  Min cart {formatINR(c.minOrder)} · Expires {c.expiresAt}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setCoupons((prev) => prev.filter((item) => item.id !== c.id))
                }
                aria-label={`Delete ${c.code}`}
                className="size-7 rounded-full hover:bg-rose-50 text-rose-700 flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center justify-between pt-2.5 border-t border-dashed border-[#E5B3C3]">
              <span className="text-[11px] font-bold text-[#6E4450] tabular-nums">
                Redeemed: {c.usedCount} / {c.usageLimit}
              </span>
              <button
                type="button"
                onClick={() => {
                  setCoupons((prev) =>
                    prev.map((item) =>
                      item.id === c.id ? { ...item, active: !item.active } : item
                    )
                  );
                  setToast(`Updated ${c.code} status ✓`);
                }}
                className={`px-3 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${
                  c.active
                    ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                    : "bg-stone-100 text-stone-600 border-stone-200"
                }`}
              >
                {c.active ? "Active" : "Paused"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default AdminCoupons;