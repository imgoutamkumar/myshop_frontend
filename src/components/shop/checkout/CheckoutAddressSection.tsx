import {
  Briefcase,
  CheckCircle2,
  Home,
  MapPin,
  Plus,
  Truck,
  Zap,
} from "lucide-react";
import { formatINR } from "@/components/shop/types/order";
import type { AddressLabel, AddressRecord } from "@/components/shop/types/address";
import { EXPRESS_DELIVERY_FEE, type DeliverySpeed } from "@/components/shop/types/checkout";

interface CheckoutAddressSectionProps {
  addresses: AddressRecord[];
  selectedAddressId: string | null;
  deliverySpeed: DeliverySpeed;
  freeStandardShipping: boolean;
  onSelectAddress: (id: string) => void;
  onAddNewAddress: () => void;
  onSelectSpeed: (speed: DeliverySpeed) => void;
}

const LABEL_ICON: Record<AddressLabel, typeof Home> = {
  Home,
  Work: Briefcase,
  Other: MapPin,
};

const CheckoutAddressSection = ({
  addresses,
  selectedAddressId,
  deliverySpeed,
  freeStandardShipping,
  onSelectAddress,
  onAddNewAddress,
  onSelectSpeed,
}: CheckoutAddressSectionProps) => {
  return (
    <section className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md p-3.5 sm:p-5 shadow-[0_8px_24px_rgba(166,64,98,0.11)] space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#EBC1CF]/80">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="size-8 sm:size-9 rounded-xl bg-[#FAE8EF] border border-[#E5B2C3] flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4 text-[#B54368]" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-serif font-semibold text-[#3E2329] leading-tight">
              1. Delivery Address
            </h2>
            <p className="text-[11px] text-[#754E59] truncate">
              Routed from nearest warehouse with stock
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onAddNewAddress}
          className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F8DCE6] hover:bg-[#F2C7D7] border border-[#E2ADC0] text-[11px] font-bold text-[#8C3554] transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add New
        </button>
      </div>

      {/* Saved Addresses Radio Grid */}
      {addresses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#DF9FB5] bg-[#FAE8EF]/55 p-5 text-center space-y-2">
          <p className="text-xs font-bold text-[#3E2329]">
            No delivery address saved yet
          </p>
          <button
            type="button"
            onClick={onAddNewAddress}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Indian Address
          </button>
        </div>
      ) : (
        <div
          role="radiogroup"
          aria-label="Choose delivery address"
          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
        >
          {addresses.map((addr) => {
            const isSelected = addr.id === selectedAddressId;
            const LabelIcon = LABEL_ICON[addr.label] ?? MapPin;

            return (
              <button
                key={addr.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectAddress(addr.id)}
                className={`text-left rounded-xl sm:rounded-2xl border p-3 transition-all cursor-pointer ${
                  isSelected
                    ? "border-[#C8557A] bg-gradient-to-br from-[#FFF6F9] via-[#FCEBF1] to-[#F9DFEA] ring-1 ring-[#C8557A]/30 shadow-xs"
                    : "border-[#E6B2C3] bg-white/85 hover:border-[#D48BA3]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#46242E] text-[#FFF5F8] text-[9px] font-bold uppercase tracking-wider">
                      <LabelIcon className="w-2.5 h-2.5 text-[#FF9EB8]" />
                      {addr.label}
                    </span>
                    {addr.isDefault && (
                      <span className="px-2 py-0.5 rounded-full bg-[#F8D7E3] text-[#9E385A] text-[9px] font-bold">
                        Default
                      </span>
                    )}
                  </div>

                  <span
                    className={`size-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      isSelected
                        ? "border-[#C8557A] bg-[#C8557A] text-white"
                        : "border-[#D696AC]"
                    }`}
                  >
                    {isSelected && <CheckCircle2 className="w-3 h-3" />}
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-bold text-[#3E2329] truncate">
                  {addr.recipientName}
                </p>
                <p className="text-[11px] text-[#5C3942] leading-snug line-clamp-2 mt-0.5">
                  {addr.street}
                  {addr.landmark ? `, ${addr.landmark}` : ""}, {addr.city},{" "}
                  {addr.state} — {addr.pincode}
                </p>
                <p className="text-[11px] font-semibold text-[#754E59] mt-1">
                  +91 {addr.phone}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Delivery Speed Selector */}
      <div className="pt-2.5 border-t border-dashed border-[#E5B3C3] space-y-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
          Delivery Speed
        </span>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onSelectSpeed("standard")}
            className={`flex items-start gap-2 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
              deliverySpeed === "standard"
                ? "border-[#C8557A] bg-[#FAE8EF]/85 ring-1 ring-[#C8557A]/25"
                : "border-[#E6B2C3] bg-white/85 hover:bg-[#FFF9FB]"
            }`}
          >
            <Truck className="w-4 h-4 text-[#B54368] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-bold text-[#3E2329]">
                  Standard
                </span>
                <span className="text-[10px] font-extrabold text-emerald-700">
                  {freeStandardShipping ? "FREE" : "₹79"}
                </span>
              </div>
              <span className="block text-[10px] text-[#754E59]">
                2–4 business days
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectSpeed("express")}
            className={`flex items-start gap-2 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
              deliverySpeed === "express"
                ? "border-[#C8557A] bg-[#FAE8EF]/85 ring-1 ring-[#C8557A]/25"
                : "border-[#E6B2C3] bg-white/85 hover:bg-[#FFF9FB]"
            }`}
          >
            <Zap className="w-4 h-4 text-[#C8557A] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-bold text-[#3E2329]">
                  Express
                </span>
                <span className="text-[10px] font-extrabold text-[#9E385A]">
                  +{formatINR(EXPRESS_DELIVERY_FEE)}
                </span>
              </div>
              <span className="block text-[10px] text-[#754E59]">
                Next-day priority hub
              </span>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
};

export default CheckoutAddressSection;