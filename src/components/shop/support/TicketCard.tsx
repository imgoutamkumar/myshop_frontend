import { useState } from "react";
import { ChevronDown, Clock, Send, Ticket } from "lucide-react";
import { TICKET_STATUS_STYLES, type SupportTicket } from "@/components/shop/types/support";

interface TicketCardProps {
  ticket: SupportTicket;
  isExpanded: boolean;
  onToggle: () => void;
  onReply: (ticketId: string, text: string) => void;
}

const TicketCard = ({
  ticket,
  isExpanded,
  onToggle,
  onReply,
}: TicketCardProps) => {
  const [replyText, setReplyText] = useState("");
  const isResolved = ticket.status === "Resolved";

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = replyText.trim();
    if (!cleaned) return;
    onReply(ticket.id, cleaned);
    setReplyText("");
  };

  return (
    <article className="rounded-2xl sm:rounded-[1.6rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md shadow-[0_8px_22px_rgba(166,64,98,0.1)] overflow-hidden">
      {/* Summary Header Button */}
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={onToggle}
        className="w-full flex items-start justify-between gap-2.5 p-3.5 sm:p-4 text-left hover:bg-[#FAE8EF]/50 transition-colors cursor-pointer"
      >
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] sm:text-[11px]">
            <span className="inline-flex items-center gap-1 font-bold text-[#9E385A]">
              <Ticket className="w-3 h-3" />
              {ticket.id}
            </span>
            {ticket.orderId && (
              <span className="px-2 py-0.5 rounded-full bg-[#FAE8EF] border border-[#EBC1CF] font-bold text-[#6E4450]">
                {ticket.orderId}
              </span>
            )}
            <span className="text-[#8C6570] font-medium">
              {ticket.category}
            </span>
          </div>

          <h3 className="text-xs sm:text-sm font-bold text-[#3E2329] line-clamp-1">
            {ticket.subject}
          </h3>

          <p className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-medium text-[#754E59]">
            <Clock className="w-3 h-3 text-[#B54368]" />
            Updated {ticket.updatedAt} · {ticket.messages.length}{" "}
            {ticket.messages.length === 1 ? "message" : "messages"}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
              TICKET_STATUS_STYLES[ticket.status]
            }`}
          >
            {ticket.status}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#9E6B7B] transition-transform ${
              isExpanded ? "rotate-180 text-[#B54368]" : ""
            }`}
          />
        </div>
      </button>

      {/* Expandable Conversation Thread */}
      {isExpanded && (
        <div className="px-3.5 pb-3.5 sm:px-4 sm:pb-4 pt-2 border-t border-dashed border-[#E5B3C3] bg-[#FAE8EF]/40 space-y-2.5">
          <div className="space-y-2 max-h-64 overflow-y-auto pr-0.5">
            {ticket.messages.map((msg) => {
              const isUser = msg.sender === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isUser ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                      isUser
                        ? "bg-[#46242E] text-[#FFF5F8] rounded-br-sm"
                        : "bg-white border border-[#E6B2C3] text-[#3E2329] rounded-bl-sm"
                    }`}
                  >
                    <p>{msg.text}</p>
                  </div>
                  <span className="text-[10px] text-[#8C6570] mt-0.5 px-1">
                    {isUser ? "You" : "PikaPika Care"} · {msg.timestamp}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Inline Follow-Up Input for Active Tickets */}
          {!isResolved ? (
            <form onSubmit={handleSend} className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a follow-up message..."
                aria-label="Reply to support ticket"
                className="flex-1 min-w-0 h-9 rounded-full border border-[#E2ADC0] bg-white px-3.5 text-xs font-medium text-[#3E2329] placeholder:text-[#A47D88] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
              />
              <button
                type="submit"
                disabled={!replyText.trim()}
                aria-label="Send reply"
                className="shrink-0 size-9 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] disabled:opacity-45 text-white flex items-center justify-center shadow-xs cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <p className="text-center text-[11px] font-semibold text-emerald-700 pt-1">
              This ticket is resolved. Need more help? Raise a new ticket above.
            </p>
          )}
        </div>
      )}
    </article>
  );
};

export default TicketCard;