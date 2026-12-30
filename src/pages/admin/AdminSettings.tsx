import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";

import AdminPageHeader from "@/components/admin/shared/AdminPageHeader";
import {
  useGetAdminSettingsQuery,
  useUpsertAdminSettingMutation,
} from "@/redux/services/adminApi";

interface StoreConfigState {
  storeName: string;
  gstin: string;
  supportEmail: string;
  supportPhone: string;
  freeShippingMin: string;
  codMaxOrder: string;
  codFee: string;
  returnWindowDays: string;
  autoRouteNearestHub: boolean;
  requireOtpForCod: boolean;
}

const DEFAULT_CONFIG: StoreConfigState = {
  storeName: "PikaPika Crochet Atelier",
  gstin: "",
  supportEmail: "care@pikapika.in",
  supportPhone: "+91 1800-120-4820",
  freeShippingMin: "1499",
  codMaxOrder: "5000",
  codFee: "29",
  returnWindowDays: "7",
  autoRouteNearestHub: true,
  requireOtpForCod: true,
};

const AdminSettings = () => {
  const { data: settingsRows = [], isLoading } = useGetAdminSettingsQuery();
  const [upsertSetting, { isLoading: isSaving }] =
    useUpsertAdminSettingMutation();

  const [config, setConfig] = useState<StoreConfigState>(DEFAULT_CONFIG);
  const [savedSnapshot, setSavedSnapshot] = useState<string>(
    JSON.stringify(DEFAULT_CONFIG)
  );
  const [toast, setToast] = useState<string | null>(null);

  // Hydrate once server AppConfig returns
  useEffect(() => {
    const entry = settingsRows.find(
      (row) => (row.Key ?? row.key) === "store_settings"
    );
    if (!entry) return;
    const rawVal = entry.Value ?? entry.value;
    try {
      const parsed =
        typeof rawVal === "string" ? JSON.parse(rawVal) : rawVal;
      if (parsed && typeof parsed === "object") {
        const merged = { ...DEFAULT_CONFIG, ...parsed };
        setConfig(merged);
        setSavedSnapshot(JSON.stringify(merged));
      }
    } catch {
      // Fall back to defaults if stored JSON is malformed
    }
  }, [settingsRows]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const isDirty = JSON.stringify(config) !== savedSnapshot;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsertSetting({
        key: "store_settings",
        value: config,
        description: "Global storefront identity, GST billing, shipping & COD caps",
      }).unwrap();
      setSavedSnapshot(JSON.stringify(config));
      setToast("Store settings saved to PostgreSQL ✓");
    } catch {
      setToast("Failed to save settings.");
    }
  };

  if (isLoading) {
    return (
      <div className="p-12 flex items-center justify-center gap-2 text-xs font-bold text-[#754E59]">
        <Loader2 className="w-4 h-4 animate-spin text-[#C8557A]" />
        Loading settings...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-2.5 sm:px-4 lg:px-5 py-3 space-y-3 font-['Quicksand',sans-serif]">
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
        title="Admin Store Settings"
        subtitle="Configure checkout caps, Indian GST billing & warehouse automation"
      />

      <form onSubmit={handleSave} className="space-y-3">
        <section className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 p-4 space-y-3">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#9E385A]">
            Store Identity &amp; Billing
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(
              [
                { key: "storeName", label: "Store Name" },
                { key: "gstin", label: "GSTIN Number" },
                { key: "supportEmail", label: "Support Email" },
                { key: "supportPhone", label: "Support Toll-Free" },
              ] as const
            ).map((f) => (
              <label key={f.key} className="space-y-1 block">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
                  {f.label}
                </span>
                <input
                  value={config[f.key]}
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
            Checkout, COD &amp; Return Rules
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(
              [
                { key: "freeShippingMin", label: "Free Ship Min (₹)" },
                { key: "codMaxOrder", label: "COD Max Cap (₹)" },
                { key: "codFee", label: "COD Fee (₹)" },
                { key: "returnWindowDays", label: "Return Days" },
              ] as const
            ).map((f) => (
              <label key={f.key} className="space-y-1 block">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
                  {f.label}
                </span>
                <input
                  type="number"
                  value={config[f.key]}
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
                  desc: "Reduce fake COD orders using verified mobile numbers",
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
            disabled={!isDirty || isSaving}
            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] disabled:opacity-50 text-white text-xs sm:text-sm font-bold shadow-md cursor-pointer"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {isSaving ? "Saving..." : isDirty ? "Save Configuration" : "Saved"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettings;