import { useEffect, useState } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Loader2,
  MapPin,
  Plus,
  X,
} from "lucide-react";

import AdminPageHeader from "@/components/admin/shared/AdminPageHeader";
import {
  useCreateAdminWarehouseMutation,
  useGetAdminWarehousesQuery,
  useToggleAdminWarehouseMutation,
} from "@/redux/services/adminApi";

interface WarehouseRow {
  id: string;
  name: string;
  code: string;
  city: string;
  state: string;
  pincode: string;
  addressLine1: string;
  pickupLocation: string;
  phone: string;
  isActive: boolean;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeWarehouse(raw: any): WarehouseRow {
  return {
    id: String(raw?.ID ?? raw?.id ?? ""),
    name: String(raw?.Name ?? raw?.name ?? ""),
    code: String(raw?.Code ?? raw?.code ?? ""),
    city: String(raw?.City ?? raw?.city ?? ""),
    state: String(raw?.State ?? raw?.state ?? ""),
    pincode: String(raw?.Pincode ?? raw?.pincode ?? ""),
    addressLine1: String(raw?.AddressLine1 ?? raw?.address_line1 ?? ""),
    pickupLocation: String(
      raw?.ShiprocketPickupLocation ?? raw?.shiprocket_pickup_location ?? ""
    ),
    phone: String(raw?.ContactPhone ?? raw?.contact_phone ?? ""),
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

const AdminWarehouses = () => {
  const { data: rawWarehouses = [], isLoading, isError, refetch } =
    useGetAdminWarehousesQuery();
  const [createWarehouse, { isLoading: isCreating }] =
    useCreateAdminWarehouseMutation();
  const [toggleWarehouse] = useToggleAdminWarehouseMutation();

  const warehouses = rawWarehouses.map(normalizeWarehouse);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    code: "",
    address_line1: "",
    city: "",
    state: "Jharkhand",
    pincode: "",
    contact_phone: "",
    shiprocket_pickup_location: "",
    priority: "1",
  });
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const handleAddHub = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createWarehouse({
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        address_line1: form.address_line1.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
        contact_phone: form.contact_phone.trim(),
        shiprocket_pickup_location: form.shiprocket_pickup_location.trim(),
        priority: Number(form.priority) || 1,
      }).unwrap();

      setForm({
        name: "",
        code: "",
        address_line1: "",
        city: "",
        state: "Jharkhand",
        pincode: "",
        contact_phone: "",
        shiprocket_pickup_location: "",
        priority: "1",
      });
      setModalOpen(false);
      setToast("Warehouse hub registered ✓");
    } catch (err) {
      setToast(getApiError(err, "Could not register hub."));
    }
  };

  const handleToggle = async (hub: WarehouseRow) => {
    try {
      const res = await toggleWarehouse(hub.id).unwrap();
      setToast(res.is_active ? `${hub.name} activated ✓` : `${hub.name} paused`);
    } catch {
      setToast("Could not update warehouse status.");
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
        title="Warehouse Hubs & Shiprocket Pickups"
        subtitle="Register your crochet studio or regional fulfillment hubs for 3PL dispatch"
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

      {isLoading ? (
        <div className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 p-12 flex items-center justify-center gap-2 text-xs font-bold text-[#754E59]">
          <Loader2 className="w-4 h-4 animate-spin text-[#C8557A]" />
          Loading warehouses...
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-[#DC819E] bg-[#FCE2EB]/95 p-8 text-center space-y-2">
          <AlertCircle className="w-6 h-6 text-[#B8305B] mx-auto" />
          <p className="text-xs font-bold text-[#962247]">
            Failed to fetch warehouses.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-4 py-1.5 rounded-full bg-[#46242E] text-white text-xs font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : warehouses.length === 0 ? (
        <div className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 p-10 text-center text-xs font-semibold text-[#754E59]">
          No warehouse hubs yet. Add your crochet studio address so Shiprocket
          can schedule pickups.
        </div>
      ) : (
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
                    <p className="text-[11px] font-mono font-bold text-[#9E385A]">
                      {hub.code}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                    hub.isActive
                      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                      : "bg-stone-100 text-stone-600 border-stone-200"
                  }`}
                >
                  {hub.isActive ? "Active" : "Paused"}
                </span>
              </div>

              <div className="text-xs text-[#5C3942] space-y-1">
                <p className="inline-flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#B54368] mt-0.5 shrink-0" />
                  <span>
                    {hub.addressLine1}, {hub.city}, {hub.state} — {hub.pincode}
                  </span>
                </p>
                <p className="text-[11px] font-semibold text-[#754E59]">
                  Shiprocket Pickup Nickname:{" "}
                  <strong className="text-[#3E2329]">
                    {hub.pickupLocation || "Not configured"}
                  </strong>
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleToggle(hub)}
                className="w-full py-2 rounded-full bg-[#46242E] hover:bg-[#B53F66] text-[#FFF5F8] text-xs font-bold transition-colors cursor-pointer"
              >
                {hub.isActive ? "Pause Hub Allocations" : "Activate Hub"}
              </button>
            </article>
          ))}
        </div>
      )}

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
            className="relative z-10 w-full max-w-md rounded-3xl border border-[#E6B2C3] bg-[#FFF6F9] p-5 shadow-2xl space-y-2.5"
          >
            <div className="flex items-center justify-between pb-1">
              <h2 className="text-base font-serif font-semibold text-[#3E2329]">
                Register Fulfillment Hub
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="size-8 rounded-full bg-[#F8DCE6] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                required
                placeholder="Studio / Hub Name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="col-span-2 h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs"
              />
              <input
                required
                placeholder="Code (RNC1)"
                value={form.code}
                onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                className="h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs uppercase font-bold"
              />
            </div>
            <input
              required
              placeholder="Street address"
              value={form.address_line1}
              onChange={(e) =>
                setForm((f) => ({ ...f, address_line1: e.target.value }))
              }
              className="w-full h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                required
                placeholder="City"
                value={form.city}
                onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                className="h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs"
              />
              <input
                required
                placeholder="State"
                value={form.state}
                onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
                className="h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs"
              />
              <input
                required
                maxLength={6}
                placeholder="Pincode"
                value={form.pincode}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    pincode: e.target.value.replace(/\D/g, ""),
                  }))
                }
                className="h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                placeholder="Contact Phone"
                value={form.contact_phone}
                onChange={(e) =>
                  setForm((f) => ({ ...f, contact_phone: e.target.value }))
                }
                className="h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs"
              />
              <input
                placeholder="Shiprocket Pickup Nickname"
                value={form.shiprocket_pickup_location}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    shiprocket_pickup_location: e.target.value,
                  }))
                }
                className="h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={isCreating}
              className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] disabled:opacity-55 text-white text-xs font-bold shadow-md inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isCreating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Save Hub
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminWarehouses;