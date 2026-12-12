export default function TicketCounter({ value, max, onChange }) {
  const safeMax = Math.max(1, max || 1);
  const stepClass =
    "grid h-10 w-10 place-items-center rounded-full border border-line text-xl font-semibold text-brand transition hover:bg-brand-tint disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        aria-label="Decrease tickets"
        disabled={value <= 1}
        onClick={() => onChange(Math.max(1, value - 1))}
        className={stepClass}
      >
        &minus;
      </button>
      <output
        aria-live="polite"
        className="w-8 text-center text-lg font-bold text-ink"
      >
        {value}
      </output>
      <button
        type="button"
        aria-label="Increase tickets"
        disabled={value >= safeMax}
        onClick={() => onChange(Math.min(safeMax, value + 1))}
        className={stepClass}
      >
        +
      </button>
    </div>
  );
}
