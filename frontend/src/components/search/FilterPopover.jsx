import Input from "../ui/Input.jsx";
import Button from "../ui/Button.jsx";

export default function FilterPopover({
  id = "search-filters-popover",
  isOpen,
  filters,
  onChange,
  onClear,
}) {
  if (!isOpen) return null;

  function updateField(key, value) {
    onChange({ ...filters, [key]: value });
  }

  return (
    <div
      id={id}
      className="absolute right-0 top-14 z-40 grid w-full gap-3 rounded-2xl border border-line bg-white p-4 text-sm shadow-xl sm:grid-cols-2"
    >
      <div className="sm:col-span-2">
        <Input
          id="filter-venue"
          label="Venue"
          type="text"
          value={filters.venue}
          onChange={(e) => updateField("venue", e.target.value)}
          placeholder="e.g. Skyline Arena"
        />
      </div>
      <Input
        id="filter-date-from"
        label="From date"
        type="date"
        value={filters.date_from}
        onChange={(e) => updateField("date_from", e.target.value)}
      />
      <Input
        id="filter-date-to"
        label="To date"
        type="date"
        value={filters.date_to}
        onChange={(e) => updateField("date_to", e.target.value)}
      />
      <Input
        id="filter-min-price"
        label="Min price"
        type="number"
        min="0"
        value={filters.min_price}
        onChange={(e) => updateField("min_price", e.target.value)}
        placeholder="0"
      />
      <Input
        id="filter-max-price"
        label="Max price"
        type="number"
        min="0"
        value={filters.max_price}
        onChange={(e) => updateField("max_price", e.target.value)}
        placeholder="5000"
      />
      <Button
        variant="secondary"
        onClick={onClear}
        className="w-full sm:col-span-2"
      >
        Clear filters
      </Button>
    </div>
  );
}
