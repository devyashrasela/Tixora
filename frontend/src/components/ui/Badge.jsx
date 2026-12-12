export default function Badge({ tone = "neutral", className = "", children }) {
  const tones = {
    neutral: "bg-white/15 text-white border-white/20",
    success: "bg-emerald-500/25 text-emerald-200 border-emerald-400/35",
    danger: "bg-rose-500/25 text-rose-200 border-rose-400/35",
    warning: "bg-amber-500/25 text-amber-200 border-amber-400/35",
  };

  return (
    <span
      className={`inline-flex items-center rounded-pill border px-2.5 py-0.5 text-xs font-semibold ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
