import { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import CategorySelect from "./CategorySelect.jsx";
import FilterPopover from "./FilterPopover.jsx";

export default function SearchBar({ filters, onChange, onClear }) {
  const [popoverOpen, setPopoverOpen] = useState(false);

  return (
    <div className="relative flex items-center rounded-pill border border-white/25 bg-black/30 px-2 py-1">
      <CategorySelect
        value={filters.category}
        onChange={(category) => onChange({ ...filters, category })}
      />
      <span className="mx-1 h-4 w-px bg-white/20" aria-hidden="true" />
      <div className="flex items-center gap-1.5 px-2">
        <Search className="h-4 w-4 text-white/65" aria-hidden="true" />
        <input
          type="search"
          aria-label="Search events"
          placeholder="Search events..."
          value={filters.q}
          onChange={(e) => onChange({ ...filters, q: e.target.value })}
          className="w-32 bg-transparent text-xs text-white placeholder-white/55 focus:outline-none sm:w-44"
        />
      </div>
      <button
        type="button"
        aria-label="Toggle filters"
        aria-expanded={popoverOpen}
        onClick={() => setPopoverOpen((prev) => !prev)}
        className="rounded-pill p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"
      >
        <SlidersHorizontal className="h-4 w-4" />
      </button>

      <FilterPopover
        isOpen={popoverOpen}
        filters={filters}
        onChange={onChange}
        onClear={() => {
          onClear();
          setPopoverOpen(false);
        }}
        onClose={() => setPopoverOpen(false)}
      />
    </div>
  );
}
