import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Edit3,
  Ruler,
  Star,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import type { ReviewRecord } from "@/components/shop/types/review";

interface ReviewCardProps {
  review: ReviewRecord;
  onEdit: (review: ReviewRecord) => void;
  onDelete: (review: ReviewRecord) => void;
}

const ReviewCard = ({ review, onEdit, onDelete }: ReviewCardProps) => {
  const productHref = review.variantId
    ? `/shop/product/${review.productId}?v=${review.variantId}`
    : `/shop/product/${review.productId}`;

  return (
    <article className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md p-3.5 sm:p-5 shadow-[0_8px_24px_rgba(166,64,98,0.11)] space-y-2.5 sm:space-y-3">
      {/* Top Product & Rating Row */}
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <Link to={productHref} className="shrink-0">
            <img
              src={review.productImg}
              alt={review.productName}
              loading="lazy"
              decoding="async"
              className="size-12 sm:size-14 rounded-xl object-cover border border-[#E6B2C3] bg-[#F7DCE6]"
            />
          </Link>

          <div className="min-w-0">
            <Link
              to={productHref}
              className="text-xs sm:text-sm font-bold text-[#3E2329] hover:text-[#B54368] transition-colors line-clamp-1"
            >
              {review.productName}
            </Link>
            <p className="text-[11px] text-[#754E59] truncate">
              {review.productVariant} · {review.date}
            </p>

            {/* Stars + Verified Badge */}
            <div className="flex flex-wrap items-center gap-1.5 mt-1">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < review.rating
                        ? "fill-[#E59735] text-[#E59735]"
                        : "fill-[#F2CEDB] text-[#E3B1C2]"
                    }`}
                  />
                ))}
              </div>
              {review.verifiedPurchase && (
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[9px] sm:text-[10px] font-bold text-emerald-700">
                  <CheckCircle2 className="w-2.5 h-2.5" />
                  Verified
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(review)}
            aria-label={`Edit review for ${review.productName}`}
            className="size-8 rounded-full bg-[#F8DCE6] hover:bg-[#F2C7D7] text-[#5C3640] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(review)}
            aria-label={`Delete review for ${review.productName}`}
            className="size-8 rounded-full hover:bg-rose-50 text-[#9B274C] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Review Content */}
      <div className="space-y-1">
        <h3 className="text-xs sm:text-sm font-bold text-[#3E2329]">
          {review.title}
        </h3>
        <p className="text-xs sm:text-[13px] text-[#5C3942] leading-relaxed">
          {review.comment}
        </p>
      </div>

      {/* Footer Tags: Fit + Helpful Count */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-dashed border-[#E3B0C1] text-[11px]">
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FAE8EF] border border-[#EBC1CF] font-bold text-[#8C3554]">
          <Ruler className="w-3 h-3" />
          Fit: {review.fit}
        </span>

        <span className="inline-flex items-center gap-1 text-[#754E59] font-semibold">
          <ThumbsUp className="w-3 h-3 text-[#B54368]" />
          {review.helpfulCount} found helpful
        </span>
      </div>
    </article>
  );
};

export default ReviewCard;