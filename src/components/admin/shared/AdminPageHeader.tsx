import type { ReactNode } from "react";
import { Search, X } from "lucide-react";

export interface FilterChip {
  key: string;
  label: string;
  count?: number;
}

interface AdminPageHeaderProps {
  title: string;
  subtitle: string;
  count?: number;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  actions?: ReactNode;
  filters?: FilterChip[];
  activeFilter?: string;
  onFilterChange?: (key: string) => void;
}

const AdminPageHeader = ({
  title,
  subtitle,
  count,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  actions,
  filters,
  activeFilter,
  onFilterChange,
}: AdminPageHeaderProps) => {
  return (
    <header className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 backdrop-blur-md px-3.5 py-3 sm:px-5 sm:py-3.5 shadow-[0_8px_24px_rgba(166,64,98,0.11)] space-y-2.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-xl font-serif font-semibold text-[#3E2329] truncate">
              {title}
            </h1>
            {count !== undefined && (
              <span className="px-2 py-0.5 rounded-full bg-[#F8D7E3] text-[10px] sm:text-xs font-extrabold text-[#9E385A]">
                {count}
              </span>
            )}
          </div>
          <p className="text-[11px] sm:text-xs font-medium text-[#754E59] truncate">
            {subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onSearchChange && (
            <div className="relative flex-1 sm:flex-none sm:w-56">
              <Search className="w-3.5 h-3.5 text-[#9E385A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchValue ?? ""}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full h-9 pl-8 pr-7 rounded-full border border-[#E2ADC0] bg-white text-xs font-medium text-[#3E2329] placeholder:text-[#A47D88] focus:outline-none focus:border-[#C8557A] focus:ring-2 focus:ring-[#C8557A]/25"
              />
              {searchValue && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C6570] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
          {actions}
        </div>
      </div>

      {filters && filters.length > 0 && onFilterChange && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2 border-t border-[#EBC1CF]/75">
          {filters.map((chip) => {
            const active = activeFilter === chip.key;
            return (
              <button
                key={chip.key}
                type="button"
                onClick={() => onFilterChange(chip.key)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-[#46242E] text-[#FFF5F8] shadow-xs"
                    : "bg-[#FAE8EF] text-[#6E4450] hover:bg-[#F3CAD8]"
                }`}
              >
                <span>{chip.label}</span>
                {chip.count !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 text-[9px] leading-none rounded-full ${
                      active
                        ? "bg-[#C8557A] text-white"
                        : "bg-white/85 text-[#9E385A]"
                    }`}
                  >
                    {chip.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};

export default AdminPageHeader;