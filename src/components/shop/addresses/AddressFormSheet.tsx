import { useEffect, useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  Home,
  MapPin,
  X,
} from "lucide-react";
import {
  INDIAN_STATES,
  inferStateFromPincode,
  isValidIndianPhone,
  isValidIndianPincode,
  type AddressFormValues,
  type AddressLabel,
  type AddressRecord,
} from "@/components/shop/types/address";

interface AddressFormSheetProps {
  open: boolean;
  editingAddress: AddressRecord | null;
  forceDefault?: boolean;
  onClose: () => void;
  onSave: (values: AddressFormValues, existingId?: string) => void;
}

type FormErrors = Partial<Record<keyof AddressFormValues, string>>;

const EMPTY_FORM: AddressFormValues = {
  label: "Home",
  recipientName: "",
  phone: "",
  alternatePhone: "",
  street: "",
  landmark: "",
  city: "",
  state: "Jharkhand",
  pincode: "",
  isDefault: false,
};

const LABEL_OPTIONS: { value: AddressLabel; icon: typeof Home }[] = [
  { value: "Home", icon: Home },
  { value: "Work", icon: Briefcase },
  { value: "Other", icon: MapPin },
];

const AddressFormSheet = ({
  open,
  editingAddress,
  forceDefault = false,
  onClose,
  onSave,
}: AddressFormSheetProps) => {
  const [form, setForm] = useState<AddressFormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!open) return;

    if (editingAddress) {
      const { id: _id, ...rest } = editingAddress;
      setForm({
        ...rest,
        alternatePhone: rest.alternatePhone ?? "",
        landmark: rest.landmark ?? "",
      });
    } else {
      setForm({ ...EMPTY_FORM, isDefault: forceDefault });
    }
    setErrors({});

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, editingAddress, forceDefault, onClose]);

  if (!open) return null;

  const pinValid = isValidIndianPincode(form.pincode);

  const handlePincodeChange = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 6);
    const detectedState = inferStateFromPincode(digits);

    setForm((prev) => ({
      ...prev,
      pincode: digits,
      state: detectedState ?? prev.state,
    }));

    if (errors.pincode && isValidIndianPincode(digits)) {
      setErrors((prev) => ({ ...prev, pincode: undefined }));
    }
  };

  const validate = (): boolean => {
    const next: FormErrors = {};

    if (form.recipientName.trim().length < 2) {
      next.recipientName = "Enter recipient's full name";
    }
    if (!isValidIndianPhone(form.phone)) {
      next.phone = "Enter a valid 10-digit Indian mobile number";
    }
    if (
      form.alternatePhone?.trim() &&
      !isValidIndianPhone(form.alternatePhone)
    ) {
      next.alternatePhone = "Alternate number must be 10 digits";
    }
    if (!isValidIndianPincode(form.pincode)) {
      next.pincode = "Enter a valid 6-digit Indian pincode";
    }
    if (form.street.trim().length < 5) {
      next.street = "Enter flat, house no., or street details";
    }
    if (form.city.trim().length < 2) {
      next.city = "Enter city or town";
    }
    if (!form.state) {
      next.state = "Select a state";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSave(
      {
        ...form,
        recipientName: form.recipientName.trim(),
        phone: form.phone.trim(),
        alternatePhone: form.alternatePhone?.trim() || undefined,
        street: form.street.trim(),
        landmark: form.landmark?.trim() || undefined,
        city: form.city.trim(),
        pincode: form.pincode.trim(),
      },
      editingAddress?.id
    );
  };

  const inputBase =
    "w-full h-10 sm:h-11 rounded-xl border bg-white px-3.5 text-xs sm:text-sm font-medium text-[#3E2329] placeholder:text-[#A47D88] focus:outline-none focus:ring-2 transition-all";

  const fieldRing = (hasError?: string) =>
    hasError
      ? "border-[#C93B66] focus:border-[#C93B66] focus:ring-[#C93B66]/25"
      : "border-[#E2ADC0] focus:border-[#C8557A] focus:ring-[#C8557A]/25";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={editingAddress ? "Edit address" : "Add new address"}
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#3E2329]/50 backdrop-blur-sm"
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="relative z-10 w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-[1.5rem] sm:rounded-[2rem] border-t sm:border border-[#E6B2C3] bg-[#FFF6F9] px-4 pt-2.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6 shadow-2xl space-y-3 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200"
      >
        <span className="block sm:hidden w-9 h-1 rounded-full bg-[#DFB0C0] mx-auto" />

        {/* Header */}
        <div className="flex items-center justify-between pb-1">
          <h2 className="inline-flex items-center gap-1.5 text-base sm:text-lg font-serif font-semibold text-[#3E2329]">
            <MapPin className="w-4 h-4 text-[#B54368]" />
            {editingAddress ? "Edit Address" : "Add Delivery Address"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close address form"
            className="size-8 rounded-full bg-[#F8DCE6] flex items-center justify-center text-[#5C3640] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Address Type Selector */}
        <div className="grid grid-cols-3 gap-2">
          {LABEL_OPTIONS.map(({ value, icon: Icon }) => {
            const isActive = form.label === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setForm((f) => ({ ...f, label: value }))}
                className={`h-9 rounded-full border inline-flex items-center justify-center gap-1.5 text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#46242E] border-[#46242E] text-[#FFF5F8] shadow-xs"
                    : "bg-white border-[#E2ADC0] text-[#6E4450] hover:bg-[#FAE8EF]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {value}
              </button>
            );
          })}
        </div>

        {/* Form Fields */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* Recipient Name */}
          <div className="col-span-2 sm:col-span-1 space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
              Full Name *
            </label>
            <input
              type="text"
              autoComplete="name"
              placeholder="Recipient name"
              value={form.recipientName}
              onChange={(e) => {
                setForm((f) => ({ ...f, recipientName: e.target.value }));
                if (errors.recipientName)
                  setErrors((err) => ({ ...err, recipientName: undefined }));
              }}
              className={`${inputBase} ${fieldRing(errors.recipientName)}`}
            />
            {errors.recipientName && (
              <p className="text-[11px] font-semibold text-[#B8305B]">
                {errors.recipientName}
              </p>
            )}
          </div>

          {/* Mobile Number */}
          <div className="col-span-2 sm:col-span-1 space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
              Mobile (+91) *
            </label>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              autoComplete="tel-national"
              placeholder="10-digit number"
              value={form.phone}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                setForm((f) => ({ ...f, phone: digits }));
                if (errors.phone && isValidIndianPhone(digits))
                  setErrors((err) => ({ ...err, phone: undefined }));
              }}
              className={`${inputBase} ${fieldRing(errors.phone)}`}
            />
            {errors.phone && (
              <p className="text-[11px] font-semibold text-[#B8305B]">
                {errors.phone}
              </p>
            )}
          </div>

          {/* Pincode with Live Indian Format Badge */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
              Pincode *
            </label>
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                autoComplete="postal-code"
                placeholder="e.g. 834001"
                value={form.pincode}
                onChange={(e) => handlePincodeChange(e.target.value)}
                className={`${inputBase} pr-8 tabular-nums ${fieldRing(
                  errors.pincode
                )}`}
              />
              {pinValid && (
                <CheckCircle2
                  aria-label="Valid Indian pincode"
                  className="w-4 h-4 text-emerald-600 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                />
              )}
            </div>
            {errors.pincode && (
              <p className="text-[11px] font-semibold text-[#B8305B]">
                {errors.pincode}
              </p>
            )}
          </div>

          {/* City */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
              City / Town *
            </label>
            <input
              type="text"
              autoComplete="address-level2"
              placeholder="e.g. Ranchi"
              value={form.city}
              onChange={(e) => {
                setForm((f) => ({ ...f, city: e.target.value }));
                if (errors.city)
                  setErrors((err) => ({ ...err, city: undefined }));
              }}
              className={`${inputBase} ${fieldRing(errors.city)}`}
            />
            {errors.city && (
              <p className="text-[11px] font-semibold text-[#B8305B]">
                {errors.city}
              </p>
            )}
          </div>

          {/* State Selector */}
          <div className="col-span-2 sm:col-span-1 space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
              State *
            </label>
            <select
              value={form.state}
              onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
              className={`${inputBase} ${fieldRing(errors.state)}`}
            >
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            {errors.state && (
              <p className="text-[11px] font-semibold text-[#B8305B]">
                {errors.state}
              </p>
            )}
          </div>

          {/* Alternate Phone */}
          <div className="col-span-2 sm:col-span-1 space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
              Alt. Phone (Optional)
            </label>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="Backup mobile"
              value={form.alternatePhone ?? ""}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                setForm((f) => ({ ...f, alternatePhone: digits }));
                if (errors.alternatePhone)
                  setErrors((err) => ({ ...err, alternatePhone: undefined }));
              }}
              className={`${inputBase} ${fieldRing(errors.alternatePhone)}`}
            />
            {errors.alternatePhone && (
              <p className="text-[11px] font-semibold text-[#B8305B]">
                {errors.alternatePhone}
              </p>
            )}
          </div>

          {/* Street / Flat */}
          <div className="col-span-2 space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
              Flat, House No., Building, Street *
            </label>
            <input
              type="text"
              autoComplete="street-address"
              placeholder="House no., apartment, street area"
              value={form.street}
              onChange={(e) => {
                setForm((f) => ({ ...f, street: e.target.value }));
                if (errors.street)
                  setErrors((err) => ({ ...err, street: undefined }));
              }}
              className={`${inputBase} ${fieldRing(errors.street)}`}
            />
            {errors.street && (
              <p className="text-[11px] font-semibold text-[#B8305B]">
                {errors.street}
              </p>
            )}
          </div>

          {/* Landmark */}
          <div className="col-span-2 space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
              Landmark (Optional)
            </label>
            <input
              type="text"
              placeholder="Near school, park, or chowk"
              value={form.landmark ?? ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, landmark: e.target.value }))
              }
              className={`${inputBase} ${fieldRing()}`}
            />
          </div>
        </div>

        {/* Default Shipping Toggle */}
        <label className="flex items-center gap-2 pt-0.5 text-xs font-semibold text-[#5C3640] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={form.isDefault}
            disabled={forceDefault}
            onChange={(e) =>
              setForm((f) => ({ ...f, isDefault: e.target.checked }))
            }
            className="size-4 accent-[#C8557A] rounded cursor-pointer"
          />
          <span>Use as my default shipping & pickup address</span>
        </label>

        {/* Submit */}
        <button
          type="submit"
          className="w-full py-2.5 sm:py-3 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] text-white text-xs sm:text-sm font-bold shadow-md active:scale-[0.98] transition-all cursor-pointer"
        >
          {editingAddress ? "Update Address" : "Save Address ♡"}
        </button>
      </form>
    </div>
  );
};

export default AddressFormSheet;