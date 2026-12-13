import { useEffect, useRef, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import CategorySelect from "./CategorySelect.jsx";
import FilterPopover from "./FilterPopover.jsx";

export default function SearchBar({ filters, onChange, onClear, events = [] }) {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!popoverOpen) return;
    function handleOutsideClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setPopoverOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === "Escape") setPopoverOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [popoverOpen]);

  return (
    <div
      ref={containerRef}
      className="relative order-last w-full md:order-none md:w-[34rem]"
    >
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="flex h-11 items-center overflow-hidden rounded-full border border-line bg-white focus-within:ring-2 focus-within:ring-brand"
      >
        <CategorySelect
          value={filters.category}
          onChange={(category) => onChange({ ...filters, category })}
          events={events}
        />
        <Search
          className="ml-3 h-5 w-5 shrink-0 text-brand"
          aria-hidden="true"
        />
        <label className="sr-only" htmlFor="search-events-input">
          Search events
        </label>
        <input
          id="search-events-input"
          type="search"
          placeholder="Search events by name"
          value={filters.q}
          onChange={(e) => onChange({ ...filters, q: e.target.value })}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-ink placeholder-mute focus:outline-none"
        />
        <button
          type="button"
          aria-expanded={popoverOpen}
          aria-controls="search-filters-popover"
          aria-label="More filters"
          onClick={() => setPopoverOpen((prev) => !prev)}
          className="mr-1 grid h-9 w-9 shrink-0 place-items-center rounded-full text-brand transition hover:bg-brand-tint"
        >
          <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
        </button>
      </form>

      <FilterPopover
        id="search-filters-popover"
        isOpen={popoverOpen}
        filters={filters}
        onChange={onChange}
        onClear={() => {
          onClear();
          setPopoverOpen(false);
        }}
      />
    </div>
  );
}
