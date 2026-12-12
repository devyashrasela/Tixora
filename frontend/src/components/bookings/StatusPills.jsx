const PILLS = [
  { value: "all", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function StatusPills({ active, onChange }) {
  return (
    <div className="inline-flex gap-1.5 rounded-full border border-line bg-white p-1">
      {PILLS.map((pill) => {
        const isSelected = active === pill.value;
        return (
          <button
            key={pill.value}
            type="button"
            onClick={() => onChange(pill.value)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              isSelected
                ? "bg-brand-tint text-brand"
                : "text-mute hover:text-ink"
            }`}
          >
            {pill.label}
          </button>
        );
      })}
    </div>
  );
}
