import {
  AlertTriangle,
  IndianRupee,
  RotateCcw,
  ShoppingBag,
  TrendingUp,
  Truck,
  Wallet,
} from "lucide-react";
import {
  formatCompactINR,
  formatINR,
  type KpiMetrics,
} from "@/components/admin/types/adminDashboard";

interface AdminKpiGridProps {
  metrics: KpiMetrics;
  onJumpTab: (tab: "orders" | "returns" | "inventory") => void;
}

const AdminKpiGrid = ({ metrics, onJumpTab }: AdminKpiGridProps) => {
  const cards = [
    {
      id: "revenue",
      label: "Gross Revenue",
      value: formatCompactINR(metrics.grossRevenue),
      sub: `+${metrics.revenueDelta}% vs prev`,
      subTone: "text-emerald-700 bg-emerald-50 border-emerald-200",
      icon: IndianRupee,
      highlight: true,
      onClick: () => onJumpTab("orders"),
    },
    {
      id: "orders",
      label: "Total Orders",
      value: metrics.totalOrders.toLocaleString("en-IN"),
      sub: `+${metrics.ordersDelta}% growth`,
      subTone: "text-emerald-700 bg-emerald-50 border-emerald-200",
      icon: ShoppingBag,
      onClick: () => onJumpTab("orders"),
    },
    {
      id: "dispatch",
      label: "Pending Dispatch",
      value: String(metrics.pendingDispatch),
      sub: `${metrics.activeRiders} riders live`,
      subTone: "text-[#8C3554] bg-[#FAE8EF] border-[#E5B2C3]",
      icon: Truck,
      onClick: () => onJumpTab("orders"),
    },
    {
      id: "returns",
      label: "Open Returns",
      value: String(metrics.pendingReturns),
      sub: `${formatCompactINR(metrics.refundLiability)} due`,
      subTone: "text-amber-800 bg-amber-50 border-amber-200",
      icon: RotateCcw,
      onClick: () => onJumpTab("returns"),
    },
    {
      id: "aov",
      label: "Avg Order Value",
      value: formatINR(metrics.avgOrderValue),
      sub: `+${metrics.aovDelta}% AOV`,
      subTone: "text-emerald-700 bg-emerald-50 border-emerald-200",
      icon: Wallet,
      onClick: () => onJumpTab("orders"),
    },
    {
      id: "stock",
      label: "Low Stock SKUs",
      value: String(metrics.lowStockCount),
      sub: "Restock needed",
      subTone: "text-rose-700 bg-rose-50 border-rose-200",
      icon: AlertTriangle,
      onClick: () => onJumpTab("inventory"),
    },
  ];

  return (
    <section
      aria-label="Key store performance metrics"
      className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2 sm:gap-3"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <button
            key={card.id}
            type="button"
            onClick={card.onClick}
            className={`group text-left rounded-2xl border p-3 sm:p-3.5 transition-all cursor-pointer ${
              card.highlight
                ? "border-[#9C3559] bg-gradient-to-br from-[#461D2C] via-[#7A2946] to-[#B24167] text-white shadow-[0_10px_26px_rgba(130,36,70,0.25)]"
                : "border-[#E6B2C3] bg-[#FFF6F9]/95 hover:border-[#C8557A] shadow-[0_6px_18px_rgba(166,64,98,0.09)]"
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span
                className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider truncate ${
                  card.highlight ? "text-[#FFE6EE]/90" : "text-[#7D5360]"
                }`}
              >
                {card.label}
              </span>
              <span
                className={`size-7 rounded-lg flex items-center justify-center shrink-0 ${
                  card.highlight
                    ? "bg-white/15 text-[#FFE6EE]"
                    : "bg-[#FAE8EF] border border-[#EBC1CF] text-[#B54368] group-hover:bg-[#C8557A] group-hover:text-white transition-colors"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-1.5 flex-wrap">
              <span
                className={`text-lg sm:text-xl font-extrabold tracking-tight tabular-nums leading-none ${
                  card.highlight ? "text-white" : "text-[#3E2329]"
                }`}
              >
                {card.value}
              </span>
              <span
                className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold border ${
                  card.highlight
                    ? "bg-white/15 border-white/25 text-[#FFE6EE]"
                    : card.subTone
                }`}
              >
                {card.id === "revenue" && <TrendingUp className="w-2.5 h-2.5" />}
                {card.sub}
              </span>
            </div>
          </button>
        );
      })}
    </section>
  );
};

export default AdminKpiGrid;