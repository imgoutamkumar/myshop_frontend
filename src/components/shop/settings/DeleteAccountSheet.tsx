import { useEffect, useState } from "react";
import { AlertTriangle, Loader2, X } from "lucide-react";

interface DeleteAccountSheetProps {
  open: boolean;
  isDeleting?: boolean;
  onClose: () => void;
  onConfirmDelete: () => void;
}

const CONFIRM_WORD = "DELETE";

const DeleteAccountSheet = ({
  open,
  isDeleting = false,
  onClose,
  onConfirmDelete,
}: DeleteAccountSheetProps) => {
  const [confirmText, setConfirmText] = useState("");

  useEffect(() => {
    if (!open) return;
    setConfirmText("");

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeleting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, isDeleting, onClose]);

  if (!open) return null;

  const canConfirm = confirmText.trim().toUpperCase() === CONFIRM_WORD;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Confirm delete account"
    >
      <div
        onClick={() => !isDeleting && onClose()}
        className="fixed inset-0 bg-[#3E2329]/55 backdrop-blur-sm"
      />

      <div className="relative z-10 w-full sm:max-w-md rounded-t-[1.5rem] sm:rounded-[2rem] border-t sm:border border-rose-300 bg-[#FFF6F9] px-4 pt-2.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6 shadow-2xl space-y-3.5 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
        <span className="block sm:hidden w-9 h-1 rounded-full bg-[#DFB0C0] mx-auto" />

        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="size-9 rounded-full bg-rose-100 border border-rose-200 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            </span>
            <h2 className="text-base sm:text-lg font-serif font-semibold text-[#3E2329]">
              Delete Your Account?
            </h2>
          </div>

          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            aria-label="Close delete dialog"
            className="size-8 rounded-full bg-[#F8DCE6] flex items-center justify-center text-[#5C3640] cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-[#6E4D55] leading-relaxed">
          This permanently deactivates your PikaPika account, removes saved
          addresses and wishlist items, and signs you out of all sessions. Past
          tax invoices remain archived as required by law.
        </p>

        <div className="space-y-1.5">
          <label
            htmlFor="delete-confirm-input"
            className="text-[11px] font-bold text-[#6E4450]"
          >
            Type <span className="text-rose-700">{CONFIRM_WORD}</span> to
            confirm
          </label>
          <input
            id="delete-confirm-input"
            type="text"
            autoComplete="off"
            disabled={isDeleting}
            placeholder={CONFIRM_WORD}
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            className="w-full h-10 rounded-xl border border-rose-300 bg-white px-3.5 text-sm font-bold tracking-wider text-[#3E2329] placeholder:text-[#C79AA8] focus:outline-none focus:ring-2 focus:ring-rose-400/40"
          />
        </div>

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            className="flex-1 py-2.5 rounded-full bg-[#F8DCE6] hover:bg-[#F2C7D7] text-[#4A2B33] text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:opacity-50"
          >
            Keep Account
          </button>
          <button
            type="button"
            disabled={!canConfirm || isDeleting}
            onClick={onConfirmDelete}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:bg-rose-300 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
          >
            {isDeleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {isDeleting ? "Deleting..." : "Delete Forever"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteAccountSheet;