import { getAdditionalCategoryOptions } from "../../utils/eventStatus.js";

const TABS = [
  { value: "", label: "All events" },
  { value: "concert", label: "Concerts" },
  { value: "conference", label: "Conferences" },
  { value: "sports", label: "Sports" },
  { value: "theatre", label: "Theatre" },
];

export default function CategoryTabs({
  activeCategory = "",
  onSelect,
  events = [],
}) {
  const tabs = [...TABS, ...getAdditionalCategoryOptions(events)];

  return (
    <nav aria-label="Event categories" className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="scrollbar-none flex gap-8 overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = activeCategory === tab.value;
          return (
            <button
              key={tab.value || "all"}
              type="button"
              aria-current={isActive ? "true" : undefined}
              onClick={() => onSelect(tab.value)}
              className={`shrink-0 border-b-[3px] py-3 text-sm font-semibold transition sm:text-base ${
                isActive
                  ? "border-brand text-brand"
                  : "border-transparent text-ink hover:text-brand"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
