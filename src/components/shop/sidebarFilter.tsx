import React, { useId, useMemo, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import {
  ChevronDown,
  Percent,
  Search,
  Sparkles,
  Tag,
  Wallet,
  X,
} from "lucide-react";

export interface ProductFilters {
  brands: string[];
  price: [number, number];
  discount: number;
}

interface SidebarFilterProps {
  filters: ProductFilters;
  setFilters: React.Dispatch<React.SetStateAction<ProductFilters>>;
  maxPrice?: number;
}

const BRANDS = [
  "Roadster",
  "H&M",
  "Zara",
  "Levi's",
  "Puma",
  "Nike",
  "Biba",
  "Mango",
  "Allen Solly",
  "Fabindia",
  "Adidas",
  "U.S. Polo Assn.",
  "Peter England",
  "Van Heusen",
  "Wrangler",
  "Jack & Jones",
  "Louis Philippe",
  "Tommy Hilfiger",
  "Calvin Klein",
  "Mufti",
  "Spykar",
  "Flying Machine",
  "Wrogn",
];

const PRICE_PRESETS: { label: string; range: [number, number] }[] = [
  { label: "Under ₹1k", range: [0, 1000] },
  { label: "₹1k – ₹2.5k", range: [1000, 2500] },
  { label: "₹2.5k+", range: [2500, 5000] },
];

const DISCOUNT_RANGES = [
  { title: "10% & above", value: 10 },
  { title: "20% & above", value: 20 },
  { title: "30% & above", value: 30 },
  { title: "40% & above", value: 40 },
  { title: "50% & above", value: 50 },
  { title: "60% & above", value: 60 },
];

const SidebarFilter: React.FC<SidebarFilterProps> = ({
  filters,
  setFilters,
  maxPrice = 5000,
}) => {
  const uid = useId();
  const [brandQuery, setBrandQuery] = useState("");
  const [openSections, setOpenSections] = useState({
    brands: true,
    price: true,
    discount: true,
  });

  const selectedBrands = filters.brands ?? [];
  const priceRange: [number, number] = filters.price ?? [0, maxPrice];
  const selectedDiscount = filters.discount ?? 0;

  const visibleBrands = useMemo(() => {
    const q = brandQuery.trim().toLowerCase();
    const list = q
      ? BRANDS.filter((b) => b.toLowerCase().includes(q))
      : BRANDS;

    // Bubble selected brands to the top for quick visibility
    return [...list].sort((a, b) => {
      const aSelected = selectedBrands.includes(a) ? 0 : 1;
      const bSelected = selectedBrands.includes(b) ? 0 : 1;
      return aSelected - bSelected;
    });
  }, [brandQuery, selectedBrands]);

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleToggleBrand = (brand: string, checked: boolean) => {
    setFilters((prev) => {
      const current = prev.brands ?? [];
      const nextBrands = checked
        ? Array.from(new Set([...current, brand]))
        : current.filter((b) => b !== brand);
      return { ...prev, brands: nextBrands };
    });
  };

  const handlePriceChange = (val: number[]) => {
    if (val.length < 2) return;
    setFilters((prev) => ({
      ...prev,
      price: [val[0], val[1]],
    }));
  };

  const handleDiscountSelect = (value: number) => {
    setFilters((prev) => ({
      ...prev,
      // Tapping the active discount clears it back to 0
      discount: prev.discount === value ? 0 : value,
    }));
  };

  return (
    <div className="flex flex-col gap-5 text-[#3E2329] font-['Quicksand',sans-serif]">
      {/* Scoped pastel scrollbar for the brand list */}
      <style>{`
        .boutique-scroll::-webkit-scrollbar { width: 5px; }
        .boutique-scroll::-webkit-scrollbar-track { background: #FAE6EE; border-radius: 9999px; }
        .boutique-scroll::-webkit-scrollbar-thumb { background: #DF9FB5; border-radius: 9999px; }
        .boutique-scroll::-webkit-scrollbar-thumb:hover { background: #C8557A; }
      `}</style>

      {/* ==================== 1. PRICE RANGE ==================== */}
      <section className="rounded-2xl bg-[#FAE8EF]/65 border border-[#EBC1CF] p-3.5">
        <button
          type="button"
          onClick={() => toggleSection("price")}
          aria-expanded={openSections.price}
          className="flex w-full items-center justify-between text-left cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6E4450]">
            <Wallet className="w-3.5 h-3.5 text-[#B54368]" />
            Price Range
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#9E6B7B] transition-transform duration-200 ${
              openSections.price ? "rotate-180" : ""
            }`}
          />
        </button>

        {openSections.price && (
          <div className="mt-4 space-y-3.5">
            {/* Live Min / Max Readout Pills */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex-1 rounded-xl bg-[#FFF9FB] border border-[#E5B3C3] px-2.5 py-1.5 text-center">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#9E7581]">
                  Min
                </span>
                <span className="text-xs font-bold text-[#3E2329] tabular-nums">
                  ₹{priceRange[0].toLocaleString("en-IN")}
                </span>
              </div>
              <span className="text-xs font-bold text-[#C78EA1]">–</span>
              <div className="flex-1 rounded-xl bg-[#FFF9FB] border border-[#E5B3C3] px-2.5 py-1.5 text-center">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#9E7581]">
                  Max
                </span>
                <span className="text-xs font-bold text-[#3E2329] tabular-nums">
                  ₹{priceRange[1].toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* Controlled Dual-Thumb Slider */}
            <div className="px-1 pt-1">
              <Slider
                value={priceRange}
                min={0}
                max={maxPrice}
                step={100}
                onValueChange={handlePriceChange}
                className="w-full cursor-pointer [&_[data-slot=slider-track]]:h-2 [&_[data-slot=slider-track]]:bg-[#F1C9D8] [&_[data-slot=slider-range]]:bg-gradient-to-r [&_[data-slot=slider-range]]:from-[#CF5A7F] [&_[data-slot=slider-range]]:to-[#A63A5D] [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:border-[#B54368] [&_[data-slot=slider-thumb]]:bg-[#FFF9FB] [&_[data-slot=slider-thumb]]:shadow-md"
              />
            </div>

            {/* Quick Price Presets */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {PRICE_PRESETS.map((preset) => {
                const isActive =
                  priceRange[0] === preset.range[0] &&
                  priceRange[1] === preset.range[1];
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        price: isActive ? [0, maxPrice] : preset.range,
                      }))
                    }
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#46242E] text-[#FFF5F8] shadow-xs"
                        : "bg-[#FFF9FB] border border-[#E3B0C1] text-[#6E4450] hover:border-[#C8557A] hover:bg-[#F8DCE6]"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* ==================== 2. BRANDS ==================== */}
      <section className="rounded-2xl bg-[#FAE8EF]/65 border border-[#EBC1CF] p-3.5">
        <button
          type="button"
          onClick={() => toggleSection("brands")}
          aria-expanded={openSections.brands}
          className="flex w-full items-center justify-between text-left cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6E4450]">
            <Tag className="w-3.5 h-3.5 text-[#B54368]" />
            Brands
            {selectedBrands.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#C8557A] text-white text-[10px] font-bold leading-none">
                {selectedBrands.length}
              </span>
            )}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#9E6B7B] transition-transform duration-200 ${
              openSections.brands ? "rotate-180" : ""
            }`}
          />
        </button>

        {openSections.brands && (
          <div className="mt-3 space-y-2.5">
            {/* Compact Brand Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#A47282] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={brandQuery}
                onChange={(e) => setBrandQuery(e.target.value)}
                placeholder="Find a brand..."
                aria-label="Filter brands by name"
                className="w-full pl-8 pr-7 py-1.5 rounded-full bg-[#FFF9FB] border border-[#E4B2C2] text-xs font-medium text-[#3E2329] placeholder:text-[#A8828E] focus:outline-none focus:border-[#C8557A] focus:ring-2 focus:ring-[#C8557A]/25 transition-all"
              />
              {brandQuery && (
                <button
                  type="button"
                  onClick={() => setBrandQuery("")}
                  aria-label="Clear brand search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9E7581] hover:text-[#3E2329] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Scrollable Brand Checklist */}
            <div className="flex flex-col gap-1 max-h-52 overflow-y-auto pr-1 boutique-scroll">
              {visibleBrands.length === 0 ? (
                <p className="py-3 text-center text-xs text-[#8C6570]">
                  No brands match &ldquo;{brandQuery}&rdquo;
                </p>
              ) : (
                visibleBrands.map((brand) => {
                  const isChecked = selectedBrands.includes(brand);
                  const checkboxId = `${uid}-brand-${brand
                    .toLowerCase()
                    .replace(/[^a-z0-9]/g, "-")}`;

                  return (
                    <label
                      key={brand}
                      htmlFor={checkboxId}
                      className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer select-none ${
                        isChecked
                          ? "bg-[#F5D3DF] text-[#3E2329] font-semibold"
                          : "text-[#5C3942] hover:bg-[#FFF6F9]"
                      }`}
                    >
                      <Checkbox
                        id={checkboxId}
                        checked={isChecked}
                        onCheckedChange={(checked) =>
                          handleToggleBrand(brand, checked === true)
                        }
                        className="border-[#D89AB0] data-[state=checked]:bg-[#C8557A] data-[state=checked]:border-[#C8557A] data-[state=checked]:text-white cursor-pointer"
                      />
                      <span className="truncate">{brand}</span>
                    </label>
                  );
                })
              )}
            </div>

            {selectedBrands.length > 0 && (
              <button
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, brands: [] }))}
                className="text-[11px] font-bold text-[#A63D60] hover:underline pl-1 cursor-pointer"
              >
                Clear selected brands
              </button>
            )}
          </div>
        )}
      </section>

      {/* ==================== 3. DISCOUNT RANGE ==================== */}
      <section className="rounded-2xl bg-[#FAE8EF]/65 border border-[#EBC1CF] p-3.5">
        <button
          type="button"
          onClick={() => toggleSection("discount")}
          aria-expanded={openSections.discount}
          className="flex w-full items-center justify-between text-left cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6E4450]">
            <Percent className="w-3.5 h-3.5 text-[#B54368]" />
            Discount
            {selectedDiscount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#C8557A] text-white text-[10px] font-bold leading-none">
                {selectedDiscount}%+
              </span>
            )}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#9E6B7B] transition-transform duration-200 ${
              openSections.discount ? "rotate-180" : ""
            }`}
          />
        </button>

        {openSections.discount && (
          <div className="mt-3 flex flex-col gap-1.5" role="radiogroup" aria-label="Discount range">
            {DISCOUNT_RANGES.map((range) => {
              const isSelected = selectedDiscount === range.value;
              return (
                <button
                  key={range.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleDiscountSelect(range.value)}
                  className={`flex items-center justify-between w-full px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#C8557A] text-white shadow-sm"
                      : "bg-[#FFF9FB]/90 border border-[#E7B8C8] text-[#5C3942] hover:border-[#C8557A] hover:bg-[#F8DCE6]"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <span
                      className={`size-3.5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        isSelected
                          ? "border-white bg-white/20"
                          : "border-[#D696AC]"
                      }`}
                    >
                      {isSelected && (
                        <span className="size-1.5 rounded-full bg-white" />
                      )}
                    </span>
                    {range.title}
                  </span>

                  {isSelected && (
                    <Sparkles className="w-3.5 h-3.5 text-[#FFE6EE]" />
                  )}
                </button>
              );
            })}

            {selectedDiscount > 0 && (
              <button
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, discount: 0 }))}
                className="self-start text-[11px] font-bold text-[#A63D60] hover:underline pl-1 pt-1 cursor-pointer"
              >
                Clear discount filter
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default SidebarFilter;