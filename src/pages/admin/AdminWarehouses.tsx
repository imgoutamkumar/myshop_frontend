import { useEffect, useState } from "react";
import {
  Bike,
  Building2,
  CheckCircle2,
  PackageCheck,
  Plus,
  X,
} from "lucide-react";

import AdminPageHeader from "@/components/admin/shared/AdminPageHeader";
import { MOCK_WAREHOUSES, type WarehouseNode } from "@/components/admin/types/adminDashboard";

const AdminWarehouses = () => {
  const [warehouses, setWarehouses] = useState<WarehouseNode[]>(MOCK_WAREHOUSES);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [riders, setRiders] = useState("6");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const handleAddHub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !city.trim()) return;
    const totalRiders = Math.max(1, Number(riders) || 5);
    setWarehouses((prev) => [
      {
        id: `wh-${Date.now()}`,
        name: name.trim(),
        city: city.trim(),
        pendingPickups: 0,
        activeRiders: totalRiders,
        totalRiders,
        capacityPercent: 25,
        lowStockSkus: 0,
        status: "Optimal",
      },
      ...prev,
    ]);
    setName("");
    setCity("");
    setModalOpen(false);
    setToast("New warehouse hub registered ✓");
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
        title="Warehouse Hubs & Riders"
        subtitle="Manage regional parcel pickup centers, stock capacity & rider dispatch"
        count={warehouses.length}
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1 h-9 px-3.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Hub
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {warehouses.map((hub) => (
          <article
            key={hub.id}
            className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 p-4 shadow-[0_8px_22px_rgba(166,64,98,0.1)] space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="size-9 rounded-xl bg-[#FAE8EF] border border-[#E5B2C3] flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4 text-[#B54368]" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-[#3E2329] truncate">
                    {hub.name}
                  </h2>
                  <p className="text-[11px] font-semibold text-[#754E59]">
                    {hub.city}
                  </p>
                </div>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                  hub.status === "Optimal"
                    ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                    : "bg-amber-100 text-amber-800 border-amber-300"
                }`}
              >
                {hub.status}
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-bold">
                <span className="text-[#6E4450]">Capacity Load</span>
                <span className="text-[#3E2329] tabular-nums">
                  {hub.capacityPercent}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#F1C9D8] overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    hub.capacityPercent >= 85
                      ? "bg-amber-500"
                      : "bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D]"
                  }`}
                  style={{ width: `${hub.capacityPercent}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center pt-1">
              <div className="rounded-xl bg-[#FAE8EF]/70 border border-[#EBC1CF] py-2">
                <PackageCheck className="w-3.5 h-3.5 text-[#B54368] mx-auto mb-0.5" />
                <span className="block text-xs font-extrabold text-[#3E2329]">
                  {hub.pendingPickups}
                </span>
                <span className="text-[9px] font-bold text-[#754E59]">
                  Pickups
                </span>
              </div>
              <div className="rounded-xl bg-[#FAE8EF]/70 border border-[#EBC1CF] py-2">
                <Bike className="w-3.5 h-3.5 text-[#B54368] mx-auto mb-0.5" />
                <span className="block text-xs font-extrabold text-[#3E2329]">
                  {hub.activeRiders}/{hub.totalRiders}
                </span>
                <span className="text-[9px] font-bold text-[#754E59]">
                  Riders
                </span>
              </div>
              <div className="rounded-xl bg-[#FAE8EF]/70 border border-[#EBC1CF] py-2">
                <span className="block text-xs font-extrabold text-rose-700 mt-1">
                  {hub.lowStockSkus}
                </span>
                <span className="text-[9px] font-bold text-[#754E59]">
                  Low SKUs
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                setToast(`Dispatched available riders at ${hub.name} ✓`)
              }
              className="w-full py-2 rounded-full bg-[#46242E] hover:bg-[#B53F66] text-[#FFF5F8] text-xs font-bold transition-colors cursor-pointer"
            >
              Auto-Assign Nearest Pickups
            </button>
          </article>
        ))}
      </div>

      {/* Add Hub Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 bg-[#2A111A]/55 backdrop-blur-xs"
          />
          <form
            onSubmit={handleAddHub}
            className="relative z-10 w-full max-w-md rounded-3xl border border-[#E6B2C3] bg-[#FFF6F9] p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-serif font-semibold text-[#3E2329]">
                Register Warehouse Hub
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="size-8 rounded-full bg-[#F8DCE6] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              required
              placeholder="Hub name (e.g. Jamshedpur South Hub)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 rounded-xl border border-[#E2ADC0] bg-white px-3.5 text-sm"
            />
            <input
              required
              placeholder="City & Pincode (e.g. Jharkhand · 831001)"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full h-10 rounded-xl border border-[#E2ADC0] bg-white px-3.5 text-sm"
            />
            <input
              type="number"
              min={1}
              placeholder="Total Delivery Riders"
              value={riders}
              onChange={(e) => setRiders(e.target.value)}
              className="w-full h-10 rounded-xl border border-[#E2ADC0] bg-white px-3.5 text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] text-white text-xs font-bold shadow-md cursor-pointer"
            >
              Save Hub
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminWarehouses;