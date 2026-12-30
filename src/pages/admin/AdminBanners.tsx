import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, CheckCircle2, Plus, Trash2 } from "lucide-react";

import AdminPageHeader from "@/components/admin/shared/AdminPageHeader";

interface BannerItem {
  id: string;
  title: string;
  placement: "Hero" | "Mid Strip" | "Promo";
  targetUrl: string;
  img: string;
  active: boolean;
}

const INITIAL_BANNERS: BannerItem[] = [
  {
    id: "bn-1",
    title: "Winter Pastel Knits · Flat 20% Off",
    placement: "Hero",
    targetUrl: "/shop/products?category=knits",
    img: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80",
    active: true,
  },
  {
    id: "bn-2",
    title: "Handblock Ethnic Edit",
    placement: "Mid Strip",
    targetUrl: "/shop/collections",
    img: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
    active: true,
  },
];

const AdminBanners = () => {
  const [banners, setBanners] = useState<BannerItem[]>(INITIAL_BANNERS);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [img, setImg] = useState("");
  const [placement, setPlacement] = useState<BannerItem["placement"]>("Hero");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const addBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setBanners((prev) => [
      {
        id: `bn-${Date.now()}`,
        title: title.trim(),
        placement,
        targetUrl: "/shop/products",
        img:
          img.trim() ||
          "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80",
        active: true,
      },
      ...prev,
    ]);
    setTitle("");
    setImg("");
    setShowForm(false);
    setToast("Banner added ✓");
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= banners.length) return;
    const copy = [...banners];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setBanners(copy);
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
        title="Storefront Banners"
        subtitle="Manage homepage hero slides, placements & display order"
        count={banners.length}
        actions={
          <button
            type="button"
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-1 h-9 px-3.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Banner
          </button>
        }
      />

      {showForm && (
        <form
          onSubmit={addBanner}
          className="rounded-2xl border border-[#C8557A] bg-[#FFF6F9] p-3.5 grid grid-cols-1 sm:grid-cols-4 gap-2.5"
        >
          <input
            required
            placeholder="Banner headline"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs"
          />
          <input
            placeholder="Image URL (optional)"
            value={img}
            onChange={(e) => setImg(e.target.value)}
            className="h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs"
          />
          <select
            value={placement}
            onChange={(e) =>
              setPlacement(e.target.value as BannerItem["placement"])
            }
            className="h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs font-bold"
          >
            <option value="Hero">Hero</option>
            <option value="Mid Strip">Mid Strip</option>
            <option value="Promo">Promo</option>
          </select>
          <button
            type="submit"
            className="h-9 rounded-full bg-[#46242E] text-white text-xs font-bold cursor-pointer"
          >
            Publish Banner
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {banners.map((b, idx) => (
          <article
            key={b.id}
            className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 overflow-hidden shadow-[0_8px_22px_rgba(166,64,98,0.1)]"
          >
            <div className="relative h-36 sm:h-40 bg-[#F7DCE6]">
              <img
                src={b.img}
                alt={b.title}
                className={`w-full h-full object-cover ${
                  !b.active ? "grayscale opacity-65" : ""
                }`}
              />
              <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#46242E]/90 text-[#FFF5F8] text-[10px] font-bold">
                #{idx + 1} · {b.placement}
              </span>
            </div>
            <div className="p-3.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-[#3E2329] truncate">
                  {b.title}
                </h2>
                <p className="text-[10px] font-semibold text-[#754E59] truncate">
                  Link: {b.targetUrl}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  aria-label="Move up"
                  className="size-7 rounded-full bg-[#FAE8EF] text-[#5C3640] flex items-center justify-center cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  aria-label="Move down"
                  className="size-7 rounded-full bg-[#FAE8EF] text-[#5C3640] flex items-center justify-center cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setBanners((prev) =>
                      prev.map((x) =>
                        x.id === b.id ? { ...x, active: !x.active } : x
                      )
                    )
                  }
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${
                    b.active
                      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                      : "bg-stone-100 text-stone-600 border-stone-200"
                  }`}
                >
                  {b.active ? "Live" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setBanners((prev) => prev.filter((x) => x.id !== b.id))
                  }
                  aria-label="Delete banner"
                  className="size-7 rounded-full hover:bg-rose-50 text-rose-700 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default AdminBanners;