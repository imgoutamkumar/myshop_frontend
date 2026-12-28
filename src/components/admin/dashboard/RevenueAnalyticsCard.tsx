import { useState } from "react";
import { BarChart3, CreditCard } from "lucide-react";
import {
  formatCompactINR,
  formatINR,
  type ChartPoint,
  type PaymentSplitItem,
} from "@/components/admin/types/adminDashboard";

interface RevenueAnalyticsCardProps {
  points: ChartPoint[];
  paymentSplit: PaymentSplitItem[];
}

const RevenueAnalyticsCard = ({
  points,
  paymentSplit,
}: RevenueAnalyticsCardProps) => {
  const [metric, setMetric] = useState<"revenue" | "orders">("revenue");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const maxVal = Math.max(
    1,
    ...points.map((p) => (metric === "revenue" ? p.revenue : p.orders))
  );

  const totalMetric = points.reduce(
    (sum, p) => sum + (metric === "revenue" ? p.revenue : p.orders),
    0
  );

  return (
    <section className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 backdrop-blur-md p-3.5 sm:p-4 shadow-[0_8px_22px_rgba(166,64,98,0.1)] flex flex-col justify-between gap-4">
      {/* Header + Metric Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#EBC1CF]/80">
        <div className="flex items-center gap-2">
          <span className="size-8 rounded-xl bg-[#FAE8EF] border border-[#E5B2C3] flex items-center justify-center shrink-0">
            <BarChart3 className="w-4 h-4 text-[#B54368]" />
          </span>
          <div>
            <h2 className="text-sm font-serif font-semibold text-[#3E2329] leading-tight">
              Sales & Order Velocity
            </h2>
            <p className="text-[11px] font-semibold text-[#754E59]">
              Period total:{" "}
              <span className="font-extrabold text-[#3E2329] tabular-nums">
                {metric === "revenue"
                  ? formatINR(totalMetric)
                  : `${totalMetric.toLocaleString("en-IN")} orders`}
              </span>
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-full bg-[#FAE8EF] border border-[#E5B2C3] p-0.5">
          {(["revenue", "orders"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMetric(m)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold capitalize transition-all cursor-pointer ${
                metric === m
                  ? "bg-[#46242E] text-[#FFF5F8] shadow-xs"
                  : "text-[#6E4450] hover:text-[#3E2329]"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Interactive Bar Chart (Zero external dependencies) */}
      <div className="pt-2">
        <div className="grid grid-flow-col auto-cols-fr items-end gap-2 sm:gap-3 h-40 sm:h-44 px-1">
          {points.map((pt, idx) => {
            const rawVal = metric === "revenue" ? pt.revenue : pt.orders;
            const heightPct = Math.max(10, Math.round((rawVal / maxVal) * 100));
            const isActive = hoveredIdx === idx;
            const isPeak = rawVal === maxVal;

            return (
              <div
                key={pt.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => setHoveredIdx(isActive ? null : idx)}
                className="flex flex-col items-center justify-end h-full gap-1.5 cursor-pointer group"
              >
                <span
                  className={`text-[9px] sm:text-[10px] font-extrabold tabular-nums transition-opacity ${
                    isActive || isPeak
                      ? "opacity-100 text-[#9E385A]"
                      : "opacity-0 group-hover:opacity-100 text-[#754E59]"
                  }`}
                >
                  {metric === "revenue"
                    ? formatCompactINR(pt.revenue)
                    : pt.orders}
                </span>

                <div className="w-full max-w-[44px] flex-1 flex items-end">
                  <div
                    className={`w-full rounded-t-xl transition-all duration-300 ${
                      isActive || isPeak
                        ? "bg-gradient-to-t from-[#962D52] via-[#C44D74] to-[#E385A4] shadow-[0_6px_14px_rgba(182,66,104,0.3)]"
                        : "bg-gradient-to-t from-[#D884A0] to-[#F0B6C9] group-hover:from-[#B54368] group-hover:to-[#DF7E9E]"
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>

                <span className="text-[10px] font-bold text-[#6E4450]">
                  {pt.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Payment Mix Strip (UPI / Card / COD / Store Credit) */}
      <div className="pt-3 border-t border-dashed border-[#E5B3C3] space-y-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#6E4450]">
            <CreditCard className="w-3.5 h-3.5 text-[#B54368]" />
            Payment Channels
          </span>
          <span className="font-semibold text-[#8C5B6A]">UPI leads at 58%</span>
        </div>

        {/* Stacked Progress Bar */}
        <div className="flex h-2 w-full rounded-full overflow-hidden bg-[#F1C9D8] gap-0.5">
          {paymentSplit.map((item) => (
            <div
              key={item.method}
              className={`h-full ${item.barClass}`}
              style={{ width: `${item.percent}%` }}
              title={`${item.method}: ${item.percent}% (${formatINR(item.amount)})`}
            />
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-0.5">
          {paymentSplit.map((item) => (
            <div
              key={item.method}
              className="flex items-center gap-1.5 text-[10px] sm:text-[11px]"
            >
              <span className={`size-2 rounded-full shrink-0 ${item.barClass}`} />
              <span className="font-bold text-[#3E2329]">{item.method}</span>
              <span className="font-semibold text-[#754E59] tabular-nums">
                {item.percent}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default RevenueAnalyticsCard;