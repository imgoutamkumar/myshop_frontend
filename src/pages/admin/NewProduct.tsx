import { Link } from "react-router-dom";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { baseApi } from "@/redux/services/baseApi";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  Plus,
  RotateCcw,
} from "lucide-react";

import { Form } from "@/components/ui/form";
import { buildTree } from "@/helper/commonFunction";
import { useGetBrandsQuery } from "@/redux/services/brandApi";
import { useGetCategoriesQuery } from "@/redux/services/categoryApi";
import { useCreateProductMutation } from "@/redux/services/productApi";
import {
  buildProductFormData,
  DEFAULT_NEW_PRODUCT_VALUES,
  newProductFormSchema,
  PRODUCT_STEPS,
  type NewProductFormInput,
  type NewProductFormOutput,
} from "@/components/admin/schema/productFormSchema";
import ProductBasicStep from "@/components/admin/products/ProductBasicStep";
import VariantItemCard from "@/components/admin/products/VariantItemCard";
import ProductSummarySidebar from "@/components/admin/products/ProductSummarySidebar";

function extractApiError(err: unknown): string {
  if (typeof err === "object" && err !== null && "data" in err) {
    const data = (err as { data?: { message?: string; error?: string } }).data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
  }
  return "Failed to create product. Please verify all required fields and try again.";
}

const NewProduct = () => {
  const dispatch = useDispatch();
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [apiError, setApiError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
  const { data: categories } = useGetCategoriesQuery();
  const { data: brands, isLoading: isBrandLoading } = useGetBrandsQuery();

  const brandOptions = useMemo(
    () =>
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      brands?.data?.map((brand: any) => ({
        value: brand?.ID,
        label: brand?.Name,
      })) || [],
    [brands?.data]
  );

  const categoryTree = useMemo(
    () => buildTree(categories?.data),
    [categories?.data]
  );

  const form = useForm<NewProductFormInput>({
    resolver: zodResolver(newProductFormSchema),
    mode: "onTouched",
    defaultValues: DEFAULT_NEW_PRODUCT_VALUES,
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "variants",
  });

  const selectedBrandId = useWatch({ control: form.control, name: "brand_id" });
  const selectedCurrency =
    useWatch({ control: form.control, name: "currency" }) || "INR";

  const selectedBrandName = useMemo(
    () =>
      brandOptions.find((b: { value: string }) => b.value === selectedBrandId)
        ?.label,
    [brandOptions, selectedBrandId]
  );

  useEffect(() => {
    if (!successToast) return;
    const t = setTimeout(() => setSuccessToast(null), 3200);
    return () => clearTimeout(t);
  }, [successToast]);

 const handleSetDefaultVariant = useCallback(
  (targetIndex: number) => {
    const current = form.getValues("variants") || [];
    current.forEach((_, idx) => {
      form.setValue(
        `variants.${idx}.is_default`,
        idx === targetIndex ? "true" : "false",
        { shouldDirty: true }
      );
    });
  },
  [form]
);

 const handleDuplicateVariant = useCallback(
  (sourceIndex: number) => {
    const source = form.getValues(`variants.${sourceIndex}`);
    if (!source) return;
    append({
      sku: "",
      price: source.price,
      stock: source.stock,
      discount_percent: source.discount_percent || "0",
      is_default: "false",
      images: [],
      attributes: source.attributes.map((a) => ({ ...a })),
    });
  },
  [form, append]
);

  const handleNext = async () => {
    setApiError(null);
    const stepFields = PRODUCT_STEPS[currentStep - 1].fields;
    const isValid = await form.trigger(stepFields);
    if (!isValid) return;
    if (currentStep < PRODUCT_STEPS.length) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevious = () => {
    setApiError(null);
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleResetForm = () => {
    form.reset(DEFAULT_NEW_PRODUCT_VALUES);
    setCurrentStep(1);
    setApiError(null);
  };

 const onSubmit = async (values: NewProductFormInput) => {
  if (isCreating) return;
  setApiError(null);
  try {
    const parsed: NewProductFormOutput = newProductFormSchema.parse(values);
    const formData = buildProductFormData(parsed);
    await createProduct(formData).unwrap();

    // Sync AdminProducts, AdminDashboard, Home & AllProducts automatically
    dispatch(baseApi.util.invalidateTags(["AdminProducts"]));

    setSuccessToast(`"${parsed.productname}" created successfully ♡`);
    form.reset(DEFAULT_NEW_PRODUCT_VALUES);
    setCurrentStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (err) {
    setApiError(extractApiError(err));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
};

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#F7D9E4] via-[#F4CEDC] to-[#F0C2D3] text-[#3E2329] font-['Quicksand',sans-serif] selection:bg-[#E79BB4] selection:text-[#3E2329]">
      {/* Success Toast */}
      {successToast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border border-[#E5AEC0] bg-[#46242E] px-4 py-2.5 text-xs font-bold text-[#FFF5F8] shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-200"
        >
          <CheckCircle2 className="w-4 h-4 text-[#FF9EB8] shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      <div className="max-w-[1440px] mx-auto px-2.5 sm:px-5 py-3 sm:py-4 space-y-3">
        {/* ==================== COMPACT EXECUTIVE HEADER ==================== */}
        <header className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 backdrop-blur-md px-3.5 py-3 sm:px-5 sm:py-3.5 shadow-[0_8px_24px_rgba(166,64,98,0.12)]">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <Link
                to="/admin/dashboard"
                aria-label="Back to Admin Dashboard"
                className="size-8 sm:size-9 rounded-full bg-[#FAE8EF] hover:bg-[#F3CAD8] border border-[#E2ADC0] flex items-center justify-center text-[#5C3640] shrink-0 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div className="min-w-0">
                <h1 className="text-base sm:text-2xl font-serif font-semibold text-[#3E2329] truncate leading-tight">
                  Create New Product
                </h1>
                <p className="text-[11px] sm:text-xs font-medium text-[#754E59]">
                  Step {currentStep} of {PRODUCT_STEPS.length} ·{" "}
                  {PRODUCT_STEPS[currentStep - 1].subtitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleResetForm}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-[#FAE8EF] border border-[#E2ADC0] text-[11px] sm:text-xs font-bold text-[#6E4450] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#B54368]" />
              Reset Draft
            </button>
          </div>

          {/* Interactive 2-Step Progress Switcher */}
          <div className="grid grid-cols-2 gap-2 pt-3 mt-3 border-t border-[#EBC1CF]/80">
            {PRODUCT_STEPS.map((step) => {
              const isCurrent = currentStep === step.id;
              const isCompleted = currentStep > step.id;

              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => {
                    if (step.id < currentStep) setCurrentStep(step.id);
                    else if (step.id > currentStep) handleNext();
                  }}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all cursor-pointer ${
                    isCurrent
                      ? "bg-[#46242E] border-[#46242E] text-[#FFF5F8] shadow-xs"
                      : isCompleted
                      ? "bg-emerald-50/90 border-emerald-300 text-emerald-900"
                      : "bg-[#FAE8EF]/70 border-[#EBC1CF] text-[#6E4450] hover:bg-[#F5D3DF]"
                  }`}
                >
                  <span
                    className={`size-6 rounded-full flex items-center justify-center text-[11px] font-extrabold shrink-0 ${
                      isCurrent
                        ? "bg-[#C8557A] text-white"
                        : isCompleted
                        ? "bg-emerald-600 text-white"
                        : "bg-white text-[#9E385A] border border-[#E5B2C3]"
                    }`}
                  >
                    {isCompleted ? <Check className="w-3.5 h-3.5" /> : step.id}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate leading-tight">
                      {step.name}
                    </p>
                    <p
                      className={`hidden sm:block text-[10px] truncate ${
                        isCurrent ? "text-[#FFE6EE]/80" : "text-[#754E59]"
                      }`}
                    >
                      {step.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </header>

        {/* ==================== MAIN FORM + LIVE PREVIEW GRID ==================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
          {/* LEFT: Main Form Container */}
          <main className="lg:col-span-8 xl:col-span-9 rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 backdrop-blur-md shadow-[0_10px_28px_rgba(166,64,98,0.11)] overflow-hidden">
            <div className="p-3.5 sm:p-5">
              {apiError && (
                <div
                  role="alert"
                  className="mb-4 flex items-center gap-2.5 rounded-xl border border-[#DC819E] bg-[#FCE2EB] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#962247]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 text-[#B8305B]" />
                  <span>{apiError}</span>
                </div>
              )}

              <Form {...form}>
                <form
                  id="product-form"
                  onSubmit={form.handleSubmit(onSubmit)}
                  noValidate
                  className="space-y-4 [&_label]:text-[11px] [&_label]:font-bold [&_label]:uppercase [&_label]:tracking-wider [&_label]:text-[#6E4450] [&_input]:h-10 [&_input]:rounded-xl [&_input]:border-[#E2ADC0] [&_input]:bg-white [&_input]:text-sm [&_input]:text-[#3E2329] [&_input]:placeholder:text-[#A47D88] [&_input]:focus-visible:border-[#C8557A] [&_input]:focus-visible:ring-[#C8557A]/30 [&_textarea]:rounded-xl [&_textarea]:border-[#E2ADC0] [&_textarea]:bg-white [&_textarea]:text-sm [&_textarea]:text-[#3E2329] [&_textarea]:focus-visible:border-[#C8557A] [&_textarea]:focus-visible:ring-[#C8557A]/30 [&_[role=combobox]]:h-10 [&_[role=combobox]]:rounded-xl [&_[role=combobox]]:border-[#E2ADC0] [&_[role=combobox]]:bg-white [&_[role=combobox]]:text-sm [&_[role=combobox]]:text-[#3E2329]"
                >
                  {currentStep === 1 && (
                    <ProductBasicStep
                      control={form.control}
                      errors={form.formState.errors}
                      setValue={form.setValue}
                      brandOptions={brandOptions}
                      isBrandLoading={isBrandLoading}
                      categoryTree={categoryTree}
                    />
                  )}

                  {currentStep === 2 && (
                    <div className="space-y-3.5">
                      {fields.map((field, index) => (
                        <VariantItemCard
                          key={field.id}
                          control={form.control}
                          index={index}
                          canRemove={fields.length > 1}
                          currency={selectedCurrency}
                          setValue={form.setValue}
                          onRemove={remove}
                          onDuplicate={handleDuplicateVariant}
                          onSetDefault={handleSetDefaultVariant}
                        />
                      ))}

                      <button
                        type="button"
                        onClick={() =>
                          append({
                            sku: "",
                            price: "",
                            stock: "",
                            discount_percent: "0",
                            is_default: "false",
                            images: [],
                            attributes: [{ type: "", value_id: "" }],
                          })
                        }
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-dashed border-[#DF9FB5] bg-[#FAE8EF]/55 hover:bg-[#F5D3DF]/80 hover:border-[#C8557A] text-xs sm:text-sm font-bold text-[#9E385A] transition-all cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Add Another Variant (Size / Color)
                      </button>
                    </div>
                  )}
                </form>
              </Form>
            </div>

            {/* Sticky-Feel Card Footer Controls */}
            <footer className="flex items-center justify-between gap-3 px-3.5 py-3 sm:px-5 sm:py-3.5 border-t border-[#EBC1CF] bg-[#FAE8EF]/65">
              <button
                type="button"
                onClick={handlePrevious}
                disabled={currentStep === 1 || isCreating}
                className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-full bg-white hover:bg-[#F8DCE6] border border-[#E2ADC0] disabled:opacity-45 text-xs sm:text-sm font-bold text-[#4A2B33] transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous
              </button>

              {currentStep < PRODUCT_STEPS.length ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] hover:from-[#BF4B70] hover:to-[#922F50] text-white text-xs sm:text-sm font-bold shadow-[0_8px_20px_rgba(182,66,104,0.35)] active:scale-[0.98] transition-all cursor-pointer"
                >
                  Continue to Variants
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  form="product-form"
                  type="submit"
                  disabled={isCreating}
                  className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] hover:from-[#BF4B70] hover:to-[#922F50] disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-[0_8px_20px_rgba(182,66,104,0.38)] active:scale-[0.98] transition-all cursor-pointer"
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creating Product...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Create Product
                    </>
                  )}
                </button>
              )}
            </footer>
          </main>

          {/* RIGHT: Sticky Live Preview & Publish Readiness */}
          <div className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-4">
            <ProductSummarySidebar
              control={form.control}
              brandName={selectedBrandName}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewProduct;