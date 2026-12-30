import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";

import AdminPageHeader from "@/components/admin/shared/AdminPageHeader";
import {
  TICKET_STATUS_STYLES,
  type SupportTicket,
} from "@/components/shop/types/support";
import {
  useGetAdminSupportTicketsQuery,
  useReplySupportTicketMutation,
  useResolveSupportTicketMutation,
} from "@/redux/services/adminApi";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeTicket(raw: any): SupportTicket {
  const msgs = Array.isArray(raw?.Messages ?? raw?.messages)
    ? raw.Messages ?? raw.messages
    : [];
  return {
    id: String(raw?.ID ?? raw?.id ?? ""),
    subject: String(raw?.Subject ?? raw?.subject ?? "Support Inquiry"),
    category: (raw?.Category ?? raw?.category ?? "Order") as SupportTicket["category"],
    orderId: raw?.OrderID ?? raw?.order_id ?? undefined,
    status: (raw?.Status ?? raw?.status ?? "Open") as SupportTicket["status"],
    createdAt: raw?.CreatedAt
      ? new Date(raw.CreatedAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        })
      : "",
    updatedAt: raw?.UpdatedAt
      ? new Date(raw.UpdatedAt).toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "",
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    messages: msgs.map((m: any) => ({
      id: String(m?.ID ?? m?.id ?? ""),
      sender: (m?.Sender ?? m?.sender) === "support" ? "support" : "user",
      text: String(m?.Text ?? m?.text ?? ""),
      timestamp: m?.CreatedAt
        ? new Date(m.CreatedAt).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
          })
        : "",
    })),
  };
}

const AdminSupport = () => {
  const [filter, setFilter] = useState("All");
  const [selectedId, setSelectedId] = useState<string>("");
  const [reply, setReply] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const { data: rawTickets = [], isLoading, isError, refetch } =
    useGetAdminSupportTicketsQuery({
      status: filter === "All" ? undefined : filter,
    });
  const [replyTicket, { isLoading: isReplying }] =
    useReplySupportTicketMutation();
  const [resolveTicket] = useResolveSupportTicketMutation();

  const tickets = rawTickets.map(normalizeTicket);
  const activeTicket =
    tickets.find((t) => t.id === selectedId) ?? tickets[0] ?? null;

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !reply.trim()) return;
    try {
      await replyTicket({
        ticketId: activeTicket.id,
        text: reply.trim(),
      }).unwrap();
      setReply("");
      setToast("Reply sent ✓");
    } catch {
      setToast("Could not send reply.");
    }
  };

  const handleResolve = async (id: string) => {
    try {
      await resolveTicket(id).unwrap();
      setToast("Ticket marked resolved ✓");
    } catch {
      setToast("Could not resolve ticket.");
    }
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
        title="Customer Support Desk"
        subtitle="Respond to delivery, UPI refund & crochet care tickets in real time"
        count={tickets.length}
        activeFilter={filter}
        onFilterChange={setFilter}
        filters={[
          { key: "All", label: "All" },
          { key: "Open", label: "Open" },
          { key: "In Progress", label: "In Progress" },
          { key: "Resolved", label: "Resolved" },
        ]}
      />

      {isLoading ? (
        <div className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 p-12 flex items-center justify-center gap-2 text-xs font-bold text-[#754E59]">
          <Loader2 className="w-4 h-4 animate-spin text-[#C8557A]" />
          Loading tickets...
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-[#DC819E] bg-[#FCE2EB]/95 p-8 text-center space-y-2">
          <AlertCircle className="w-6 h-6 text-[#B8305B] mx-auto" />
          <p className="text-xs font-bold text-[#962247]">
            Support tickets endpoint unavailable yet.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-4 py-1.5 rounded-full bg-[#46242E] text-white text-xs font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <aside className="lg:col-span-4 rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 divide-y divide-[#EBC1CF]/75 overflow-hidden">
            {tickets.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#754E59]">
                No tickets in this queue.
              </p>
            ) : (
              tickets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedId(t.id)}
                  className={`w-full p-3 text-left transition-colors cursor-pointer ${
                    activeTicket?.id === t.id
                      ? "bg-[#FAE8EF] border-l-4 border-l-[#C8557A]"
                      : "bg-white/75 hover:bg-[#FAE8EF]/45"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-[#9E385A]">
                      {t.id.slice(0, 8)} {t.orderId ? `· ${t.orderId.slice(0, 8)}` : ""}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                        TICKET_STATUS_STYLES[t.status]
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#3E2329] truncate mt-1">
                    {t.subject}
                  </p>
                  <p className="text-[10px] text-[#754E59] mt-0.5">
                    {t.category} · {t.updatedAt}
                  </p>
                </button>
              ))
            )}
          </aside>

          <main className="lg:col-span-8 rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 flex flex-col min-h-[380px] overflow-hidden">
            {activeTicket ? (
              <>
                <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[#EBC1CF] bg-[#FAE8EF]/65">
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-[#3E2329] truncate">
                      {activeTicket.subject}
                    </h2>
                    <p className="text-[11px] text-[#754E59]">
                      {activeTicket.category}
                    </p>
                  </div>
                  {activeTicket.status !== "Resolved" && (
                    <button
                      type="button"
                      onClick={() => handleResolve(activeTicket.id)}
                      className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Resolved
                    </button>
                  )}
                </div>

                <div className="flex-1 p-4 space-y-2.5 overflow-y-auto max-h-80">
                  {activeTicket.messages.map((m) => {
                    const isStaff = m.sender === "support";
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${
                          isStaff ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                            isStaff
                              ? "bg-[#46242E] text-[#FFF5F8]"
                              : "bg-white border border-[#E6B2C3] text-[#3E2329]"
                          }`}
                        >
                          {m.text}
                        </div>
                        <span className="text-[10px] text-[#8C6570] mt-0.5 px-1">
                          {isStaff ? "Admin Care" : "Customer"} · {m.timestamp}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleSendReply}
                  className="flex items-center gap-2 p-3 border-t border-[#EBC1CF] bg-[#FAE8EF]/50"
                >
                  <input
                    type="text"
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder="Type reply to customer..."
                    className="flex-1 h-9 rounded-full border border-[#E2ADC0] bg-white px-4 text-xs focus:outline-none focus:border-[#C8557A]"
                  />
                  <button
                    type="submit"
                    disabled={isReplying || !reply.trim()}
                    className="inline-flex items-center gap-1 h-9 px-4 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] disabled:opacity-55 text-white text-xs font-bold cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Send
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-xs text-[#754E59]">
                Select a ticket to view conversation.
              </div>
            )}
          </main>
        </div>
      )}
    </div>
  );
};

export default AdminSupport;