import { EVENT_CATEGORIES } from "../../utils/eventStatus.js";

export default function CategorySelect({ value, onChange }) {
  return (
    <select
      aria-label="Category"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-pill bg-transparent py-1.5 pl-3 pr-2 text-xs font-semibold text-white focus:outline-none"
    >
      <option value="" className="bg-slate-900 text-white">
        All
      </option>
      {EVENT_CATEGORIES.map((cat) => (
        <option key={cat.value} value={cat.value} className="bg-slate-900 text-white">
          {cat.label}
        </option>
      ))}
    </select>
  );
}
