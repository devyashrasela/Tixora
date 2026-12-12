import GlassCard from "../ui/GlassCard.jsx";
import Input from "../ui/Input.jsx";
import Button from "../ui/Button.jsx";

export default function FilterPopover({ isOpen, filters, onChange, onClear, onClose }) {
  if (!isOpen) return null;

  function updateField(key, value) {
    onChange({ ...filters, [key]: value });
  }

  return (
    <GlassCard className="fixed inset-x-4 bottom-4 z-40 p-5 sm:absolute sm:inset-x-auto sm:bottom-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-bold text-white">Filters</h3>
        <button
          type="button"
          onClick={onClose}
          className="text-xs font-semibold text-white/75 hover:text-white"
        >
          Done
        </button>
      </div>
      <div className="space-y-3">
        <Input
          id="filter-venue"
          label="Venue"
          value={filters.venue}
          onChange={(e) => updateField("venue", e.target.value)}
          placeholder="e.g. District Hall"
        />
        <div className="grid grid-cols-2 gap-2">
          <Input
            id="filter-date-from"
            label="From"
            type="datetime-local"
            value={filters.date_from}
            onChange={(e) => updateField("date_from", e.target.value)}
          />
          <Input
            id="filter-date-to"
            label="To"
            type="datetime-local"
            value={filters.date_to}
            onChange={(e) => updateField("date_to", e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Input
            id="filter-min-price"
            label="Min price"
            type="number"
            min="0"
            step="0.01"
            value={filters.min_price}
            onChange={(e) => updateField("min_price", e.target.value)}
            placeholder="0"
          />
          <Input
            id="filter-max-price"
            label="Max price"
            type="number"
            min="0"
            step="0.01"
            value={filters.max_price}
            onChange={(e) => updateField("max_price", e.target.value)}
            placeholder="500"
          />
        </div>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <Button size="sm" variant="secondary" onClick={onClear}>
          Clear
        </Button>
      </div>
    </GlassCard>
  );
}
