import {
  Briefcase,
  CheckCircle2,
  Edit3,
  Home,
  MapPin,
  Phone,
  Trash2,
} from "lucide-react";
import type { AddressLabel, AddressRecord } from "@/components/shop/types/address";

interface AddressCardProps {
  address: AddressRecord;
  onSetDefault: (id: string) => void;
  onEdit: (address: AddressRecord) => void;
  onDelete: (address: AddressRecord) => void;
}

const LABEL_ICON: Record<AddressLabel, typeof Home> = {
  Home,
  Work: Briefcase,
  Other: MapPin,
};

const AddressCard = ({
  address,
  onSetDefault,
  onEdit,
  onDelete,
}: AddressCardProps) => {
  const LabelIcon = LABEL_ICON[address.label] ?? MapPin;

  return (
    <article
      className={`rounded-2xl sm:rounded-[1.75rem] border p-3.5 sm:p-5 flex flex-col justify-between gap-3 transition-all shadow-[0_8px_24px_rgba(166,64,98,0.1)] ${
        address.isDefault
          ? "border-[#C8557A] bg-gradient-to-br from-[#FFF6F9] via-[#FCEBF1] to-[#F9DFEA] ring-1 ring-[#C8557A]/25"
          : "border-[#E8B7C7] bg-[#FFF6F9]/95 hover:border-[#D991AA]"
      }`}
    >
      {/* Top Row: Label + Default Badge */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#46242E] text-[#FFF5F8] text-[10px] font-bold uppercase tracking-wider">
              <LabelIcon className="w-2.5 h-2.5 text-[#FF9EB8]" />
              {address.label}
            </span>

            {address.isDefault && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#C8557A] text-white text-[10px] font-bold shadow-xs">
                <CheckCircle2 className="w-2.5 h-2.5" />
                Default Shipping
              </span>
            )}
          </div>

          <span className="px-2 py-0.5 rounded-full bg-white/85 border border-[#E5B2C3] text-[10px] font-bold text-[#754E59] tabular-nums">
            PIN {address.pincode}
          </span>
        </div>

        {/* Recipient & Address Lines */}
        <div className="space-y-1">
          <h3 className="text-sm sm:text-base font-bold text-[#3E2329] leading-snug">
            {address.recipientName}
          </h3>
          <p className="text-xs sm:text-[13px] text-[#5C3942] leading-relaxed">
            {address.street}
            {address.landmark ? `, ${address.landmark}` : ""}
            <br />
            {address.city}, {address.state} —{" "}
            <span className="font-bold text-[#3E2329]">{address.pincode}</span>
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#754E59] pt-0.5">
            <Phone className="w-3 h-3 text-[#B54368] shrink-0" />
            <span>+91 {address.phone}</span>
            {address.alternatePhone && (
              <span className="text-[#9E7581]">
                / +91 {address.alternatePhone}
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-dashed border-[#E3B0C1]">
        {!address.isDefault && (
          <button
            type="button"
            onClick={() => onSetDefault(address.id)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#46242E] hover:bg-[#321720] text-[#FFF5F8] text-[11px] font-bold transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-3 h-3 text-[#FF9EB8]" />
            Set Default
          </button>
        )}

        <button
          type="button"
          onClick={() => onEdit(address)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F8DCE6] hover:bg-[#F2C7D7] border border-[#E2ADC0] text-[#4A2B33] text-[11px] font-bold transition-colors cursor-pointer"
        >
          <Edit3 className="w-3 h-3 text-[#A63A5F]" />
          Edit
        </button>

        <button
          type="button"
          onClick={() => onDelete(address)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold text-[#9B274C] hover:bg-rose-50 ml-auto transition-colors cursor-pointer"
        >
          <Trash2 className="w-3 h-3" />
          Remove
        </button>
      </div>
    </article>
  );
};

export default AddressCard;