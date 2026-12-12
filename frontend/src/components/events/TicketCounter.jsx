import { Minus, Plus } from "lucide-react";

export default function TicketCounter({ value, max, onChange }) {
  const safeMax = Math.max(1, max || 1);

  return (
    <div className="inline-flex items-center gap-3 rounded-pill border border-white/25 bg-black/30 px-2 py-1">
      <button
        type="button"
        aria-label="Decrease tickets"
        disabled={value <= 1}
        onClick={() => onChange(Math.max(1, value - 1))}
        className="rounded-full p-1.5 text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-35"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="min-w-[2rem] text-center text-base font-bold text-white">
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase tickets"
        disabled={value >= safeMax}
        onClick={() => onChange(Math.min(safeMax, value + 1))}
        className="rounded-full p-1.5 text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-35"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
