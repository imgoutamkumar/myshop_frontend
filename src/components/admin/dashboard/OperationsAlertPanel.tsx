import { AlertCircle, ArrowUpRight, PackagePlus, RotateCcw } from "lucide-react";
import {
  formatINR,
  type AdminReturnRow,
  type LowStockSku,
} from "@/components/admin/types/adminDashboard";

interface OperationsAlertPanelProps {
  lowStock: LowStockSku[];
  pendingReturns: AdminReturnRow[];
  onQuickRestock: (sku: string) => void;
  onJumpTab: (tab: "returns" | "inventory") => void;
}

const OperationsAlertPanel = ({
  lowStock,
  pendingReturns,
  onQuickRestock,
  onJumpTab,
}: OperationsAlertPanelProps) => {
  const urgentReturns = pendingReturns.filter((r) => r.status !== "Refunded");

  return (
    <section className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 backdrop-blur-md p-3.5 sm:p-4 shadow-[0_8px_22px_rgba(166,64,98,0.1)] space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#EBC1CF]/80">
        <div className="flex items-center gap-2">
          <span className="size-8 rounded-xl bg-rose-100 border border-rose-200 flex items-center justify-center shrink-0">
            <AlertCircle className="w-4 h-4 text-rose-700" />
          </span>
          <div>
            <h2 className="text-sm font-serif font-semibold text-[#3E2329] leading-tight">
              Action Required
            </h2>
            <p className="text-[11px] font-semibold text-[#754E59]">
              Low inventory & refund approvals
            </p>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-extrabold">
          {lowStock.length + urgentReturns.length} items
        </span>
      </div>

      {/* Low Stock Quick Restock */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#8C5B6A]">
          <span>Critical Stock SKUs</span>
          <button
            type="button"
            onClick={() => onJumpTab("inventory")}
            className="inline-flex items-center gap-0.5 text-[#A63A5F] hover:underline cursor-pointer"
          >
            All <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>

        <div className="divide-y divide-[#EBC1CF]/75 rounded-xl border border-[#EBC1CF] bg-white/85 overflow-hidden">
          {lowStock.slice(0, 3).map((item) => (
            <div
              key={item.sku}
              className="flex items-center justify-between gap-2 px-2.5 py-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#3E2329] truncate">
                  {item.productName}
                </p>
                <p className="text-[10px] font-semibold text-[#754E59] truncate">
                  {item.sku} · {item.warehouse}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    item.stock === 0
                      ? "bg-rose-100 text-rose-700"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {item.stock === 0 ? "0 left" : `${item.stock} left`}
                </span>
                <button
                  type="button"
                  onClick={() => onQuickRestock(item.sku)}
                  title="Add +20 stock"
                  className="size-7 rounded-full bg-[#FAE8EF] hover:bg-[#C8557A] text-[#9E385A] hover:text-white border border-[#E5B2C3] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <PackagePlus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pending Refunds Queue */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#8C5B6A]">
          <span>Return & Refund Queue</span>
          <button
            type="button"
            onClick={() => onJumpTab("returns")}
            className="inline-flex items-center gap-0.5 text-[#A63A5F] hover:underline cursor-pointer"
          >
            Manage <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>

        {urgentReturns.length === 0 ? (
          <p className="rounded-xl border border-emerald-200 bg-emerald-50/75 px-3 py-2 text-xs font-bold text-emerald-800 text-center">
            All returns processed ✓
          </p>
        ) : (
          <div className="space-y-1.5">
            {urgentReturns.slice(0, 2).map((ret) => (
              <button
                key={ret.id}
                type="button"
                onClick={() => onJumpTab("returns")}
                className="w-full flex items-center justify-between gap-2 rounded-xl border border-[#EBC1CF] bg-[#FAE8EF]/65 hover:bg-[#F5D3DF]/80 px-2.5 py-2 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <RotateCcw className="w-3.5 h-3.5 text-[#B54368] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#3E2329] truncate">
                      {ret.id} · {ret.customerName}
                    </p>
                    <p className="text-[10px] font-semibold text-[#754E59] truncate">
                      {ret.status} · {ret.refundMethod}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-[#9E385A] tabular-nums shrink-0">
                  {formatINR(ret.refundAmount)}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default OperationsAlertPanel;