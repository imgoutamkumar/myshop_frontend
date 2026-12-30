import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MapPin,
  Plus,
} from "lucide-react";

import AbstractCuteBackground from "@/components/shop/AbstractCuteBackground";
import AddressCard from "@/components/shop/addresses/AddressCard";
import AddressFormSheet from "@/components/shop/addresses/AddressFormSheet";
import type {
  AddressFormValues,
  AddressLabel,
  AddressRecord,
} from "@/components/shop/types/address";

import {
  useCreateAddressMutation,
  useDeleteAddressMutation,
  useGetAddressesQuery,
  useSetDefaultAddressMutation,
  useUpdateAddressMutation,
  type BackendAddress,
  type UpsertAddressPayload,
} from "@/redux/services/addressApi";

type FilterLabel = "All" | AddressLabel;
const FILTER_LABELS: FilterLabel[] = ["All", "Home", "Work", "Other"];

function mapBackendAddress(addr: BackendAddress): AddressRecord {
  const labelMap: Record<BackendAddress["AddressType"], AddressLabel> = {
    home: "Home",
    work: "Work",
    other: "Other",
  };
  return {
    id: addr.ID,
    recipientName: addr.FullName,
    phone: addr.Phone,
    street: [addr.AddressLine1, addr.AddressLine2].filter(Boolean).join(", "),
    landmark: addr.Landmark || "",
    city: addr.City,
    state: addr.State,
    pincode: addr.Pincode,
    label: labelMap[addr.AddressType] ?? "Home",
    isDefault: addr.IsDefault,
  };
}

function toUpsertPayload(
  values: AddressFormValues,
  forceDefault: boolean
): UpsertAddressPayload {
  return {
    full_name: values.recipientName.trim(),
    phone: values.phone.trim(),
    address_line1: values.street.trim(),
    landmark: values.landmark?.trim() || "",
    city: values.city.trim(),
    state: values.state.trim(),
    pincode: values.pincode.trim(),
    address_type: values.label.toLowerCase() as "home" | "work" | "other",
    is_default: values.isDefault || forceDefault,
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

const Addresses = () => {
  const {
    data: rawAddresses = [],
    isLoading,
    isError,
    refetch,
  } = useGetAddressesQuery();

  const [createAddress] = useCreateAddressMutation();
  const [updateAddress] = useUpdateAddressMutation();
  const [setDefaultAddress] = useSetDefaultAddressMutation();
  const [deleteAddress, { isLoading: isDeleting }] = useDeleteAddressMutation();

  const addresses = useMemo(
    () => rawAddresses.map(mapBackendAddress),
    [rawAddresses]
  );

  const [activeFilter, setActiveFilter] = useState<FilterLabel>("All");
  const [formOpen, setFormOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<AddressRecord | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<AddressRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const visibleAddresses = useMemo(() => {
    const filtered =
      activeFilter === "All"
        ? addresses
        : addresses.filter((a) => a.label === activeFilter);

    return [...filtered].sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
  }, [addresses, activeFilter]);

  const counts = useMemo(
    () => ({
      All: addresses.length,
      Home: addresses.filter((a) => a.label === "Home").length,
      Work: addresses.filter((a) => a.label === "Work").length,
      Other: addresses.filter((a) => a.label === "Other").length,
    }),
    [addresses]
  );

  const openAddSheet = () => {
    setEditingAddress(null);
    setFormOpen(true);
  };

  const openEditSheet = (addr: AddressRecord) => {
    setEditingAddress(addr);
    setFormOpen(true);
  };

  const handleSaveAddress = async (
    values: AddressFormValues,
    existingId?: string
  ) => {
    const payload = toUpsertPayload(values, addresses.length === 0);
    try {
      if (existingId) {
        await updateAddress({ id: existingId, body: payload }).unwrap();
        setToastMessage("Address updated ✓");
      } else {
        await createAddress(payload).unwrap();
        setToastMessage("New address saved ♡");
      }
      setFormOpen(false);
      setEditingAddress(null);
    } catch (err) {
      setToastMessage(
        getApiError(err, "Could not save address. Check phone & pincode.")
      );
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await setDefaultAddress(id).unwrap();
      setToastMessage("Default shipping address updated ✓");
    } catch (err) {
      setToastMessage(getApiError(err, "Could not update default address."));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;
    try {
      await deleteAddress(deleteTarget.id).unwrap();
      setDeleteTarget(null);
      setToastMessage("Address removed.");
    } catch (err) {
      setToastMessage(getApiError(err, "Could not remove address right now."));
    }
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

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2 rounded-full border border-[#E5AEC0] bg-[#46242E] px-4 py-2 text-xs font-semibold text-[#FFF5F8] shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-200 max-w-[92vw]"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9EB8] shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      <div className="relative z-10 max-w-4xl mx-auto px-2.5 sm:px-6 lg:px-8 pt-2.5 sm:pt-7 pb-14 sm:pb-20 space-y-2.5 sm:space-y-5">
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
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-2xl font-serif font-semibold text-[#3E2329] truncate">
                    Saved Addresses
                  </h1>
                  <span className="px-2 py-0.5 rounded-full bg-[#F8D7E3] text-[10px] sm:text-xs font-bold text-[#9E385A]">
                    {addresses.length}
                  </span>
                </div>
                <p className="hidden sm:block text-xs text-[#754E59]">
                  Manage delivery &amp; return pickup locations across India
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openAddSheet}
              className="shrink-0 inline-flex items-center gap-1 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] hover:from-[#BF4B70] hover:to-[#9C3557] text-white text-[11px] sm:text-xs font-bold shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2.5 mt-2.5 border-t border-[#E8B8C8]/75">
            {FILTER_LABELS.map((label) => {
              const isActive = activeFilter === label;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setActiveFilter(label)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#46242E] text-[#FFF5F8] shadow-xs"
                      : "bg-[#F8DCE6] text-[#6E4450] hover:bg-[#F2C7D7]"
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`px-1.5 py-0.5 text-[9px] leading-none rounded-full ${
                      isActive
                        ? "bg-[#C8557A] text-white"
                        : "bg-white/80 text-[#9E385A]"
                    }`}
                  >
                    {counts[label]}
                  </span>
                </button>
              );
            })}
          </div>
        </header>

        {/* ==================== LOADING / ERROR / ADDRESS GRID ==================== */}
        {isLoading ? (
          <section className="rounded-2xl border border-[#E8B7C7] bg-[#FFF6F9]/95 p-12 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#C8557A]" />
            <p className="text-xs font-bold text-[#754E59]">
              Loading your saved addresses...
            </p>
          </section>
        ) : isError ? (
          <section className="rounded-2xl border border-[#DC819E] bg-[#FCE2EB]/95 p-8 text-center space-y-2.5">
            <AlertCircle className="w-7 h-7 text-[#B8305B] mx-auto" />
            <p className="text-sm font-bold text-[#962247]">
              Unable to load addresses right now.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-5 py-2 rounded-full bg-[#46242E] text-white text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
          </section>
        ) : visibleAddresses.length === 0 ? (
          <section className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 p-8 sm:p-12 text-center shadow-[0_10px_28px_rgba(166,64,98,0.11)]">
            <div className="mx-auto mb-3 size-12 rounded-full bg-[#F8D7E3] border border-[#E3A6BA] flex items-center justify-center">
              <MapPin className="w-5 h-5 text-[#B54368]" />
            </div>
            <h2 className="text-lg font-serif font-semibold text-[#3E2329]">
              {activeFilter === "All"
                ? "No saved addresses yet"
                : `No ${activeFilter} addresses`}
            </h2>
            <p className="text-xs sm:text-sm text-[#754E59] mt-1 mb-5">
              Save your delivery address for faster one-tap checkout and
              doorstep return pickups.
            </p>
            <button
              type="button"
              onClick={openAddSheet}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white text-xs font-bold shadow-sm cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Delivery Address
            </button>
          </section>
        ) : (
          <main className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-4">
            {visibleAddresses.map((addr) => (
              <AddressCard
                key={addr.id}
                address={addr}
                onSetDefault={handleSetDefault}
                onEdit={openEditSheet}
                onDelete={setDeleteTarget}
              />
            ))}
          </main>
        )}
      </div>

      <AddressFormSheet
        open={formOpen}
        editingAddress={editingAddress}
        forceDefault={addresses.length === 0}
        onClose={() => {
          setFormOpen(false);
          setEditingAddress(null);
        }}
        onSave={handleSaveAddress}
      />

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete address"
        >
          <div
            onClick={() => !isDeleting && setDeleteTarget(null)}
            className="fixed inset-0 bg-[#3E2329]/50 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full sm:max-w-sm rounded-t-[1.5rem] sm:rounded-[2rem] border-t sm:border border-rose-300 bg-[#FFF6F9] px-4 pt-2.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6 shadow-2xl space-y-3 text-center animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
            <span className="block sm:hidden w-9 h-1 rounded-full bg-[#DFB0C0] mx-auto" />
            <AlertCircle className="w-9 h-9 text-rose-600 mx-auto" />
            <h2 className="text-base sm:text-lg font-serif font-semibold text-[#3E2329]">
              Remove {deleteTarget.label} address?
            </h2>
            <p className="text-xs text-[#6E4D55]">
              {deleteTarget.street}, {deleteTarget.city} —{" "}
              {deleteTarget.pincode}
            </p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 rounded-full bg-[#F8DCE6] text-[#4A2B33] text-xs font-bold cursor-pointer disabled:opacity-55"
              >
                Keep
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDelete}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-55 text-white text-xs font-bold cursor-pointer"
              >
                {isDeleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Addresses;