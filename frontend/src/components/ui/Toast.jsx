import { CheckCircle2, AlertCircle, X } from "lucide-react";

export default function Toast({ message, type = "success", onDismiss }) {
  if (!message) return null;
  const isError = type === "error";

  return (
    <div
      role="status"
      className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-2xl ${
        isError
          ? "border-rose-400/40 bg-rose-950/90 text-rose-100"
          : "border-emerald-400/40 bg-emerald-950/90 text-emerald-100"
      }`}
    >
      {isError ? (
        <AlertCircle className="h-5 w-5 shrink-0 text-rose-300" />
      ) : (
        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
      )}
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded-pill p-1 text-white/70 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
