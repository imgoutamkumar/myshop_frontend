import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, KeyRound } from "lucide-react";

import AdminPageHeader from "@/components/admin/shared/AdminPageHeader";
import {
  formatINR,
  MOCK_ADMIN_RETURNS,
  RETURN_BADGE,
  type AdminReturnRow,
  type AdminReturnStatus,
} from "@/components/admin/types/adminDashboard";

const NEXT_RETURN_STEP: Partial<
  Record<AdminReturnStatus, { label: string; next: AdminReturnStatus }>
> = {
  Requested: { label: "Assign Pickup", next: "Pickup Assigned" },
  "Pickup Assigned": { label: "Mark QC Pending", next: "QC Pending" },
  "QC Pending": { label: "Approve & Refund", next: "Refunded" },
};

const AdminReturns = () => {
  const [searchParams] = useSearchParams();
  const [returns, setReturns] = useState<AdminReturnRow[]>(MOCK_ADMIN_RETURNS);
  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [filter, setFilter] = useState("All");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null) setSearch(q);
  }, [searchParams]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return returns.filter((r) => {
      if (filter !== "All" && r.status !== filter) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.orderId.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.itemName.toLowerCase().includes(q)
      );
    });
  }, [returns, filter, search]);

  const pendingLiability = returns
    .filter((r) => r.status !== "Refunded")
    .reduce((sum, r) => sum + r.refundAmount, 0);

  const advanceReturn = (id: string, next: AdminReturnStatus) => {
    setReturns((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: next } : r))
    );
    setToast(`${id} moved to ${next} ✓`);
  };

  return (
    <div className="max-w-[1520px] mx-auto px-2.5 sm:px-4 lg:px-5 py-3 space-y-3 font-['Quicksand',sans-serif]">
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border border-[#E5AEC0] bg-[#46242E] px-4 py-2 text-xs font-bold text-[#FFF5F8] shadow-xl">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9EB8]" />
          <span>{toast}</span>
        </div>
      )}

      <AdminPageHeader
        title="Returns & Refunds"
        subtitle="Schedule doorstep reverse pickups, verify warehouse QC & release payouts"
        count={returns.length}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search RET-, order, customer..."
        activeFilter={filter}
        onFilterChange={setFilter}
        filters={[
          { key: "All", label: "All", count: returns.length },
          {
            key: "Requested",
            label: "Requested",
            count: returns.filter((r) => r.status === "Requested").length,
          },
          {
            key: "Pickup Assigned",
            label: "Pickup Assigned",
            count: returns.filter((r) => r.status === "Pickup Assigned").length,
          },
          {
            key: "QC Pending",
            label: "QC Pending",
            count: returns.filter((r) => r.status === "QC Pending").length,
          },
          {
            key: "Refunded",
            label: "Refunded",
            count: returns.filter((r) => r.status === "Refunded").length,
          },
        ]}
        actions={
          <span className="px-3 py-1.5 rounded-full bg-[#46242E] text-[#FFF5F8] text-xs font-bold tabular-nums">
            Pending Payouts: {formatINR(pendingLiability)}
          </span>
        }
      />

      <section className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 shadow-[0_8px_24px_rgba(166,64,98,0.1)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#EBC1CF] bg-[#FFF2F6] text-[10px] font-extrabold uppercase tracking-wider text-[#7D5360]">
                <th className="py-2.5 px-4">Return / Order</th>
                <th className="py-2.5 px-3">Customer & Reason</th>
                <th className="py-2.5 px-3">Warehouse & OTP</th>
                <th className="py-2.5 px-3 text-right">Refund</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBC1CF]/70 bg-white/75">
              {filtered.map((ret) => {
                const next = NEXT_RETURN_STEP[ret.status];
                return (
                  <tr key={ret.id} className="hover:bg-[#FAE8EF]/55">
                    <td className="py-2.5 px-4">
                      <span className="font-extrabold text-[#3E2329] block">
                        {ret.id}
                      </span>
                      <span className="text-[10px] text-[#8C6570]">
                        {ret.orderId} · {ret.requestedAt}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="font-bold text-[#3E2329] block">
                        {ret.customerName}
                      </span>
                      <span className="text-[10px] text-[#754E59]">
                        {ret.itemName} · {ret.reason}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="font-semibold text-[#3E2329] block">
                        {ret.warehouse}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#9E385A]">
                        <KeyRound className="w-3 h-3" />
                        OTP: {ret.pickupOtp}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <span className="font-extrabold text-[#3E2329] tabular-nums block">
                        {formatINR(ret.refundAmount)}
                      </span>
                      <span className="text-[10px] text-[#754E59]">
                        {ret.refundMethod}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          RETURN_BADGE[ret.status]
                        }`}
                      >
                        {ret.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      {next ? (
                        <button
                          type="button"
                          onClick={() => advanceReturn(ret.id, next.next)}
                          className="px-3 py-1 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] text-white text-[10px] font-bold shadow-xs cursor-pointer"
                        >
                          {next.label}
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Settled
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminReturns;