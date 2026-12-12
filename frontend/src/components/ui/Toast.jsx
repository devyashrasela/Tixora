import { X } from "lucide-react";

export default function Toast({ message, type = "success", onDismiss }) {
  if (!message) return null;
  const isError = type === "error";

  return (
    <div
      role="status"
      className={`fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full px-5 py-3 text-sm font-semibold text-white shadow-xl ${
        isError ? "bg-rose-700" : "bg-ink"
      }`}
    >
      <span>{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded-full p-0.5 text-white/75 hover:bg-white/15 hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
