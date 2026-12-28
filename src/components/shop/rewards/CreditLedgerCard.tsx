import { ArrowDownLeft, ArrowUpRight, History } from "lucide-react";
import { formatINR } from "@/components/shop/types/order";
import type { CreditTransaction } from "@/components/shop/types/reward";

interface CreditLedgerCardProps {
  transactions: CreditTransaction[];
}

const CreditLedgerCard = ({ transactions }: CreditLedgerCardProps) => {
  return (
    <section className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md shadow-[0_8px_24px_rgba(166,64,98,0.11)] overflow-hidden">
      <div className="flex items-center justify-between px-3.5 sm:px-5 py-3 border-b border-[#EBC1CF]/80 bg-[#FAE8EF]/50">
        <h2 className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#6E4450]">
          <History className="w-3.5 h-3.5 text-[#B54368]" />
          Wallet Activity
        </h2>
        <span className="text-[11px] font-semibold text-[#8C5B6A]">
          {transactions.length} entries
        </span>
      </div>

      {transactions.length === 0 ? (
        <p className="py-8 text-center text-xs text-[#754E59]">
          No store credit transactions yet.
        </p>
      ) : (
        <div className="divide-y divide-[#EBC1CF]/75">
          {transactions.map((tx) => {
            const isCredit = tx.type === "credit";
            return (
              <div
                key={tx.id}
                className="flex items-center justify-between gap-3 px-3.5 sm:px-5 py-2.5 sm:py-3"
              >
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <span
                    className={`size-8 sm:size-9 rounded-xl flex items-center justify-center shrink-0 border ${
                      isCredit
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                        : "bg-[#FAE8EF] border-[#E5B2C3] text-[#A63A5F]"
                    }`}
                  >
                    {isCredit ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                  </span>

                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-[#3E2329] truncate">
                      {tx.title}
                    </p>
                    <p className="text-[11px] text-[#754E59] truncate">
                      {tx.subtitle} · {tx.date}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 text-xs sm:text-sm font-extrabold tabular-nums ${
                    isCredit ? "text-emerald-700" : "text-[#9B274C]"
                  }`}
                >
                  {isCredit ? "+" : "-"}
                  {formatINR(tx.amount)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default CreditLedgerCard;