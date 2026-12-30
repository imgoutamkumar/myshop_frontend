import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

import AdminPageHeader from "@/components/admin/shared/AdminPageHeader";
import {
  MOCK_TICKETS,
  TICKET_STATUS_STYLES,
  type SupportTicket,
} from "@/components/shop/types/support";

const AdminSupport = () => {
  const [tickets, setTickets] = useState<SupportTicket[]>(MOCK_TICKETS);
  const [selectedId, setSelectedId] = useState<string>(
    MOCK_TICKETS[0]?.id ?? ""
  );
  const [filter, setFilter] = useState("All");
  const [reply, setReply] = useState("");

  const visible = tickets.filter((t) =>
    filter === "All" ? true : t.status === filter
  );
  const activeTicket =
    tickets.find((t) => t.id === selectedId) ?? visible[0] ?? null;

  const sendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !reply.trim()) return;
    setTickets((prev) =>
      prev.map((t) =>
        t.id === activeTicket.id
          ? {
              ...t,
              status: "In Progress",
              updatedAt: "Just now",
              messages: [
                ...t.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: "support",
                  text: reply.trim(),
                  timestamp: "Just now",
                },
              ],
            }
          : t
      )
    );
    setReply("");
  };

  const resolveTicket = (id: string) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: "Resolved", updatedAt: "Just now" } : t
      )
    );
  };

  return (
    <div className="max-w-[1520px] mx-auto px-2.5 sm:px-4 lg:px-5 py-3 space-y-3 font-['Quicksand',sans-serif]">
      <AdminPageHeader
        title="Customer Support Desk"
        subtitle="Respond to delivery, UPI refund & sizing tickets in real time"
        count={tickets.length}
        activeFilter={filter}
        onFilterChange={setFilter}
        filters={[
          { key: "All", label: "All", count: tickets.length },
          {
            key: "Open",
            label: "Open",
            count: tickets.filter((t) => t.status === "Open").length,
          },
          {
            key: "In Progress",
            label: "In Progress",
            count: tickets.filter((t) => t.status === "In Progress").length,
          },
          {
            key: "Resolved",
            label: "Resolved",
            count: tickets.filter((t) => t.status === "Resolved").length,
          },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* Left Ticket List */}
        <aside className="lg:col-span-4 rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 divide-y divide-[#EBC1CF]/75 overflow-hidden">
          {visible.map((t) => (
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
                  {t.id} {t.orderId ? `· ${t.orderId}` : ""}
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
          ))}
        </aside>

        {/* Right Conversation Pane */}
        <main className="lg:col-span-8 rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 flex flex-col min-h-[380px] overflow-hidden">
          {activeTicket ? (
            <>
              <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[#EBC1CF] bg-[#FAE8EF]/65">
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-[#3E2329] truncate">
                    {activeTicket.subject}
                  </h2>
                  <p className="text-[11px] text-[#754E59]">
                    {activeTicket.id} · {activeTicket.category}
                  </p>
                </div>
                {activeTicket.status !== "Resolved" && (
                  <button
                    type="button"
                    onClick={() => resolveTicket(activeTicket.id)}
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
                onSubmit={sendReply}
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
                  className="inline-flex items-center gap-1 h-9 px-4 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] text-white text-xs font-bold cursor-pointer"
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
    </div>
  );
};

export default AdminSupport;