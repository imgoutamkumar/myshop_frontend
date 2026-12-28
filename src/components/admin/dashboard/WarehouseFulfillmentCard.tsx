import { Bike, Building2, PackageCheck, Warehouse } from "lucide-react";
import type { WarehouseNode } from "@/components/admin/types/adminDashboard";

interface WarehouseFulfillmentCardProps {
  warehouses: WarehouseNode[];
  onDispatchAll: (warehouseName: string) => void;
}

const STATUS_PILL: Record<WarehouseNode["status"], string> = {
  Optimal: "bg-emerald-100 text-emerald-800 border-emerald-200",
  "High Load": "bg-amber-100 text-amber-800 border-amber-300",
  Attention: "bg-rose-100 text-rose-800 border-rose-300",
};

const WarehouseFulfillmentCard = ({
  warehouses,
  onDispatchAll,
}: WarehouseFulfillmentCardProps) => {
  return (
    <section className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 backdrop-blur-md p-3.5 sm:p-4 shadow-[0_8px_22px_rgba(166,64,98,0.1)] space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#EBC1CF]/80">
        <div className="flex items-center gap-2">
          <span className="size-8 rounded-xl bg-[#FAE8EF] border border-[#E5B2C3] flex items-center justify-center shrink-0">
            <Warehouse className="w-4 h-4 text-[#B54368]" />
          </span>
          <div>
            <h2 className="text-sm font-serif font-semibold text-[#3E2329] leading-tight">
              Warehouse Routing & Riders
            </h2>
            <p className="text-[11px] font-semibold text-[#754E59]">
              Live nearest-hub stock & parcel pickups
            </p>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-[#F8D7E3] text-[10px] font-bold text-[#9E385A]">
          {warehouses.length} Hubs
        </span>
      </div>

      {/* Hub Cards */}
      <div className="space-y-2">
        {warehouses.map((hub) => (
          <div
            key={hub.id}
            className="rounded-xl border border-[#EBC1CF] bg-white/85 p-2.5 sm:p-3 space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#B54368] shrink-0" />
                  <h3 className="text-xs font-bold text-[#3E2329] truncate">
                    {hub.name}
                  </h3>
                </div>
                <p className="text-[10px] font-semibold text-[#754E59] mt-0.5">
                  {hub.city}
                </p>
              </div>

              <span
                className={`shrink-0 px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                  STATUS_PILL[hub.status]
                }`}
              >
                {hub.status}
              </span>
            </div>

            {/* Hub Load Bar */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] font-semibold text-[#6E4450]">
                <span>Dispatch capacity</span>
                <span className="font-bold text-[#3E2329] tabular-nums">
                  {hub.capacityPercent}%
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#F2CEDB] overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    hub.capacityPercent >= 85
                      ? "bg-amber-500"
                      : "bg-gradient-to-r from-[#CF5A7F] to-[#9E3558]"
                  }`}
                  style={{ width: `${hub.capacityPercent}%` }}
                />
              </div>
            </div>

            {/* Bottom Metrics + Dispatch Button */}
            <div className="flex items-center justify-between gap-2 pt-1 text-[10px] sm:text-[11px]">
              <div className="flex items-center gap-3 font-semibold text-[#5C3942]">
                <span className="inline-flex items-center gap-1">
                  <PackageCheck className="w-3 h-3 text-[#B54368]" />
                  {hub.pendingPickups} pickups
                </span>
                <span className="inline-flex items-center gap-1">
                  <Bike className="w-3 h-3 text-[#B54368]" />
                  {hub.activeRiders}/{hub.totalRiders} riders
                </span>
              </div>

              <button
                type="button"
                onClick={() => onDispatchAll(hub.name)}
                className="px-2.5 py-1 rounded-full bg-[#46242E] hover:bg-[#321720] text-[#FFF5F8] text-[10px] font-bold transition-colors cursor-pointer"
              >
                Route Riders
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default WarehouseFulfillmentCard;