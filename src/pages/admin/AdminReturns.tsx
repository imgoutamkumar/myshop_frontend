import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

import AdminPageHeader from "@/components/admin/shared/AdminPageHeader";
import { formatINR } from "@/components/admin/types/adminDashboard";
import {
  useApproveReturnPickupMutation,
  useGetAdminReturnsQuery,
  useUpdateReturnStatusMutation,
} from "@/redux/services/adminApi";

const RETURN_STYLE: Record<string, string> = {
  requested: "bg-amber-100 text-amber-800 border-amber-300",
  pickup_assigned: "bg-sky-100 text-sky-800 border-sky-300",
  qc_pending: "bg-indigo-100 text-indigo-800 border-indigo-300",
  refunded: "bg-emerald-100 text-emerald-800 border-emerald-300",
  rejected: "bg-rose-100 text-rose-800 border-rose-300",
  cancelled: "bg-stone-100 text-stone-700 border-stone-200",
};

const AdminReturns = () => {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [filter, setFilter] = useState("All");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const { data, isLoading, isError, refetch } = useGetAdminReturnsQuery({
    status: filter === "All" ? undefined : filter,
    q: debouncedSearch || undefined,
    limit: 30,
  });

  const [approveReturnPickup] = useApproveReturnPickupMutation();
  const [updateReturnStatus] = useUpdateReturnStatusMutation();

  const returns = data?.returns ?? [];
  const total = data?.total ?? 0;

  const pendingLiability = returns
    .filter((r) => {
      const s = String(r.Status ?? "").toLowerCase();
      return s !== "refunded" && s !== "cancelled" && s !== "rejected";
    })
    .reduce((sum, r) => sum + Math.round(Number(r.Order?.TotalAmount ?? 0) / 100), 0);

  const handleApprovePickup = async (id: string) => {
    setBusyId(id);
    try {
      await approveReturnPickup(id).unwrap();
      setToast("Shiprocket reverse pickup scheduled ✓");
    } catch {
      setToast("Could not schedule reverse pickup.");
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusMove = async (
    id: string,
    status: "qc_pending" | "refunded" | "rejected"
  ) => {
    setBusyId(id);
    try {
      await updateReturnStatus({ returnId: id, status }).unwrap();
      setToast(`Return updated to ${status.replace("_", " ")} ✓`);
    } catch {
      setToast("Failed to update return status.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="max-w-[1520px] mx-auto px-2.5 sm:px-4 lg:px-5 py-3 space-y-3 font-['Quicksand',sans-serif]">
      {toast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border border-[#E5AEC0] bg-[#46242E] px-4 py-2 text-xs font-bold text-[#FFF5F8] shadow-xl"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9EB8] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <AdminPageHeader
        title="Returns & Refunds"
        subtitle="Schedule Shiprocket reverse pickups, verify studio QC & mark refunds settled"
        count={total}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search order number, customer, reason..."
        activeFilter={filter}
        onFilterChange={setFilter}
        filters={[
          { key: "All", label: "All" },
          { key: "requested", label: "Requested" },
          { key: "pickup_assigned", label: "Pickup Assigned" },
          { key: "qc_pending", label: "QC Pending" },
          { key: "refunded", label: "Refunded" },
        ]}
        actions={
          <span className="px-3 py-1.5 rounded-full bg-[#46242E] text-[#FFF5F8] text-xs font-bold tabular-nums">
            Pending Payouts: {formatINR(pendingLiability)}
          </span>
        }
      />

      <section className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 shadow-[0_8px_24px_rgba(166,64,98,0.1)] overflow-hidden">
        {isLoading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-xs font-bold text-[#754E59]">
            <Loader2 className="w-4 h-4 animate-spin text-[#C8557A]" />
            Loading returns...
          </div>
        ) : isError ? (
          <div className="p-8 text-center space-y-2">
            <AlertCircle className="w-6 h-6 text-[#B8305B] mx-auto" />
            <p className="text-xs font-bold text-[#962247]">
              Unable to load return requests.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-4 py-1.5 rounded-full bg-[#46242E] text-white text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : returns.length === 0 ? (
          <div className="p-10 text-center text-xs font-semibold text-[#754E59]">
            No return requests in this queue.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#EBC1CF] bg-[#FFF2F6] text-[10px] font-extrabold uppercase tracking-wider text-[#7D5360]">
                  <th className="py-2.5 px-4">Return / Order</th>
                  <th className="py-2.5 px-3">Customer &amp; Reason</th>
                  <th className="py-2.5 px-3 text-right">Refund</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBC1CF]/70 bg-white/75">
                {returns.map((ret) => {
                  const st = String(ret.Status ?? "requested").toLowerCase();
                  const isBusy = busyId === ret.ID;
                  const amountInr = Math.round(
                    Number(ret.Order?.TotalAmount ?? 0) / 100
                  );
                  return (
                    <tr key={ret.ID} className="hover:bg-[#FAE8EF]/55">
                      <td className="py-2.5 px-4">
                        <span className="font-extrabold text-[#3E2329] block">
                          RET-{String(ret.ID).slice(0, 6).toUpperCase()}
                        </span>
                        <span className="text-[10px] text-[#8C6570]">
                          {ret.Order?.OrderNumber || ret.OrderID?.slice(0, 8)} ·{" "}
                          {new Date(ret.CreatedAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                          })}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-bold text-[#3E2329] block">
                          {ret.User?.Fullname || "Customer"}
                        </span>
                        <span className="text-[10px] text-[#754E59]">
                          {ret.Order?.OrderItems?.[0]?.ProductName || "Items"} ·{" "}
                          {ret.Reason}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-extrabold text-[#3E2329] tabular-nums">
                        {formatINR(amountInr)}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                            RETURN_STYLE[st] || "bg-stone-100 text-stone-700"
                          }`}
                        >
                          {st.replace("_", " ")}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        {st === "requested" ? (
                          <div className="inline-flex gap-1.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleApprovePickup(ret.ID)}
                              className="px-3 py-1 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] text-white text-[10px] font-bold cursor-pointer disabled:opacity-55"
                            >
                              {isBusy ? "Scheduling..." : "Assign Pickup"}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStatusMove(ret.ID, "rejected")}
                              className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 text-[10px] font-bold cursor-pointer"
                            >
                              Reject
                            </button>
                          </div>
                        ) : st === "pickup_assigned" ? (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleStatusMove(ret.ID, "qc_pending")}
                            className="px-3 py-1 rounded-full bg-[#46242E] text-white text-[10px] font-bold cursor-pointer"
                          >
                            Mark QC Pending
                          </button>
                        ) : st === "qc_pending" ? (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleStatusMove(ret.ID, "refunded")}
                            className="px-3 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold cursor-pointer"
                          >
                            Approve &amp; Refund
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Done
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminReturns;