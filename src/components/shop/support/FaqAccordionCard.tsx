import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronRight, HelpCircle } from "lucide-react";
import {
  SUPPORT_CATEGORIES,
  type FaqItem,
  type SupportCategory,
} from "@/components/shop/types/support";

type FaqFilter = "All" | SupportCategory;

interface FaqAccordionCardProps {
  faqs: FaqItem[];
  searchQuery: string;
  onRaiseTicket: (category?: SupportCategory) => void;
}

const FaqAccordionCard = ({
  faqs,
  searchQuery,
  onRaiseTicket,
}: FaqAccordionCardProps) => {
  const [selectedCategory, setSelectedCategory] = useState<FaqFilter>("All");
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  const query = searchQuery.trim().toLowerCase();

  const filteredFaqs = faqs.filter((item) => {
    if (selectedCategory !== "All" && item.category !== selectedCategory) {
      return false;
    }
    if (!query) return true;
    return (
      item.question.toLowerCase().includes(query) ||
      item.answer.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query)
    );
  });

  return (
    <section className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md shadow-[0_8px_24px_rgba(166,64,98,0.11)] overflow-hidden">
      {/* Header + Category Filter Pills */}
      <div className="p-3.5 sm:p-5 border-b border-[#EBC1CF]/80 space-y-2.5 bg-[#FAE8EF]/45">
        <div className="flex items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-1.5 text-sm sm:text-base font-serif font-semibold text-[#3E2329]">
            <HelpCircle className="w-4 h-4 text-[#B54368]" />
            Frequently Asked Questions
          </h2>
          <span className="text-[11px] font-bold text-[#9E385A]">
            {filteredFaqs.length} topics
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(["All", ...SUPPORT_CATEGORIES] as FaqFilter[]).map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#46242E] text-[#FFF5F8] shadow-xs"
                    : "bg-white/90 border border-[#E5B2C3] text-[#6E4450] hover:bg-[#F8DCE6]"
                }`}
              >
                {cat === "All" ? "✿ All Topics" : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Accordion Rows */}
      {filteredFaqs.length === 0 ? (
        <div className="p-7 text-center space-y-2">
          <p className="text-sm font-serif font-semibold text-[#3E2329]">
            No matching answers found
          </p>
          <p className="text-xs text-[#754E59]">
            Can&apos;t find what you&apos;re looking for? Message our support
            team directly.
          </p>
          <button
            type="button"
            onClick={() =>
              onRaiseTicket(
                selectedCategory === "All" ? undefined : selectedCategory
              )
            }
            className="mt-1 inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            Raise a Support Ticket
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#EBC1CF]/75">
          {filteredFaqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id} className="bg-white/60">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-3 sm:px-5 sm:py-3.5 text-left hover:bg-[#FAE8EF]/55 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#9E385A]">
                      {faq.category}
                    </span>
                    <span className="block text-xs sm:text-sm font-bold text-[#3E2329] mt-0.5 leading-snug">
                      {faq.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[#9E6B7B] shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#B54368]" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-3.5 pb-3.5 sm:px-5 sm:pb-4 space-y-2.5 animate-in fade-in duration-150">
                    <p className="text-xs sm:text-[13px] text-[#5C3942] leading-relaxed">
                      {faq.answer}
                    </p>
                    {faq.actionLabel && faq.actionTo && (
                      <Link
                        to={faq.actionTo}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F8DCE6] hover:bg-[#F2C7D7] text-[11px] font-bold text-[#8C3554] transition-colors"
                      >
                        {faq.actionLabel}
                        <ChevronRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default FaqAccordionCard;