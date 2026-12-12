import { EVENT_CATEGORIES } from "../../utils/eventStatus.js";

export default function CategorySelect({ value, onChange }) {
  return (
    <>
      <label className="sr-only" htmlFor="search-category">
        Category
      </label>
      <select
        id="search-category"
        aria-label="Category"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-full cursor-pointer bg-brand-tint pl-4 pr-3 text-sm font-bold text-brand focus:outline-none"
      >
        <option value="">All</option>
        {EVENT_CATEGORIES.map((cat) => (
          <option key={cat.value} value={cat.value}>
            {cat.label}
          </option>
        ))}
      </select>
    </>
  );
}
