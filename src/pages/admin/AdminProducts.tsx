import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, PackagePlus, Plus, Trash2 } from "lucide-react";

import AdminPageHeader from "@/components/admin/shared/AdminPageHeader";
import { formatINR } from "@/components/admin/types/adminDashboard";

interface AdminProductItem {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  discountPercent: number;
  stock: number;
  variantsCount: number;
  status: "published" | "draft" | "archived";
  img: string;
}

const INITIAL_PRODUCTS: AdminProductItem[] = [
  {
    id: "p2",
    sku: "HM002-YEL-M",
    name: "H&M Floral Breeze Summer Dress",
    brand: "H&M",
    category: "Dresses",
    price: 1999,
    discountPercent: 10,
    stock: 3,
    variantsCount: 4,
    status: "published",
    img: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "p1",
    sku: "RS001-RED-M",
    name: "Roadster Checked Everyday Overshirt",
    brand: "Roadster",
    category: "Shirts",
    price: 1299,
    discountPercent: 20,
    stock: 24,
    variantsCount: 3,
    status: "published",
    img: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "p6",
    sku: "BB006-PNK-M",
    name: "Biba Blossom Embroidered Kurti",
    brand: "Biba",
    category: "Ethnic Wear",
    price: 1499,
    discountPercent: 25,
    stock: 0,
    variantsCount: 4,
    status: "published",
    img: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "p4",
    sku: "ZR004-WHT-S",
    name: "Zara Soft Ribbed Knit Top",
    brand: "Zara",
    category: "Tops & Knits",
    price: 899,
    discountPercent: 0,
    stock: 18,
    variantsCount: 2,
    status: "draft",
    img: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=200&q=80",
  },
];

const AdminProducts = () => {
  const [searchParams] = useSearchParams();
  // Swap with `useGetProductsQuery()` once wired to your Go backend
  const [products, setProducts] = useState<AdminProductItem[]>(INITIAL_PRODUCTS);
  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [filter, setFilter] = useState("all");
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
    return products.filter((p) => {
      if (filter === "published" && p.status !== "published") return false;
      if (filter === "draft" && p.status !== "draft") return false;
      if (filter === "low" && p.stock > 5) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, filter, search]);

  const toggleStatus = (id: string) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, status: p.status === "published" ? "draft" : "published" }
          : p
      )
    );
    setToast("Product status updated ✓");
  };

  const quickRestock = (id: string, delta: number) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, stock: p.stock + delta } : p))
    );
    setToast(`Added +${delta} units to inventory ✓`);
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setToast("Product removed from catalog.");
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
        title="Products & Inventory"
        subtitle="Manage catalog listings, variant stock levels & publish status"
        count={products.length}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search product, SKU, brand..."
        activeFilter={filter}
        onFilterChange={setFilter}
        filters={[
          { key: "all", label: "All", count: products.length },
          {
            key: "published",
            label: "Published",
            count: products.filter((p) => p.status === "published").length,
          },
          {
            key: "draft",
            label: "Draft",
            count: products.filter((p) => p.status === "draft").length,
          },
          {
            key: "low",
            label: "Low Stock",
            count: products.filter((p) => p.stock <= 5).length,
          },
        ]}
        actions={
          <Link
            to="/admin/product/new"
            className="inline-flex items-center gap-1 h-9 px-3.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] text-white text-xs font-bold shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            New Product
          </Link>
        }
      />

      <section className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 shadow-[0_8px_24px_rgba(166,64,98,0.1)] overflow-hidden">
        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-[#EBC1CF]/75">
          {filtered.map((p) => (
            <div key={p.id} className="p-3 flex gap-3 bg-white/75">
              <img
                src={p.img}
                alt={p.name}
                className="size-16 rounded-xl object-cover border border-[#E6B2C3] shrink-0"
              />
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold text-[#3E2329] line-clamp-1">
                    {p.name}
                  </p>
                  <button
                    type="button"
                    onClick={() => toggleStatus(p.id)}
                    className={`shrink-0 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border cursor-pointer ${
                      p.status === "published"
                        ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                        : "bg-amber-100 text-amber-800 border-amber-300"
                    }`}
                  >
                    {p.status}
                  </button>
                </div>
                <p className="text-[10px] text-[#754E59]">
                  {p.sku} · {p.brand} · {p.variantsCount} variants
                </p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-extrabold text-[#3E2329]">
                    {formatINR(p.price)} ·{" "}
                    <span
                      className={
                        p.stock <= 5 ? "text-rose-700" : "text-emerald-700"
                      }
                    >
                      {p.stock} in stock
                    </span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => quickRestock(p.id, 10)}
                      className="px-2.5 py-1 rounded-full bg-[#46242E] text-white text-[10px] font-bold cursor-pointer"
                    >
                      +10
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProduct(p.id)}
                      aria-label="Delete product"
                      className="size-7 rounded-full bg-rose-50 text-rose-700 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#EBC1CF] bg-[#FFF2F6] text-[10px] font-extrabold uppercase tracking-wider text-[#7D5360]">
                <th className="py-2.5 px-4">Product</th>
                <th className="py-2.5 px-3">SKU / Category</th>
                <th className="py-2.5 px-3 text-right">Price</th>
                <th className="py-2.5 px-3 text-center">Stock</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBC1CF]/70 bg-white/75">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAE8EF]/55">
                  <td className="py-2.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={p.img}
                        alt={p.name}
                        className="size-10 rounded-lg object-cover border border-[#E6B2C3]"
                      />
                      <div>
                        <span className="font-bold text-[#3E2329] block">
                          {p.name}
                        </span>
                        <span className="text-[10px] text-[#754E59]">
                          {p.brand} · {p.variantsCount} variants
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="font-mono font-bold text-[#9E385A] block">
                      {p.sku}
                    </span>
                    <span className="text-[10px] text-[#754E59]">
                      {p.category}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <span className="font-extrabold text-[#3E2329] tabular-nums block">
                      {formatINR(p.price)}
                    </span>
                    {p.discountPercent > 0 && (
                      <span className="text-[10px] font-bold text-emerald-700">
                        -{p.discountPercent}% off
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        p.stock === 0
                          ? "bg-rose-100 text-rose-700 border-rose-300"
                          : p.stock <= 5
                          ? "bg-amber-100 text-amber-800 border-amber-300"
                          : "bg-emerald-50 text-emerald-700 border-emerald-200"
                      }`}
                    >
                      {p.stock} units
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <button
                      type="button"
                      onClick={() => toggleStatus(p.id)}
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border cursor-pointer ${
                        p.status === "published"
                          ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                          : "bg-amber-100 text-amber-800 border-amber-300"
                      }`}
                    >
                      {p.status}
                    </button>
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => quickRestock(p.id, 10)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#46242E] hover:bg-[#B53F66] text-[#FFF5F8] text-[10px] font-bold cursor-pointer"
                      >
                        <PackagePlus className="w-3 h-3" />
                        +10
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        aria-label="Delete product"
                        className="size-7 rounded-full hover:bg-rose-50 text-rose-700 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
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

export default AdminProducts;