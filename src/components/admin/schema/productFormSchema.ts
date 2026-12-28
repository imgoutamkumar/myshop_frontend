import * as z from "zod";

export const CURRENCY_OPTIONS = [
  { value: "INR", label: "Indian Rupee (₹)" },
  { value: "USD", label: "US Dollar ($)" },
  { value: "EUR", label: "Euro (€)" },
];

export const STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "archived", label: "Archived" },
];

export const BOOLEAN_SELECT_OPTIONS = [
  { value: "true", label: "Yes (Enabled)" },
  { value: "false", label: "No (Disabled)" },
];

export const attributeSchema = z.object({
  type: z.string().min(1, "Attribute type required"),
  value_id: z.string().uuid("Select a valid attribute value"),
});

export const variantSchema = z.object({
  sku: z.string().trim().min(1, "SKU is required"),
  price: z
    .string()
    .min(1, "Price is required")
    .refine((v) => !Number.isNaN(Number(v)) && Number(v) > 0, {
      message: "Enter a valid price greater than 0",
    }),
  stock: z
    .string()
    .min(1, "Stock is required")
    .refine(
      (v) =>
        !Number.isNaN(Number(v)) &&
        Number(v) >= 0 &&
        Number.isInteger(Number(v)),
      { message: "Enter a valid whole stock number" }
    ),
  discount_percent: z
    .string()
    .optional()
    .refine(
      (v) =>
        !v ||
        (!Number.isNaN(Number(v)) && Number(v) >= 0 && Number(v) <= 95),
      { message: "Discount must be between 0 and 95%" }
    ),
  is_default: z.string().optional(),
  images: z.array(z.instanceof(File)).optional(),
  attributes: z.array(attributeSchema).min(1, "Add at least one attribute"),
});

export const newProductFormSchema = z.object({
  productname: z
    .string()
    .trim()
    .min(3, "Product name must be at least 3 characters"),
  brand_id: z.string().min(1, "Brand is required"),
  category_id: z.string().min(1, "Category is required"),
  currency: z.string().default("INR"),
  status: z.string().default("draft"),
  is_returnable: z.string().default("true"),
  is_cod_available: z.string().default("true"),
  short_description: z.string().optional(),
  description: z.string().optional(),
  variants: z.array(variantSchema).min(1, "At least one variant is required"),
});

export type NewProductFormInput = z.input<typeof newProductFormSchema>;
export type NewProductFormOutput = z.output<typeof newProductFormSchema>;

export const PRODUCT_STEPS = [
  {
    id: 1,
    name: "Basic Details",
    subtitle: "Identity, category & policies",
    fields: [
      "productname",
      "brand_id",
      "category_id",
      "currency",
      "status",
    ] as const,
  },
  {
    id: 2,
    name: "Variants & Media",
    subtitle: "SKUs, pricing, attributes & photos",
    fields: ["variants"] as const,
  },
];

export const DEFAULT_NEW_PRODUCT_VALUES: NewProductFormInput = {
  productname: "",
  brand_id: "",
  category_id: "",
  currency: "INR",
  status: "draft",
  is_returnable: "true",
  is_cod_available: "true",
  short_description: "",
  description: "",
  variants: [
    {
      sku: "",
      price: "",
      stock: "",
      discount_percent: "0",
      is_default: "true",
      images: [],
      attributes: [{ type: "", value_id: "" }],
    },
  ],
};

export function buildProductFormData(values: NewProductFormOutput): FormData {
  const formData = new FormData();

  // ---------------- PRODUCT ----------------
  formData.append("name", values.productname);
  formData.append("brand_id", values.brand_id);
  formData.append("category_id", values.category_id);
  formData.append("currency", values.currency);
  formData.append("status", values.status);
  formData.append("is_returnable", values.is_returnable);
  formData.append("is_cod_available", values.is_cod_available);

  if (values.short_description?.trim()) {
    formData.append("short_description", values.short_description.trim());
  }
  if (values.description?.trim()) {
    formData.append("description", values.description.trim());
  }

  // ---------------- VARIANTS JSON ----------------
  const hasExplicitDefault = values.variants.some(
    (v) => v.is_default === "true"
  );

  const variantPayload = values.variants.map((v, index) => ({
    sku: v.sku.trim(),
    price: Number(v.price),
    stock: Number(v.stock),
    discount_percent: Number(v.discount_percent || 0),
    is_default: hasExplicitDefault ? v.is_default === "true" : index === 0,
    attribute_value_ids: v.attributes.map((a) => a.value_id),
  }));

  formData.append("variants", JSON.stringify(variantPayload));

  // ---------------- VARIANT IMAGES ----------------
  values.variants.forEach((variant, vIndex) => {
    if (variant.images?.length) {
      variant.images.forEach((file: File) => {
        formData.append(`variant_images_${vIndex}`, file);
      });
    }
  });

  return formData;
}