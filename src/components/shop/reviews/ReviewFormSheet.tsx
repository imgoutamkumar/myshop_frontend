import { useEffect, useState } from "react";
import { Star, X } from "lucide-react";
import {
  FIT_OPTIONS,
  type FitFeedback,
  type PendingReviewItem,
  type ReviewFormPayload,
  type ReviewRecord,
} from "@/components/shop/types/review";

interface ReviewFormSheetProps {
  pendingItem: PendingReviewItem | null;
  editingReview: ReviewRecord | null;
  onClose: () => void;
  onSave: (payload: ReviewFormPayload) => void;
}

const RATING_LABELS: Record<number, string> = {
  1: "Disappointed",
  2: "Below expectations",
  3: "Decent piece",
  4: "Really liked it",
  5: "Absolutely love it ♡",
};

const ReviewFormSheet = ({
  pendingItem,
  editingReview,
  onClose,
  onSave,
}: ReviewFormSheetProps) => {
  const isOpen = Boolean(pendingItem || editingReview);

  const [rating, setRating] = useState(5);
  const [fit, setFit] = useState<FitFeedback>("True to Size");
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingReview) {
      setRating(editingReview.rating);
      setFit(editingReview.fit);
      setTitle(editingReview.title);
      setComment(editingReview.comment);
    } else {
      setRating(5);
      setFit("True to Size");
      setTitle("");
      setComment("");
    }
    setError(null);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, editingReview, pendingItem, onClose]);

  if (!isOpen) return null;

  const productName =
    editingReview?.productName ?? pendingItem?.productName ?? "";
  const productVariant =
    editingReview?.productVariant ?? pendingItem?.productVariant ?? "";
  const productImg =
    editingReview?.productImg ?? pendingItem?.productImg ?? "";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim().length < 8) {
      setError("Please share at least a short sentence about the piece.");
      return;
    }

    onSave({
      rating,
      fit,
      title: title.trim() || RATING_LABELS[rating].replace(" ♡", ""),
      comment: comment.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={editingReview ? "Edit review" : "Write a review"}
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#3E2329]/50 backdrop-blur-sm"
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="relative z-10 w-full sm:max-w-md max-h-[90dvh] overflow-y-auto rounded-t-[1.5rem] sm:rounded-[2rem] border-t sm:border border-[#E6B2C3] bg-[#FFF6F9] px-4 pt-2.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6 shadow-2xl space-y-3.5 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200"
      >
        <span className="block sm:hidden w-9 h-1 rounded-full bg-[#DFB0C0] mx-auto" />

        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-serif font-semibold text-[#3E2329]">
            {editingReview ? "Edit Your Review" : "Rate Your Piece"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review form"
            className="size-8 rounded-full bg-[#F8DCE6] flex items-center justify-center text-[#5C3640] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Product Preview Strip */}
        <div className="flex items-center gap-2.5 rounded-xl bg-[#FAE8EF]/75 border border-[#EBC1CF] p-2.5">
          <img
            src={productImg}
            alt={productName}
            className="size-11 rounded-lg object-cover border border-[#E6B2C3] shrink-0"
          />
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#3E2329] truncate">
              {productName}
            </p>
            <p className="text-[11px] text-[#754E59] truncate">
              {productVariant}
            </p>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-[#FCE2EB] border border-[#DC819E] px-3 py-2 text-xs font-semibold text-[#962247]"
          >
            {error}
          </p>
        )}

        {/* Interactive Star Selector */}
        <div className="space-y-1.5 text-center rounded-xl bg-white/90 border border-[#E6B2C3] py-3 px-2">
          <div className="flex items-center justify-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`Rate ${star} out of 5`}
                className="p-0.5 transition-transform active:scale-90 cursor-pointer"
              >
                <Star
                  className={`w-7 h-7 transition-colors ${
                    star <= rating
                      ? "fill-[#E59735] text-[#E59735]"
                      : "fill-[#F2CEDB] text-[#E3B1C2]"
                  }`}
                />
              </button>
            ))}
          </div>
          <p className="text-xs font-bold text-[#9E385A]">
            {RATING_LABELS[rating]}
          </p>
        </div>

        {/* Fit Feedback Pills */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
            How was the fit?
          </span>
          <div className="grid grid-cols-3 gap-2">
            {FIT_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setFit(option)}
                className={`py-2 px-2 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                  fit === option
                    ? "bg-[#46242E] border-[#46242E] text-[#FFF5F8] shadow-xs"
                    : "bg-white border-[#E2ADC0] text-[#6E4450] hover:bg-[#FAE8EF]"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {/* Headline */}
        <label className="block space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
            Headline (Optional)
          </span>
          <input
            type="text"
            maxLength={80}
            placeholder="e.g. Cloud-soft fabric & clean drape"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full h-10 rounded-xl border border-[#E2ADC0] bg-white px-3.5 text-xs sm:text-sm font-medium text-[#3E2329] placeholder:text-[#A47D88] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
          />
        </label>

        {/* Detailed Comment */}
        <label className="block space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
            Your Review *
          </span>
          <textarea
            rows={3}
            maxLength={500}
            placeholder="Share fabric softness, true color, stitching & comfort..."
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              if (error) setError(null);
            }}
            className="w-full rounded-xl border border-[#E2ADC0] bg-white p-3 text-xs sm:text-sm font-medium text-[#3E2329] placeholder:text-[#A47D88] resize-none focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
          />
        </label>

        {/* Submit */}
        <button
          type="submit"
          className="w-full py-2.5 sm:py-3 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] text-white text-xs sm:text-sm font-bold shadow-md active:scale-[0.98] transition-all cursor-pointer"
        >
          {editingReview ? "Save Changes ✓" : "Post Review ♡"}
        </button>
      </form>
    </div>
  );
};

export default ReviewFormSheet;