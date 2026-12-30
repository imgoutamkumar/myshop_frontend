import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";

import AdminPageHeader from "@/components/admin/shared/AdminPageHeader";
import {
  useCreateAdminBannerMutation,
  useDeleteAdminBannerMutation,
  useDeleteBannerImageMutation,
  useGetAdminBannersQuery,
  useReorderBannerImagesMutation,
  useToggleAdminBannerMutation,
  useUploadBannerImageMutation,
} from "@/redux/services/adminApi";

interface BannerSlide {
  id: string;
  url: string;
  title: string;
  linkUrl: string;
  sortOrder: number;
}

interface NormalizedBanner {
  id: string;
  name: string;
  type: string;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
  images: BannerSlide[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeBanner(raw: any): NormalizedBanner {
  const imgs = Array.isArray(raw?.Images ?? raw?.images)
    ? raw.Images ?? raw.images
    : [];
  return {
    id: String(raw?.ID ?? raw?.id ?? ""),
    name: String(raw?.Name ?? raw?.name ?? "Untitled Banner"),
    type: String(raw?.Type ?? raw?.type ?? "hero"),
    isActive: Boolean(raw?.IsActive ?? raw?.is_active ?? false),
    startDate: raw?.StartDate ?? raw?.start_date,
    endDate: raw?.EndDate ?? raw?.end_date,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    images: imgs.map((img: any, idx: number) => ({
      id: String(img?.ID ?? img?.id ?? idx),
      url: String(img?.ImageURL ?? img?.image_url ?? ""),
      title: String(img?.Title ?? img?.title ?? ""),
      linkUrl: String(img?.LinkURL ?? img?.link_url ?? "/shop/products"),
      sortOrder: Number(img?.SortOrder ?? img?.sort_order ?? idx),
    })),
  };
}

function getApiError(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null && "data" in err) {
    const data = (err as { data?: { message?: string; error?: string } }).data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
  }
  return fallback;
}

const AdminBanners = () => {
  const { data: rawBanners = [], isLoading, isError, refetch } =
    useGetAdminBannersQuery();

  const [createBanner, { isLoading: isCreating }] =
    useCreateAdminBannerMutation();
  const [uploadBannerImage, { isLoading: isUploading }] =
    useUploadBannerImageMutation();
  const [toggleBanner] = useToggleAdminBannerMutation();
  const [reorderImages] = useReorderBannerImagesMutation();
  const [deleteBannerImage] = useDeleteBannerImageMutation();
  const [deleteBanner] = useDeleteAdminBannerMutation();

  const banners = useMemo(
    () => rawBanners.map(normalizeBanner),
    [rawBanners]
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState<"hero" | "mid_strip" | "promo">("hero");
  const [linkUrl, setLinkUrl] = useState("/shop/products");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));
  };

  const resetForm = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setName("");
    setLinkUrl("/shop/products");
    setType("hero");
    setFile(null);
    setPreviewUrl(null);
    setShowForm(false);
  };

  const handleCreateBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      const created = await createBanner({
        name: name.trim(),
        type,
        is_active: true,
      }).unwrap();

      const bannerId = String(created?.ID ?? created?.id ?? "");
      if (file && bannerId) {
        const fd = new FormData();
        fd.append("image", file);
        fd.append("title", name.trim());
        fd.append("link_url", linkUrl.trim() || "/shop/products");
        await uploadBannerImage({ bannerId, formData: fd }).unwrap();
      }

      resetForm();
      setToast("Banner published & cache refreshed ✓");
    } catch (err) {
      setToast(getApiError(err, "Could not publish banner."));
    }
  };

  const handleQuickAddSlide = async (bannerId: string, pickedFile: File) => {
    const fd = new FormData();
    fd.append("image", pickedFile);
    fd.append("link_url", "/shop/products");
    try {
      await uploadBannerImage({ bannerId, formData: fd }).unwrap();
      setToast("Slide uploaded to Cloudinary ✓");
    } catch (err) {
      setToast(getApiError(err, "Image upload failed."));
    }
  };

  const handleMoveSlide = async (
    banner: NormalizedBanner,
    idx: number,
    dir: -1 | 1
  ) => {
    const target = idx + dir;
    if (target < 0 || target >= banner.images.length) return;
    const reordered = [...banner.images];
    [reordered[idx], reordered[target]] = [reordered[target], reordered[idx]];

    try {
      await reorderImages({
        bannerId: banner.id,
        images: reordered.map((img, i) => ({ id: img.id, sort_order: i })),
      }).unwrap();
      setToast("Slide order updated ✓");
    } catch (err) {
      setToast(getApiError(err, "Failed to reorder slides."));
    }
  };

  const handleToggle = async (banner: NormalizedBanner) => {
    try {
      const res = await toggleBanner(banner.id).unwrap();
      setToast(res.is_active ? "Banner is now live ✓" : "Banner hidden ✓");
    } catch (err) {
      setToast(getApiError(err, "Failed to update banner."));
    }
  };

  const handleDeleteBanner = async (banner: NormalizedBanner) => {
    if (!window.confirm(`Delete "${banner.name}" and its Cloudinary images?`)) {
      return;
    }
    try {
      await deleteBanner(banner.id).unwrap();
      setToast("Banner deleted ✓");
    } catch (err) {
      setToast(getApiError(err, "Failed to delete banner."));
    }
  };

  const handleDeleteSlide = async (imageId: string) => {
    try {
      await deleteBannerImage(imageId).unwrap();
      setToast("Slide removed ✓");
    } catch (err) {
      setToast(getApiError(err, "Failed to remove slide."));
    }
  };

  const isBusy = isCreating || isUploading;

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
        title="Storefront Banners"
        subtitle="Upload Cloudinary hero slides, schedule placements & reorder displays"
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
          onSubmit={handleCreateBanner}
          className="rounded-2xl border border-[#C8557A] bg-[#FFF6F9] p-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
        >
          <input
            required
            placeholder="Banner headline (e.g. Handmade Pastel Totes)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="sm:col-span-4 h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs font-semibold"
          />
          <input
            placeholder="Target link (e.g. /shop/products)"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            className="sm:col-span-3 h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs"
          />
          <select
            value={type}
            onChange={(e) =>
              setType(e.target.value as "hero" | "mid_strip" | "promo")
            }
            aria-label="Banner placement"
            className="sm:col-span-2 h-9 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs font-bold"
          >
            <option value="hero">Hero</option>
            <option value="mid_strip">Mid Strip</option>
            <option value="promo">Promo</option>
          </select>

          <div className="sm:col-span-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 h-9 px-3 rounded-xl border border-dashed border-[#C8557A] bg-white text-[11px] font-bold text-[#9E385A] inline-flex items-center justify-center gap-1 cursor-pointer truncate"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {file ? file.name : "Upload Image"}
              </span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="submit"
              disabled={isBusy}
              className="h-9 px-4 rounded-full bg-[#46242E] disabled:opacity-55 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              {isBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Publish
            </button>
          </div>

          {previewUrl && (
            <div className="sm:col-span-12 flex items-center gap-3 pt-1">
              <img
                src={previewUrl}
                alt="Preview"
                className="h-14 w-28 rounded-lg object-cover border border-[#E6B2C3]"
              />
              <span className="text-[11px] font-semibold text-[#754E59]">
                Ready to upload directly to Cloudinary on publish
              </span>
            </div>
          )}
        </form>
      )}

      {isLoading ? (
        <div className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 p-12 flex items-center justify-center gap-2 text-xs font-bold text-[#754E59]">
          <Loader2 className="w-4 h-4 animate-spin text-[#C8557A]" />
          Loading banners...
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-[#DC819E] bg-[#FCE2EB]/95 p-8 text-center space-y-2">
          <AlertCircle className="w-6 h-6 text-[#B8305B] mx-auto" />
          <p className="text-xs font-bold text-[#962247]">
            Failed to load banners.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-4 py-1.5 rounded-full bg-[#46242E] text-white text-xs font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : banners.length === 0 ? (
        <div className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 p-10 text-center text-xs font-semibold text-[#754E59]">
          No banners yet. Click <strong>Add Banner</strong> to upload your first
          crochet hero slide.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {banners.map((b) => {
            const cover = b.images[0];
            return (
              <article
                key={b.id}
                className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 overflow-hidden shadow-[0_8px_22px_rgba(166,64,98,0.1)] flex flex-col"
              >
                <div className="relative h-40 bg-[#F7DCE6]">
                  {cover?.url ? (
                    <img
                      src={cover.url}
                      alt={b.name}
                      className={`w-full h-full object-cover ${
                        !b.isActive ? "grayscale opacity-60" : ""
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs font-semibold text-[#8C6570]">
                      No image uploaded yet
                    </div>
                  )}
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#46242E]/90 text-[#FFF5F8] text-[10px] font-bold uppercase">
                    {b.type.replace("_", " ")} · {b.images.length}{" "}
                    {b.images.length === 1 ? "slide" : "slides"}
                  </span>
                </div>

                <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-[#3E2329] truncate">
                        {b.name}
                      </h2>
                      <p className="text-[10px] font-semibold text-[#754E59] truncate">
                        Link: {cover?.linkUrl || "/shop/products"}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <label
                        title="Add another slide"
                        className="size-7 rounded-full bg-[#FAE8EF] hover:bg-[#F3CAD8] text-[#9E385A] flex items-center justify-center cursor-pointer"
                      >
                        <ImagePlus className="w-3.5 h-3.5" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void handleQuickAddSlide(b.id, f);
                            e.target.value = "";
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => handleToggle(b)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${
                          b.isActive
                            ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                            : "bg-stone-100 text-stone-600 border-stone-200"
                        }`}
                      >
                        {b.isActive ? "Live" : "Hidden"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBanner(b)}
                        aria-label={`Delete ${b.name}`}
                        className="size-7 rounded-full hover:bg-rose-50 text-rose-700 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Per-slide reorder strip when banner has 2+ images */}
                  {b.images.length > 1 && (
                    <div className="space-y-1.5 pt-2 border-t border-[#EBC1CF]/75">
                      {b.images.map((slide, idx) => (
                        <div
                          key={slide.id}
                          className="flex items-center gap-2 rounded-xl bg-white/85 border border-[#EBC1CF] p-1.5"
                        >
                          <img
                            src={slide.url}
                            alt={slide.title || `Slide ${idx + 1}`}
                            className="size-9 rounded-lg object-cover shrink-0"
                          />
                          <span className="flex-1 text-[11px] font-semibold text-[#5C3942] truncate">
                            #{idx + 1} · {slide.title || "Slide"}
                          </span>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveSlide(b, idx, -1)}
                            aria-label="Move slide up"
                            className="size-6 rounded-full bg-[#FAE8EF] disabled:opacity-40 flex items-center justify-center cursor-pointer"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === b.images.length - 1}
                            onClick={() => handleMoveSlide(b, idx, 1)}
                            aria-label="Move slide down"
                            className="size-6 rounded-full bg-[#FAE8EF] disabled:opacity-40 flex items-center justify-center cursor-pointer"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSlide(slide.id)}
                            aria-label="Remove slide"
                            className="size-6 rounded-full hover:bg-rose-50 text-rose-700 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminBanners;