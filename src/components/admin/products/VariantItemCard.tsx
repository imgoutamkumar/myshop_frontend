import { useState } from "react";
import {
  useFieldArray,
  useWatch,
  type Control,
  type UseFormSetValue,
} from "react-hook-form";
import {
  Copy,
  ImagePlus,
  Layers,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react";

import { CustomInput } from "@/customComponent/input";
import { CustomSelect } from "@/customComponent/select";
import { FileUpload } from "@/customComponent/fileupload";
import {
  useGetAttributesQuery,
  useLazyGetAttributeValueByIdQuery,
} from "@/redux/services/attributeApi";
import type { NewProductFormInput } from "@/components/admin/schema/productFormSchema";

interface SelectOption {
  value: string;
  label: string;
}

interface VariantItemCardProps {
  control: Control<NewProductFormInput>;
  index: number;
  canRemove: boolean;
  currency: string;
  setValue: UseFormSetValue<NewProductFormInput>;
  onRemove: (index: number) => void;
  onDuplicate: (index: number) => void;
  onSetDefault: (index: number) => void;
}

const VariantItemCard = ({
  control,
  index,
  canRemove,
  currency,
  setValue,
  onRemove,
  onDuplicate,
  onSetDefault,
}: VariantItemCardProps) => {
  const {
    fields: attrFields,
    append: appendAttr,
    remove: removeAttr,
  } = useFieldArray({
    control,
    name: `variants.${index}.attributes`,
  });

  const variantValues = useWatch({
    control,
    name: `variants.${index}`,
  });

  const images = variantValues?.images ?? [];
  const isDefault = variantValues?.is_default === "true";

  // Live final price preview
  const numericPrice = Number(variantValues?.price || 0);
  const numericDiscount = Number(variantValues?.discount_percent || 0);
  const finalPrice =
    numericPrice > 0
      ? Math.max(
          0,
          Math.round(numericPrice - (numericPrice * numericDiscount) / 100)
        )
      : 0;
  const currencySymbol =
    currency === "USD" ? "$" : currency === "EUR" ? "€" : "₹";

  // Keyed by stable `attr.id` so deleting an attribute row never scrambles options
  const [attributeValueOptions, setAttributeValueOptions] = useState<
    Record<string, SelectOption[]>
  >({});

  const { data: attributes } = useGetAttributesQuery();
  const attributeOptions: SelectOption[] =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    attributes?.data?.map((attribute: any) => ({
      value: attribute?.ID,
      label: attribute?.Name,
    })) || [];

  const [triggerGetAttributeValues, { isFetching: isLoadingValues }] =
    useLazyGetAttributeValueByIdQuery();

  const handleAttributeTypeChange = (
    attributeId: string,
    attrFieldId: string,
    attrIndex: number
  ) => {
    // Clear previous value_id when attribute type changes
    setValue(`variants.${index}.attributes.${attrIndex}.value_id`, "", {
      shouldDirty: true,
    });

    triggerGetAttributeValues(attributeId).then((res) => {
      const options: SelectOption[] =
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        res.data?.data?.map((v: any) => ({
          value: v.id,
          label: v.value,
        })) || [];

      setAttributeValueOptions((prev) => ({
        ...prev,
        [attrFieldId]: options,
      }));
    });
  };

  return (
    <article
      className={`rounded-2xl border transition-all overflow-hidden ${
        isDefault
          ? "border-[#C8557A] bg-[#FFF6F9] shadow-[0_10px_28px_rgba(166,64,98,0.14)] ring-1 ring-[#C8557A]/20"
          : "border-[#E6B2C3] bg-[#FFF6F9]/95 shadow-[0_6px_18px_rgba(166,64,98,0.09)]"
      }`}
    >
      {/* Compact Variant Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAE8EF]/80 px-3.5 py-2.5 border-b border-[#EBC1CF]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center justify-center size-6 rounded-full bg-[#46242E] text-[#FFF5F8] text-[11px] font-extrabold shrink-0">
            {index + 1}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h4 className="text-xs sm:text-sm font-bold text-[#3E2329] truncate">
                {variantValues?.sku?.trim()
                  ? `SKU: ${variantValues.sku}`
                  : `Variant #${index + 1}`}
              </h4>
              {isDefault && (
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#C8557A] text-white text-[9px] font-bold uppercase tracking-wider">
                  <Star className="w-2.5 h-2.5 fill-white" />
                  Default
                </span>
              )}
              {numericPrice > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-white border border-[#E5B2C3] text-[10px] font-extrabold text-[#3E2329] tabular-nums">
                  Final: {currencySymbol}
                  {finalPrice.toLocaleString("en-IN")}
                  {numericDiscount > 0 && (
                    <span className="text-emerald-700 ml-1">
                      (-{numericDiscount}%)
                    </span>
                  )}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Variant Header Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          {!isDefault && (
            <button
              type="button"
              onClick={() => onSetDefault(index)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white hover:bg-[#F8DCE6] border border-[#E2ADC0] text-[10px] font-bold text-[#6E4450] transition-colors cursor-pointer"
            >
              <Star className="w-3 h-3 text-[#C8557A]" />
              Set Default
            </button>
          )}

          <button
            type="button"
            onClick={() => onDuplicate(index)}
            title="Duplicate variant"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white hover:bg-[#F8DCE6] border border-[#E2ADC0] text-[10px] font-bold text-[#5C3640] transition-colors cursor-pointer"
          >
            <Copy className="w-3 h-3 text-[#B54368]" />
            <span className="hidden sm:inline">Clone</span>
          </button>

          {canRemove && (
            <button
              type="button"
              onClick={() => onRemove(index)}
              aria-label={`Remove variant ${index + 1}`}
              className="size-7 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-3.5 sm:p-4 space-y-4">
        {/* 1. Pricing, Discount, Stock & SKU */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 items-start">
          <CustomInput
            control={control}
            name={`variants.${index}.sku`}
            label="SKU Code *"
          />
          <CustomInput
            control={control}
            name={`variants.${index}.price`}
            label={`Price (${currencySymbol}) *`}
          />
          <CustomInput
            control={control}
            name={`variants.${index}.discount_percent`}
            label="Discount (%)"
          />
          <CustomInput
            control={control}
            name={`variants.${index}.stock`}
            label="Stock Qty *"
          />
        </div>

        {/* 2. Attributes (Size, Color, Fabric, etc.) */}
        <div className="rounded-xl border border-[#EBC1CF] bg-[#FAE8EF]/50 p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6E4450]">
              <Layers className="w-3.5 h-3.5 text-[#B54368]" />
              Variant Attributes *
            </span>
            <button
              type="button"
              onClick={() => appendAttr({ type: "", value_id: "" })}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#46242E] hover:bg-[#321720] text-[#FFF5F8] text-[10px] font-bold transition-colors cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              Add Attribute
            </button>
          </div>

          <div className="space-y-2">
            {attrFields.map((attr, attrIdx) => (
              <div
                key={attr.id}
                className="relative grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end rounded-xl bg-white/85 border border-[#EBC1CF]/90 p-2.5"
              >
                <div className="sm:col-span-5">
                  <CustomSelect
                    control={control}
                    name={`variants.${index}.attributes.${attrIdx}.type`}
                    label="Attribute Type"
                    options={attributeOptions}
                    onSelectValueChange={(attributeId: string) =>
                      handleAttributeTypeChange(attributeId, attr.id, attrIdx)
                    }
                  />
                </div>

                <div className="sm:col-span-6">
                  <CustomSelect
                    control={control}
                    name={`variants.${index}.attributes.${attrIdx}.value_id`}
                    label="Attribute Value"
                    options={attributeValueOptions[attr.id] || []}
                    isLoading={isLoadingValues}
                  />
                </div>

                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    disabled={attrFields.length <= 1}
                    onClick={() => removeAttr(attrIdx)}
                    aria-label="Remove attribute"
                    className="size-8 rounded-full bg-rose-50 hover:bg-rose-100 disabled:opacity-35 border border-rose-200 text-rose-700 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Variant Images */}
        <div className="rounded-xl border border-[#EBC1CF] bg-[#FAE8EF]/50 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6E4450]">
              <ImagePlus className="w-3.5 h-3.5 text-[#B54368]" />
              Variant Photos
            </span>
            <span className="text-[10px] font-bold text-[#9E385A]">
              {images.length} {images.length === 1 ? "file" : "files"} selected
            </span>
          </div>

          <FileUpload
            inputId={`variant-upload-${index}`}
            multiple
            accept="image/*"
            selectedFiles={images}
            onChange={(files: File[]) => {
              setValue(`variants.${index}.images`, files, {
                shouldDirty: true,
              });
            }}
          />
        </div>
      </div>
    </article>
  );
};

export default VariantItemCard;