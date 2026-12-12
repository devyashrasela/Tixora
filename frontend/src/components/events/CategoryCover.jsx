import { CATEGORY_GRADIENTS, getCategoryLabel } from "../../utils/eventStatus.js";

export default function CategoryCover({ category, className = "h-36", showLabel = true }) {
  const gradient =
    CATEGORY_GRADIENTS[category] ||
    "from-slate-600/80 via-slate-700/80 to-slate-900/90";

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${gradient} ${className}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.22),transparent_60%)]" />
      {showLabel && (
        <span className="absolute bottom-3 left-3 rounded-pill bg-black/40 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white/95">
          {getCategoryLabel(category)}
        </span>
      )}
    </div>
  );
}
