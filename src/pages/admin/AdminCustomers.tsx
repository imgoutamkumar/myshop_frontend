import { useEffect, useState } from "react";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from "lucide-react";

import AdminPageHeader from "@/components/admin/shared/AdminPageHeader";
import { formatINR } from "@/components/admin/types/adminDashboard";
import {
  useGetAdminCustomersQuery,
  useToggleCustomerBlockMutation,
} from "@/redux/services/adminApi";

interface CustomerRow {
  id: string;
  fullname: string;
  email: string;
  phone: string;
  city: string;
  orders_count: number;
  total_spent: number; // Paise
  phone_verified: boolean;
  is_blocked: boolean;
  created_at: string;
}

const AdminCustomers = () => {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const { data, isLoading, isFetching, isError, refetch } =
    useGetAdminCustomersQuery({
      filter: filter === "all" ? undefined : filter,
      q: debouncedSearch || undefined,
      page,
      limit: 20,
    });
  const [toggleCustomerBlock] = useToggleCustomerBlockMutation();

  const customers: CustomerRow[] = data?.customers ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / 20));

  const handleToggleBlock = async (c: CustomerRow) => {
    try {
      const res = await toggleCustomerBlock(c.id).unwrap();
      setToast(
        res.is_blocked
          ? `${c.fullname} blocked ✓`
          : `${c.fullname} unblocked ✓`
      );
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Could not update customer access.";
      setToast(msg);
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
        title="Customers"
        subtitle="Verified shoppers, lifetime spend & COD eligibility oversight"
        count={total}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search name, email, mobile..."
        activeFilter={filter}
        onFilterChange={(f) => {
          setFilter(f);
          setPage(1);
        }}
        filters={[
          { key: "all", label: "All" },
          { key: "verified", label: "Phone Verified" },
          { key: "blocked", label: "Blocked" },
        ]}
      />

      <section className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 shadow-[0_8px_24px_rgba(166,64,98,0.1)] overflow-hidden">
        {isLoading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-xs font-bold text-[#754E59]">
            <Loader2 className="w-4 h-4 animate-spin text-[#C8557A]" />
            Loading customers...
          </div>
        ) : isError ? (
          <div className="p-8 text-center space-y-2">
            <AlertCircle className="w-6 h-6 text-[#B8305B] mx-auto" />
            <p className="text-xs font-bold text-[#962247]">
              Unable to load customers.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-4 py-1.5 rounded-full bg-[#46242E] text-white text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : customers.length === 0 ? (
          <div className="p-10 text-center text-xs font-semibold text-[#754E59]">
            No matching customers found.
          </div>
        ) : (
          <>
            <div className={`overflow-x-auto ${isFetching ? "opacity-75" : ""}`}>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#EBC1CF] bg-[#FFF2F6] text-[10px] font-extrabold uppercase tracking-wider text-[#7D5360]">
                    <th className="py-2.5 px-4">Customer</th>
                    <th className="py-2.5 px-3">Mobile &amp; OTP</th>
                    <th className="py-2.5 px-3">City</th>
                    <th className="py-2.5 px-3 text-center">Orders</th>
                    <th className="py-2.5 px-3 text-right">Lifetime Spend</th>
                    <th className="py-2.5 px-4 text-right">Access</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBC1CF]/70 bg-white/75">
                  {customers.map((c) => (
                    <tr key={c.id} className="hover:bg-[#FAE8EF]/55">
                      <td className="py-2.5 px-4">
                        <span className="font-bold text-[#3E2329] block">
                          {c.fullname}
                        </span>
                        <span className="text-[10px] text-[#754E59]">
                          {c.email} · Joined{" "}
                          {new Date(c.created_at).toLocaleDateString("en-IN", {
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-semibold text-[#3E2329] block">
                          {c.phone ? `+91 ${c.phone}` : "Not added"}
                        </span>
                        {c.phone_verified ? (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700">
                            <ShieldCheck className="w-3 h-3" />
                            Verified
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-amber-700">
                            Unverified
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-[#5C3942]">
                        {c.city || "—"}
                      </td>
                      <td className="py-2.5 px-3 text-center font-extrabold text-[#3E2329]">
                        {c.orders_count}
                      </td>
                      <td className="py-2.5 px-3 text-right font-extrabold text-[#3E2329] tabular-nums">
                        {formatINR(Math.round(c.total_spent / 100))}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleBlock(c)}
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${
                            c.is_blocked
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-rose-50 text-rose-700 border-rose-200"
                          }`}
                        >
                          <Ban className="w-3 h-3" />
                          {c.is_blocked ? "Unblock" : "Block"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-2.5 border-t border-[#EBC1CF] bg-[#FFF2F6] text-xs font-bold text-[#6E4450]">
                <span>
                  Page {page} of {totalPages} ({total} customers)
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="px-3 py-1 rounded-full bg-white border border-[#E2ADC0] disabled:opacity-45 cursor-pointer"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="px-3 py-1 rounded-full bg-white border border-[#E2ADC0] disabled:opacity-45 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};

export default AdminCustomers;