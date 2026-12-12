export default function Badge({ tone = "neutral", className = "", children }) {
  const tones = {
    neutral: "bg-brand-tint text-brand",
    success: "bg-emerald-700 text-white",
    warning: "bg-amber-400 text-ink",
    danger: "bg-rose-700 text-white",
    muted: "bg-slate-600 text-white",
  };

  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
