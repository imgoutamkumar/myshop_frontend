import { useWatch, type Control } from "react-hook-form";
import {
  CheckCircle2,
  Circle,
  Image as ImageIcon,
  Layers,
  PackageCheck,
  Sparkles,
} from "lucide-react";
import type { NewProductFormInput } from "@/components/admin/schema/productFormSchema";

interface ProductSummarySidebarProps {
  control: Control<NewProductFormInput>;
  brandName?: string;
}

const ProductSummarySidebar = ({
  control,
  brandName,
}: ProductSummarySidebarProps) => {
  const watched = useWatch({ control });

  const variants = watched.variants ?? [];
  const totalStock = variants.reduce(
    (sum, v) => sum + (Number(v?.stock) || 0),
    0
  );
  const totalImages = variants.reduce(
    (sum, v) => sum + (v?.images?.length || 0),
    0
  );

  const prices = variants
    .map((v) => {
      const p = Number(v?.price || 0);
      const d = Number(v?.discount_percent || 0);
      return p > 0 ? Math.round(p - (p * d) / 100) : 0;
    })
    .filter((p) => p > 0);

  const minPrice = prices.length ? Math.min(...prices) : 0;
  const maxPrice = prices.length ? Math.max(...prices) : 0;
  const symbol =
    watched.currency === "USD" ? "$" : watched.currency === "EUR" ? "€" : "₹";

  const checklist = [
    {
      label: "Product title (3+ chars)",
      done: (watched.productname?.trim().length ?? 0) >= 3,
    },
    {
      label: "Brand & category linked",
      done: Boolean(watched.brand_id && watched.category_id),
    },
    {
      label: "At least 1 valid SKU & price",
      done: variants.some(
        (v) => Boolean(v?.sku?.trim()) && Number(v?.price || 0) > 0
      ),
    },
    {
      label: "Variant attributes assigned",
      done: variants.every((v) =>
        (v?.attributes ?? []).some((a) => Boolean(a?.value_id))
      ),
    },
    {
      label: "Product photos attached",
      done: totalImages > 0,
    },
  ];

  const completedCount = checklist.filter((c) => c.done).length;
  const readinessPct = Math.round((completedCount / checklist.length) * 100);

  return (
    <aside className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 backdrop-blur-md p-3.5 sm:p-4 shadow-[0_8px_24px_rgba(166,64,98,0.12)] space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#EBC1CF]/80">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9E385A]">
          <Sparkles className="w-3.5 h-3.5" />
          Live Listing Preview
        </span>
        <span className="px-2 py-0.5 rounded-full bg-[#46242E] text-[#FFF5F8] text-[10px] font-bold uppercase">
          {watched.status || "draft"}
        </span>
      </div>

      {/* Title & Price Snapshot */}
      <div className="rounded-xl bg-gradient-to-br from-[#461D2C] via-[#7A2946] to-[#B24167] p-3.5 text-white space-y-1">
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#FFE6EE]/80">
          {brandName || "Select a brand"}
        </p>
        <h3 className="text-sm sm:text-base font-serif font-semibold leading-snug line-clamp-2">
          {watched.productname?.trim() || "Untitled Boutique Piece"}
        </h3>
        <p className="text-base font-extrabold tabular-nums pt-1">
          {minPrice > 0
            ? minPrice === maxPrice
              ? `${symbol}${minPrice.toLocaleString("en-IN")}`
              : `${symbol}${minPrice.toLocaleString(
                  "en-IN"
                )} – ${symbol}${maxPrice.toLocaleString("en-IN")}`
            : `${symbol}0`}
        </p>
      </div>

      {/* Compact Metrics Strip */}
      <div className="grid grid-cols-3 divide-x divide-[#EBC1CF] rounded-xl border border-[#EBC1CF] bg-[#FAE8EF]/60 text-center">
        <div className="py-2 px-1">
          <Layers className="w-3.5 h-3.5 text-[#B54368] mx-auto mb-0.5" />
          <span className="block text-xs font-extrabold text-[#3E2329]">
            {variants.length}
          </span>
          <span className="text-[9px] font-bold text-[#754E59]">Variants</span>
        </div>
        <div className="py-2 px-1">
          <PackageCheck className="w-3.5 h-3.5 text-[#B54368] mx-auto mb-0.5" />
          <span className="block text-xs font-extrabold text-[#3E2329]">
            {totalStock}
          </span>
          <span className="text-[9px] font-bold text-[#754E59]">Stock</span>
        </div>
        <div className="py-2 px-1">
          <ImageIcon className="w-3.5 h-3.5 text-[#B54368] mx-auto mb-0.5" />
          <span className="block text-xs font-extrabold text-[#3E2329]">
            {totalImages}
          </span>
          <span className="text-[9px] font-bold text-[#754E59]">Photos</span>
        </div>
      </div>

      {/* Readiness Checklist */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between text-[11px] font-bold">
          <span className="text-[#6E4450]">Publish Readiness</span>
          <span className="text-[#9E385A] tabular-nums">{readinessPct}%</span>
        </div>

        <div className="h-1.5 w-full rounded-full bg-[#F1C9D8] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] transition-all duration-300"
            style={{ width: `${readinessPct}%` }}
          />
        </div>

        <ul className="space-y-1.5 pt-1">
          {checklist.map((item) => (
            <li
              key={item.label}
              className={`flex items-center gap-2 text-xs font-semibold ${
                item.done ? "text-[#3E2329]" : "text-[#8C6570]"
              }`}
            >
              {item.done ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              ) : (
                <Circle className="w-3.5 h-3.5 text-[#D696AC] shrink-0" />
              )}
              <span>{item.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
};

export default ProductSummarySidebar;