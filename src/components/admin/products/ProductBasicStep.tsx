import type {
  Control,
  FieldErrors,
  UseFormSetValue,
} from "react-hook-form";
import { useWatch } from "react-hook-form";
import { FileText, ShieldCheck, Tag } from "lucide-react";

import { CustomInput } from "@/customComponent/input";
import { CustomSelect } from "@/customComponent/select";
import { CustomTextarea } from "@/customComponent/textarea";
import { MultiLevelSelect } from "@/customComponent/MultilevelSelect";
import {
  CURRENCY_OPTIONS,
  STATUS_OPTIONS,
  type NewProductFormInput,
} from "@/components/admin/schema/productFormSchema";

interface SelectOption {
  value: string;
  label: string;
}

interface ProductBasicStepProps {
  control: Control<NewProductFormInput>;
  errors: FieldErrors<NewProductFormInput>;
  setValue: UseFormSetValue<NewProductFormInput>;
  brandOptions: SelectOption[];
  isBrandLoading: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  categoryTree: any[];
}

const ProductBasicStep = ({
  control,
  errors,
  setValue,
  brandOptions,
  isBrandLoading,
  categoryTree,
}: ProductBasicStepProps) => {
  const isCodAvailable = useWatch({ control, name: "is_cod_available" });
  const isReturnable = useWatch({ control, name: "is_returnable" });

  const toggleField = (
    field: "is_cod_available" | "is_returnable",
    currentValue: string | undefined
  ) => {
    const next = currentValue === "true" ? "false" : "true";
    setValue(field, next, { shouldDirty: true, shouldValidate: true });
  };

  return (
    <div className="space-y-4">
      {/* SECTION 1: CORE IDENTITY */}
      <div className="rounded-2xl border border-[#EBC1CF] bg-[#FAE8EF]/55 p-3.5 sm:p-4 space-y-3.5">
        <div className="flex items-center gap-2 pb-2 border-b border-[#EBC1CF]/80">
          <span className="size-7 rounded-lg bg-[#FFF6F9] border border-[#E5B2C3] flex items-center justify-center">
            <Tag className="w-3.5 h-3.5 text-[#B54368]" />
          </span>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-[#3E2329]">
              Product Identity
            </h4>
            <p className="text-[11px] text-[#754E59]">
              Title, brand, catalog placement & publishing status
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 items-start">
          <CustomInput
            control={control}
            name="productname"
            label="Product Name *"
          />

          <CustomSelect
            control={control}
            name="brand_id"
            label="Brand *"
            options={brandOptions}
            isLoading={isBrandLoading}
          />

          <div className="space-y-1">
            <MultiLevelSelect
              tree={categoryTree}
              label="Category *"
              title="Select Category"
              onChange={(val: string) =>
                setValue("category_id", val, {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
            />
            {errors.category_id && (
              <p className="text-xs font-semibold text-[#B8305B]">
                {errors.category_id.message}
              </p>
            )}
          </div>

          <CustomSelect
            control={control}
            name="currency"
            label="Currency"
            options={CURRENCY_OPTIONS}
          />

          <CustomSelect
            control={control}
            name="status"
            label="Publishing Status"
            options={STATUS_OPTIONS}
          />
        </div>
      </div>

      {/* SECTION 2: FULFILLMENT & CUSTOMER POLICIES */}
      <div className="rounded-2xl border border-[#EBC1CF] bg-[#FAE8EF]/55 p-3.5 sm:p-4 space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-[#EBC1CF]/80">
          <span className="size-7 rounded-lg bg-[#FFF6F9] border border-[#E5B2C3] flex items-center justify-center">
            <ShieldCheck className="w-3.5 h-3.5 text-[#B54368]" />
          </span>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-[#3E2329]">
              Order & Return Policies
            </h4>
            <p className="text-[11px] text-[#754E59]">
              Control checkout COD eligibility and 7-day return window
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {/* COD Toggle */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E5B2C3] bg-white/90 px-3.5 py-2.5">
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#3E2329]">
                Cash on Delivery (COD)
              </p>
              <p className="text-[10px] text-[#754E59]">
                Allow doorstep pay on eligible Indian pincodes
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isCodAvailable === "true"}
              onClick={() => toggleField("is_cod_available", isCodAvailable)}
              className={`relative shrink-0 w-11 h-6 rounded-full transition-colors cursor-pointer ${
                isCodAvailable === "true" ? "bg-[#C8557A]" : "bg-[#E2C2CD]"
              }`}
            >
              <span
                className={`block size-5 rounded-full bg-white shadow-sm transform transition-transform ${
                  isCodAvailable === "true"
                    ? "translate-x-[22px]"
                    : "translate-x-0.5"
                }`}
              />
            </button>
          </div>

          {/* Returnable Toggle */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E5B2C3] bg-white/90 px-3.5 py-2.5">
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#3E2329]">
                Returnable Item
              </p>
              <p className="text-[10px] text-[#754E59]">
                Enable doorstep pickup & refund eligibility
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isReturnable === "true"}
              onClick={() => toggleField("is_returnable", isReturnable)}
              className={`relative shrink-0 w-11 h-6 rounded-full transition-colors cursor-pointer ${
                isReturnable === "true" ? "bg-[#C8557A]" : "bg-[#E2C2CD]"
              }`}
            >
              <span
                className={`block size-5 rounded-full bg-white shadow-sm transform transition-transform ${
                  isReturnable === "true"
                    ? "translate-x-[22px]"
                    : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 3: COPY & DESCRIPTIONS */}
      <div className="rounded-2xl border border-[#EBC1CF] bg-[#FAE8EF]/55 p-3.5 sm:p-4 space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-[#EBC1CF]/80">
          <span className="size-7 rounded-lg bg-[#FFF6F9] border border-[#E5B2C3] flex items-center justify-center">
            <FileText className="w-3.5 h-3.5 text-[#B54368]" />
          </span>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-[#3E2329]">
              Merchandising Copy
            </h4>
            <p className="text-[11px] text-[#754E59]">
              Short card highlight and detailed fabric/fit story
            </p>
          </div>
        </div>

        <CustomTextarea
          control={control}
          name="short_description"
          label="Short Description"
          height="68px"
        />

        <CustomTextarea
          control={control}
          name="description"
          label="Full Product Description"
          height="110px"
        />
      </div>
    </div>
  );
};

export default ProductBasicStep;