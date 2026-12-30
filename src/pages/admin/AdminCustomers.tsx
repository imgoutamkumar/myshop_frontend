import { useEffect, useMemo, useState } from "react";
import { Ban, CheckCircle2, ShieldCheck } from "lucide-react";

import AdminPageHeader from "@/components/admin/shared/AdminPageHeader";
import { formatINR } from "@/components/admin/types/adminDashboard";

interface CustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  ordersCount: number;
  totalSpent: number;
  phoneVerified: boolean;
  blocked: boolean;
  joined: string;
}

const INITIAL_CUSTOMERS: CustomerRow[] = [
  {
    id: "u-1",
    name: "Ananya Verma",
    email: "ananya.v@example.com",
    phone: "9835124410",
    city: "Ranchi",
    ordersCount: 9,
    totalSpent: 18490,
    phoneVerified: true,
    blocked: false,
    joined: "Aug 2026",
  },
  {
    id: "u-2",
    name: "Rohan Chatterjee",
    email: "rohan.c@example.com",
    phone: "9830441129",
    city: "Kolkata",
    ordersCount: 4,
    totalSpent: 9820,
    phoneVerified: true,
    blocked: false,
    joined: "Oct 2026",
  },
  {
    id: "u-3",
    name: "Meera Nair",
    email: "meera.nair@example.com",
    phone: "9876012345",
    city: "Ranchi",
    ordersCount: 1,
    totalSpent: 1999,
    phoneVerified: false,
    blocked: false,
    joined: "Dec 2026",
  },
];

const AdminCustomers = () => {
  const [customers, setCustomers] = useState<CustomerRow[]>(INITIAL_CUSTOMERS);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (filter === "verified" && !c.phoneVerified) return false;
      if (filter === "blocked" && !c.blocked) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.city.toLowerCase().includes(q)
      );
    });
  }, [customers, filter, search]);

  const toggleBlock = (id: string) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, blocked: !c.blocked } : c))
    );
    setToast("Customer access updated ✓");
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
        title="Customers"
        subtitle="Verified shoppers, lifetime spend & COD eligibility oversight"
        count={customers.length}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search name, email, mobile..."
        activeFilter={filter}
        onFilterChange={setFilter}
        filters={[
          { key: "all", label: "All", count: customers.length },
          {
            key: "verified",
            label: "Phone Verified",
            count: customers.filter((c) => c.phoneVerified).length,
          },
          {
            key: "blocked",
            label: "Blocked",
            count: customers.filter((c) => c.blocked).length,
          },
        ]}
      />

      <section className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 shadow-[0_8px_24px_rgba(166,64,98,0.1)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#EBC1CF] bg-[#FFF2F6] text-[10px] font-extrabold uppercase tracking-wider text-[#7D5360]">
                <th className="py-2.5 px-4">Customer</th>
                <th className="py-2.5 px-3">Mobile & OTP</th>
                <th className="py-2.5 px-3">City</th>
                <th className="py-2.5 px-3 text-center">Orders</th>
                <th className="py-2.5 px-3 text-right">Lifetime Spend</th>
                <th className="py-2.5 px-4 text-right">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBC1CF]/70 bg-white/75">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[#FAE8EF]/55">
                  <td className="py-2.5 px-4">
                    <span className="font-bold text-[#3E2329] block">
                      {c.name}
                    </span>
                    <span className="text-[10px] text-[#754E59]">
                      {c.email} · Joined {c.joined}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="font-semibold text-[#3E2329] block">
                      +91 {c.phone}
                    </span>
                    {c.phoneVerified ? (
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
                    {c.city}
                  </td>
                  <td className="py-2.5 px-3 text-center font-extrabold text-[#3E2329]">
                    {c.ordersCount}
                  </td>
                  <td className="py-2.5 px-3 text-right font-extrabold text-[#3E2329] tabular-nums">
                    {formatINR(c.totalSpent)}
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleBlock(c.id)}
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${
                        c.blocked
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-rose-50 text-rose-700 border-rose-200"
                      }`}
                    >
                      <Ban className="w-3 h-3" />
                      {c.blocked ? "Unblock" : "Block"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminCustomers;