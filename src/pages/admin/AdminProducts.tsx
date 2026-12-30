import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  PackagePlus,
  Plus,
  Trash2,
} from "lucide-react";

import AdminPageHeader from "@/components/admin/shared/AdminPageHeader";
import { formatINR } from "@/components/admin/types/adminDashboard";
import {
  useAdjustVariantStockMutation,
  useDeleteAdminProductMutation,
  useGetAdminProductsQuery,
  useGetLowStockVariantsQuery,
  useUpdateProductStatusMutation,
} from "@/redux/services/adminApi";

interface AdminProductRow {
  id: string;
  defaultVariantId: string;
  sku: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  discountPercent: number;
  stock: number;
  variantsCount: number;
  status: string;
  img: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapProductRow(raw: any): AdminProductRow {
  const variants = Array.isArray(raw?.variants) ? raw.variants : [];
  const first = variants[0] ?? {};
  return {
    id: String(raw?.id ?? ""),
    defaultVariantId: String(first?.id ?? ""),
    sku: String(first?.sku ?? "—"),
    name: String(raw?.name ?? "Untitled"),
    brand: String(raw?.brand?.name ?? "PikaPika"),
    category: String(raw?.category?.name ?? "Crochet"),
    price: Number(first?.price ?? raw?.base_price ?? 0),
    discountPercent: Number(first?.discount_percent ?? 0),
    stock: Number(raw?.total_stock ?? first?.stock ?? 0),
    variantsCount: variants.length,
    status: String(raw?.status ?? "draft").toLowerCase(),
    img: String(first?.images?.[0]?.url ?? ""),
  };
}

const AdminProducts = () => {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [debouncedSearch, setDebouncedSearch] = useState(search);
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

  const isLowStockMode = filter === "low";

  const { data: prodData, isLoading: isProdLoading, isError, refetch } =
    useGetAdminProductsQuery(
      {
        status: filter === "all" || isLowStockMode ? undefined : filter,
        q: debouncedSearch || undefined,
        page,
        limit: 20,
      },
      { skip: isLowStockMode }
    );

  const { data: lowStockData = [], isLoading: isLowLoading } =
    useGetLowStockVariantsQuery(
      { threshold: 5, limit: 50 },
      { skip: !isLowStockMode }
    );

  const [updateStatus] = useUpdateProductStatusMutation();
  const [adjustStock] = useAdjustVariantStockMutation();
  const [deleteProduct] = useDeleteAdminProductMutation();

  const products = useMemo<AdminProductRow[]>(() => {
    if (isLowStockMode) {
      return lowStockData.map((l) => ({
        id: String(l.product_id),
        defaultVariantId: String(l.variant_id),
        sku: String(l.sku),
        name: String(l.product_name),
        brand: "Low Stock SKU",
        category: "Variant",
        price: Number(l.price ?? 0),
        discountPercent: 0,
        stock: Number(l.stock ?? 0),
        variantsCount: 1,
        status: "active",
        img: String(l.image_url ?? ""),
      }));
    }
    return (prodData?.data ?? []).map(mapProductRow);
  }, [isLowStockMode, lowStockData, prodData?.data]);

  const total = isLowStockMode ? lowStockData.length : prodData?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / 20));
  const isLoading = isLowStockMode ? isLowLoading : isProdLoading;

  const handleToggleStatus = async (p: AdminProductRow) => {
    const next = p.status === "active" ? "draft" : "active";
    try {
      await updateStatus({ id: p.id, status: next }).unwrap();
      setToast(`Marked "${p.name}" as ${next} ✓`);
    } catch {
      setToast("Could not update product status.");
    }
  };

  const handleQuickRestock = async (p: AdminProductRow, delta: number) => {
    if (!p.defaultVariantId) {
      setToast("Add a variant first to manage stock.");
      return;
    }
    try {
      await adjustStock({ variantId: p.defaultVariantId, delta }).unwrap();
      setToast(`Added +${delta} units to ${p.sku} ✓`);
    } catch {
      setToast("Could not restock variant.");
    }
  };

  const handleDelete = async (p: AdminProductRow) => {
    if (!window.confirm(`Delete "${p.name}" and its images?`)) return;
    try {
      await deleteProduct(p.id).unwrap();
      setToast("Product removed from catalog.");
    } catch {
      setToast("Could not delete product.");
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
        title="Products & Inventory"
        subtitle="Manage crochet catalog listings, variant stock levels & publish status"
        count={total}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search product, SKU, collection..."
        activeFilter={filter}
        onFilterChange={(f) => {
          setFilter(f);
          setPage(1);
        }}
        filters={[
          { key: "all", label: "All" },
          { key: "active", label: "Published" },
          { key: "draft", label: "Draft" },
          { key: "low", label: "Low Stock" },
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
        {isLoading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-xs font-bold text-[#754E59]">
            <Loader2 className="w-4 h-4 animate-spin text-[#C8557A]" />
            Loading products...
          </div>
        ) : isError && !isLowStockMode ? (
          <div className="p-8 text-center space-y-2">
            <AlertCircle className="w-6 h-6 text-[#B8305B] mx-auto" />
            <p className="text-xs font-bold text-[#962247]">
              Unable to load products.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-4 py-1.5 rounded-full bg-[#46242E] text-white text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="p-10 text-center text-xs font-semibold text-[#754E59]">
            No products found for this filter.
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-[#EBC1CF]/75">
              {products.map((p) => (
                <div key={`${p.id}-${p.sku}`} className="p-3 flex gap-3 bg-white/75">
                  {p.img ? (
                    <img
                      src={p.img}
                      alt={p.name}
                      className="size-16 rounded-xl object-cover border border-[#E6B2C3] shrink-0"
                    />
                  ) : (
                    <div className="size-16 rounded-xl bg-[#F7DCE6] border border-[#E6B2C3] shrink-0" />
                  )}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold text-[#3E2329] line-clamp-1">
                        {p.name}
                      </p>
                      {!isLowStockMode && (
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(p)}
                          className={`shrink-0 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border cursor-pointer ${
                            p.status === "active"
                              ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                              : "bg-amber-100 text-amber-800 border-amber-300"
                          }`}
                        >
                          {p.status}
                        </button>
                      )}
                    </div>
                    <p className="text-[10px] text-[#754E59]">
                      {p.sku} · {p.brand}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs font-extrabold text-[#3E2329]">
                        {formatINR(p.price)} ·{" "}
                        <span
                          className={
                            p.stock <= 5 ? "text-rose-700" : "text-emerald-700"
                          }
                        >
                          {p.stock} left
                        </span>
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleQuickRestock(p, 10)}
                          className="px-2.5 py-1 rounded-full bg-[#46242E] text-white text-[10px] font-bold cursor-pointer"
                        >
                          +10
                        </button>
                        {!isLowStockMode && (
                          <button
                            type="button"
                            onClick={() => handleDelete(p)}
                            aria-label="Delete product"
                            className="size-7 rounded-full bg-rose-50 text-rose-700 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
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
                  {products.map((p) => (
                    <tr key={`${p.id}-${p.sku}`} className="hover:bg-[#FAE8EF]/55">
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-2.5">
                          {p.img ? (
                            <img
                              src={p.img}
                              alt={p.name}
                              className="size-10 rounded-lg object-cover border border-[#E6B2C3]"
                            />
                          ) : (
                            <div className="size-10 rounded-lg bg-[#F7DCE6] border border-[#E6B2C3]" />
                          )}
                          <div>
                            <span className="font-bold text-[#3E2329] block">
                              {p.name}
                            </span>
                            <span className="text-[10px] text-[#754E59]">
                              {p.brand} · {p.variantsCount}{" "}
                              {p.variantsCount === 1 ? "variant" : "variants"}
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
                        {isLowStockMode ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border bg-amber-100 text-amber-800 border-amber-300">
                            Low
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(p)}
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border cursor-pointer ${
                              p.status === "active"
                                ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                                : "bg-amber-100 text-amber-800 border-amber-300"
                            }`}
                          >
                            {p.status}
                          </button>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleQuickRestock(p, 10)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#46242E] hover:bg-[#B53F66] text-[#FFF5F8] text-[10px] font-bold cursor-pointer"
                          >
                            <PackagePlus className="w-3 h-3" />
                            +10
                          </button>
                          {!isLowStockMode && (
                            <button
                              type="button"
                              onClick={() => handleDelete(p)}
                              aria-label="Delete product"
                              className="size-7 rounded-full hover:bg-rose-50 text-rose-700 flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {!isLowStockMode && totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-2.5 border-t border-[#EBC1CF] bg-[#FFF2F6] text-xs font-bold text-[#6E4450]">
                <span>
                  Page {page} of {totalPages} ({total} products)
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

export default AdminProducts;