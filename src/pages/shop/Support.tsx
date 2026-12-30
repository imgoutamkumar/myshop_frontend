import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Headphones,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Ticket,
  X,
} from "lucide-react";

import AbstractCuteBackground from "@/components/shop/AbstractCuteBackground";
import FaqAccordionCard from "@/components/shop/support/FaqAccordionCard";
import TicketCard from "@/components/shop/support/TicketCard";
import CreateTicketSheet from "@/components/shop/support/CreateTicketSheet";
import {
  MOCK_FAQS,
  type CreateTicketPayload,
  type SupportCategory,
  type SupportTicket,
} from "@/components/shop/types/support";

type ViewMode = "faqs" | "tickets";

const SUPPORT_EMAIL = "care@pikapika.in";
const SUPPORT_PHONE = "+91 1800-120-4820";

const QUICK_SELF_SERVICE = [
  { to: "/shop/orders", label: "Track Order", icon: Package },
  { to: "/shop/returns", label: "Start Return", icon: RotateCcw },
  { to: "/shop/addresses", label: "Addresses", icon: MapPin },
  { to: "/shop/verify-phone", label: "Phone OTP", icon: ShieldCheck },
];

const Support = () => {
  const userId = useSelector(
    (state: { auth?: { user?: { id?: string; ID?: string } } }) =>
      state.auth?.user?.id ?? state.auth?.user?.ID ?? "guest"
  );
  const storageKey = `pikapika_support_tickets_${userId}`;

  const [tickets, setTickets] = useState<SupportTicket[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? (JSON.parse(saved) as SupportTicket[]) : [];
    } catch {
      return [];
    }
  });
  const [viewMode, setViewMode] = useState<ViewMode>("faqs");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [expandedTicketId, setExpandedTicketId] = useState<string | null>(
    tickets[0]?.id ?? null
  );

  const [ticketSheetOpen, setTicketSheetOpen] = useState(false);
  const [sheetCategory, setSheetCategory] = useState<
    SupportCategory | undefined
  >(undefined);
  const [copiedContact, setCopiedContact] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(tickets));
    } catch {
      // Ignore storage quota errors
    }
  }, [storageKey, tickets]);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const activeTicketsCount = tickets.filter(
    (t) => t.status !== "Resolved"
  ).length;

  const openTicketModal = (category?: SupportCategory) => {
    setSheetCategory(category);
    setTicketSheetOpen(true);
  };

  const handleCreateTicket = (payload: CreateTicketPayload) => {
    const newId = `TKT-${Math.floor(4100 + Math.random() * 890)}`;
    const created: SupportTicket = {
      id: newId,
      subject: payload.subject,
      category: payload.category,
      orderId: payload.orderId,
      status: "Open",
      createdAt: "Just now",
      updatedAt: "Just now",
      messages: [
        {
          id: `m-${Date.now()}`,
          sender: "user",
          text: payload.message,
          timestamp: "Just now",
        },
        {
          id: `m-auto-${Date.now()}`,
          sender: "support",
          text: `Thanks for reaching out! Ticket ${newId} is logged. For urgent order help, email ${SUPPORT_EMAIL} with your Order ID.`,
          timestamp: "Auto-reply",
        },
      ],
    };

    setTickets((prev) => [created, ...prev]);
    setTicketSheetOpen(false);
    setViewMode("tickets");
    setExpandedTicketId(newId);
    setToastMessage(`Support ticket ${newId} created ♡`);
  };

  const handleReplyToTicket = (ticketId: string, text: string) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              updatedAt: "Just now",
              messages: [
                ...t.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: "user",
                  text,
                  timestamp: "Just now",
                },
              ],
            }
          : t
      )
    );
    setToastMessage("Reply added to your ticket.");
  };

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
    setCopiedContact(label);
    setToastMessage(`${label} copied: ${value}`);
    setTimeout(() => setCopiedContact(null), 1600);
  };

  return (
    <div className="relative min-h-screen w-full text-[#3E2329] font-['Quicksand',sans-serif] overflow-x-clip selection:bg-[#E79BB4] selection:text-[#3E2329]">
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <AbstractCuteBackground />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#F9DFEA]/70 via-[#F5D2DF]/55 to-[#F1C5D5]/70"
      />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2 rounded-full border border-[#E5AEC0] bg-[#46242E] px-4 py-2 text-xs font-semibold text-[#FFF5F8] shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-200 max-w-[92vw]"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9EB8] shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      <div className="relative z-10 max-w-4xl mx-auto px-2.5 sm:px-6 lg:px-8 pt-2.5 sm:pt-7 pb-14 sm:pb-20 space-y-2.5 sm:space-y-4">
        {/* ==================== COMPACT STICKY HEADER ==================== */}
        <header className="sticky top-2 z-30 rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md p-3 sm:p-5 shadow-[0_10px_28px_rgba(166,64,98,0.13)]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Link
                to="/shop/profile"
                aria-label="Back to Profile"
                className="size-8 sm:size-9 rounded-full bg-[#F8DCE6] hover:bg-[#F2C7D7] border border-[#E2ADC0] flex items-center justify-center text-[#5C3640] shrink-0 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div className="min-w-0">
                <h1 className="text-base sm:text-2xl font-serif font-semibold text-[#3E2329] truncate">
                  Help &amp; Support
                </h1>
                <p className="hidden sm:block text-xs text-[#754E59]">
                  Crochet care guides, delivery help &amp; direct studio support
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openTicketModal()}
                className="inline-flex items-center gap-1 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] hover:from-[#BF4B70] hover:to-[#9C3557] text-white text-[11px] sm:text-xs font-bold shadow-sm active:scale-95 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Ticket</span>
              </button>

              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                aria-label={searchOpen ? "Close search" : "Search help topics"}
                className={`size-8 sm:size-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  searchOpen || searchQuery
                    ? "bg-[#46242E] border-[#46242E] text-white"
                    : "bg-white border-[#E2ADC0] text-[#6E4450]"
                }`}
              >
                {searchOpen ? (
                  <X className="w-4 h-4" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {(searchOpen || searchQuery) && (
            <div className="relative mt-2.5 animate-in fade-in slide-in-from-top-1 duration-150">
              <Search className="w-3.5 h-3.5 text-[#9E385A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (viewMode !== "faqs") setViewMode("faqs");
                }}
                placeholder="Search returns, UPI refund, yarn care, delivery..."
                className="w-full h-9 sm:h-10 pl-9 pr-8 rounded-full bg-white border border-[#E2ADC0] text-xs sm:text-sm text-[#3E2329] placeholder:text-[#9E7883] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C6570] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-1.5 pt-2.5 mt-2.5 border-t border-[#E8B8C8]/75">
            <button
              type="button"
              onClick={() => setViewMode("faqs")}
              className={`py-1.5 sm:py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                viewMode === "faqs"
                  ? "bg-[#46242E] text-[#FFF5F8] shadow-xs"
                  : "bg-[#F8DCE6] text-[#6E4450] hover:bg-[#F2C7D7]"
              }`}
            >
              FAQs &amp; Guides
            </button>
            <button
              type="button"
              onClick={() => setViewMode("tickets")}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 sm:py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                viewMode === "tickets"
                  ? "bg-[#46242E] text-[#FFF5F8] shadow-xs"
                  : "bg-[#F8DCE6] text-[#6E4450] hover:bg-[#F2C7D7]"
              }`}
            >
              <span>My Tickets</span>
              <span
                className={`px-1.5 py-0.5 text-[10px] leading-none rounded-full ${
                  viewMode === "tickets"
                    ? "bg-[#C8557A] text-white"
                    : "bg-white/85 text-[#9E385A]"
                }`}
              >
                {activeTicketsCount > 0 ? activeTicketsCount : tickets.length}
              </span>
            </button>
          </div>
        </header>

        {/* ==================== 4-COL SELF-SERVICE SHORTCUTS ==================== */}
        <section className="grid grid-cols-4 gap-2 sm:gap-3">
          {QUICK_SELF_SERVICE.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="group flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 p-2.5 sm:px-3.5 sm:py-3 rounded-2xl border border-[#E8B7C7] bg-[#FFF6F9]/95 hover:bg-[#FAE8EF] shadow-xs transition-colors text-center sm:text-left"
              >
                <span className="size-8 sm:size-9 rounded-xl bg-[#FAE8EF] border border-[#E5B2C3] flex items-center justify-center shrink-0 group-hover:bg-[#C8557A] group-hover:border-[#C8557A] transition-colors">
                  <Icon className="w-4 h-4 text-[#B54368] group-hover:text-white transition-colors" />
                </span>
                <span className="text-[10px] sm:text-xs font-bold text-[#3E2329] leading-tight">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </section>

        {/* ==================== MAIN VIEW: FAQs OR TICKETS ==================== */}
        {viewMode === "faqs" ? (
          <FaqAccordionCard
            faqs={MOCK_FAQS}
            searchQuery={searchQuery}
            onRaiseTicket={openTicketModal}
          />
        ) : (
          <section className="space-y-2.5 sm:space-y-3">
            {tickets.length === 0 ? (
              <div className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 p-8 sm:p-10 text-center space-y-2">
                <Ticket className="w-8 h-8 text-[#C8557A] mx-auto" />
                <h2 className="text-base sm:text-lg font-serif font-semibold text-[#3E2329]">
                  No support tickets yet
                </h2>
                <p className="text-xs sm:text-sm text-[#754E59]">
                  Have a question about an order, refund, or handmade crochet
                  piece? Our team is here daily.
                </p>
                <button
                  type="button"
                  onClick={() => openTicketModal()}
                  className="mt-2 inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white text-xs font-bold shadow-sm cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Raise a Ticket
                </button>
              </div>
            ) : (
              tickets.map((ticket) => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  isExpanded={expandedTicketId === ticket.id}
                  onToggle={() =>
                    setExpandedTicketId((prev) =>
                      prev === ticket.id ? null : ticket.id
                    )
                  }
                  onReply={handleReplyToTicket}
                />
              ))
            )}
          </section>
        )}

        {/* ==================== DIRECT CARE CHANNELS ==================== */}
        <section className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-gradient-to-br from-[#4B2030] via-[#7A2946] to-[#B24167] p-4 sm:p-5 text-white shadow-[0_14px_34px_rgba(130,36,70,0.22)] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Headphones className="w-4 h-4 text-[#F7C97E]" />
              <h2 className="text-sm sm:text-base font-serif font-semibold text-[#FFF8FA]">
                Need Personal Assistance?
              </h2>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[10px] font-bold text-[#FFE6EE]">
              9:00 AM – 9:00 PM IST · Daily
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => openTicketModal()}
              className="flex items-center justify-between sm:justify-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/20 border border-white/20 text-left transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <MessageCircle className="w-4 h-4 text-[#FF9EB8] shrink-0" />
                <span className="min-w-0">
                  <span className="block text-xs font-bold text-white">
                    Message Care
                  </span>
                  <span className="block text-[10px] text-[#FFE6EE]/80">
                    Avg. reply ~2 hrs
                  </span>
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleCopy("Support Number", SUPPORT_PHONE)}
              className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/20 border border-white/20 text-left transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Phone className="w-4 h-4 text-[#FF9EB8] shrink-0" />
                <span className="min-w-0">
                  <span className="block text-xs font-bold text-white truncate">
                    {SUPPORT_PHONE}
                  </span>
                  <span className="block text-[10px] text-[#FFE6EE]/80">
                    Toll-free India
                  </span>
                </span>
              </span>
              {copiedContact === "Support Number" ? (
                <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#FFE6EE]/75 shrink-0" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleCopy("Support Email", SUPPORT_EMAIL)}
              className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/20 border border-white/20 text-left transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Mail className="w-4 h-4 text-[#FF9EB8] shrink-0" />
                <span className="min-w-0">
                  <span className="block text-xs font-bold text-white truncate">
                    {SUPPORT_EMAIL}
                  </span>
                  <span className="block text-[10px] text-[#FFE6EE]/80">
                    Email support
                  </span>
                </span>
              </span>
              {copiedContact === "Support Email" ? (
                <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#FFE6EE]/75 shrink-0" />
              )}
            </button>
          </div>
        </section>
      </div>

      <CreateTicketSheet
        open={ticketSheetOpen}
        defaultCategory={sheetCategory}
        onClose={() => setTicketSheetOpen(false)}
        onSubmit={handleCreateTicket}
      />
    </div>
  );
};

export default Support;