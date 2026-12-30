import { useEffect, useState } from "react";
import { CheckCircle2, Save } from "lucide-react";

import AdminPageHeader from "@/components/admin/shared/AdminPageHeader";

const AdminSettings = () => {
  const [config, setConfig] = useState({
    storeName: "PikaPika Atelier",
    gstin: "20AABCP1234F1Z5",
    supportEmail: "care@pikapika.in",
    supportPhone: "+91 1800-120-4820",
    freeShippingMin: "1499",
    codMaxOrder: "5000",
    codFee: "29",
    returnWindowDays: "7",
    autoRouteNearestHub: true,
    requireOtpForCod: true,
  });
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    // Wire RTK Query: updateStoreSettings(config)
    setToast("Store settings saved ✓");
  };

  return (
    <div className="max-w-4xl mx-auto px-2.5 sm:px-4 lg:px-5 py-3 space-y-3 font-['Quicksand',sans-serif]">
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border border-[#E5AEC0] bg-[#46242E] px-4 py-2 text-xs font-bold text-[#FFF5F8] shadow-xl">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9EB8]" />
          <span>{toast}</span>
        </div>
      )}

      <AdminPageHeader
        title="Admin Store Settings"
        subtitle="Configure checkout caps, Indian GST billing & warehouse automation"
      />

      <form onSubmit={handleSave} className="space-y-3">
        <section className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 p-4 space-y-3">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#9E385A]">
            Store Identity & Billing
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { key: "storeName", label: "Store Name" },
              { key: "gstin", label: "GSTIN Number" },
              { key: "supportEmail", label: "Support Email" },
              { key: "supportPhone", label: "Support Toll-Free" },
            ].map((f) => (
              <label key={f.key} className="space-y-1 block">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
                  {f.label}
                </span>
                <input
                  value={config[f.key as keyof typeof config] as string}
                  onChange={(e) =>
                    setConfig((c) => ({ ...c, [f.key]: e.target.value }))
                  }
                  className="w-full h-10 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs sm:text-sm font-semibold"
                />
              </label>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 p-4 space-y-3">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#9E385A]">
            Checkout, COD & Return Rules
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { key: "freeShippingMin", label: "Free Ship Min (₹)" },
              { key: "codMaxOrder", label: "COD Max Cap (₹)" },
              { key: "codFee", label: "COD Fee (₹)" },
              { key: "returnWindowDays", label: "Return Days" },
            ].map((f) => (
              <label key={f.key} className="space-y-1 block">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
                  {f.label}
                </span>
                <input
                  type="number"
                  value={config[f.key as keyof typeof config] as string}
                  onChange={(e) =>
                    setConfig((c) => ({ ...c, [f.key]: e.target.value }))
                  }
                  className="w-full h-10 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs sm:text-sm font-bold tabular-nums"
                />
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            {(
              [
                {
                  key: "autoRouteNearestHub",
                  label: "Auto-Route Nearest Warehouse",
                  desc: "Match customer pincode to closest hub with stock",
                },
                {
                  key: "requireOtpForCod",
                  label: "Require Phone OTP for COD",
                  desc: "Prevent fake COD orders using verified mobile numbers",
                },
              ] as const
            ).map((t) => {
              const checked = config[t.key];
              return (
                <div
                  key={t.key}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#EBC1CF] bg-white/90 px-3 py-2.5"
                >
                  <div>
                    <p className="text-xs font-bold text-[#3E2329]">{t.label}</p>
                    <p className="text-[10px] text-[#754E59]">{t.desc}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    onClick={() =>
                      setConfig((c) => ({ ...c, [t.key]: !c[t.key] }))
                    }
                    className={`relative shrink-0 w-11 h-6 rounded-full transition-colors cursor-pointer ${
                      checked ? "bg-[#C8557A]" : "bg-[#E2C2CD]"
                    }`}
                  >
                    <span
                      className={`block size-5 rounded-full bg-white shadow-sm transform transition-transform ${
                        checked ? "translate-x-[22px]" : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] text-white text-xs sm:text-sm font-bold shadow-md cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettings;