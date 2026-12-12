import {
  CATEGORY_EMOJIS,
  CATEGORY_GRADIENTS,
  getCategoryLabel,
} from "../../utils/eventStatus.js";
import { formatDateBadge } from "../../utils/format.js";

export default function CategoryCover({
  category,
  startsAt,
  className = "h-40",
  showMeta = true,
}) {
  const gradient =
    CATEGORY_GRADIENTS[category] ||
    "from-slate-500 via-slate-700 to-slate-900";
  const emoji = CATEGORY_EMOJIS[category] || "🎟️";
  const { month, day } = formatDateBadge(startsAt);

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${gradient} ${className}`}
    >
      <span
        className="absolute -bottom-3 right-3 text-8xl opacity-25"
        aria-hidden="true"
      >
        {emoji}
      </span>

      {showMeta && startsAt && (
        <div className="absolute left-3 top-3 grid w-12 place-items-center rounded-2xl bg-white py-1 text-ink">
          <b className="text-lg leading-none">{day}</b>
          <span className="text-xs font-semibold">{month}</span>
        </div>
      )}

      {showMeta && (
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold capitalize text-ink">
          {getCategoryLabel(category)}
        </span>
      )}
    </div>
  );
}
