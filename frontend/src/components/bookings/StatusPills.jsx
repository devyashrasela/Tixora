const PILLS = [
  { value: "all", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function StatusPills({ active, onChange }) {
  return (
    <div className="inline-flex gap-1.5 rounded-pill border border-white/20 bg-black/25 p-1">
      {PILLS.map((pill) => {
        const isSelected = active === pill.value;
        return (
          <button
            key={pill.value}
            type="button"
            onClick={() => onChange(pill.value)}
            className={`rounded-pill px-3.5 py-1 text-xs font-semibold transition ${
              isSelected
                ? "bg-white text-aurora-ink shadow-sm"
                : "text-white/80 hover:text-white"
            }`}
          >
            {pill.label}
          </button>
        );
      })}
    </div>
  );
}
